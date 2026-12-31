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

import { Extension } from "@kiln/schemas";
import {
	POLYTORIA_CDN_URL,
	parseAssetId,
	resolveAudioUrl,
	resolveDecalUrl,
} from "@/utils/decal";
import { createLinkEmbeds } from "@/utils/linkEmbeds";
import { playMessageSound } from "@/utils/messageSound";
import { searchUnblockedUsers } from "@/utils/polytoriaBlocks";
import { syncMessagingOptIn } from "@/utils/privateMessagingOptIn";
import { _messagingUiState } from "@/utils/storage";
import {
	createKilnDisclosureBadge,
	getApiSession,
	getConfig,
	getKilnBan,
} from "@/utils/utilities";

type Conversation = Extension.DirectConversation;
type GroupConversation = Extension.GroupConversation;
type GroupInvite = Extension.GroupInvite;
type Message = Extension.DirectMessage | Extension.GroupMessage;
type DraftImage = { assetId: number; url: string };
type DraftAudio = { assetId: number; url: string };

const GARK_USER_ID = 48196;

type Thread = {
	userId: number;
	groupId: number | null;
	ownerId: number;
	members: Extension.GroupMember[];
	muted: boolean;
	mutedUserIds: number[];
	username: string;
	thumbnail: string | null;
	playing: Extension.DirectMessagesApi["data"]["playing"];
	blocked: boolean;
	unavailableReason: string | null;
	request: Extension.DirectMessagesApi["data"]["request"];
	messages: Message[];
	hasMore: boolean;
	loading: boolean;
};

type ThreadData = {
	messages: Message[];
	hasMore: boolean;
	blocked: boolean;
	request: Thread["request"];
	unavailableReason: string | null;
	playing: Thread["playing"];
	members: Extension.GroupMember[];
	muted: boolean;
	mutedUserIds: number[];
	ownerId: number;
	name: string | null;
};

type ThreadResult =
	| { ok: true; data: ThreadData }
	| { ok: false; message: string };

type Outgoing = {
	localId: number;
	partnerId: number;
	groupId: number | null;
	body: string;
	image: DraftImage | null;
	audio: DraftAudio | null;
	replyTo: Extension.MessageReply | null;
	createdAt: string;
	state: "sending" | "failed";
	error: string | null;
};

type Row = {
	key: string;
	senderId: number;
	senderName: string | null;
	body: string;
	imageAssetId: number | null;
	imageUrl: string | null;
	audioAssetId: number | null;
	audioUrl: string | null;
	createdAt: string;
	deleted: boolean;
	replyTo: Extension.MessageReply | null;
	status: Message["status"] | Outgoing["state"];
	error: string | null;
	message: Message | null;
	outgoing: Outgoing | null;
};

const REPORT_REASONS: Record<Extension.MessageReportReason, string> = {
	harassment: "Harassment or bullying",
	hate: "Hate speech",
	sexual: "Sexual content",
	threat: "Threats or self-harm",
	scam: "Scam or phishing",
	spam: "Spam",
	other: "Something else",
};

const STATUS_POLL_MS = 60_000;
const LIST_POLL_MS = 20_000;
const THREAD_POLL_MS = 8_000;
const ACTIVE_THREAD_POLL_MS = 3_000;
const ACTIVE_WINDOW_MS = 60_000;
const GROUP_WINDOW_MS = 5 * 60_000;
const COUNTER_THRESHOLD = 0.8;
const NEAR_BOTTOM_PX = 40;
const FLASH_MS = 5000;
const REPLY_PREVIEW_LENGTH = 200;
const EXPANDED_PARAM = "kiln-messages";
const EXPANDED_ATTRIBUTE = "data-kiln-pm-expanded";
const PAGE_CLASSES = ["container", "p-0", "p-md-2", "p-lg-3", "p-xl-4"];
const IMAGE_PREVIEW = "Sent an image";
const AUDIO_PREVIEW = "Sent audio";

function h<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	props: Partial<Record<string, string | boolean>> = {},
	...children: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
	const el = document.createElement(tag);
	for (const [key, value] of Object.entries(props)) {
		if (value === false || value === undefined) continue;
		if (key === "class") el.className = String(value);
		else el.setAttribute(key, value === true ? "" : String(value));
	}
	for (const child of children) {
		if (child === null || child === undefined || child === false) continue;
		el.append(child);
	}
	return el;
}

function icon(name: string): HTMLElement {
	return h("i", { class: `fas ${name}`, "aria-hidden": "true" });
}

function iconButton(name: string, label: string): HTMLButtonElement {
	return h(
		"button",
		{
			class: "kiln-pm-iconbtn",
			type: "button",
			title: label,
			"aria-label": label,
		},
		icon(name),
	);
}

function spinner(label: string): HTMLElement {
	return h(
		"div",
		{ class: "kiln-pm-empty", role: "status" },
		h("span", {
			class: "spinner-border spinner-border-sm",
			"aria-hidden": "true",
		}),
		label,
	);
}

