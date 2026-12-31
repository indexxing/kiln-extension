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

import { DARK_WINTER_CSS, NORTHERN_LIGHTS_CSS } from "@/utils/darkWinter";
import { sendMessage } from "@/utils/messaging";
import type { CurrencyCode } from "@/utils/types";
import { applyKilnDisclosureTitle, bricksToCurrency } from "@/utils/utilities";

export function applyDarkWinter(northernLights: boolean) {
	const winterStyle = document.createElement("style");
	winterStyle.id = "kiln-dark-winter";
	winterStyle.textContent = DARK_WINTER_CSS;
	(document.head || document.documentElement).appendChild(winterStyle);
	if (northernLights) {
		const auroraStyle = document.createElement("style");
		auroraStyle.id = "kiln-northern-lights";
		auroraStyle.textContent = NORTHERN_LIGHTS_CSS;
		(document.head || document.documentElement).appendChild(auroraStyle);
	}
}

export function hideNotificationBadges() {
	const badges = document.querySelectorAll(".nav-secondary .nav-link .badge");
	for (const badge of Array.from(badges)) {
		badge.remove();
	}
}

export function hideUserAds(config: Record<string, any>) {
	const adSelectors = [
		{ enabled: config.banners, width: "728px" },
		{ enabled: config.rectangles, width: "300px" },
	];

	for (const { enabled, width } of adSelectors) {
		if (!enabled) continue;
		for (const a of document.querySelectorAll(
			`div[style^="max-width: ${width};"] a[href^="/ads"]`,
		)) {
			a.closest(`div[style^="max-width: ${width};"]`)?.remove();
		}
	}
}

export async function navbarBrickPrice(
	bricks: number,
	irlCurrency: CurrencyCode,
	showDisclosures: boolean,
) {
	const currency = await bricksToCurrency(bricks, irlCurrency);
	if (!currency) return;

	const desktop = document
		.querySelector('.navbar [data-bs-html="true"]')
		?.getElementsByTagName("span")[0];
	const mobile = document.querySelector(
		".navbar .d-lg-none .brickBalanceCont",
	)?.parentElement;

	for (const brickBalance of [desktop, mobile]) {
		if (!brickBalance) continue;

		const currencySpan = document.createElement("span");
		currencySpan.style.color = "rgb(141 141 141)";
		if (brickBalance === mobile) currencySpan.style.fontSize = "0.7rem";
		currencySpan.textContent = `(${currency})`;
		applyKilnDisclosureTitle(
			currencySpan,
			showDisclosures,
			"IRL currency conversion",
		);
		brickBalance.append(" ", currencySpan);
	}
}

export function userAliases(
	userId: number,
	aliases: Record<number, string>,
	showDisclosures: boolean,
) {
	const getUserId = (link: HTMLElement): number | null => {
		const ownHref = link.getAttribute("href");
		if (ownHref) {
			const match = ownHref.match(/^\/users\/(\d+)\/?$/);
			if (match) return +match[1];
		}

		const ancestorHref = link.closest("a")?.getAttribute("href");
		if (ancestorHref) {
			const match = ancestorHref.match(/^\/users\/(\d+)\/?$/);
			if (match) return +match[1];
		}

		return null;
	};

	const processUserLink = (link: HTMLElement) => {
		if (link.matches("a.btn")) return;

		const id = getUserId(link);
		if (id === null) return;

		const alias = aliases[id];
		if (!alias) return;

		if (!link.matches('a[href^="/users/"]')) {
			if (!link.textContent?.trim()) return;
			link.innerText = alias;
			applyKilnDisclosureTitle(link, showDisclosures, "Kiln alias");
			return;
		}

		const textNodes = Array.from(link.childNodes).filter(
			(n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
		);
		if (textNodes.length === 0) return;

		textNodes[0].textContent = alias;
		for (const node of textNodes.slice(1)) node.remove();
		applyKilnDisclosureTitle(link, showDisclosures, "Kiln alias");
	};

	const processHomeTitle = () => {
		const alias = aliases[userId];
		if (!alias) return;

		const span = document.querySelector<HTMLElement>(
			"h3.home-title2 span.text-truncate",
		);
		if (span?.textContent?.trim()) {
			span.innerText = alias;
			applyKilnDisclosureTitle(span, showDisclosures, "Kiln alias");
		}
	};

	const processSettingsTitle = () => {
		const alias = aliases[userId];
		if (!alias || !window.location.pathname.startsWith("/my/settings")) return;

		const heading = document.querySelector<HTMLElement>(
			"h4:has(> small > i.fa-circle)",
		);
		const name = Array.from(heading?.childNodes ?? []).find(
			(n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
		);
		if (!heading || !name) return;

		name.textContent = ` ${alias}`;
		applyKilnDisclosureTitle(heading, showDisclosures, "Kiln alias");
	};

	for (const link of document.querySelectorAll<HTMLElement>(
		'a [class^="userlink-"]',
	)) {
		processUserLink(link);
	}

	for (const link of document.querySelectorAll<HTMLAnchorElement>(
		'a[href^="/users/"]',
	)) {
		processUserLink(link);
	}

	processHomeTitle();
	processSettingsTitle();

	const observer = new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			for (const node of mutation.addedNodes) {
				if (!(node instanceof HTMLElement)) continue;

				const candidates: HTMLElement[] = [];

				if (node.matches('a [class^="userlink-"]')) candidates.push(node);
				candidates.push(
					...node.querySelectorAll<HTMLElement>('a [class^="userlink-"]'),
				);

				if (node.matches('a[href^="/users/"]')) candidates.push(node);
				candidates.push(
					...node.querySelectorAll<HTMLElement>('a[href^="/users/"]'),
				);

				for (const candidate of candidates) {
					processUserLink(candidate);
				}

				if (
					node.matches("h3.home-title2") ||
					node.querySelector("h3.home-title2")
				) {
					processHomeTitle();
				}
			}
		}
	});

	observer.observe(document.body, { childList: true, subtree: true });
}

