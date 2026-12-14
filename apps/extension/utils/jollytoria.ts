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

import type { Extension, Polytoria } from "@kiln/schemas";
import errorIcon from "@/assets/error.svg";
import { escapeHtml, safeHttpUrl } from "@/utils/escapeHtml";
import { festoon, SNOW_CAP_URL } from "@/utils/jollytoriaDecor";
import { presentSvg } from "@/utils/jollytoriaPresent";
import { sendMessage } from "@/utils/messaging";
import { _jollytoriaOpenedDoors } from "@/utils/storage";
import { getUserDetails, kilnDisclosureBadgeHtml } from "@/utils/utilities";

export const JOLLYTORIA_PARAM = "jollytoria";

const GIFT_COUNT = 12;
const DAY_MS = 24 * 60 * 60 * 1000;
const BLOG_URL = "https://blog.polytoria.com/12-days-of-jollytoria/";
const BANNER_URL =
	"https://blog.polytoria.com/content/images/size/w2000/2026/12/Render.png";

type Jollytoria = Extension.JollytoriaApi["data"];
type Gift = Jollytoria["gifts"][number];
type EventItem = Polytoria.EventItemsApi[number];

const STYLES = `
.kiln-advent { position: fixed; inset: 0; z-index: 2147483000; display: flex; flex-direction: column; gap: 12px; height: 100dvh; padding: clamp(10px, 2.5vmin, 28px); color: #fff; background: linear-gradient(rgb(40 4 8 / 55%), rgb(6 30 16 / 70%)), url('${BANNER_URL}') center / cover #0c2418; }
.kiln-advent [hidden] { display: none !important; }
.kiln-advent h1, .kiln-advent h2 { margin: 0; color: #fff; text-shadow: 0 2px 8px rgb(0 0 0 / 70%); }
.kiln-advent h1 { font-size: clamp(1.3rem, 4.5vmin, 2.6rem); color: #ffe9ad; text-shadow: 0 2px 0 #7a0f1a, 0 4px 12px rgb(0 0 0 / 80%); }
.kiln-advent-bar { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; text-shadow: 0 1px 4px rgb(0 0 0 / 90%); }
.kiln-advent-view { position: relative; flex: 1; min-height: 0; }
.kiln-advent-board { container-type: size; display: flex; align-items: center; justify-content: center; }
.kiln-advent-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.8cqmin; width: min(100cqw, 133cqh); }
.kiln-advent-footer { position: relative; margin: 0; text-align: center; font-size: 0.8rem; text-shadow: 0 1px 4px rgb(0 0 0 / 90%); }
.kiln-advent-footer a { color: #ffe39a; }
.kiln-advent-toast { position: absolute; z-index: 3; left: 50%; bottom: clamp(10px, 2.5vmin, 28px); transform: translateX(-50%); width: max-content; max-width: calc(100% - 24px); margin: 0; padding: 8px 18px; border: 2px solid #d9ae4e; border-radius: 999px; background: #0c2418; box-shadow: 0 6px 18px rgb(0 0 0 / 60%); text-align: center; font-size: 0.85rem; font-weight: 700; }
.kiln-advent-toast:empty { display: none; }
.kiln-advent-detail { display: flex; overflow-y: auto; }
.kiln-advent-panel { width: min(100%, 720px); margin: auto; overflow: hidden; border: 3px solid #d9ae4e; border-radius: 20px; background: linear-gradient(160deg, #2a6a45, #0c2418 65%); box-shadow: inset 0 2px 0 rgb(255 255 255 / 30%), inset 0 -6px 12px rgb(0 0 0 / 45%), 0 8px 0 #7a5a1c, 0 18px 40px rgb(0 0 0 / 65%); }
.kiln-advent-panel { position: relative; }
.kiln-advent-panel::before { content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 0; box-sizing: border-box; pointer-events: none; z-index: 1; border-style: solid; border-color: transparent; border-width: 26px 32px 0; border-image: url(${SNOW_CAP_URL}) 50 50 0 50 / 26px 32px 0 32px round; }
.kiln-advent-panel > img { display: block; width: 100%; aspect-ratio: 16 / 9; max-height: 42dvh; object-fit: cover; }
.kiln-advent-body { padding: 20px; }
.kiln-advent-nav { display: flex; justify-content: space-between; gap: 8px; margin: 0 auto; width: min(100%, 720px); }
.kiln-advent-door { container-type: inline-size; position: relative; aspect-ratio: 1; padding: 0; border: 0; border-radius: 18px; background: none; color: #fff; cursor: pointer; transition: transform 0.2s; }
.kiln-advent-door:hover { z-index: 1; transform: translateY(-4px) scale(1.04); }
.kiln-advent .kiln-advent-door:focus-visible { outline: 3px solid #ffe39a; outline-offset: 2px; }
.kiln-advent-present { display: block; width: 100%; height: 100%; overflow: visible; }
.kiln-advent-lid { transform-box: fill-box; transform-origin: 20% 100%; transition: transform 0.6s cubic-bezier(0.3, 0.7, 0.3, 1.3), opacity 0.4s 0.25s; }
.kiln-advent-inside { position: absolute; z-index: 1; left: 18%; top: -2%; width: 64%; aspect-ratio: 16 / 11; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 3px solid #fff; border-radius: 10px; background: radial-gradient(circle, #fff3c4, #d9952f); box-shadow: 0 8px 14px rgb(0 0 0 / 55%); opacity: 0; transform: translateY(45%) scale(0.4); transition: transform 0.55s 0.15s cubic-bezier(0.3, 0.7, 0.3, 1.4), opacity 0.25s 0.15s; pointer-events: none; }
.kiln-advent-inside img { width: 100%; height: 100%; object-fit: cover; }
.kiln-advent-inside i { color: #7a3b00; font-size: 18cqw; }
.kiln-advent-hint { position: absolute; z-index: 1; left: 50%; bottom: -2px; transform: translateX(-50%); padding: 1px 10px; border-radius: 999px; background: linear-gradient(#fff, #dbe6f5); box-shadow: 0 3px 6px rgb(0 0 0 / 45%); color: #1d2b45; font-size: clamp(0.6rem, 7cqw, 0.9rem); font-weight: 700; white-space: nowrap; }
.kiln-advent-door[data-state="locked"] .kiln-advent-present { filter: saturate(0.55) brightness(0.6); }
.kiln-advent-door[data-state="ready"] .kiln-advent-present { animation: kiln-advent-bob 1.8s ease-in-out infinite; }
.kiln-advent-door[data-state="open"] .kiln-advent-lid { transform: translate(-22%, -55%) rotate(-28deg); opacity: 0; }
.kiln-advent-door[data-state="open"] .kiln-advent-inside { opacity: 1; transform: rotate(-3deg); }
.kiln-advent-door[data-state="open"] .kiln-advent-hint { display: none; }
.kiln-advent-door[data-shake] { animation: kiln-advent-shake 0.4s; }
.kiln-advent-collected { position: absolute; top: 0; left: 0; z-index: 2; display: none; flex-direction: column; align-items: center; padding: 3px 8px 5px; border-radius: 10px 4px 10px 4px; background: linear-gradient(#5aa7e8, #2f6fb5); box-shadow: 0 3px 6px rgb(0 0 0 / 45%); font-size: clamp(0.55rem, 7cqw, 0.85rem); font-weight: 700; line-height: 1.1; }
.kiln-advent-door[data-collected] .kiln-advent-collected { display: flex; }
@container (max-aspect-ratio: 1 / 1) {
	.kiln-advent-grid { grid-template-columns: repeat(3, 1fr); width: min(100cqw, 73cqh); }
}
@keyframes kiln-advent-bob { 0%, 100% { filter: drop-shadow(0 0 4px rgb(255 215 102 / 50%)); transform: translateY(0); } 50% { filter: drop-shadow(0 0 14px #ffd766); transform: translateY(-5px); } }
@keyframes kiln-advent-shake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
@media (prefers-reduced-motion: reduce) {
	.kiln-advent-door, .kiln-advent-door .kiln-advent-present { animation: none !important; }
	.kiln-advent-door, .kiln-advent-lid, .kiln-advent-inside { transition: none; }
}
`;