function formatClock(date: Date): string {
	return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatDay(date: Date): string {
	const now = new Date();
	if (date.toDateString() === now.toDateString()) return "Today";
	const yesterday = new Date(now);
	yesterday.setDate(now.getDate() - 1);
	if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
	return date.toLocaleDateString([], {
		month: "short",
		day: "numeric",
		year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
	});
}

function formatListTime(iso: string): string {
	const date = new Date(iso);
	return date.toDateString() === new Date().toDateString()
		? formatClock(date)
		: formatDay(date);
}

function groupAvatar(size = 36): HTMLElement {
	return h(
		"div",
		{
			class: "kiln-pm-avatar kiln-pm-avatar--group",
			style: `width:${size}px;height:${size}px`,
			"aria-hidden": "true",
		},
		icon("fa-users"),
	);
}

function avatar(url: string | null, size = 36): HTMLImageElement {
	const img = h("img", {
		class: "kiln-pm-avatar",
		width: String(size),
		height: String(size),
		alt: "",
	});
	if (url) img.src = url;
	return img;
}

function isStuckToBottom(body: HTMLElement): boolean {
	return (
		body.scrollHeight - body.scrollTop - body.clientHeight < NEAR_BOTTOM_PX
	);
}

function messageImage(
	assetId: number | null,
	url: string | null,
	onLoad: () => void,
): HTMLElement | null {
	if (!url || !POLYTORIA_CDN_URL.test(url)) return null;
	const img = h("img", { src: url, alt: "Polytoria image", loading: "lazy" });
	img.addEventListener("load", onLoad, { once: true });
	img.addEventListener(
		"error",
		() => {
			img.replaceWith(
				h("div", { class: "kiln-pm-image-missing" }, "Image unavailable"),
			);
		},
		{ once: true },
	);
	if (assetId === null) return h("div", { class: "kiln-pm-image" }, img);
	return h(
		"a",
		{
			class: "kiln-pm-image",
			href: `https://polytoria.com/store/${assetId}`,
			target: "_blank",
			rel: "noopener noreferrer",
			title: "View on Polytoria",
		},
		img,
	);
}

function messageAudio(
	assetId: number | null,
	url: string | null,
): HTMLElement | null {
	if (!url || !POLYTORIA_CDN_URL.test(url)) return null;
	const player = h("audio", {
		controls: true,
		preload: "none",
		src: url,
	});
	const missing = () =>
		h("div", { class: "kiln-pm-image-missing" }, "Audio unavailable");
	player.addEventListener("error", () => player.replaceWith(missing()), {
		once: true,
	});
	const wrap = h("div", { class: "kiln-pm-audio" }, player);
	if (assetId !== null)
		wrap.append(
			h(
				"a",
				{
					href: `https://polytoria.com/store/${assetId}`,
					target: "_blank",
					rel: "noopener noreferrer",
					title: "View on Polytoria",
				},
				`Audio ${assetId}`,
			),
		);
	return wrap;
}

function attachUserSuggest(
	input: HTMLInputElement,
	suggestions: HTMLElement,
	onSubmit: () => void,
): void {
	suggestions.hidden = true;
	let matches: Extension.ActivitySearchApi["data"] = [];
	let activeIndex = -1;
	let requestId = 0;
	let debounceTimer: ReturnType<typeof setTimeout> | undefined;

	const hideSuggestions = () => {
		clearTimeout(debounceTimer);
		requestId++;
		suggestions.hidden = true;
		suggestions.replaceChildren();
		matches = [];
		activeIndex = -1;
	};
	const setActive = (index: number) => {
		activeIndex = index;
		const items = Array.from(suggestions.children);
		items.forEach((item, i) =>
			item.classList.toggle("kiln-pm-suggest-active", i === index),
		);
		items[index]?.scrollIntoView({ block: "nearest" });
	};
	const pick = (user: Extension.ActivitySearchApi["data"][number]) => {
		input.value = user.username;
		hideSuggestions();
		input.focus();
	};
	const renderSuggestions = () => {
		suggestions.replaceChildren();
		for (const user of matches) {
			const item = h("button", {
				class: "kiln-pm-suggest-item",
				type: "button",
			});
			if (user.thumbnailUrl) {
				const image = h("img", {
					src: user.thumbnailUrl,
					width: "24",
					height: "24",
				});
				image.addEventListener("error", () => image.remove());
				item.append(image);
			}
			item.append(h("span", {}, user.username));
			item.addEventListener("mousedown", (e) => {
				e.preventDefault();
				pick(user);
			});
			suggestions.append(item);
		}
		suggestions.hidden = false;
		setActive(0);
	};
	const search = async (query: string) => {
		const current = ++requestId;
		const result = await searchUnblockedUsers(query);
		if (current !== requestId) return;
		if (!result.ok || result.data.length === 0) {
			hideSuggestions();
			return;
		}
		matches = result.data.slice(0, 8);
		renderSuggestions();
	};

	input.addEventListener("input", () => {
		clearTimeout(debounceTimer);
		requestId++;
		const query = input.value.trim();
		if (query.length < 2) {
			hideSuggestions();
			return;
		}
		debounceTimer = setTimeout(() => search(query), 250);
	});
	input.addEventListener("keydown", (e) => {
		const open = !suggestions.hidden && matches.length > 0;
		if (open && e.key === "ArrowDown") {
			e.preventDefault();
			setActive((activeIndex + 1) % matches.length);
		} else if (open && e.key === "ArrowUp") {
			e.preventDefault();
			setActive((activeIndex - 1 + matches.length) % matches.length);
		} else if (open && e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			hideSuggestions();
		} else if (open && e.key === "Tab" && matches[activeIndex]) {
			e.preventDefault();
			pick(matches[activeIndex]);
		} else if (e.key === "Enter") {
			e.preventDefault();
			if (open && matches[activeIndex]) {
				pick(matches[activeIndex]);
			} else {
				hideSuggestions();
				onSubmit();
			}
		}
	});
	input.addEventListener("blur", hideSuggestions);
}

function keepMenuInside(
	menu: HTMLElement,
	toggle: HTMLElement,
	container: HTMLElement,
): void {
	const gap = 4;
	const bounds = container.getBoundingClientRect();
	const anchor = toggle.getBoundingClientRect();
	let rect = menu.getBoundingClientRect();
	if (
		rect.bottom > bounds.bottom - gap &&
		anchor.top - bounds.top > bounds.bottom - anchor.bottom
	) {
		menu.classList.add("kiln-pm-menu-up");
		rect = menu.getBoundingClientRect();
	}
	const shift = (start: number, end: number, min: number, max: number) =>
		Math.max(min + gap - start, Math.min(0, max - gap - end));
	const x = shift(rect.left, rect.right, bounds.left, bounds.right);
	const y = shift(rect.top, rect.bottom, bounds.top, bounds.bottom);
	menu.style.translate = `${x}px ${y}px`;
}

class MessagingWidget {
	private readonly host: HTMLElement;
	private open = false;
	private expanded = false;
	private hiddenSiblings: { el: HTMLElement; display: string }[] = [];
	private sideEl: HTMLElement | null = null;
	private modal: HTMLElement | null = null;
	private dismissModal: (() => void) | null = null;
	private view: "list" | "thread" | "report" = "list";
	private unread = 0;
	private canMessage = true;
	private conversations: Conversation[] = [];
	private requests: Conversation[] = [];
	private requestCount = 0;
	private groups: GroupConversation[] = [];
	private groupInvites: GroupInvite[] = [];
	private inviteCount = 0;
	private knownGroups = new Map<number, string>();
	private conversationsLoaded = false;
	private thread: Thread | null = null;
	private reporting: Message | null = null;
	private knownNames = new Map<number, string>();
	private pollTimer: ReturnType<typeof setTimeout> | undefined;
	private draft = "";
	private draftImage: DraftImage | null = null;
	private draftAudio: DraftAudio | null = null;
	private draftReply: Extension.MessageReply | null = null;
	private closeMenu: (() => void) | null = null;
	private pickerOpen = false;
	private pickerKind: "image" | "audio" = "image";
	private confirmingBlock = false;
	private persistChain: Promise<unknown> = Promise.resolve();
	private draftTimer: ReturnType<typeof setTimeout> | undefined;
	private outbox: Outgoing[] = [];
	private sendChain: Promise<unknown> = Promise.resolve();
	private nextLocalId = 1;
	private sendVersion = 0;
	private lastActivity = 0;
	private stuckToBottom = true;
	private focusComposerOnRender = false;
	private animatePanel = false;
	private rowCache = new Map<string, { signature: string; el: HTMLElement }>();

	constructor(
		private readonly userId: number,
		private readonly showDisclosures: boolean,
		private readonly limits: Extension.ExtensionConfig["limits"],
		private readonly alwaysExpanded: boolean,
		private readonly soundAssetId: number,
	) {
		this.host = h("div", { id: "kiln-private-messaging", class: "kiln-pm" });

		for (const type of ["keydown", "keyup", "keypress"] as const)
			this.host.addEventListener(type, (e) => {
				e.stopPropagation();
				if (type === "keydown" && (e as KeyboardEvent).key === "Escape")
					this.close();
			});
	}

	async start(): Promise<boolean> {
		if (!(await this.refreshStatus())) return false;
		document.body.append(this.host);
		const linked = new URLSearchParams(location.search).has(EXPANDED_PARAM);
		if (!linked && this.opensExpanded()) this.render();
		else await this.restore();
		if (linked) {
			if (!this.open) await this.openPanel();
			this.expand(false);
		}
		this.schedulePoll();
		void this.checkForSound();
		document.addEventListener("visibilitychange", () => {
			if (document.visibilityState === "visible") this.schedulePoll(0);
		});
		return true;
	}

	private persist(): void {
		clearTimeout(this.draftTimer);
		const inThread = this.open && this.thread !== null && this.view !== "list";
		const inGroup = inThread && this.thread!.groupId !== null;
		const state = {
			open: this.open,
			partnerId: inThread && !inGroup ? this.thread!.userId : null,
			partnerName: inThread && !inGroup ? this.thread!.username : null,
			groupId: inGroup ? this.thread!.groupId : null,
			groupName: inGroup ? this.thread!.username : null,
			draft: inThread ? this.draft : "",
			draftImage: inThread ? this.draftImage : null,
			draftAudio: inThread ? this.draftAudio : null,
			draftReply: inThread ? this.draftReply : null,
		};
		this.persistChain = this.persistChain
			.then(() => _messagingUiState.getValue())
			.then((all) =>
				_messagingUiState.setValue({ ...all, [this.userId]: state }),
			)
			.catch(() => {});
	}

	private persistSoon(): void {
		clearTimeout(this.draftTimer);
		this.draftTimer = setTimeout(() => this.persist(), 400);
	}

	private async restore(): Promise<void> {
		const state = (await _messagingUiState.getValue())[this.userId];
		if (!state?.open) {
			this.render();
			return;
		}

		this.open = true;
		this.view = "list";
		const restoreGroupId = state.groupId ?? null;
		if (state.partnerId !== null || restoreGroupId !== null) {
			if (state.partnerId !== null && state.partnerName)
				this.knownNames.set(state.partnerId, state.partnerName);
			if (restoreGroupId !== null && state.groupName)
				this.knownGroups.set(restoreGroupId, state.groupName);
			this.draft = state.draft;
			this.draftImage =
				state.draftImage && POLYTORIA_CDN_URL.test(state.draftImage.url)
					? state.draftImage
					: null;
			this.draftAudio =
				state.draftAudio && POLYTORIA_CDN_URL.test(state.draftAudio.url)
					? state.draftAudio
					: null;
			this.draftReply = state.draftReply ?? null;
			void this.loadConversations();
			if (restoreGroupId !== null) await this.openGroup(restoreGroupId, false);
			else if (state.partnerId !== null)
				await this.openThread(state.partnerId, false);
			if (this.thread) return;
			this.draft = "";
			this.draftImage = null;
			this.draftAudio = null;
			this.draftReply = null;
		}
		this.renderPanel();
		await this.loadConversations();
		if (this.open && this.view === "list") this.renderPanel();
	}

	private pollInterval(): number {
		if (!this.open) return STATUS_POLL_MS;
		if (this.view !== "thread") return LIST_POLL_MS;
		return Date.now() - this.lastActivity < ACTIVE_WINDOW_MS
			? ACTIVE_THREAD_POLL_MS
			: THREAD_POLL_MS;
	}

	private schedulePoll(delay?: number): void {
		clearTimeout(this.pollTimer);
		this.pollTimer = setTimeout(async () => {
			if (document.visibilityState === "visible") await this.poll();
			await this.checkForSound();
			this.schedulePoll();
		}, delay ?? this.pollInterval());
	}

	private async poll(): Promise<void> {
		if (!this.open) {
			await this.refreshStatus();
			this.renderLauncher();
			return;
		}
		if (this.expanded && this.view !== "list") {
			await this.loadConversations();
			const items = this.host.querySelector<HTMLElement>(".kiln-pm-convos");
			if (this.expanded && items) this.fillConversations(items);
		}
		if (this.view === "list") {
			await this.loadConversations();
			const items = this.host.querySelector<HTMLElement>(".kiln-pm-convos");
			if (this.view === "list" && this.open && items)
				this.fillConversations(items);
		} else if (this.view === "thread" && this.thread && !this.thread.loading) {
			const { changed, chromeChanged } = await this.refreshThread();
			if (this.view !== "thread") return;
			if (chromeChanged) this.renderPanel();
			else if (changed) this.updateMessages();
		}
	}

	private canPlaySound(): boolean {
		return this.soundAssetId > 0 && navigator.userActivation.hasBeenActive;
	}

	private async checkForSound(): Promise<void> {
		if (!this.canPlaySound()) return;
		const result = await sendMessage("getState", this.userId);
		if (!result.ok) return;
		const status = result.data.data.messaging;
		await this.announce(status.latestMessageId, status.latestGroupMessageId);
	}

	private async announce(direct: number, group: number): Promise<void> {
		if (!this.canPlaySound()) return;
		const claimed = await sendMessage("claimMessageSound", {
			userId: this.userId,
			direct,
			group,
		});
		if (claimed) await playMessageSound(this.soundAssetId);
	}

	private async refreshStatus(): Promise<boolean> {
		const result = await sendMessage("getState", this.userId);
		if (!result.ok) return false;
		const status = result.data.data.messaging;
		this.unread = status.unread + status.groupUnread;
		this.canMessage = status.canMessage;
		this.requestCount = status.requests;
		this.inviteCount = status.groupInvites;
		return true;
	}

	private async loadConversations(): Promise<void> {
		const [result, requests, groups, invites] = await Promise.all([
			sendMessage("getDirectConversations", this.userId),
			sendMessage("getDirectRequests", this.userId),
			sendMessage("getGroupConversations", this.userId),
			sendMessage("getGroupInvites", this.userId),
		]);
		if (!result.ok) return;
		this.conversations = result.data.data;
		if (groups.ok) this.groups = groups.data.data;
		if (invites.ok) {
			this.groupInvites = invites.data.data;
			this.inviteCount = this.groupInvites.length;
		}
		this.conversationsLoaded = true;
		this.unread =
			this.conversations.reduce((sum, c) => sum + c.unread, 0) +
			this.groups.reduce((sum, g) => sum + g.unread, 0);
		for (const g of this.groups) this.knownGroups.set(g.id, g.name);
		if (requests.ok) {
			this.requests = requests.data.data;
			this.requestCount = this.requests.length;
		}
		for (const c of [...this.conversations, ...this.requests])
			this.knownNames.set(c.userId, c.username);
	}

	private async openThread(partnerId: number, focus: boolean): Promise<void> {
		const known = [...this.conversations, ...this.requests].find(
			(c) => c.userId === partnerId,
		);
		this.thread = {
			userId: partnerId,
			groupId: null,
			ownerId: 0,
			members: [],
			muted: false,
			mutedUserIds: [],
			username: known?.username ?? this.knownNames.get(partnerId) ?? "Messages",
			thumbnail: known?.thumbnail ?? null,
			playing: null,
			blocked: known?.blocked ?? false,
			unavailableReason: null,
			request: null,
			messages: [],
			hasMore: false,
			loading: true,
		};
		const pending = this.thread;
		if (focus) this.draftReply = null;
		this.view = "thread";
		this.stuckToBottom = true;
		this.pickerOpen = false;
		this.confirmingBlock = false;
		this.focusComposerOnRender = focus;
		this.rowCache.clear();
		this.render();

		const result = await sendMessage("getDirectMessages", {
			userId: this.userId,
			partnerId,
		});
		if (this.thread !== pending) return;
		if (!result.ok) {
			this.thread = null;
			this.view = "list";
			this.renderPanel();
			this.flash(result.message);
			this.persist();
			this.schedulePoll();
			return;
		}

		const data = result.data.data;
		const knownName = this.knownNames.get(partnerId);
		this.thread = {
			...data,
			groupId: null,
			ownerId: 0,
			members: [],
			muted: false,
			mutedUserIds: [],
			loading: false,
			username:
				data.username.startsWith("User ") && knownName
					? knownName
					: data.username,
		};
		this.render();
		this.schedulePoll();
		this.markRead(partnerId);
		this.persist();
	}

	private async openGroup(groupId: number, focus: boolean): Promise<void> {
		const known = this.groups.find((g) => g.id === groupId);
		this.thread = {
			userId: 0,
			groupId,
			ownerId: 0,
			members: [],
			muted: false,
			mutedUserIds: [],
			username: known?.name ?? this.knownGroups.get(groupId) ?? "Group chat",
			thumbnail: null,
			playing: null,
			blocked: false,
			unavailableReason: null,
			request: null,
			messages: [],
			hasMore: false,
			loading: true,
		};
		const pending = this.thread;
		if (focus) this.draftReply = null;
		this.view = "thread";
		this.stuckToBottom = true;
		this.pickerOpen = false;
		this.confirmingBlock = false;
		this.focusComposerOnRender = focus;
		this.rowCache.clear();
		this.render();

		const result = await this.fetchThread(pending);
		if (this.thread !== pending) return;
		if (!result.ok) {
			this.thread = null;
			this.view = "list";
			this.renderPanel();
			this.flash(result.message);
			this.persist();
			this.schedulePoll();
			return;
		}

		const data = result.data;
		this.thread = {
			...pending,
			messages: data.messages,
			hasMore: data.hasMore,
			members: data.members,
			muted: data.muted,
			mutedUserIds: data.mutedUserIds,
			ownerId: data.ownerId,
			unavailableReason: data.unavailableReason,
			username: data.name ?? pending.username,
			loading: false,
		};
		this.knownGroups.set(groupId, this.thread.username);
		this.render();
		this.schedulePoll();
		this.markGroupRead(groupId);
		this.persist();
	}

	private markGroupRead(groupId: number): void {
		const convo = this.groups.find((g) => g.id === groupId);
		if (convo?.unread) {
			this.unread = Math.max(0, this.unread - convo.unread);
			convo.unread = 0;
		}
		sendMessage("markGroupConversationRead", {
			userId: this.userId,
			groupId,
		}).then(() => this.renderLauncher());
	}

	private async fetchThread(
		thread: Thread,
		before?: number,
	): Promise<ThreadResult> {
		if (thread.groupId !== null) {
			const result = await sendMessage("getGroupChat", {
				userId: this.userId,
				groupId: thread.groupId,
				before,
			});
			if (!result.ok) return { ok: false, message: result.message };
			const data = result.data.data;
			return {
				ok: true,
				data: {
					messages: data.messages,
					hasMore: data.hasMore,
					blocked: false,
					request: null,
					unavailableReason: data.unavailableReason,
					playing: null,
					members: data.members,
					muted: data.muted,
					mutedUserIds: data.mutedUserIds,
					ownerId: data.ownerId,
					name: data.name,
				},
			};
		}
		const result = await sendMessage("getDirectMessages", {
			userId: this.userId,
			partnerId: thread.userId,
			before,
		});
		if (!result.ok) return { ok: false, message: result.message };
		const data = result.data.data;
		return {
			ok: true,
			data: {
				messages: data.messages,
				hasMore: data.hasMore,
				blocked: data.blocked,
				request: data.request,
				unavailableReason: data.unavailableReason,
				playing: data.playing,
				members: [],
				muted: false,
				mutedUserIds: [],
				ownerId: 0,
				name: null,
			},
		};
	}

	private ownsOutgoing(item: Outgoing, thread: Thread): boolean {
		return thread.groupId !== null
			? item.groupId === thread.groupId
			: item.groupId === null && item.partnerId === thread.userId;
	}

	private messageLimit(): number {
		return this.thread?.groupId != null
			? this.limits.maxGroupMessageLength
			: this.limits.maxDirectMessageLength;
	}

	private markRead(partnerId: number): void {
		const convo = this.conversations.find((c) => c.userId === partnerId);
		if (convo?.unread) {
			this.unread = Math.max(0, this.unread - convo.unread);
			convo.unread = 0;
		}
		sendMessage("markDirectConversationRead", {
			userId: this.userId,
			partnerId,
		}).then(() => this.renderLauncher());
	}

	private async refreshThread(): Promise<{
		changed: boolean;
		chromeChanged: boolean;
	}> {
		const none = { changed: false, chromeChanged: false };
		const thread = this.thread;
		if (!thread) return none;
		const version = this.sendVersion;
		const result = await this.fetchThread(thread);
		if (
			!result.ok ||
			this.thread !== thread ||
			version !== this.sendVersion ||
			this.outbox.some(
				(o) => this.ownsOutgoing(o, thread) && o.state === "sending",
			)
		)
			return none;

		const data = result.data;
		const latest = data.messages;
		const known = new Map(thread.messages.map((m) => [m.id, m]));
		let changed = latest.length > 0 && !known.has(latest[latest.length - 1].id);
		for (const m of latest) {
			const existing = known.get(m.id);
			if (
				existing &&
				(existing.status !== m.status ||
					existing.deleted !== m.deleted ||
					existing.replyTo?.preview !== m.replyTo?.preview)
			)
				changed = true;
			known.set(m.id, m);
		}
		const visibleIds = new Set(latest.map((m) => m.id));
		const oldestLatest = latest[0]?.id ?? Infinity;
		for (const [id] of known)
			if (id >= oldestLatest && !visibleIds.has(id)) {
				known.delete(id);
				changed = true;
			}

		const incoming = Math.max(
			0,
			...latest
				.filter(
					(m) =>
						m.senderId !== this.userId &&
						!data.mutedUserIds.includes(m.senderId) &&
						!thread.messages.some((old) => old.id === m.id),
				)
				.map((m) => m.id),
		);
		if (incoming > 0 && !data.muted)
			void this.announce(
				thread.groupId === null ? incoming : 0,
				thread.groupId === null ? 0 : incoming,
			);

		thread.messages = [...known.values()].sort((a, b) => a.id - b.id);
		const groupKey = (t: {
			ownerId: number;
			members: Thread["members"];
			muted: boolean;
		}) => JSON.stringify([t.ownerId, t.members, t.muted]);
		const chromeChanged =
			thread.blocked !== data.blocked ||
			thread.request !== data.request ||
			thread.unavailableReason !== data.unavailableReason ||
			thread.playing?.serverId !== data.playing?.serverId ||
			(thread.groupId !== null &&
				(groupKey(thread) !== groupKey(data) ||
					(data.name !== null && data.name !== thread.username)));
		thread.playing = data.playing;
		thread.request = data.request;
		thread.blocked = data.blocked;
		thread.unavailableReason = data.unavailableReason;
		if (thread.groupId !== null) {
			thread.members = data.members;
			thread.muted = data.muted;
			thread.mutedUserIds = data.mutedUserIds;
			thread.ownerId = data.ownerId;
			if (data.name) thread.username = data.name;
		}
		if (changed) {
			this.lastActivity = Date.now();
			if (thread.groupId !== null) this.markGroupRead(thread.groupId);
			else this.markRead(thread.userId);
		}
		return { changed, chromeChanged };
	}

	private async loadOlder(button: HTMLButtonElement): Promise<void> {
		const thread = this.thread;
		if (!thread || thread.messages.length === 0) return;
		button.disabled = true;
		const result = await this.fetchThread(thread, thread.messages[0].id);
		if (this.thread !== thread) return;
		if (!result.ok) {
			button.disabled = false;
			this.flash(result.message);
			return;
		}
		thread.messages = [...result.data.messages, ...thread.messages];
		thread.hasMore = result.data.hasMore;

		const list = this.host.querySelector<HTMLElement>(".kiln-pm-thread");
		const body = this.host.querySelector<HTMLElement>(".kiln-pm-body");
		if (!list || !body) return;
		const previousHeight = body.scrollHeight;
		const previousTop = body.scrollTop;
		this.fillMessages(list);
		body.scrollTop = previousTop + body.scrollHeight - previousHeight;
	}

	private async resolveUser(
		username: string,
	): Promise<{ id: number; name: string } | string> {
		const name = username.trim();
		if (!name) return "Enter a username";
		let targetId: number | null = null;
		let targetName = name;
		const found = await sendMessage("findUserByUsername", name);
		if (found.ok) {
			targetId = found.data;
		} else {
			const search = await sendMessage("searchUsersByActivity", name);
			const match = search.ok
				? search.data.find(
						(u) => u.username.toLowerCase() === name.toLowerCase(),
					)
				: undefined;
			if (match) {
				targetId = match.userId;
				targetName = match.username;
			}
		}
		if (targetId === null) return "Couldn't find that user";
		return { id: targetId, name: targetName };
	}

	private async startConversation(username: string): Promise<string | null> {
		const user = await this.resolveUser(username);
		if (typeof user === "string") return user;
		if (user.id === this.userId) return "You can't message yourself";
		this.knownNames.set(user.id, user.name);
		await this.openThread(user.id, true);
		return null;
	}

	private queueMessage(
		body: string,
		image: DraftImage | null,
		audio: DraftAudio | null,
		replyTo: Extension.MessageReply | null,
	): void {
		const thread = this.thread;
		if (!thread) return;
		this.enqueue({
			localId: this.nextLocalId++,
			partnerId: thread.userId,
			groupId: thread.groupId,
			body,
			image,
			audio,
			replyTo,
			createdAt: new Date().toISOString(),
			state: "sending",
			error: null,
		});
	}

	private enqueue(item: Outgoing): void {
		this.outbox.push(item);
		this.sendVersion++;
		this.lastActivity = Date.now();
		this.stuckToBottom = true;
		this.updateMessages();
		this.schedulePoll();
		this.sendChain = this.sendChain.then(() => this.deliver(item));
	}

	private async deliver(item: Outgoing): Promise<void> {
		const attempt = async () => {
			try {
				return item.groupId !== null
					? await sendMessage("sendGroupMessage", {
							userId: this.userId,
							groupId: item.groupId,
							body: item.body,
							imageAssetId: item.image?.assetId,
							audioAssetId: item.audio?.assetId,
							replyToId: item.replyTo?.id,
						})
					: await sendMessage("sendDirectMessage", {
							userId: this.userId,
							recipientId: item.partnerId,
							body: item.body,
							imageAssetId: item.image?.assetId,
							audioAssetId: item.audio?.assetId,
							replyToId: item.replyTo?.id,
						});
			} catch (err: unknown) {
				return {
					ok: false as const,
					message: err instanceof Error ? err.message : "Couldn't send message",
				};
			}
		};

		let result = await attempt();
		if (!result.ok && result.message === MESSAGING_NOT_ENABLED) {
			if (await syncMessagingOptIn(this.userId, true, true))
				result = await attempt();
		}

		this.sendVersion++;
		if (result.ok) {
			this.outbox = this.outbox.filter((o) => o !== item);
			if (this.thread && this.ownsOutgoing(item, this.thread)) {
				const sent: Message = result.data.data;
				this.thread.messages = [
					...this.thread.messages.filter((m) => m.id !== sent.id),
					sent,
				].sort((a, b) => a.id - b.id);
			}
		} else {
			item.state = "failed";
			item.error = result.message;
		}
		this.renderLauncher();
		if (this.open && this.view === "thread") this.updateMessages();
		else if (this.open && this.view === "list") {
			await this.loadConversations();
			if (this.open && this.view === "list") this.renderPanel();
		}
	}

	private retry(item: Outgoing): void {
		this.outbox = this.outbox.filter((o) => o !== item);
		item.state = "sending";
		item.error = null;
		item.createdAt = new Date().toISOString();
		this.enqueue(item);
	}

	private discard(item: Outgoing): void {
		this.outbox = this.outbox.filter((o) => o !== item);
		this.renderLauncher();
		this.updateMessages();
	}

	private async setBlocked(next: boolean): Promise<string | null> {
		const thread = this.thread;
		if (!thread) return null;
		const result = await sendMessage("setDirectMessageBlock", {
			userId: this.userId,
			partnerId: thread.userId,
			blocked: next,
		});
		if (this.thread !== thread) return null;
		if (!result.ok) {
			if (!this.modal) this.flash(result.message);
			return result.message;
		}
		thread.blocked = next;
		this.confirmingBlock = false;
		this.renderPanel();
		return null;
	}

	private async setGroupMuted(muted: boolean): Promise<void> {
		const thread = this.thread;
		if (!thread || thread.groupId === null) return;
		const result = await sendMessage("setGroupMuted", {
			userId: this.userId,
			groupId: thread.groupId,
			muted,
		});
		if (result.ok) {
			this.sendVersion++;
			thread.muted = muted;
			const convo = this.groups.find((g) => g.id === thread.groupId);
			if (convo) convo.muted = muted;
		}
		if (this.thread !== thread || this.view !== "thread") return;
		this.renderPanel();
		if (!result.ok) this.flash(result.message);
	}

	private async setMemberMuted(
		memberId: number,
		muted: boolean,
	): Promise<void> {
		const thread = this.thread;
		if (!thread || thread.groupId === null) return;
		const result = await sendMessage("setGroupMemberMuted", {
			userId: this.userId,
			groupId: thread.groupId,
			memberId,
			muted,
		});
		if (!result.ok) {
			if (this.thread === thread) this.flash(result.message);
			return;
		}
		this.sendVersion++;
		thread.mutedUserIds = thread.mutedUserIds.filter((id) => id !== memberId);
		if (muted) thread.mutedUserIds.push(memberId);
	}

	private flash(message: string): void {
		this.host.querySelector(".kiln-pm-flash")?.remove();
		const note = h("div", { class: "kiln-pm-flash", role: "alert" }, message);
		this.host.querySelector(".kiln-pm-panel")?.append(note);
		setTimeout(() => note.remove(), FLASH_MS);
	}

	private toggle(): void {
		if (this.open) this.close();
		else if (this.opensExpanded()) void this.openExpanded();
		else void this.openPanel();
	}

	private opensExpanded(): boolean {
		return (
			this.alwaysExpanded && document.getElementById("main-content") !== null
		);
	}

	private async openExpanded(): Promise<void> {
		const state = (await _messagingUiState.getValue())[this.userId];
		const opened = state?.open ? this.restore() : this.openPanel();
		this.open = true;
		this.expand();
		await opened;
		this.schedulePoll();
	}

	private async openPanel(): Promise<void> {
		this.open = true;
		this.view = "list";
		this.render();
		this.persist();
		await this.loadConversations();
		if (this.open && this.view === "list") this.renderPanel();
		this.schedulePoll();
	}

	private expand(updateUrl = true): void {
		const main = document.getElementById("main-content");
		if (!main || this.expanded) return;
		this.hiddenSiblings = (Array.from(main.children) as HTMLElement[])
			.filter((child) => child !== this.host && !child.matches("nav, .navbar"))
			.map((el) => ({ el, display: el.style.display }));
		for (const { el } of this.hiddenSiblings) el.style.display = "none";
		main.append(this.host);
		this.host.classList.add("kiln-pm--expanded", ...PAGE_CLASSES);
		this.expanded = true;
		document.documentElement.setAttribute(EXPANDED_ATTRIBUTE, "");
		this.sideEl = null;
		if (updateUrl) {
			const params = new URLSearchParams(location.search);
			params.set(EXPANDED_PARAM, "");
			history.pushState(null, "", `${location.pathname}?${params}`);
		}
		this.renderPanel();
	}

	private collapse(): void {
		if (!this.expanded) return;
		this.closeModal();
		this.expanded = false;
		document.documentElement.removeAttribute(EXPANDED_ATTRIBUTE);
		for (const { el, display } of this.hiddenSiblings)
			el.style.display = display;
		this.hiddenSiblings = [];
		this.host.classList.remove("kiln-pm--expanded", ...PAGE_CLASSES);
		this.sideEl = null;
		document.body.append(this.host);
		const params = new URLSearchParams(location.search);
		if (params.has(EXPANDED_PARAM)) {
			params.delete(EXPANDED_PARAM);
			const query = params.toString();
			history.pushState(
				null,
				"",
				`${location.pathname}${query ? `?${query}` : ""}`,
			);
		}
		if (this.open) this.renderPanel();
	}

	private close(): void {
		if (!this.open) return;
		this.collapse();
		this.open = false;
		this.thread = null;
		this.reporting = null;
		this.draft = "";
		this.draftImage = null;
		this.draftAudio = null;
		this.draftReply = null;
		this.pickerOpen = false;
		this.confirmingBlock = false;
		this.view = "list";
		this.render();
		this.persist();
		this.schedulePoll();
	}

	private back(): void {
		this.thread = null;
		this.reporting = null;
		this.draft = "";
		this.draftImage = null;
		this.draftAudio = null;
		this.draftReply = null;
		this.pickerOpen = false;
		this.confirmingBlock = false;
		this.view = "list";
		this.openPanel();
	}

	private render(): void {
		if (this.open) this.renderPanel();
		else this.renderLauncher();
	}

	private renderLauncher(): void {
		if (this.open) return;
		const failed = this.outbox.some((o) => o.state === "failed");
		const launcher = h(
			"button",
			{
				class: "btn btn-primary kiln-pm-launcher",
				type: "button",
				"aria-label": "Open Kiln messages",
			},
			icon("fa-comments me-1"),
			h("span", {}, "Messages"),
			failed && icon("fa-circle-exclamation"),
			this.unread + this.requestCount + this.inviteCount > 0 &&
				h(
					"span",
					{ class: "kiln-pm-count" },
					this.unread + this.requestCount + this.inviteCount > 99
						? "99+"
						: String(this.unread + this.requestCount + this.inviteCount),
				),
		);
		launcher.addEventListener("click", () => {
			this.animatePanel = true;
			this.toggle();
		});
		this.host.replaceChildren(launcher);
	}

	private renderHeader(): HTMLElement {
		const thread = this.view === "list" ? null : this.thread;
		const header = h("div", { class: "kiln-pm-header" });

		if (this.view !== "list") {
			const backBtn = iconButton("fa-chevron-left", "Back");
			if (this.expanded && this.view === "thread")
				backBtn.classList.add("kiln-pm-hide-wide");
			backBtn.addEventListener("click", () => {
				if (this.view === "report") {
					this.reporting = null;
					this.view = "thread";
					this.renderPanel();
					this.schedulePoll();
				} else this.back();
			});
			header.append(backBtn);
		}

		if (this.view === "thread" && thread && thread.groupId !== null) {
			const title = h(
				"button",
				{
					class: "kiln-pm-title kiln-pm-title--button",
					type: "button",
					title: "View members",
				},
				thread.username,
			);
			title.addEventListener("click", () => this.openMembersModal());
			header.append(groupAvatar(30), title);
		} else if (this.view === "thread" && thread) {
			header.append(
				avatar(thread.thumbnail, 30),
				h(
					"a",
					{
						class: "kiln-pm-title",
						href: `/users/${thread.userId}`,
						title: "View profile",
					},
					thread.username,
				),
			);
		} else {
			header.append(
				h(
					"div",
					{ class: "kiln-pm-title" },
					this.view === "report" ? "Report message" : "Messages",
				),
			);
		}

		if (this.showDisclosures) header.append(createKilnDisclosureBadge());

		if (
			this.view === "thread" &&
			thread &&
			!thread.loading &&
			thread.groupId !== null
		) {
			const membersBtn = iconButton(
				"fa-users",
				`Members (${thread.members.filter((m) => m.status === "active").length})`,
			);
			membersBtn.addEventListener("click", () => this.openMembersModal());
			const muteBtn = iconButton(
				thread.muted ? "fa-bell-slash" : "fa-bell",
				thread.muted ? "Unmute group chat" : "Mute group chat",
			);
			muteBtn.classList.toggle("kiln-pm-iconbtn--active", thread.muted);
			muteBtn.addEventListener("click", () => {
				muteBtn.disabled = true;
				void this.setGroupMuted(!thread.muted);
			});
			header.append(muteBtn, membersBtn);
		} else if (this.view === "thread" && thread && !thread.loading) {
			const blockBtn = iconButton(
				"fa-ban",
				thread.blocked
					? `Unblock ${thread.username}`
					: `Block ${thread.username}`,
			);
			blockBtn.classList.toggle("kiln-pm-iconbtn--active", thread.blocked);
			blockBtn.addEventListener("click", () => {
				if (thread.blocked) {
					this.setBlocked(false);
					return;
				}
				if (this.expanded) {
					this.openBlockModal();
					return;
				}
				this.confirmingBlock = !this.confirmingBlock;
				this.renderPanel();
			});
			header.append(blockBtn);
		}

		if (this.expanded) return header;

		if (document.getElementById("main-content")) {
			const expandBtn = iconButton(
				this.expanded ? "fa-compress" : "fa-expand",
				this.expanded ? "Collapse" : "Expand",
			);
			expandBtn.addEventListener("click", () =>
				this.expanded ? this.collapse() : this.expand(),
			);
			header.append(expandBtn);
		}

		const closeBtn = iconButton("fa-xmark", "Close");
		closeBtn.addEventListener("click", () => this.close());
		header.append(closeBtn);
		return header;
	}

	private renderPlaying(): HTMLElement | null {
		const thread = this.thread;
		if (this.view !== "thread" || !thread || thread.loading || !thread.playing)
			return null;
		const { placeId, name } = thread.playing;
		return h(
			"div",
			{ class: "kiln-pm-playing" },
			icon("fa-gamepad"),
			h(
				"div",
				{ class: "kiln-pm-playing-text" },
				h(
					"div",
					{ class: "kiln-pm-playing-label" },
					`${thread.username} is playing...`,
				),
				h("div", { class: "kiln-pm-playing-name" }, name),
			),

			h(
				"a",
				{
					class: "btn btn-sm btn-success",
					href: `/places/${placeId}`,
				},
				"Join",
			),
		);
	}

	private renderBotNotice(): HTMLElement | null {
		const thread = this.thread;
		if (
			this.view !== "thread" ||
			!thread ||
			thread.loading ||
			thread.groupId !== null ||
			thread.userId !== GARK_USER_ID
		)
			return null;
		return h(
			"div",
			{ class: "kiln-pm-playing" },
			icon("fa-robot"),
			h(
				"div",
				{ class: "kiln-pm-playing-text" },
				h("div", { class: "kiln-pm-playing-label" }, "AI bot"),
				h(
					"div",
					{ class: "kiln-pm-bot-text" },
					`${thread.username} is an AI bot. Check any info it gives you before trusting it.`,
				),
			),
		);
	}

	private renderBlockConfirm(): HTMLElement | null {
		const thread = this.thread;
		if (!this.confirmingBlock || !thread || this.view !== "thread") return null;
		const cancel = h(
			"button",
			{ class: "btn btn-sm btn-secondary", type: "button" },
			"Cancel",
		);
		cancel.addEventListener("click", () => {
			this.confirmingBlock = false;
			this.renderPanel();
		});
		const confirm = h(
			"button",
			{ class: "btn btn-sm btn-danger", type: "button" },
			"Block",
		);
		confirm.addEventListener("click", () => {
			confirm.disabled = true;
			this.setBlocked(true);
		});
		return h(
			"div",
			{ class: "kiln-pm-confirm", role: "alert" },
			`Block ${thread.username}? Neither of you will be able to send messages to the other.`,
			h("div", { class: "d-flex justify-content-end gap-2" }, cancel, confirm),
		);
	}

	private renderPanel(): void {
		const previousBody = this.host.querySelector<HTMLElement>(".kiln-pm-body");
		const previousTop = previousBody?.scrollTop ?? 0;
		const composerHadFocus =
			document.activeElement?.closest(".kiln-pm-composer") != null;

		const body = h("div", { class: "kiln-pm-body" });
		const showHeader = !(this.expanded && this.view === "list");
		const panel = h(
			"div",
			{
				class: `kiln-pm-panel${this.animatePanel ? " kiln-pm-panel--enter" : ""}`,
				role: this.expanded ? "region" : "dialog",
				"aria-label": "Kiln messages",
			},
			showHeader && this.renderHeader(),
			this.renderPlaying(),
			this.renderBotNotice(),
			this.renderBlockConfirm(),
			body,
		);
		this.animatePanel = false;

		if (this.expanded) {
			if (this.view === "list")
				body.append(
					h(
						"div",
						{ class: "kiln-pm-empty kiln-pm-placeholder" },
						"Select a conversation, or enter a username to start a new one.",
					),
				);
			else if (this.view === "thread") this.renderThread(body, panel);
			else this.renderReport(body);
		} else if (this.view === "list") {
			this.renderList(body);
			panel.append(this.renderFooter());
		} else if (this.view === "thread") this.renderThread(body, panel);
		else this.renderReport(body);

		if (this.expanded) this.mountExpanded(panel);
		else this.host.replaceChildren(panel);

		if (this.view === "thread") {
			body.addEventListener("scroll", () => {
				this.stuckToBottom = isStuckToBottom(body);
			});
			body.scrollTop = this.stuckToBottom ? body.scrollHeight : previousTop;
			if (this.focusComposerOnRender || composerHadFocus)
				this.host.querySelector<HTMLTextAreaElement>("textarea")?.focus();
			if (this.thread && !this.thread.loading)
				this.focusComposerOnRender = false;
		} else {
			body.scrollTop = previousTop;
		}
	}

	private renderFooter(): HTMLElement {
		return h(
			"div",
			{ class: "kiln-pm-footer" },
			"Messaging is a Kiln feature",
			" · ",
			h(
				"a",
				{
					href: "https://kiln.indexx.dev/privacy",
					target: "_blank",
					rel: "noopener noreferrer",
				},
				"Privacy Policy",
			),
		);
	}

	private mountExpanded(panel: HTMLElement): void {
		if (!this.sideEl) {
			const sideBody = h("div", { class: "kiln-pm-side-body" });
			this.renderList(sideBody);
			this.sideEl = h(
				"div",
				{ class: "kiln-pm-panel kiln-pm-side" },
				h(
					"div",
					{ class: "kiln-pm-header" },
					h("div", { class: "kiln-pm-title kiln-pm-title--flush" }, "Chats"),
				),
				sideBody,
				this.renderFooter(),
			);
		} else {
			const items = this.sideEl.querySelector<HTMLElement>(".kiln-pm-convos");
			if (items) this.fillConversations(items);
		}

		const backBtn = h(
			"button",
			{ class: "btn btn-sm btn-outline-secondary", type: "button" },
			icon("fa-arrow-left me-1"),
			"Back",
		);
		backBtn.addEventListener("click", () =>
			this.alwaysExpanded ? this.close() : this.collapse(),
		);

		const pageHeader = h(
			"div",
			{ class: "kiln-pm-page-header" },
			h(
				"div",
				{ class: "d-flex align-items-center gap-2" },
				h("h2", { class: "text-shadow mb-0" }, "Messages"),
				this.showDisclosures && createKilnDisclosureBadge(),
			),
			backBtn,
		);

		this.host.replaceChildren(
			pageHeader,
			h(
				"div",
				{
					class: `kiln-pm-split${this.view === "list" ? "" : " kiln-pm-split--chat"}`,
				},
				this.sideEl,
				panel,
			),
		);
	}

	private renderList(body: HTMLElement): void {
		if (!this.canMessage)
			body.append(
				h(
					"div",
					{ class: "kiln-pm-notice" },
					"Messaging isn't available for your account right now. You can still read messages you've already received.",
				),
			);

		const input = h("input", {
			class: "form-control form-control-sm",
			type: "text",
			placeholder: "Username",
			maxlength: "40",
			"aria-label": "Username",
		});
		const goBtn = h(
			"button",
			{ class: "btn btn-sm btn-primary", type: "button" },
			"Chat",
		);
		const groupBtn = h(
			"button",
			{
				class: "btn btn-sm btn-secondary",
				type: "button",
				title: "Create a group chat",
				"aria-label": "Create a group chat",
			},
			icon("fa-users"),
		);
		groupBtn.addEventListener("click", () => this.openCreateGroupModal());
		const error = h("div", { class: "kiln-pm-error", role: "alert" });
		const submit = async () => {
			if (goBtn.disabled) return;
			goBtn.disabled = true;
			error.textContent = "";
			const problem = await this.startConversation(input.value);
			goBtn.disabled = false;
			if (problem) error.textContent = problem;
		};
		const suggestions = h("div", { class: "kiln-pm-suggest" });
		goBtn.addEventListener("click", submit);
		attachUserSuggest(input, suggestions, submit);
		body.append(
			h("div", { class: "kiln-pm-new" }, input, goBtn, groupBtn, suggestions),
			error,
		);

		const items = h("div", { class: "kiln-pm-convos" });
		this.fillConversations(items);
		body.append(items);
	}

	private fillConversations(items: HTMLElement): void {
		items.replaceChildren();
		if (!this.conversationsLoaded) {
			items.append(spinner("Loading conversations…"));
			return;
		}
		if (
			this.conversations.length === 0 &&
			this.requests.length === 0 &&
			this.groups.length === 0 &&
			this.groupInvites.length === 0
		) {
			items.append(
				h(
					"div",
					{ class: "kiln-pm-empty" },
					"No conversations yet. Enter a username above to start one, or create a group.",
				),
			);
			return;
		}

		const sections = [
			this.requests.length,
			this.groupInvites.length,
			this.groups.length,
			this.conversations.length,
		].filter((count) => count > 0).length;
		const heading = (text: string) => {
			if (sections > 1)
				items.append(h("div", { class: "kiln-pm-section" }, text));
		};

		if (this.requests.length > 0) {
			items.append(
				h(
					"div",
					{ class: "kiln-pm-section" },
					`Message requests (${this.requests.length})`,
				),
			);
			for (const convo of this.requests)
				items.append(this.renderConvoItem(convo, true));
		}

		if (this.groupInvites.length > 0) {
			items.append(
				h(
					"div",
					{ class: "kiln-pm-section" },
					`Group invites (${this.groupInvites.length})`,
				),
			);
			for (const invite of this.groupInvites)
				items.append(this.renderInviteItem(invite));
		}

		if (this.groups.length > 0) {
			heading("Groups");
			for (const group of this.groups)
				items.append(this.renderGroupItem(group));
		}

		if (this.conversations.length > 0) {
			heading("Conversations");
			for (const convo of this.conversations)
				items.append(this.renderConvoItem(convo, false));
		}
	}

	private renderGroupItem(group: GroupConversation): HTMLElement {
		const last = group.lastMessage;
		const text = last
			? last.body || (last.audioAssetId ? AUDIO_PREVIEW : IMAGE_PREVIEW)
			: "No messages yet";
		const preview = last
			? `${last.senderId === this.userId ? "You" : last.senderUsername}: ${text}`
			: text;
		const unread = group.unread > 0;
		const active =
			this.expanded &&
			this.view !== "list" &&
			this.thread?.groupId === group.id;
		const item = h(
			"button",
			{
				class: `kiln-pm-convo${unread ? " kiln-pm-convo--unread" : ""}${active ? " kiln-pm-convo--active" : ""}`,
				type: "button",
			},
			groupAvatar(),
			h(
				"div",
				{ class: "kiln-pm-convo-text" },
				h(
					"div",
					{ class: "kiln-pm-convo-top" },
					h(
						"div",
						{ class: "kiln-pm-convo-name" },
						group.name,
						group.muted && icon("fa-bell-slash ms-1"),
					),
					h(
						"div",
						{ class: "kiln-pm-convo-time" },
						formatListTime(last?.createdAt ?? group.createdAt),
					),
				),
				h("div", { class: "kiln-pm-convo-preview" }, preview),
			),
			unread &&
				h(
					"span",
					{ class: "kiln-pm-count" },
					group.unread > 99 ? "99+" : String(group.unread),
				),
		);
		item.addEventListener("click", () => this.openGroup(group.id, true));
		return item;
	}

	private renderInviteItem(invite: GroupInvite): HTMLElement {
		const accept = h(
			"button",
			{ class: "btn btn-sm btn-primary", type: "button" },
			"Accept",
		);
		const decline = h(
			"button",
			{ class: "btn btn-sm btn-secondary", type: "button" },
			"Decline",
		);
		const respond = async (acceptInvite: boolean) => {
			accept.disabled = true;
			decline.disabled = true;
			const result = await sendMessage("respondGroupInvite", {
				userId: this.userId,
				groupId: invite.groupId,
				accept: acceptInvite,
			});
			if (!result.ok) {
				accept.disabled = false;
				decline.disabled = false;
				this.flash(result.message);
				return;
			}
			this.groupInvites = this.groupInvites.filter(
				(i) => i.groupId !== invite.groupId,
			);
			this.inviteCount = this.groupInvites.length;
			await this.loadConversations();
			if (this.open && this.view === "list") this.renderPanel();
			else if (this.open && this.expanded) {
				const items = this.host.querySelector<HTMLElement>(".kiln-pm-convos");
				if (items) this.fillConversations(items);
			}
		};
		accept.addEventListener("click", () => respond(true));
		decline.addEventListener("click", () => respond(false));
		return h(
			"div",
			{ class: "kiln-pm-convo kiln-pm-invite" },
			groupAvatar(),
			h(
				"div",
				{ class: "kiln-pm-convo-text" },
				h("div", { class: "kiln-pm-convo-name" }, invite.name),
				h(
					"div",
					{ class: "kiln-pm-convo-preview" },
					`${invite.invitedBy.username} invited you · ${invite.memberCount} members`,
				),
				h("div", { class: "kiln-pm-request-actions" }, decline, accept),
			),
		);
	}

	private renderConvoItem(
		convo: Conversation,
		isRequest: boolean,
	): HTMLElement {
		const text =
			convo.lastMessage.body ||
			(convo.lastMessage.audioAssetId ? AUDIO_PREVIEW : IMAGE_PREVIEW);
		const preview =
			convo.lastMessage.senderId === this.userId ? `You: ${text}` : text;
		const unread = !isRequest && convo.unread > 0;
		const active =
			this.expanded &&
			this.view !== "list" &&
			this.thread?.groupId === null &&
			this.thread.userId === convo.userId;
		const item = h(
			"button",
			{
				class: `kiln-pm-convo${unread ? " kiln-pm-convo--unread" : ""}${active ? " kiln-pm-convo--active" : ""}`,
				type: "button",
			},
			avatar(convo.thumbnail),
			h(
				"div",
				{ class: "kiln-pm-convo-text" },
				h(
					"div",
					{ class: "kiln-pm-convo-top" },
					h("div", { class: "kiln-pm-convo-name" }, convo.username),
					h(
						"div",
						{ class: "kiln-pm-convo-time" },
						formatListTime(convo.lastMessage.createdAt),
					),
				),
				h("div", { class: "kiln-pm-convo-preview" }, preview),
			),
			unread && h("span", { class: "kiln-pm-count" }, String(convo.unread)),
		);
		item.addEventListener("click", () => this.openThread(convo.userId, true));
		return item;
	}

	private renderRequestBar(thread: Thread): HTMLElement {
		const accept = h(
			"button",
			{ class: "btn btn-sm btn-primary", type: "button" },
			"Accept",
		);
		const decline = h(
			"button",
			{ class: "btn btn-sm btn-secondary", type: "button" },
			"Decline",
		);
		const respond = async (acceptRequest: boolean) => {
			accept.disabled = true;
			decline.disabled = true;
			const result = await sendMessage("respondDirectRequest", {
				userId: this.userId,
				partnerId: thread.userId,
				accept: acceptRequest,
			});
			if (this.thread !== thread) return;
			if (!result.ok) {
				accept.disabled = false;
				decline.disabled = false;
				this.flash(result.message);
				return;
			}
			if (acceptRequest) {
				thread.request = null;
				this.renderPanel();
				void this.loadConversations();
				return;
			}
			this.back();
		};
		accept.addEventListener("click", () => respond(true));
		decline.addEventListener("click", () => respond(false));
		return h(
			"div",
			{ class: "kiln-pm-composer kiln-pm-request" },
			h(
				"div",
				{ class: "kiln-pm-status" },
				`${thread.username} wants to message you. They can't send more until you accept.`,
			),
			h("div", { class: "kiln-pm-request-actions" }, decline, accept),
		);
	}

	private renderThread(body: HTMLElement, panel: HTMLElement): void {
		const thread = this.thread;
		if (!thread) return;

		if (thread.loading) {
			body.append(spinner("Loading messages…"));
			return;
		}

		const list = h("div", { class: "kiln-pm-thread" });
		this.fillMessages(list);
		body.append(list);

		if (thread.request === "incoming") {
			panel.append(this.renderRequestBar(thread));
			return;
		}

		const blockedNotice = thread.blocked
			? "You've blocked this user. Unblock them to send messages."
			: (thread.unavailableReason ??
				(this.canMessage
					? null
					: "Messaging isn't available for your account right now."));
		if (blockedNotice) {
			panel.append(
				h("div", { class: "kiln-pm-composer kiln-pm-status" }, blockedNotice),
			);
			return;
		}

		panel.append(this.renderComposer());
	}

	private renderComposer(): HTMLElement {
		const composer = h("div", { class: "kiln-pm-composer" });
		const attachmentSlot = h("div", { class: "kiln-pm-slot" });
		const pickerSlot = h("div", { class: "kiln-pm-slot" });

		const input = h("textarea", {
			class: "form-control",
			rows: "1",
			placeholder: "Write a message…",
			maxlength: String(this.messageLimit()),
			"aria-label": "Message",
		});
		input.value = this.draft;

		const imageBtn = iconButton("fa-image", "Add a Polytoria image");
		const audioBtn = iconButton("fa-music", "Add Polytoria audio");
		const sendBtn = h(
			"button",
			{
				class: "btn btn-primary kiln-pm-send",
				type: "button",
				"aria-label": "Send",
				title: "Send",
			},
			icon("fa-paper-plane"),
		);
		const counter = h("div", { class: "kiln-pm-counter" });

		const update = () => {
			const length = input.value.length;
			const limit = this.messageLimit();
			counter.textContent =
				length >= limit * COUNTER_THRESHOLD ? `${length}/${limit}` : "";
			input.style.height = "auto";
			input.style.height = `${Math.min(input.scrollHeight + 2, 96)}px`;
			sendBtn.disabled =
				!input.value.trim() && !this.draftImage && !this.draftAudio;
			imageBtn.classList.toggle(
				"kiln-pm-iconbtn--active",
				this.pickerOpen && this.pickerKind === "image",
			);
			audioBtn.classList.toggle(
				"kiln-pm-iconbtn--active",
				this.pickerOpen && this.pickerKind === "audio",
			);
			imageBtn.disabled = !!this.draftImage;
			audioBtn.disabled = !!this.draftAudio;
		};

		const renderAttachment = () => {
			attachmentSlot.replaceChildren();
			if (this.draftImage) {
				const remove = iconButton("fa-xmark", "Remove image");
				remove.addEventListener("click", () => {
					this.draftImage = null;
					renderAttachment();
					update();
					this.persistSoon();
					input.focus();
				});
				attachmentSlot.append(
					h(
						"div",
						{ class: "kiln-pm-attachment" },
						h("img", { src: this.draftImage.url, alt: "" }),
						h("span", {}, `Decal ${this.draftImage.assetId}`),
						remove,
					),
				);
			}
			if (this.draftAudio) {
				const remove = iconButton("fa-xmark", "Remove audio");
				remove.addEventListener("click", () => {
					this.draftAudio = null;
					renderAttachment();
					update();
					this.persistSoon();
					input.focus();
				});
				attachmentSlot.append(
					h(
						"div",
						{ class: "kiln-pm-attachment" },
						icon("fa-music"),
						h("span", {}, `Audio ${this.draftAudio.assetId}`),
						remove,
					),
				);
			}
		};

		const renderPicker = () => {
			pickerSlot.replaceChildren();
			if (!this.pickerOpen) return;
			const kind = this.pickerKind;
			const noun = kind === "audio" ? "audio" : "decal";
			const idInput = h("input", {
				class: "form-control form-control-sm",
				type: "text",
				placeholder: `${kind === "audio" ? "Audio" : "Decal"} ID or store link…`,
				"aria-label": `${kind === "audio" ? "Audio" : "Decal"} ID or store link`,
			});
			const addBtn = h(
				"button",
				{ class: "btn btn-sm btn-primary kiln-pm-add", type: "button" },
				"Add",
			);
			const status = h("div", { class: "kiln-pm-status", role: "status" });
			const lookup = async () => {
				if (addBtn.disabled) return;
				const assetId = parseAssetId(idInput.value);
				if (assetId === null) {
					status.textContent = `Enter ${kind === "audio" ? "an audio" : "a decal"} ID or store link.`;
					return;
				}
				addBtn.disabled = true;
				status.textContent = `Looking up ${noun}…`;
				const url =
					kind === "audio"
						? await resolveAudioUrl(idInput.value)
						: await resolveDecalUrl(idInput.value);
				addBtn.disabled = false;
				if (!url) {
					status.textContent = `Couldn't find that ${noun}. Check the ID and try again.`;
					return;
				}
				if (!this.pickerOpen) return;
				if (kind === "audio") this.draftAudio = { assetId, url };
				else this.draftImage = { assetId, url };
				this.pickerOpen = false;
				renderPicker();
				renderAttachment();
				update();
				this.persist();
				input.focus();
			};
			addBtn.addEventListener("click", lookup);
			idInput.addEventListener("keydown", (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					lookup();
				} else if (e.key === "Escape") {
					e.stopPropagation();
					this.pickerOpen = false;
					renderPicker();
					update();
					input.focus();
				}
			});
			pickerSlot.append(
				h("div", { class: "kiln-pm-picker" }, idInput, addBtn),
				status,
			);
			queueMicrotask(() => idInput.focus());
		};

		const replySlot = h("div", { class: "kiln-pm-slot kiln-pm-reply-slot" });
		this.fillReplySlot(replySlot);

		const submit = () => {
			const text = input.value.trim();
			const image = this.draftImage;
			const audio = this.draftAudio;
			if (!text && !image && !audio) return;
			const replyTo = this.draftReply;
			this.draftReply = null;
			this.fillReplySlot(replySlot);
			this.draft = "";
			this.draftImage = null;
			this.draftAudio = null;
			this.pickerOpen = false;
			input.value = "";
			renderPicker();
			renderAttachment();
			update();
			this.persist();
			this.queueMessage(text, image, audio, replyTo);
			input.focus();
		};

		input.addEventListener("input", () => {
			this.draft = input.value;
			update();
			this.persistSoon();
		});
		input.addEventListener("keydown", (e) => {
			if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
				e.preventDefault();
				submit();
			} else if (e.key === "Escape" && this.draftReply) {
				e.stopPropagation();
				this.setDraftReply(null);
			}
		});
		const togglePicker = (kind: "image" | "audio") => {
			this.pickerOpen = !(this.pickerOpen && this.pickerKind === kind);
			this.pickerKind = kind;
			renderPicker();
			update();
			if (!this.pickerOpen) input.focus();
		};
		imageBtn.addEventListener("click", () => togglePicker("image"));
		audioBtn.addEventListener("click", () => togglePicker("audio"));
		sendBtn.addEventListener("click", submit);

		renderAttachment();
		renderPicker();
		composer.append(
			pickerSlot,
			replySlot,
			attachmentSlot,
			h(
				"div",
				{ class: "kiln-pm-composer-row" },
				imageBtn,
				audioBtn,
				input,
				sendBtn,
			),
			counter,
		);
		queueMicrotask(update);
		return composer;
	}

	private updateMessages(): void {
		const list = this.host.querySelector<HTMLElement>(".kiln-pm-thread");
		const body = this.host.querySelector<HTMLElement>(".kiln-pm-body");
		if (!list || !body) return;
		this.fillMessages(list);
		if (this.stuckToBottom) body.scrollTop = body.scrollHeight;
	}

	private rows(thread: Thread): Row[] {
		const delivered: Row[] = thread.messages.map((message) => ({
			key: `m${message.id}`,
			senderId: message.senderId,
			senderName: "senderUsername" in message ? message.senderUsername : null,
			body: message.body,
			imageAssetId: message.imageAssetId,
			imageUrl: message.imageUrl,
			audioAssetId: message.audioAssetId,
			audioUrl: message.audioUrl,
			createdAt: message.createdAt,
			deleted: message.deleted,
			replyTo: message.replyTo,
			status: message.status,
			error: null,
			message,
			outgoing: null,
		}));
		const queued: Row[] = this.outbox
			.filter((o) => this.ownsOutgoing(o, thread))
			.map((outgoing) => ({
				key: `o${outgoing.localId}`,
				senderId: this.userId,
				senderName: null,
				body: outgoing.body,
				imageAssetId: outgoing.image?.assetId ?? null,
				imageUrl: outgoing.image?.url ?? null,
				audioAssetId: outgoing.audio?.assetId ?? null,
				audioUrl: outgoing.audio?.url ?? null,
				createdAt: outgoing.createdAt,
				deleted: false,
				replyTo: outgoing.replyTo,
				status: outgoing.state,
				error: outgoing.error,
				message: null,
				outgoing,
			}));
		return [...delivered, ...queued];
	}

	private fillMessages(list: HTMLElement): void {
		const thread = this.thread;
		if (!thread) return;

		const nodes: HTMLElement[] = [];
		if (thread.hasMore) {
			const more = h(
				"button",
				{ class: "btn btn-sm btn-secondary kiln-pm-older", type: "button" },
				"Load earlier messages",
			);
			more.addEventListener("click", () => this.loadOlder(more));
			nodes.push(more);
		}

		const rows = this.rows(thread);
		if (rows.length > 0 && !thread.hasMore)
			nodes.push(
				h(
					"div",
					{ class: "kiln-pm-start" },
					thread.groupId !== null
						? `This is the start of ${thread.username}.`
						: `This is the start of your conversation with ${thread.username}.`,
				),
			);
		if (rows.length === 0)
			nodes.push(
				h(
					"div",
					{ class: "kiln-pm-empty" },
					thread.groupId !== null
						? `No messages in ${thread.username} yet. Say hi!`
						: `Say hi to ${thread.username}. Your first message is sent as a request.`,
				),
			);

		const grouped = (a: Row | undefined, b: Row | undefined): boolean => {
			if (!a || !b || a.senderId !== b.senderId || b.replyTo) return false;
			const [dateA, dateB] = [new Date(a.createdAt), new Date(b.createdAt)];
			return (
				dateA.toDateString() === dateB.toDateString() &&
				dateB.getTime() - dateA.getTime() < GROUP_WINDOW_MS &&
				a.status === b.status
			);
		};

		const seen = new Set<string>();
		rows.forEach((row, index) => {
			const previous = rows[index - 1];
			const date = new Date(row.createdAt);
			if (
				!previous ||
				new Date(previous.createdAt).toDateString() !== date.toDateString()
			)
				nodes.push(h("div", { class: "kiln-pm-day" }, formatDay(date)));

			const joined = grouped(previous, row);
			const showMeta =
				!grouped(row, rows[index + 1]) || row.status === "failed";
			const signature = JSON.stringify([
				row.deleted,
				row.replyTo?.preview,
				row.status,
				row.error,
				joined,
				showMeta,
			]);
			seen.add(row.key);
			const cached = this.rowCache.get(row.key);
			if (cached?.signature === signature) {
				nodes.push(cached.el);
				return;
			}
			const el = this.renderRow(row, joined, showMeta);
			this.rowCache.set(row.key, { signature, el });
			nodes.push(el);
		});
		for (const key of this.rowCache.keys())
			if (!seen.has(key)) this.rowCache.delete(key);

		list.replaceChildren(...nodes);
	}

	private renderRow(row: Row, joined: boolean, showMeta: boolean): HTMLElement {
		const mine = row.senderId === this.userId;
		const bubbleKind = !mine
			? "kiln-pm-bubble--theirs"
			: row.status === "failed"
				? "kiln-pm-bubble--failed"
				: row.status === "pending" || row.status === "declined"
					? "kiln-pm-bubble--held"
					: row.status === "sending"
						? "kiln-pm-bubble--mine kiln-pm-bubble--sending"
						: "kiln-pm-bubble--mine";

		const bubble = h(
			"div",
			{ class: `kiln-pm-bubble ${bubbleKind}` },
			messageImage(row.imageAssetId, row.imageUrl, () => this.onImageLoad()),
			messageAudio(row.audioAssetId, row.audioUrl),
			row.body &&
				h(
					"div",
					{
						class: `kiln-pm-text${row.deleted ? " kiln-pm-text--deleted" : ""}`,
					},
					row.body,
				),
		);

		const meta = h("div", { class: "kiln-pm-meta" });
		if (row.status === "failed" && row.outgoing) {
			const outgoing = row.outgoing;
			const retry = h(
				"button",
				{ class: "kiln-pm-link", type: "button" },
				"Retry",
			);
			retry.addEventListener("click", () => this.retry(outgoing));
			const discard = h(
				"button",
				{ class: "kiln-pm-link", type: "button" },
				"Discard",
			);
			discard.addEventListener("click", () => this.discard(outgoing));
			meta.append(
				h(
					"span",
					{ class: "kiln-pm-meta-alert" },
					row.error ?? "Couldn't send message",
				),
				h(
					"div",
					{ class: "kiln-pm-meta-actions" },
					retry,
					h("span", { class: "kiln-pm-meta-sep" }, "|"),
					discard,
				),
			);
		} else if (showMeta) {
			meta.append(
				h(
					"span",
					{},
					row.status === "sending"
						? "Sending…"
						: formatClock(new Date(row.createdAt)),
				),
			);
			if (mine && row.status === "pending")
				meta.append(h("span", {}, "Under review, not yet delivered"));
			if (mine && row.status === "declined")
				meta.append(
					h("span", { class: "kiln-pm-meta-alert" }, "Removed by moderators"),
				);
		}

		const sender =
			this.thread?.groupId != null && !mine && !joined && row.senderName
				? h(
						"a",
						{
							class: "kiln-pm-sender",
							href: `/users/${row.senderId}`,
							title: "View profile",
						},
						row.senderName,
					)
				: null;

		const message = row.message;
		const menu =
			message && !(mine && message.deleted) ? this.renderMenu(message) : null;

		return h(
			"div",
			{
				class: `kiln-pm-row${mine ? " kiln-pm-row--mine" : ""}${joined ? " kiln-pm-row--grouped" : ""}`,
				"data-message-id": message ? String(message.id) : false,
			},
			sender,
			row.replyTo && this.renderQuote(row.replyTo),
			h("div", { class: "kiln-pm-line" }, bubble, menu),
			createLinkEmbeds(row.body, () => this.onImageLoad()),
			meta.childElementCount > 0 && meta,
		);
	}

	private replyName(reply: Extension.MessageReply): string | null {
		if (reply.senderId === null) return null;
		if (reply.senderId === this.userId) return "You";
		return reply.senderUsername ?? this.thread?.username ?? null;
	}

	private canReply(): boolean {
		return !!this.host.querySelector(".kiln-pm-reply-slot");
	}

	private setDraftReply(reply: Extension.MessageReply | null): void {
		this.draftReply = reply;
		const slot = this.host.querySelector<HTMLElement>(".kiln-pm-reply-slot");
		if (slot) this.fillReplySlot(slot);
		this.host.querySelector<HTMLTextAreaElement>("textarea")?.focus();
		this.persist();
	}

	private startReply(message: Message): void {
		this.setDraftReply({
			id: message.id,
			senderId: message.senderId,
			senderUsername:
				"senderUsername" in message ? message.senderUsername : null,
			preview:
				message.body.slice(0, REPLY_PREVIEW_LENGTH) ||
				(message.audioAssetId ? AUDIO_PREVIEW : IMAGE_PREVIEW),
		});
	}

	private fillReplySlot(slot: HTMLElement): void {
		slot.replaceChildren();
		const reply = this.draftReply;
		if (!reply) return;
		const cancel = iconButton("fa-xmark", "Cancel reply");
		cancel.addEventListener("click", () => this.setDraftReply(null));
		const name = this.replyName(reply);
		slot.append(
			h(
				"div",
				{ class: "kiln-pm-attachment kiln-pm-replying" },
				icon("fa-reply"),
				h(
					"div",
					{ class: "kiln-pm-replying-text" },
					h("strong", {}, name ? `Replying to ${name}` : "Replying"),
					h("div", { class: "kiln-pm-quote-preview" }, reply.preview),
				),
				cancel,
			),
		);
	}

	private renderQuote(reply: Extension.MessageReply): HTMLElement {
		const name = this.replyName(reply);
		const quote = h(
			"button",
			{ class: "kiln-pm-quote", type: "button" },
			name && h("strong", {}, name),
			h("span", { class: "kiln-pm-quote-preview" }, reply.preview),
		);
		quote.addEventListener("click", () => this.showMessage(reply.id));
		return quote;
	}

	private showMessage(messageId: number): void {
		const row = this.host.querySelector<HTMLElement>(
			`[data-message-id="${messageId}"]`,
		);
		if (!row) return;
		this.stuckToBottom = false;
		row.scrollIntoView({ block: "center", behavior: "smooth" });
		row.classList.add("kiln-pm-row--highlight");
		setTimeout(() => row.classList.remove("kiln-pm-row--highlight"), 1500);
	}

	private openReport(message: Message): void {
		this.reporting = message;
		if (this.expanded) {
			this.openReportModal();
			return;
		}
		this.view = "report";
		this.renderPanel();
	}

	private renderMenu(message: Message): HTMLElement {
		const toggle = iconButton("fa-ellipsis", "Message options");
		toggle.setAttribute("aria-haspopup", "true");
		toggle.setAttribute("aria-expanded", "false");
		const wrap = h("div", { class: "kiln-pm-menu" }, toggle);

		const open = () => {
			const mine = message.senderId === this.userId;
			const menu = h("div", { class: "dropdown-menu show" });
			const item = (name: string, label: string) => {
				const button = h(
					"button",
					{ class: "dropdown-item", type: "button" },
					icon(`${name} me-2`),
					h("span", {}, label),
				);
				menu.append(button);
				return button;
			};
			const onOutside = (e: Event) => {
				if (!e.composedPath().includes(wrap)) close();
			};
			const close = () => {
				document.removeEventListener("pointerdown", onOutside, true);
				menu.remove();
				wrap.classList.remove("kiln-pm-menu--open");
				toggle.setAttribute("aria-expanded", "false");
				this.closeMenu = null;
			};

			if (!message.deleted && message.status === "approved" && this.canReply())
				item("fa-reply", "Reply").addEventListener("click", () => {
					close();
					this.startReply(message);
				});
			if (!mine && "senderUsername" in message) {
				const muted = !!this.thread?.mutedUserIds.includes(message.senderId);
				item(
					muted ? "fa-bell" : "fa-bell-slash",
					`${muted ? "Unmute" : "Mute"} ${message.senderUsername}`,
				).addEventListener("click", () => {
					close();
					void this.setMemberMuted(message.senderId, !muted);
				});
			}
			if (!mine)
				item("fa-flag", "Report").addEventListener("click", () => {
					close();
					this.openReport(message);
				});
			else if (!message.deleted) {
				const remove = item("fa-trash", "Delete");
				let confirming = false;
				remove.addEventListener("click", () => {
					if (!confirming) {
						confirming = true;
						remove.lastElementChild!.textContent = "Confirm delete";
						return;
					}
					remove.disabled = true;
					close();
					void this.deleteMessage(message);
				});
			}
			if (menu.childElementCount === 0) return;

			this.closeMenu?.();
			this.closeMenu = close;
			wrap.append(menu);
			wrap.classList.add("kiln-pm-menu--open");
			toggle.setAttribute("aria-expanded", "true");
			document.addEventListener("pointerdown", onOutside, true);
			const body = this.host.querySelector<HTMLElement>(".kiln-pm-body");
			if (body) keepMenuInside(menu, toggle, body);
			menu.querySelector("button")?.focus({ preventScroll: true });
		};

		toggle.addEventListener("click", () => {
			if (wrap.classList.contains("kiln-pm-menu--open")) this.closeMenu?.();
			else open();
		});
		wrap.addEventListener("keydown", (e) => {
			if (e.key !== "Escape" || !this.closeMenu) return;
			e.stopPropagation();
			this.closeMenu();
			toggle.focus();
		});
		return wrap;
	}

	private async deleteMessage(message: Message): Promise<void> {
		const thread = this.thread;
		if (!thread) return;
		const request = { userId: this.userId, messageId: message.id };
		const result =
			thread.groupId !== null
				? await sendMessage("deleteGroupMessage", request)
				: await sendMessage("deleteDirectMessage", request);
		if (this.thread !== thread) return;
		if (!result.ok) {
			this.flash(result.message);
			return;
		}
		this.sendVersion++;
		if (this.draftReply?.id === message.id) this.setDraftReply(null);
		thread.messages = thread.messages.map((m) =>
			m.id === message.id
				? {
						...m,
						body: "[deleted]",
						imageAssetId: null,
						imageUrl: null,
						audioAssetId: null,
						audioUrl: null,
						deleted: true,
					}
				: m.replyTo?.id === message.id
					? { ...m, replyTo: { ...m.replyTo, preview: "[deleted]" } }
					: m,
		);
		this.updateMessages();
	}

	private onImageLoad(): void {
		const body = this.host.querySelector<HTMLElement>(".kiln-pm-body");
		if (body && this.view === "thread" && this.stuckToBottom)
			body.scrollTop = body.scrollHeight;
	}

	private openModal(
		title: string,
		build: (close: () => void) => HTMLElement | null,
		onClose?: () => void,
	): HTMLElement | null {
		this.closeModal();
		const close = () => {
			document.removeEventListener("keydown", onKey, true);
			modal.remove();
			if (this.modal === modal) {
				this.modal = null;
				this.dismissModal = null;
			}
			onClose?.();
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") close();
		};
		const content = build(close);
		if (!content) return null;
		const closeBtn = iconButton("fa-xmark", "Close");
		closeBtn.addEventListener("click", close);
		const modal = h(
			"div",
			{ class: "kiln-pm kiln-pm-modal" },
			h(
				"div",
				{
					class: "kiln-pm-modal-card",
					role: "dialog",
					"aria-modal": "true",
					"aria-label": title,
				},
				h(
					"div",
					{ class: "kiln-pm-header" },
					h("div", { class: "kiln-pm-title kiln-pm-title--flush" }, title),
					closeBtn,
				),
				content,
			),
		);
		modal.addEventListener("mousedown", (e) => {
			if (e.target === modal) close();
		});
		for (const type of ["keydown", "keyup", "keypress"] as const)
			modal.addEventListener(type, (e) => e.stopPropagation());
		document.addEventListener("keydown", onKey, true);
		this.modal = modal;
		this.dismissModal = close;
		document.body.append(modal);
		return modal;
	}

	private closeModal(): void {
		this.dismissModal?.();
	}

	private openReportModal(): void {
		const modal = this.openModal(
			"Report message",
			(close) => this.buildReport(close),
			() => {
				this.reporting = null;
			},
		);
		modal?.querySelector<HTMLElement>("select")?.focus();
	}

	private openBlockModal(): void {
		const thread = this.thread;
		if (!thread) return;
		this.openModal("Block user", (close) => {
			const status = h("div", { class: "kiln-pm-status", role: "alert" });
			const cancel = h(
				"button",
				{ class: "btn btn-sm btn-secondary", type: "button" },
				"Cancel",
			);
			const confirm = h(
				"button",
				{ class: "btn btn-sm btn-danger", type: "button" },
				"Block",
			);
			cancel.addEventListener("click", close);
			confirm.addEventListener("click", async () => {
				confirm.disabled = true;
				status.textContent = "";
				const error = await this.setBlocked(true);
				if (error === null) {
					close();
					return;
				}
				status.textContent = error;
				confirm.disabled = false;
			});
			return h(
				"div",
				{ class: "kiln-pm-report" },
				h(
					"div",
					{},
					`Block ${thread.username}? Neither of you will be able to send messages to the other.`,
				),
				status,
				h(
					"div",
					{ class: "d-flex gap-2 justify-content-end" },
					cancel,
					confirm,
				),
			);
		});
	}

	private openMembersModal(): void {
		const thread = this.thread;
		if (!thread || thread.groupId === null) return;
		this.openModal("Group members", (close) =>
			this.buildMembers(thread, thread.groupId!, close),
		);
	}

	private buildMembers(
		thread: Thread,
		groupId: number,
		close: () => void,
	): HTMLElement {
		const root = h("div", { class: "kiln-pm-report" });
		const status = h("div", { class: "kiln-pm-status", role: "alert" });
		const isOwner = () => thread.ownerId === this.userId;
		let confirmingLeave = false;

		const reload = async () => {
			const result = await this.fetchThread(thread);
			if (!result.ok) {
				status.textContent = result.message;
				return;
			}
			thread.members = result.data.members;
			thread.ownerId = result.data.ownerId;
			if (result.data.name) thread.username = result.data.name;
			draw();
			if (this.thread === thread) this.renderPanel();
		};

		const draw = () => {
			const nameInput = h("input", {
				class: "form-control form-control-sm",
				type: "text",
				maxlength: String(Extension.MAX_GROUP_NAME_LENGTH),
				"aria-label": "Group name",
			});
			nameInput.value = thread.username;
			nameInput.disabled = !isOwner();
			const renameBtn = h(
				"button",
				{ class: "btn btn-sm btn-primary", type: "button" },
				"Rename",
			);
			renameBtn.disabled = !isOwner();
			renameBtn.addEventListener("click", async () => {
				const name = nameInput.value.trim();
				if (!name || name === thread.username) return;
				renameBtn.disabled = true;
				status.textContent = "";
				const result = await sendMessage("renameGroupConversation", {
					userId: this.userId,
					groupId,
					name,
				});
				renameBtn.disabled = false;
				if (!result.ok) {
					status.textContent = result.message;
					return;
				}
				thread.username = result.data.data.name;
				this.knownGroups.set(groupId, thread.username);
				const convo = this.groups.find((g) => g.id === groupId);
				if (convo) convo.name = thread.username;
				this.persist();
				if (this.thread === thread) this.renderPanel();
				draw();
			});

			const list = h("div", { class: "kiln-pm-members" });
			for (const member of thread.members) {
				const row = h(
					"div",
					{ class: "kiln-pm-member" },
					avatar(member.thumbnail, 28),
					h(
						"a",
						{
							class: "kiln-pm-member-name",
							href: `/users/${member.userId}`,
							title: "View profile",
						},
						member.username,
					),
					member.owner && h("span", { class: "kiln-pm-badge" }, "Owner"),
					member.status === "invited" &&
						h("span", { class: "kiln-pm-badge" }, "Invited"),
				);
				if (isOwner() && member.userId !== this.userId) {
					const remove = iconButton(
						"fa-user-minus",
						`Remove ${member.username}`,
					);
					remove.addEventListener("click", async () => {
						remove.disabled = true;
						status.textContent = "";
						const result = await sendMessage("removeGroupMember", {
							userId: this.userId,
							groupId,
							memberId: member.userId,
						});
						if (!result.ok) {
							status.textContent = result.message;
							remove.disabled = false;
							return;
						}
						await reload();
					});
					row.append(remove);
				}
				list.append(row);
			}

			const occupied = thread.members.length;
			const sections: (HTMLElement | null)[] = [
				h(
					"div",
					{ class: "kiln-pm-new kiln-pm-new--flush" },
					nameInput,
					renameBtn,
				),
				h(
					"div",
					{ class: "kiln-pm-section kiln-pm-section--flush" },
					`Members (${occupied}/${this.limits.maxGroupMembers})`,
				),
				list,
			];

			if (isOwner()) {
				if (occupied >= this.limits.maxGroupMembers) {
					sections.push(
						h("div", { class: "kiln-pm-status" }, "This group is full."),
					);
				} else {
					const userInput = h("input", {
						class: "form-control form-control-sm",
						type: "text",
						maxlength: "40",
						placeholder: "Invite by username",
						"aria-label": "Username to invite",
					});
					const inviteBtn = h(
						"button",
						{ class: "btn btn-sm btn-primary", type: "button" },
						"Invite",
					);
					const invite = async () => {
						if (inviteBtn.disabled) return;
						inviteBtn.disabled = true;
						status.textContent = "";
						const user = await this.resolveUser(userInput.value);
						if (typeof user === "string") {
							status.textContent = user;
							inviteBtn.disabled = false;
							return;
						}
						if (thread.members.some((m) => m.userId === user.id)) {
							status.textContent = `${user.name} is already in this group`;
							inviteBtn.disabled = false;
							return;
						}
						const result = await sendMessage("inviteGroupMember", {
							userId: this.userId,
							groupId,
							memberId: user.id,
						});
						inviteBtn.disabled = false;
						if (!result.ok) {
							status.textContent = result.message;
							return;
						}
						await reload();
						status.textContent = `Invited ${user.name}`;
					};
					const suggestions = h("div", { class: "kiln-pm-suggest" });
					attachUserSuggest(userInput, suggestions, invite);
					inviteBtn.addEventListener("click", invite);
					sections.push(
						h(
							"div",
							{ class: "kiln-pm-new kiln-pm-new--flush" },
							userInput,
							inviteBtn,
							suggestions,
						),
					);
				}
			}

			const leaveBtn = h(
				"button",
				{ class: "btn btn-sm btn-outline-danger", type: "button" },
				confirmingLeave ? "Click again to leave" : "Leave group",
			);
			leaveBtn.addEventListener("click", async () => {
				if (!confirmingLeave) {
					confirmingLeave = true;
					leaveBtn.textContent = "Click again to leave";
					return;
				}
				leaveBtn.disabled = true;
				status.textContent = "";
				const result = await sendMessage("removeGroupMember", {
					userId: this.userId,
					groupId,
					memberId: this.userId,
				});
				if (!result.ok) {
					status.textContent = result.message;
					leaveBtn.disabled = false;
					return;
				}
				close();
				if (this.thread === thread) this.back();
			});

			root.replaceChildren(
				...sections.filter((n): n is HTMLElement => n !== null),
				status,
				h("div", { class: "d-flex justify-content-end" }, leaveBtn),
			);
		};

		draw();
		return root;
	}

	private openCreateGroupModal(): void {
		this.openModal("New group chat", (close) => {
			const members: { id: number; name: string }[] = [];
			const name = h("input", {
				class: "form-control form-control-sm",
				type: "text",
				maxlength: String(Extension.MAX_GROUP_NAME_LENGTH),
				placeholder: "Group name",
				"aria-label": "Group name",
			});
			const userInput = h("input", {
				class: "form-control form-control-sm",
				type: "text",
				maxlength: "40",
				placeholder: "Add a member by username",
				"aria-label": "Username",
			});
			const addBtn = h(
				"button",
				{ class: "btn btn-sm btn-secondary", type: "button" },
				"Add",
			);
			const chips = h("div", { class: "kiln-pm-chips" });
			const status = h("div", { class: "kiln-pm-status", role: "alert" });
			const cancelBtn = h(
				"button",
				{ class: "btn btn-sm btn-secondary", type: "button" },
				"Cancel",
			);
			const createBtn = h(
				"button",
				{ class: "btn btn-sm btn-primary", type: "button" },
				"Create group",
			);

			const drawChips = () => {
				chips.replaceChildren(
					...members.map((member) => {
						const remove = iconButton("fa-xmark", `Remove ${member.name}`);
						remove.addEventListener("click", () => {
							members.splice(members.indexOf(member), 1);
							drawChips();
						});
						return h("span", { class: "kiln-pm-chip" }, member.name, remove);
					}),
				);
				chips.hidden = members.length === 0;
			};

			const add = async () => {
				if (addBtn.disabled) return;
				status.textContent = "";
				if (members.length + 1 >= this.limits.maxGroupMembers) {
					status.textContent = `Groups can have up to ${this.limits.maxGroupMembers} members, including you`;
					return;
				}
				addBtn.disabled = true;
				const user = await this.resolveUser(userInput.value);
				addBtn.disabled = false;
				if (typeof user === "string") status.textContent = user;
				else if (user.id === this.userId)
					status.textContent = "You're already in the group";
				else if (members.some((m) => m.id === user.id))
					status.textContent = `${user.name} is already added`;
				else {
					members.push(user);
					userInput.value = "";
					drawChips();
				}
				userInput.focus();
			};

			const suggestions = h("div", { class: "kiln-pm-suggest" });
			attachUserSuggest(userInput, suggestions, add);
			addBtn.addEventListener("click", add);
			cancelBtn.addEventListener("click", close);
			createBtn.addEventListener("click", async () => {
				const groupName = name.value.trim();
				if (!groupName) {
					status.textContent = "Enter a group name";
					return;
				}
				if (members.length === 0) {
					status.textContent = "Add at least one member";
					return;
				}
				createBtn.disabled = true;
				status.textContent = "";
				const result = await sendMessage("createGroupConversation", {
					userId: this.userId,
					name: groupName,
					memberIds: members.map((m) => m.id),
				});
				if (!result.ok) {
					status.textContent = result.message;
					createBtn.disabled = false;
					return;
				}
				close();
				this.knownGroups.set(result.data.data.id, result.data.data.name);
				void this.loadConversations();
				await this.openGroup(result.data.data.id, true);
			});

			drawChips();
			queueMicrotask(() => name.focus());
			return h(
				"div",
				{ class: "kiln-pm-report" },
				name,
				h(
					"div",
					{ class: "kiln-pm-new kiln-pm-new--flush" },
					userInput,
					addBtn,
					suggestions,
				),
				chips,
				status,
				h(
					"div",
					{ class: "d-flex gap-2 justify-content-end" },
					cancelBtn,
					createBtn,
				),
				h(
					"div",
					{ class: "kiln-pm-report-footnote" },
					"Everyone you add gets an invite and can accept or decline.",
				),
			);
		});
	}

	private renderReport(body: HTMLElement): void {
		const form = this.buildReport(() => {
			this.reporting = null;
			this.view = "thread";
			this.renderPanel();
			this.schedulePoll();
		});
		if (form) body.append(form);
	}

	private buildReport(onCancel: () => void): HTMLElement | null {
		const target = this.reporting;
		const thread = this.thread;
		if (!target || !thread) return null;

		const reason = h("select", {
			class: "form-select form-select-sm",
			"aria-label": "Reason",
		});
		for (const [value, label] of Object.entries(REPORT_REASONS))
			reason.append(h("option", { value }, label));
		const details = h("textarea", {
			class: "form-control form-control-sm",
			rows: "3",
			maxlength: "500",
			placeholder: "Any additional context needed? (optional)",
			"aria-label": "Details",
		});
		const status = h("div", { class: "kiln-pm-status", role: "status" });
		const submitBtn = h(
			"button",
			{ class: "btn btn-sm btn-danger", type: "button" },
			"Submit report",
		);
		const cancelBtn = h(
			"button",
			{ class: "btn btn-sm btn-secondary", type: "button" },
			"Cancel",
		);

		cancelBtn.addEventListener("click", onCancel);
		submitBtn.addEventListener("click", async () => {
			submitBtn.disabled = true;
			status.textContent = "";
			const report = {
				userId: this.userId,
				messageId: target.id,
				reason: reason.value as Extension.MessageReportReason,
				details: details.value.trim() || undefined,
			};
			const result =
				thread.groupId !== null
					? await sendMessage("reportGroupMessage", report)
					: await sendMessage("reportDirectMessage", report);
			if (!result.ok) {
				status.textContent = result.message;
				submitBtn.disabled = false;
				return;
			}
			status.textContent =
				"Thanks, your report was sent to the Kiln moderators.";
			cancelBtn.textContent = "Back";
		});

		return h(
			"div",
			{ class: "kiln-pm-report" },
			h(
				"div",
				{},
				`Reporting a message from ${"senderUsername" in target ? target.senderUsername : thread.username}:`,
			),
			h(
				"div",
				{ class: "kiln-pm-bubble kiln-pm-bubble--theirs" },
				messageImage(target.imageAssetId, target.imageUrl, () => {}),
				messageAudio(target.audioAssetId, target.audioUrl),
				target.body && h("div", { class: "kiln-pm-text" }, target.body),
			),
			h(
				"label",
				{ class: "form-label fw-bold mb-0" },
				"Why are you reporting this?",
			),
			reason,
			details,
			status,
			h(
				"div",
				{ class: "d-flex gap-2 justify-content-end" },
				cancelBtn,
				submitBtn,
			),
			h(
				"div",
				{ class: "kiln-pm-report-footnote" },
				"Reports include the last few messages of this conversation so moderators can see the context. You can also block this user.",
			),
		);
	}
}

const MESSAGING_NOT_ENABLED = "Private messaging isn't turned on for you";

export async function initPrivateMessaging(
	userId: number,
	showDisclosures: boolean,
	alwaysExpanded: boolean,
	soundAssetId: number,
): Promise<void> {
	if (document.getElementById("kiln-private-messaging")) return;

	const session = await getApiSession(userId);
	if (session?.state !== "verified") return;
	if (await getKilnBan(userId)) return;

	const config = await getConfig();

	if (!(await syncMessagingOptIn(userId, true))) return;

	await new MessagingWidget(
		userId,
		showDisclosures,
		config.limits,
		alwaysExpanded,
		soundAssetId,
	).start();
}