export function localizedTimestamps(showDisclosures: boolean): void {
	const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

	const MONTHS_FULL = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	const MONTHS_ABBR = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec",
	];

	function monthIndexFromFull(name: string): number {
		return MONTHS_FULL.findIndex((m) => m.toLowerCase() === name.toLowerCase());
	}
	function monthIndexFromAbbr(name: string): number {
		return MONTHS_ABBR.findIndex(
			(m) => m.toLowerCase() === name.slice(0, 3).toLowerCase(),
		);
	}

	function getParts(date: Date, tz: string, opts: Intl.DateTimeFormatOptions) {
		const parts = new Intl.DateTimeFormat("en-US", {
			timeZone: tz,
			...opts,
		}).formatToParts(date);
		return (type: string) => parts.find((p) => p.type === type)?.value ?? "";
	}

	function formatLongAmPm(date: Date, tz: string): string {
		const get = getParts(date, tz, {
			year: "numeric",
			month: "long",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
			hour12: true,
		});
		return `${get("month")} ${get("day")}, ${get("year")} - ${get("hour")}:${get("minute")}:${get("second")} ${get("dayPeriod").toUpperCase()}`;
	}

	function formatShort24h(date: Date, tz: string): string {
		const get = getParts(date, tz, {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23",
		});
		return `${get("day")} ${get("month")} ${get("year")}, ${get("hour")}:${get("minute")}`;
	}

	type PatternDef = {
		regex: RegExp;
		parse: (match: RegExpExecArray) => Date | null;
		format: (date: Date, tz: string) => string;
	};

	const PATTERNS: PatternDef[] = [
		{
			regex:
				/([A-Za-z]+) (\d{1,2}), (\d{4}) - (\d{1,2}):(\d{2}):(\d{2}) (AM|PM)/,
			parse: (m) => {
				const monthIndex = monthIndexFromFull(m[1]);
				if (monthIndex === -1) return null;
				let hour = parseInt(m[4], 10);
				const ampm = m[7].toUpperCase();
				if (ampm === "PM" && hour !== 12) hour += 12;
				if (ampm === "AM" && hour === 12) hour = 0;
				return new Date(
					Date.UTC(
						parseInt(m[3], 10),
						monthIndex,
						parseInt(m[2], 10),
						hour,
						parseInt(m[5], 10),
						parseInt(m[6], 10),
					),
				);
			},
			format: formatLongAmPm,
		},
		{
			regex: /(\d{1,2}) ([A-Za-z]{3,9}) (\d{4}), (\d{2}):(\d{2})/,
			parse: (m) => {
				const monthIndex = monthIndexFromAbbr(m[2]);
				if (monthIndex === -1) return null;
				return new Date(
					Date.UTC(
						parseInt(m[3], 10),
						monthIndex,
						parseInt(m[1], 10),
						parseInt(m[4], 10),
						parseInt(m[5], 10),
						0,
					),
				);
			},
			format: formatShort24h,
		},
	];

	function localizeRaw(raw: string): string | null {
		for (const pattern of PATTERNS) {
			const match = pattern.regex.exec(raw);
			if (!match) continue;

			const date = pattern.parse(match);
			if (!date || Number.isNaN(date.getTime())) continue;

			const localized = pattern.format(date, timezone);
			return (
				raw.slice(0, match.index) +
				localized +
				raw.slice(match.index + match[0].length)
			);
		}
		return null;
	}

	let updatedAny = false;

	document
		.querySelectorAll<HTMLElement>('[data-bs-toggle="tooltip"]')
		.forEach((el) => {
			const raw =
				el.getAttribute("data-bs-original-title") ||
				el.getAttribute("data-bs-title") ||
				el.getAttribute("title");

			if (!raw) return;

			const localized = localizeRaw(raw);
			if (!localized) return;

			applyKilnDisclosureTitle(el, showDisclosures, localized);
			const finalTitle = el.title;

			el.setAttribute("data-bs-original-title", finalTitle);
			el.setAttribute("title", finalTitle);
			if (el.hasAttribute("data-bs-title")) {
				el.setAttribute("data-bs-title", finalTitle);
			}

			updatedAny = true;
		});

	if (updatedAny) {
		sendMessage("registerBootstrapElements");
	}
}