const formatTime = (time: number) =>
	new Date(time).toLocaleString(undefined, {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
	});

const releaseTime = (event: Jollytoria, day: number) =>
	Date.parse(event.startsAt) + (day - 1) * DAY_MS;

function formatCountdown(milliseconds: number) {
	const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
	const days = Math.floor(seconds / 86400);
	const clock = [
		Math.floor(seconds / 3600) % 24,
		Math.floor(seconds / 60) % 60,
		seconds % 60,
	]
		.map((part) => String(part).padStart(2, "0"))
		.join(":");
	return days ? `${days}d ${clock}` : clock;
}

function statusText(event: Jollytoria) {
	const endsAt = Date.parse(event.endsAt);
	const now = Date.now();
	if (now >= endsAt) return "This event has ended and the gifts have opened.";

	for (let day = 1; day <= GIFT_COUNT; day++) {
		const releasesAt = releaseTime(event, day);
		if (now < releasesAt)
			return `Gift ${day} unlocks in ${formatCountdown(releasesAt - now)}`;
	}
	return `Every gift is unlocked. Claim them before ${formatTime(endsAt)}.`;
}

function pageHtml(event: Jollytoria, showDisclosures: boolean) {
	const endsAt = Date.parse(event.endsAt);

	return `
		<div class="kiln-advent-bar">
			<div>
				<h1>12 Days of Jollytoria${kilnDisclosureBadgeHtml(showDisclosures)}</h1>
				<div class="fw-bold" data-kiln="advent-status" style="font-variant-numeric: tabular-nums;"></div>
			</div>
			<button type="button" class="btn btn-sm btn-secondary flex-shrink-0" data-kiln="advent-close">
				<i class="fas fa-times me-1"></i>Close
			</button>
		</div>
		<div class="kiln-advent-view kiln-advent-board" data-kiln="advent-board">
			<div class="kiln-advent-grid" data-kiln="advent-grid"></div>
		</div>
		<div class="kiln-advent-view kiln-advent-detail" data-kiln="advent-detail" hidden></div>
		<div class="kiln-advent-nav" data-kiln="advent-nav" hidden>
			<button type="button" class="btn btn-sm btn-secondary" data-kiln="advent-previous"><i class="fas fa-chevron-left me-1"></i>Previous</button>
			<button type="button" class="btn btn-sm btn-warning" data-kiln="advent-back"><i class="fas fa-th me-1"></i>Calendar</button>
			<button type="button" class="btn btn-sm btn-secondary" data-kiln="advent-next">Next<i class="fas fa-chevron-right ms-1"></i></button>
		</div>
		<p class="kiln-advent-toast" data-kiln="advent-notice" role="status"></p>
		<p class="kiln-advent-footer">
			A new gift from a different world each day at 7 PM UTC. Claim them until ${escapeHtml(formatTime(endsAt))}, then they unwrap into items.
			<a href="${BLOG_URL}" target="_blank" rel="noopener noreferrer">Read the announcement</a>
		</p>
	`;
}

