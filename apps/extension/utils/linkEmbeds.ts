// Copyright (C) 2026 Index
// Kiln - a quality-of-life browser extension for Polytoria.com
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.

import { sendMessage } from "@/utils/messaging";

type LinkRef =
	| { kind: "place"; id: number; url: string }
	| { kind: "guild"; id: number; url: string }
	| { kind: "forum"; id: number; url: string }
	| { kind: "profile"; username: string; url: string };

type EmbedData = {
	url: string;
	label: string;
	icon: string;
	title: string;
	subtitle: string;
	detail: string | null;
	image: string | null;
	round: boolean;
};

const MAX_EMBEDS = 3;
const SNIPPET_LENGTH = 140;

const LINK_PATTERN =
	/https?:\/\/(?:www\.)?polytoria\.com\/(?:(places|guilds)\/(\d+)|forum\/post\/(\d+)|u\/([A-Za-z0-9_.-]+))(?=[/?#\s]|$)/gi;

const SAFE_IMAGE_HOST = /(^|\.)(polytoria\.com|ptacdn\.com)$/i;

const embedCache = new Map<string, Promise<EmbedData | null>>();

function parseLinks(body: string): LinkRef[] {
	const seen = new Set<string>();
	const refs: LinkRef[] = [];
	for (const match of body.matchAll(LINK_PATTERN)) {
		const [, section, sectionId, forumId, username] = match;
		let ref: LinkRef;
		if (section && sectionId) {
			const id = Number(sectionId);
			ref =
				section.toLowerCase() === "places"
					? { kind: "place", id, url: `https://polytoria.com/places/${id}` }
					: { kind: "guild", id, url: `https://polytoria.com/guilds/${id}` };
		} else if (forumId) {
			const id = Number(forumId);
			ref = {
				kind: "forum",
				id,
				url: `https://polytoria.com/forum/post/${id}`,
			};
		} else if (username) {
			ref = {
				kind: "profile",
				username,
				url: `https://polytoria.com/u/${username}`,
			};
		} else continue;
		const key = ref.url.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		refs.push(ref);
		if (refs.length >= MAX_EMBEDS) break;
	}
	return refs;
}

function safeImage(url: string | null | undefined): string | null {
	if (!url) return null;
	try {
		const parsed = new URL(url);
		return parsed.protocol === "https:" && SAFE_IMAGE_HOST.test(parsed.hostname)
			? parsed.href
			: null;
	} catch {
		return null;
	}
}

function snippet(raw: string): string {
	const text = raw
		.replace(/<[^>]*>/g, " ")
		.replace(/\[[^\]]*\]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
	return text.length > SNIPPET_LENGTH
		? `${text.slice(0, SNIPPET_LENGTH).trimEnd()}…`
		: text;
}

function compact(value: number): string {
	return new Intl.NumberFormat("en", {
		notation: "compact",
		maximumFractionDigits: 1,
	}).format(value);
}

function ago(iso: string): string {
	const time = Date.parse(iso);
	if (Number.isNaN(time)) return "";
	const minutes = Math.max(0, Math.round((Date.now() - time) / 60000));
	if (minutes < 5) return "just now";
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.round(hours / 24);
	if (days < 30) return `${days}d ago`;
	const months = Math.round(days / 30);
	if (months < 12) return `${months}mo ago`;
	return `${Math.round(months / 12)}y ago`;
}

async function fetchEmbed(ref: LinkRef): Promise<EmbedData | null> {
	if (ref.kind === "place") {
		const result = await sendMessage("getPlace", ref.id);
		if (!result.ok) return null;
		const place = result.data;
		return {
			url: ref.url,
			label: "World",
			icon: "fa-cube",
			title: place.name,
			subtitle: `by ${place.creator.name}`,
			detail: `${compact(place.playing)} playing · ${compact(place.visits)} visits · ${place.rating.percent}`,
			image: safeImage(place.thumbnail),
			round: false,
		};
	}

	if (ref.kind === "guild") {
		const result = await sendMessage("getGuild", ref.id);
		if (!result.ok) return null;
		const guild = result.data;
		return {
			url: ref.url,
			label: "Guild",
			icon: "fa-users",
			title: guild.name,
			subtitle: `${compact(guild.memberCount)} members`,
			detail: snippet(guild.description) || null,
			image: safeImage(guild.thumbnail),
			round: false,
		};
	}

	if (ref.kind === "forum") {
		const result = await sendMessage("getForumThread", ref.id);
		if (!result.ok) return null;
		const thread = result.data;
		return {
			url: ref.url,
			label: thread.category ? `Forum · ${thread.category.name}` : "Forum",
			icon: "fa-comments",
			title: thread.title,
			subtitle: `by ${thread.author.username} · ${ago(thread.postedAt)}`,
			detail: snippet(thread.content) || null,
			image: safeImage(thread.author.avatarIconUrl),
			round: true,
		};
	}

	const result = await sendMessage("searchUsersByActivity", ref.username);
	if (!result.ok) return null;
	const wanted = ref.username.toLowerCase();
	const user = result.data.find(
		(entry) => entry.username.toLowerCase() === wanted,
	);
	if (!user) return null;
	return {
		url: ref.url,
		label: user.isStaff ? "Staff profile" : "Profile",
		icon: "fa-user",
		title: user.username,
		subtitle: user.lastSeenAt ? `Last seen ${ago(user.lastSeenAt)}` : "",
		detail: user.description ? snippet(user.description) || null : null,
		image: safeImage(user.thumbnailUrl),
		round: true,
	};
}

function loadEmbed(ref: LinkRef): Promise<EmbedData | null> {
	const key = ref.url.toLowerCase();
	const existing = embedCache.get(key);
	if (existing) return existing;
	const pending = fetchEmbed(ref)
		.catch(() => null)
		.then((data) => {
			if (!data) embedCache.delete(key);
			return data;
		});
	embedCache.set(key, pending);
	return pending;
}

function el<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	className: string,
	...children: (Node | string | null)[]
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	node.className = className;
	for (const child of children) if (child !== null) node.append(child);
	return node;
}

function renderCard(data: EmbedData): HTMLElement {
	const card = el("a", "kiln-pm-embed");
	card.href = data.url;
	card.target = "_blank";
	card.rel = "noopener noreferrer";

	const thumb = el(
		"div",
		`kiln-pm-embed-thumb${data.round ? " kiln-pm-embed-thumb--round" : ""}`,
	);
	if (data.image) {
		const img = document.createElement("img");
		img.src = data.image;
		img.alt = "";
		img.loading = "lazy";
		img.addEventListener("error", () => img.remove(), { once: true });
		thumb.append(img);
	}

	const icon = el("i", `fas ${data.icon}`);
	icon.setAttribute("aria-hidden", "true");

	card.append(
		thumb,
		el(
			"div",
			"kiln-pm-embed-info",
			el("div", "kiln-pm-embed-label", icon, ` ${data.label}`),
			el("div", "kiln-pm-embed-title", data.title),
			data.subtitle ? el("div", "kiln-pm-embed-sub", data.subtitle) : null,
			data.detail ? el("div", "kiln-pm-embed-detail", data.detail) : null,
		),
	);
	return card;
}

export function createLinkEmbeds(
	body: string,
	onChange: () => void,
): HTMLElement | null {
	if (!body) return null;
	const refs = parseLinks(body);
	if (refs.length === 0) return null;

	const container = el("div", "kiln-pm-embeds");
	const slots = refs.map(() => null as HTMLElement | null);
	refs.forEach((ref, index) => {
		void loadEmbed(ref).then((data) => {
			if (!data) return;
			slots[index] = renderCard(data);
			container.replaceChildren(
				...slots.filter((slot): slot is HTMLElement => slot !== null),
			);
			onChange();
		});
	});
	return container;
}