const OPAQUE_ALPHA_THRESHOLD = 0.85;
const STICKY_BG_ALPHA = 0.92;
const STICKY_BG_FALLBACK: [number, number, number] = [37, 37, 37];

function deTransparentize(el: HTMLElement) {
	const match = getComputedStyle(el).backgroundColor.match(
		/rgba?\(\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\s*\)/,
	);
	if (!match) return;

	const alpha = match[4] === undefined ? 1 : parseFloat(match[4]);
	if (alpha >= OPAQUE_ALPHA_THRESHOLD) return;

	const [r, g, b] =
		alpha === 0 && match[1] === "0" && match[2] === "0" && match[3] === "0"
			? STICKY_BG_FALLBACK
			: [match[1], match[2], match[3]];

	el.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${STICKY_BG_ALPHA})`;
	el.style.backdropFilter = "blur(18px)";
	el.style.setProperty("-webkit-backdrop-filter", "blur(8px)");
}

export function stickyNavbar() {
	const navbar = document.querySelector(
		".navbar.navbar-expand-lg.navbar-light.bg-navbar.nav-topbar",
	)! as HTMLElement;

	const secondaryNavbar = document.querySelector(
		".navbar.navbar-expand-lg.navbar-light.bg-navbar.nav-secondary",
	) as HTMLElement | null;

	const siteBanners = Array.from(
		document.querySelectorAll<HTMLElement>(".siteBannerCont"),
	);

	Object.assign(navbar.style, {
		position: "sticky",
		top: "0",
		zIndex: 2001,
	});

	if (secondaryNavbar) {
		Object.assign(secondaryNavbar.style, {
			position: "sticky",
			zIndex: 2000,
		});
	}

	deTransparentize(navbar);
	if (secondaryNavbar) deTransparentize(secondaryNavbar);

	const updateOffsets = () => {
		let offset = navbar.getBoundingClientRect().height;

		if (secondaryNavbar) {
			secondaryNavbar.style.top = `${offset}px`;
			offset += secondaryNavbar.getBoundingClientRect().height;
		}

		for (const banner of siteBanners) {
			banner.style.top = `${offset}px`;
			offset += banner.getBoundingClientRect().height;
		}
	};

	updateOffsets();

	const resizeObserver = new ResizeObserver(updateOffsets);
	resizeObserver.observe(navbar);
	if (secondaryNavbar) resizeObserver.observe(secondaryNavbar);
	for (const banner of siteBanners) resizeObserver.observe(banner);
}

export async function homeBrickPrices(
	irlCurrency: CurrencyCode,
	showDisclosures: boolean,
) {
	const trendingItems = Array.from(
		document.querySelectorAll('a[href^="/store"]:has(.place-card)'),
	);

	for (const item of trendingItems) {
		const priceTag = item.getElementsByClassName("text-success")[0];
		if (priceTag) {
			const currency = await bricksToCurrency(
				parseInt(priceTag.textContent!.replace(/,/g, ""), 10),
				irlCurrency,
			);

			if (currency) {
				const spanTag = document.createElement("span");
				spanTag.classList.add("text-muted");
				spanTag.style.fontSize = "0.7rem";
				spanTag.style.fontWeight = "lighter";
				spanTag.innerText = ` (${currency})`;
				applyKilnDisclosureTitle(
					spanTag,
					showDisclosures,
					"IRL currency conversion",
				);
				priceTag.appendChild(spanTag);
			}
		}
	}
}