function doorElement(day: number) {
	const door = document.createElement("button");
	door.type = "button";
	door.className = "kiln-advent-door";
	door.dataset.day = String(day);
	door.innerHTML = `
		${presentSvg(day)}
		<span class="kiln-advent-inside"><i class="fas fa-gift"></i></span>
		<span class="kiln-advent-hint"></span>
		<span class="kiln-advent-collected"><i class="fas fa-check"></i>owned</span>
	`;
	return door;
}

function giftPanel(gift: Gift) {
	const panel = document.createElement("div");
	panel.className = "kiln-advent-panel";
	panel.innerHTML = `
		<img data-kiln="gift-thumbnail" src="${errorIcon}" alt="">
		<div class="kiln-advent-body">
			<div class="d-flex align-items-center justify-content-between gap-3 flex-wrap">
				<div>
					<small class="text-uppercase" style="color: #ffe39a;">Day ${gift.day}</small>
					<h2 data-kiln="gift-world">World #${gift.placeId}</h2>
					<div data-kiln="gift-item"></div>
				</div>
				<a class="btn btn-success" href="/places/${gift.placeId}"><i class="fas fa-play me-1"></i>Go to World</a>
			</div>
			<details class="mt-3">
				<summary>Spoiler: how to get this gift</summary>
				<p class="mb-0 mt-2" style="white-space: pre-line;">${escapeHtml(gift.howTo)}</p>
			</details>
		</div>
	`;
	return panel;
}

async function fillWorld(
	card: HTMLElement,
	door: HTMLElement,
	placeId: number,
) {
	const result = await sendMessage("getPlace", placeId);
	if (!result.ok) return;
	card.querySelector('[data-kiln="gift-world"]')!.textContent =
		result.data.name;
	const thumbnail = safeHttpUrl(result.data.thumbnail);
	if (!thumbnail) return;
	card.querySelector<HTMLImageElement>('[data-kiln="gift-thumbnail"]')!.src =
		thumbnail;
	const image = document.createElement("img");
	image.src = thumbnail;
	image.alt = "";
	door.querySelector(".kiln-advent-inside")!.replaceChildren(image);
}

function fillItem(card: HTMLElement, item: EventItem) {
	const element = card.querySelector<HTMLElement>('[data-kiln="gift-item"]')!;
	element.innerHTML = `
		<a href="/store/${item.assetID}">${escapeHtml(item.asset.name)}</a>
		${
			item.isOwned
				? `<span class="badge bg-success ms-1"><i class="fas fa-check me-1"></i>Collected</span>`
				: `<span class="badge bg-secondary ms-1">Not collected</span>`
		}
	`;
}

async function loadItems() {
	const user = await getUserDetails();
	if (!user) return [];
	const result = await sendMessage("getEventProgress", user.userId);
	return result.ok ? result.data : [];
}

async function showCalendar(
	page: HTMLElement,
	event: Jollytoria,
	signal: AbortSignal,
	dismiss: () => void,
) {
	const find = <T extends HTMLElement = HTMLElement>(name: string) =>
		page.querySelector<T>(`[data-kiln="advent-${name}"]`)!;
	const board = find("board");
	const grid = find("grid");
	const detail = find("detail");
	const nav = find("nav");
	const status = find("status");
	const notice = find("notice");
	const previous = find<HTMLButtonElement>("previous");
	const next = find<HTMLButtonElement>("next");

	const stored = await _jollytoriaOpenedDoors.getValue();
	if (signal.aborted) return;
	const opened = new Set(stored[event.slug] ?? []);
	const panels = new Map<number, HTMLElement>();
	const doors = new Map<number, HTMLButtonElement>();
	let selected: number | undefined;
	let pending: ReturnType<typeof setTimeout> | undefined;

	let noticeTimer: ReturnType<typeof setTimeout> | undefined;
	const announce = (message: string) => {
		clearTimeout(noticeTimer);
		notice.textContent = message;
		noticeTimer = setTimeout(() => {
			notice.textContent = "";
		}, 3000);
	};

	const isUnlocked = (day: number) => {
		const now = Date.now();
		return now >= releaseTime(event, day) || now >= Date.parse(event.endsAt);
	};

	const neighbour = (step: number) => {
		for (
			let day = (selected ?? 0) + step;
			day >= 1 && day <= GIFT_COUNT;
			day += step
		)
			if (panels.has(day)) return day;
	};

	const refresh = () => {
		status.textContent = statusText(event);
		previous.disabled = !neighbour(-1);
		next.disabled = !neighbour(1);
		for (const [day, door] of doors) {
			const state = !isUnlocked(day)
				? "locked"
				: opened.has(day)
					? "open"
					: "ready";
			door.dataset.state = state;
			door.setAttribute(
				"aria-label",
				`Day ${day}, ${state === "ready" ? "ready to open" : state}`,
			);
			door.querySelector(".kiln-advent-hint")!.textContent =
				state === "locked"
					? new Date(releaseTime(event, day)).toLocaleDateString(undefined, {
							month: "short",
							day: "numeric",
						})
					: "Open me!";
		}
	};

	const open = (day: number) => {
		if (!opened.has(day)) {
			opened.add(day);
			void _jollytoriaOpenedDoors.setValue({
				...stored,
				[event.slug]: [...opened],
			});
		}
		selected = day;
		detail.replaceChildren(panels.get(day)!);
		board.hidden = true;
		detail.hidden = false;
		nav.hidden = false;
		notice.textContent = "";
		refresh();
		find("back").focus();
	};

	const close = () => {
		const door = doors.get(selected!);
		selected = undefined;
		board.hidden = false;
		detail.hidden = true;
		nav.hidden = true;
		refresh();
		door?.focus();
	};

	for (let day = 1; day <= GIFT_COUNT; day++) {
		const door = doorElement(day);
		doors.set(day, door);
		grid.appendChild(door);
		door.addEventListener("click", () => {
			clearTimeout(pending);
			pending = undefined;
			notice.textContent = "";
			if (!isUnlocked(day)) {
				door.dataset.shake = "";
				door.addEventListener("animationend", () => delete door.dataset.shake, {
					once: true,
				});
			} else if (!panels.has(day)) {
				announce(
					`The day ${day} gift is not in the guide yet. Check back soon!`,
				);
			} else if (opened.has(day)) {
				open(day);
			} else {
				door.dataset.state = "open";
				pending = setTimeout(() => {
					pending = undefined;
					open(day);
				}, 800);
			}
		});
	}

	find("close").addEventListener("click", dismiss);
	find("back").addEventListener("click", close);
	for (const [button, step] of [
		[previous, -1],
		[next, 1],
	] as const)
		button.addEventListener("click", () => {
			const day = neighbour(step);
			if (day) open(day);
		});
	document.addEventListener(
		"keydown",
		(e) => {
			if (e.key !== "Escape") return;
			if (selected) close();
			else dismiss();
		},
		{ signal },
	);

	let items: EventItem[] = [];
	const applyItem = (gift: Gift) => {
		const item = items.find((entry) => entry.assetID === gift.itemId);
		if (!item) return;
		fillItem(panels.get(gift.day)!, item);
		if (item.isOwned) doors.get(gift.day)!.dataset.collected = "";
	};

	const reveal = () => {
		for (const gift of event.gifts) {
			const door = doors.get(gift.day);
			if (!door || panels.has(gift.day) || !isUnlocked(gift.day)) continue;
			const panel = giftPanel(gift);
			panels.set(gift.day, panel);
			void fillWorld(panel, door, gift.placeId);
			applyItem(gift);
		}
	};

	reveal();
	refresh();

	const timer = setInterval(() => {
		if (pending) return;
		reveal();
		refresh();
	}, 1000);

	signal.addEventListener("abort", () => {
		clearInterval(timer);
		clearTimeout(pending);
	});

	items = await loadItems();
	for (const gift of event.gifts) if (panels.has(gift.day)) applyItem(gift);
}

export async function showJollytoriaPage(showDisclosures: boolean) {
	if (document.querySelector(".kiln-advent")) return;

	const controller = new AbortController();
	const opener = document.activeElement as HTMLElement | null;
	const overflow = document.body.style.overflow;
	const style = document.createElement("style");
	style.textContent = STYLES;
	const page = document.createElement("div");
	page.className = "kiln-advent";
	page.innerHTML = `
		<div class="m-auto spinner-border" role="status">
			<span class="visually-hidden">Loading...</span>
		</div>
	`;
	document.head.appendChild(style);
	document.body.appendChild(page);
	document.body.style.overflow = "hidden";

	const dismiss = () => {
		controller.abort();
		page.remove();
		style.remove();
		document.body.style.overflow = overflow;
		const url = new URL(window.location.href);
		if (url.searchParams.has(JOLLYTORIA_PARAM)) {
			url.searchParams.delete(JOLLYTORIA_PARAM);
			window.history.replaceState(window.history.state, "", url);
		}
		opener?.focus();
	};

	const result = await sendMessage("getJollytoria");
	if (controller.signal.aborted) return;
	if (!result.ok) {
		page.innerHTML = `
			<div class="m-auto text-center">
				<img src="${errorIcon}" width="80" height="80" alt="">
				<p>The Jollytoria guide could not be loaded right now. Please try again later.</p>
				<button type="button" class="btn btn-sm btn-secondary">Close</button>
			</div>
		`;
		page.querySelector("button")!.addEventListener("click", dismiss);
		return;
	}
	page.innerHTML = pageHtml(result.data, showDisclosures);
	festoon(page, { bleed: 0, flakes: 45, lights: false });
	await showCalendar(page, result.data, controller.signal, dismiss);
}
