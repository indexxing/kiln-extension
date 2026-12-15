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

import type { PublicPath } from "wxt/browser";
import errorIcon from "@/assets/error.svg";
import { escapeHtml, safeHttpUrl } from "@/utils/escapeHtml";
import { sendMessage } from "@/utils/messaging";
import { RECAP_NAME } from "@/utils/recap";

export const RECAP_EVENT_ART: Record<string, PublicPath> = {
	halloween26: "/images/recap-halloween26.webp",
};

export function recapPlural(
	count: number,
	word: string,
	pluralWord = `${word}s`,
) {
	return `${count.toLocaleString("en-US")} ${count === 1 ? word : pluralWord}`;
}

export function recapCountUp(root: HTMLElement) {
	const reduceMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	for (const el of root.querySelectorAll<HTMLElement>("[data-kiln-count]")) {
		const target = Number(el.dataset.kilnCount);
		const delay = Number(el.dataset.kilnDelay ?? 0);
		if (reduceMotion || !Number.isFinite(target) || target === 0) {
			el.textContent = target.toLocaleString("en-US");
			continue;
		}
		el.textContent = "0";
		setTimeout(() => {
			const started = performance.now();
			const step = (time: number) => {
				const progress = Math.min(1, (time - started) / 1300);
				const eased = 1 - (1 - progress) ** 3;
				el.textContent = Math.round(target * eased).toLocaleString("en-US");
				if (progress < 1 && el.isConnected) requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
		}, delay);
	}
}

export function recapFillPlaceThumbnails(root: HTMLElement) {
	for (const img of root.querySelectorAll<HTMLImageElement>(
		"img[data-kiln-place-thumb]:not([data-kiln-filled])",
	)) {
		img.dataset.kilnFilled = "true";
		(async () => {
			const place = await sendMessage(
				"getPlace",
				Number(img.dataset.kilnPlaceThumb),
			);
			const url = place.ok ? safeHttpUrl(place.data.thumbnail) : "";
			if (url) img.src = url;
			else img.style.visibility = "hidden";
		})();
	}
}

export function recapItemImage(item: { thumbnailUrl: string }): string {
	return escapeHtml(safeHttpUrl(item.thumbnailUrl) || errorIcon);
}

const BINDER_RINGS = `<svg class="kiln-recap-rings" viewBox="-8 -56 63 64" aria-hidden="true"><circle cx="0" cy="0" r="7"/><circle cx="16" cy="0" r="7"/><path class="is-back" d="M17 -52C24 -52 29 -43 31 -32M33 -52C40 -52 45 -43 47 -32"/><path d="M0 0L2 -30C3 -44 9 -52 17 -52M16 0L18 -30C19 -44 25 -52 33 -52"/></svg>`;

export function recapWidgetHtml(
	year: number,
	imageUrl: string,
	showDisclosure: string,
): string {
	return `
		<div class="kiln-recap-card position-relative mb-3">
			${BINDER_RINGS.repeat(4)}
			<div class="kiln-recap-card-head text-center text-uppercase fw-bold">The Kiln Recap${showDisclosure}</div>
			<div class="kiln-recap-card-body">
				<div class="row g-3 align-items-center">
					<div class="col-md-6">
						<img class="img-fluid rounded-3 w-100 kiln-recap-card-art" src="${escapeHtml(imageUrl)}" alt="">
					</div>
					<div class="col-md-6">
						<h4 class="fw-bold mb-2">Your ${year} Recap</h4>
						<p class="mb-3 kiln-recap-card-text">Your year on Polytoria, all wrapped up. Open it whenever you're ready.</p>
						<button type="button" class="btn w-100 fw-bold stretched-link kiln-recap-card-btn" data-kiln="recap-open"><i class="fas fa-gift me-2"></i>Open</button>
					</div>
				</div>
				<p class="alert alert-danger small py-2 mt-3 mb-0 d-none" data-kiln="recap-error"></p>
			</div>
		</div>
	`;
}

export function openRecapUnwrap(year: number, imageUrl: string) {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		return null;

	const overlay = document.createElement("div");
	overlay.className = "kiln-recap-unwrap";
	overlay.setAttribute("role", "dialog");
	overlay.setAttribute("aria-modal", "true");
	overlay.setAttribute("aria-label", `Opening your ${year} ${RECAP_NAME}`);
	overlay.innerHTML = `
		<button type="button" class="btn btn-link text-white-50 text-decoration-none position-absolute top-0 end-0 m-3" data-kiln="unwrap-cancel">Cancel</button>
		<div class="kiln-recap-gift" aria-hidden="true">
			<div class="kiln-recap-gift-tile">
				<div class="kiln-recap-gift-front">
					<span class="kiln-recap-gift-ribbon is-vertical"></span>
					<span class="kiln-recap-gift-ribbon is-horizontal"></span>
					<svg class="kiln-recap-gift-bow" viewBox="0 0 120 90"><path d="M60 36C44 10 14 4 10 24S34 50 60 36Z"/><path d="M60 36C76 10 106 4 110 24S86 50 60 36Z"/><path d="M56 38L30 80l15-4 8 11 12-47Z"/><path d="M64 38l26 42-15-4-8 11-12-47Z"/><rect x="48" y="24" width="24" height="24" rx="7"/></svg>
				</div>
				<img class="kiln-recap-gift-back" src="${escapeHtml(imageUrl)}" alt="">
			</div>
		</div>
		<h5 class="text-white fw-bold mb-0" role="status">Loading your ${year}...</h5>
	`;

	const started = performance.now();
	let cancelled = false;
	const wait = (ms: number) =>
		new Promise<void>((resolve) => setTimeout(resolve, ms));
	const onKey = (event: KeyboardEvent) => {
		if (event.key === "Escape") cancel();
	};
	const cancel = () => {
		cancelled = true;
		document.removeEventListener("keydown", onKey, true);
		overlay.remove();
	};

	const close = overlay.querySelector<HTMLButtonElement>(
		'[data-kiln="unwrap-cancel"]',
	)!;
	close.addEventListener("click", cancel);
	document.addEventListener("keydown", onKey, true);
	document.body.appendChild(overlay);
	close.focus({ preventScroll: true });

	const expand = () => {
		const tile = overlay.querySelector<HTMLElement>(".kiln-recap-gift-back")!;
		const from = tile.getBoundingClientRect();
		const full = window.innerWidth <= 520;
		const width = full
			? overlay.clientWidth
			: Math.min(440, overlay.clientWidth);
		const height = full
			? overlay.clientHeight
			: Math.min(820, overlay.clientHeight);

		const frame = document.createElement("div");
		frame.className = "kiln-recap-expand";
		frame.innerHTML = `<img src="${escapeHtml(imageUrl)}" alt="">`;
		Object.assign(frame.style, {
			left: `${from.left}px`,
			top: `${from.top}px`,
			width: `${from.width}px`,
			height: `${from.height}px`,
		});
		overlay.appendChild(frame);
		frame.getBoundingClientRect();

		overlay.classList.add("is-expanding");
		Object.assign(frame.style, {
			left: `${(overlay.clientWidth - width) / 2}px`,
			top: `${(overlay.clientHeight - height) / 2}px`,
			width: `${width}px`,
			height: `${height}px`,
		});
	};

	return {
		isCancelled: () => cancelled,
		async burst() {
			await wait(Math.max(0, 1500 - (performance.now() - started)));
			if (cancelled) return;
			overlay.classList.add("is-open");
			await wait(1050);
			if (cancelled) return;
			expand();
			await wait(650);
		},
		dismiss() {
			document.removeEventListener("keydown", onKey, true);
			const reel = document.querySelector<HTMLElement>(".kiln-recap-reel");
			if (reel) {
				reel.style.animation = "none";
				overlay.classList.add("is-handoff");
			}
			overlay.classList.add("is-leaving");
			setTimeout(() => overlay.remove(), 850);
		},
	};
}

export function recapStyles(): string {
	return `
	.kiln-recap-card { max-width: 856px; margin: 26px auto 0; border-radius: 18px; background: linear-gradient(#643f41, #7c5b52); border-bottom: 4px solid #5a3c38; color: #fbe9e6; }
	.kiln-recap-card-head { padding: 14px 70px; border-radius: 18px 18px 0 0; background: repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.035) 0 22px, transparent 22px 44px) #764c4e; color: #c0989a; }
	.kiln-recap-card-body { margin: 0 10px 8px; padding: 18px; border: 3px solid #8f6763; border-top: 0; border-radius: 0 0 10px 10px; }
	.kiln-recap-card h4 { color: #fbe9e6; }
	.kiln-recap-card-text { color: #dcbab7; }
	.kiln-recap-card-art { aspect-ratio: 16 / 9; object-fit: cover; }
	.kiln-recap-card-btn, .kiln-recap-card-btn:hover, .kiln-recap-card-btn:focus-visible, .kiln-recap-card-btn:active, .kiln-recap-card-btn:disabled { position: static; padding: 10px; border: 0; color: #fff !important; background: repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.06) 0 18px, transparent 18px 36px) #709f68 !important; }
	.kiln-recap-card:hover .kiln-recap-card-btn:not(:disabled), .kiln-recap-card-btn:focus-visible { filter: brightness(1.1); }
	.kiln-recap-rings { position: absolute; top: -24px; width: 63px; height: 64px; fill: none; stroke: #b37d7b; stroke-width: 6; stroke-linecap: round; pointer-events: none; }
	.kiln-recap-rings circle { fill: #5a3839; stroke: none; }
	.kiln-recap-rings .is-back { stroke: #8e605f; }
	.kiln-recap-rings:nth-of-type(1) { left: 54px; }
	.kiln-recap-rings:nth-of-type(2) { left: 115px; }
	.kiln-recap-rings:nth-of-type(3) { right: 54px; transform: scaleX(-1); }
	.kiln-recap-rings:nth-of-type(4) { right: 115px; transform: scaleX(-1); }
	@media (max-width: 767px) { .kiln-recap-rings:nth-of-type(2n) { display: none; } .kiln-recap-rings:nth-of-type(1) { left: 14px; } .kiln-recap-rings:nth-of-type(3) { right: 14px; } }

	.kiln-recap-unwrap { position: fixed; inset: 0; z-index: 100001; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; background: rgba(0, 0, 0, 0.9); animation: recapFade 0.25s ease both; }
	.kiln-recap-unwrap.is-leaving { animation: none; opacity: 0; pointer-events: none; transition: opacity 0.4s ease; }
	.kiln-recap-unwrap.is-leaving.is-handoff { background: transparent; transition: opacity 0.3s ease 0.5s; }
	.kiln-recap-gift { width: min(320px, 80vw); aspect-ratio: 16 / 11; perspective: 900px; }
	.kiln-recap-gift-tile { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; animation: recapGiftWiggle 1.2s ease-in-out infinite; }
	.kiln-recap-gift-front, .kiln-recap-gift-back { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 14px; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
	.kiln-recap-gift-front { overflow: hidden; background: #a98583; box-shadow: inset 0 -6px 0 rgba(0, 0, 0, 0.15); }
	.kiln-recap-gift-back { object-fit: cover; transform: rotateY(180deg); }
	.kiln-recap-gift-ribbon { position: absolute; background: #ad5f5b; transition: transform 0.35s ease-in; }
	.kiln-recap-gift-ribbon.is-vertical { top: 0; bottom: 0; left: calc(50% - 11px); width: 22px; }
	.kiln-recap-gift-ribbon.is-horizontal { left: 0; right: 0; top: calc(50% - 11px); height: 22px; }
	.kiln-recap-gift-bow { position: absolute; left: 50%; top: 50%; width: 120px; height: 90px; margin: -36px 0 0 -60px; fill: #ad5f5b; transition: transform 0.35s ease-in, opacity 0.35s ease-in; }
	.kiln-recap-unwrap.is-open .kiln-recap-gift-ribbon.is-vertical { transform: translateY(-100%); }
	.kiln-recap-unwrap.is-open .kiln-recap-gift-ribbon.is-horizontal { transform: translateX(100%); }
	.kiln-recap-unwrap.is-open .kiln-recap-gift-bow { transform: translateY(60px) rotate(12deg); opacity: 0; }
	.kiln-recap-unwrap.is-open .kiln-recap-gift-tile { animation: recapGiftFlip 0.7s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both; }
	.kiln-recap-expand { position: absolute; overflow: hidden; border-radius: 16px; background: #1a0b04; transition: left 0.6s cubic-bezier(0.7, 0, 0.2, 1), top 0.6s cubic-bezier(0.7, 0, 0.2, 1), width 0.6s cubic-bezier(0.7, 0, 0.2, 1), height 0.6s cubic-bezier(0.7, 0, 0.2, 1), border-radius 0.6s ease; }
	.kiln-recap-expand img { width: 100%; height: 100%; object-fit: cover; transition: object-position 0.6s ease, filter 0.6s ease, transform 0.6s ease; }
	.kiln-recap-unwrap.is-expanding .kiln-recap-expand { border-radius: var(--bs-border-radius-lg, 0.5rem); }
	@media (max-width: 520px) { .kiln-recap-unwrap.is-expanding .kiln-recap-expand { border-radius: 0; } }
	.kiln-recap-unwrap.is-expanding .kiln-recap-expand img { object-position: 72% center; filter: brightness(0.6); transform: scale(1.2) translate(2%, 1%); }
	.kiln-recap-unwrap > h5, .kiln-recap-unwrap > .btn { transition: opacity 0.25s ease; }
	.kiln-recap-unwrap.is-expanding > h5, .kiln-recap-unwrap.is-expanding > .btn { opacity: 0; }
	.kiln-recap-unwrap.is-expanding .kiln-recap-gift { visibility: hidden; }
	@keyframes recapGiftWiggle { 0%, 50%, 100% { transform: none; } 60% { transform: rotate(-3deg); } 70% { transform: rotate(3deg); } 80% { transform: rotate(-2deg); } 90% { transform: rotate(1deg); } }
	@keyframes recapGiftFlip { to { transform: rotateY(180deg) scale(1.15); } }

	.kiln-recap-reel { position: fixed; inset: 0; z-index: 100000; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.9); animation: recapFade 0.35s ease both; color: #fff; }
	.kiln-recap-stage { position: relative; width: min(440px, 100vw); height: min(820px, 100dvh); border-radius: var(--bs-border-radius-lg, 0.5rem); overflow: hidden; user-select: none; -webkit-user-select: none; touch-action: manipulation; }
	@media (max-width: 520px) { .kiln-recap-stage { width: 100vw; height: 100dvh; border-radius: 0; } }
	.kiln-recap-progress { position: absolute; top: 4px; left: 12px; right: 12px; display: flex; gap: 4px; z-index: 5; }
	.kiln-recap-progress > button { flex: 1; min-width: 0; padding: 8px 0; border: 0; background: transparent; cursor: pointer; }
	.kiln-recap-progress > button > span { display: block; height: 3px; border-radius: 3px; background: rgba(255, 255, 255, 0.25); overflow: hidden; transition: transform 0.15s ease; }
	.kiln-recap-progress > button:hover > span, .kiln-recap-progress > button:focus-visible > span { transform: scaleY(2); background: rgba(255, 255, 255, 0.5); }
	.kiln-recap-progress > button > span > span { display: block; height: 100%; width: 0; background: #fff; }
	.kiln-recap-progress > button.is-done > span > span { width: 100%; }
	.kiln-recap-progress > button.is-current > span > span { animation: recapFill var(--dur, 6s) linear forwards; }
	.kiln-recap-reel.is-paused .kiln-recap-progress > button.is-current > span > span { animation-play-state: paused; }
	.kiln-recap-reel-controls { position: absolute; top: 24px; right: 12px; z-index: 6; display: flex; gap: 6px; }
	.kiln-recap-reel-controls button { width: 34px; height: 34px; border-radius: 50%; border: 0; background: rgba(0, 0, 0, 0.35); color: #fff; display: flex; align-items: center; justify-content: center; }
	.kiln-recap-reel-brand { position: absolute; top: 30px; left: 16px; z-index: 6; font-weight: 700; }
	.kiln-recap-slide { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding: 84px 28px 40px; opacity: 0; pointer-events: none; transform: scale(1.04); transition: opacity 0.45s ease, transform 0.45s ease; overflow: hidden; }
	.kiln-recap-slide.is-active { opacity: 1; transform: none; pointer-events: auto; }
	.kiln-recap-slide > * { position: relative; z-index: 2; }
	.kiln-recap-big { font-size: clamp(3.2rem, 15vw, 5rem); font-weight: 900; line-height: 1; }
	.kiln-recap-mid { font-size: clamp(1.8rem, 8vw, 2.5rem); font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }
	.kiln-recap-icon { font-size: 5rem; }
	.kiln-recap-feature-art { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: var(--bs-border-radius-lg, 0.5rem); background: rgba(255, 255, 255, 0.1); box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35); transform: rotate(-2deg); }
	.kiln-recap-slide [data-a] { opacity: 0; }
	.kiln-recap-slide.is-active [data-a="rise"] { animation: recapRise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--d, 0ms); }
	.kiln-recap-slide.is-active [data-a="pop"] { animation: recapPop 0.6s cubic-bezier(0.3, 1.5, 0.5, 1) both; animation-delay: var(--d, 0ms); }
	.kiln-recap-slide.is-active [data-a="zoom"] { animation: recapZoom 0.9s cubic-bezier(0.2, 0.9, 0.3, 1.2) both; animation-delay: var(--d, 0ms); }
	.kiln-recap-slide.is-active [data-a="fade"] { animation: recapFade 0.9s ease both; animation-delay: var(--d, 0ms); }
	.kiln-recap-slide.is-active [data-a="spin"] { animation: recapSpin 1.1s cubic-bezier(0.2, 0.9, 0.3, 1.2) both; animation-delay: var(--d, 0ms); }
	.kiln-recap-kenburns { position: absolute !important; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 72% center; z-index: 0 !important; filter: brightness(0.6); }
	.kiln-recap-slide.is-active .kiln-recap-kenburns { animation: recapKenBurns 9s ease-out both; }
	.kiln-recap-blocks { position: absolute !important; inset: 0; z-index: 0 !important; pointer-events: none; }
	.kiln-recap-blocks span { position: absolute; width: 300px; height: 300px; border-radius: 40px; background: rgba(255, 255, 255, 0.07); animation: recapTumble 24s linear infinite; }
	.kiln-recap-blocks span:nth-child(1) { top: -110px; left: -120px; }
	.kiln-recap-blocks span:nth-child(2) { bottom: -90px; right: -130px; animation-duration: 32s; animation-direction: reverse; }
	.kiln-recap-blocks span:nth-child(3) { bottom: 22%; left: -230px; animation-duration: 18s; }
	.kiln-recap-particles { position: absolute !important; inset: 0; z-index: 1 !important; pointer-events: none; overflow: hidden; }
	.kiln-recap-particles span { position: absolute; top: -10%; animation: recapFall linear infinite; }
	.kiln-recap-particles.is-rising span { top: auto; bottom: -10%; animation-name: recapRiseUp; }
	.kiln-recap-bg { position: absolute !important; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0 !important; }
	.kiln-recap-bg.is-blurred { filter: blur(10px) saturate(1.25); transform: scale(1.15); }
	.kiln-recap-slide.is-active .kiln-recap-bg:not(.is-blurred) { animation: recapKenBurns 12s ease-out both; }
	.kiln-recap-tint { position: absolute !important; inset: 0; z-index: 0 !important; opacity: 0.6; pointer-events: none; }
	.kiln-recap-slide.has-bg::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(180deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0) 22%, rgba(0, 0, 0, 0) 62%, rgba(0, 0, 0, 0.5) 100%); }
	.kiln-recap-slide.has-bg { text-shadow: 0 2px 10px rgba(0, 0, 0, 0.55); }
	.kiln-recap-slide.has-bg .card, .kiln-recap-slide.has-bg .kiln-recap-bubble, .kiln-recap-slide.has-bg .kiln-recap-map, .kiln-recap-slide.has-bg .btn { text-shadow: none; }
	.kiln-recap-rank-row { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 12px; background: rgba(255, 255, 255, 0.1); }
	.kiln-recap-rank { width: 28px; font-size: 1.6rem; font-weight: 900; text-align: center; }
	.kiln-recap-rank-thumb { width: 64px; height: 40px; object-fit: cover; border-radius: 8px; background: rgba(255, 255, 255, 0.1); flex-shrink: 0; }
	.kiln-recap-meter { height: 6px; border-radius: 6px; background: rgba(255, 255, 255, 0.15); margin-top: 6px; overflow: hidden; }
	.kiln-recap-meter span { display: block; height: 100%; border-radius: 6px; background: #fff; }
	.kiln-recap-sky { display: flex; align-items: flex-end; gap: 3px; height: 150px; }
	.kiln-recap-sky span { flex: 1; height: var(--h); border-radius: 4px 4px 1px 1px; background: var(--c); opacity: 0.75; transform-origin: bottom; }
	.kiln-recap-sky span.is-peak { opacity: 1; box-shadow: 0 0 18px var(--c); }
	.kiln-recap-slide.is-active .kiln-recap-sky span { animation: recapGrow 0.8s cubic-bezier(0.2, 0.9, 0.3, 1.2) both; animation-delay: var(--d, 0ms); }
	.kiln-recap-sky-axis { display: flex; justify-content: space-between; font-size: 0.7rem; opacity: 0.7; margin-top: 6px; }
	.kiln-recap-eras { display: flex; flex-direction: column; gap: 12px; position: relative; }
	.kiln-recap-era { display: flex; align-items: center; gap: 14px; padding: 10px; border-radius: 14px; background: rgba(0, 0, 0, 0.25); }
	.kiln-recap-era-thumb { width: 84px; height: 54px; object-fit: cover; border-radius: 10px; background: rgba(255, 255, 255, 0.1); flex-shrink: 0; }
	.kiln-recap-timer { width: 210px; height: 210px; margin: 0 auto; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: conic-gradient(#fff var(--p, 100%), rgba(255, 255, 255, 0.15) 0); position: relative; }
	.kiln-recap-timer::before { content: ""; position: absolute; inset: 12px; border-radius: 50%; background: #991b1b; }
	.kiln-recap-timer span { position: relative; font-size: 2.4rem; font-weight: 900; }
	.kiln-recap-slide.is-active .kiln-recap-timer { animation: recapSweep 1.6s ease-out 0.5s both; }
	.kiln-recap-year { display: grid; grid-template-rows: repeat(7, 1fr); grid-auto-flow: column; grid-auto-columns: 1fr; gap: 2px; }
	.kiln-recap-year i, .kiln-recap-legend i { display: block; aspect-ratio: 1; border-radius: 2px; background: rgba(255, 255, 255, 0.08); }
	.kiln-recap-year i.is-blank { visibility: hidden; }
	.kiln-recap-year i.is-play, .kiln-recap-legend i.is-play { background: #4ade80; }
	.kiln-recap-year i.is-post, .kiln-recap-legend i.is-post { background: #60a5fa; }
	.kiln-recap-year i.is-both, .kiln-recap-legend i.is-both { background: #fbbf24; }
	.kiln-recap-slide.is-active .kiln-recap-year i { animation: recapPop 0.4s ease both; animation-delay: var(--d, 0ms); }
	.kiln-recap-legend { display: flex; justify-content: center; gap: 16px; margin-top: 10px; font-size: 0.8rem; }
	.kiln-recap-legend span { display: flex; align-items: center; gap: 6px; }
	.kiln-recap-legend i { width: 10px; }
	.kiln-recap-split { height: 14px; border-radius: 14px; background: #f472b6; overflow: hidden; }
	.kiln-recap-split span { display: block; height: 100%; background: #60a5fa; }
	.kiln-recap-bubble { text-align: start; padding: 14px 16px; border-radius: 18px 18px 18px 4px; background: rgba(255, 255, 255, 0.95); color: #111; display: flex; flex-direction: column; gap: 4px; overflow-wrap: anywhere; }
	.kiln-recap-compare { position: relative; height: 34px; margin-bottom: 6px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); overflow: hidden; }
	.kiln-recap-compare span { position: absolute; inset: 0 auto 0 0; width: var(--w); background: #34d399; border-radius: 8px; }
	.kiln-recap-compare.is-previous span { background: rgba(255, 255, 255, 0.3); }
	.kiln-recap-compare small { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); font-weight: 700; color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5); }
	.kiln-recap-slide.is-active .kiln-recap-compare span { animation: recapWiden 1s cubic-bezier(0.2, 0.9, 0.3, 1) both; animation-delay: var(--d, 0ms); }
	.kiln-recap-event-body { margin-top: auto; }
	.kiln-recap-kicker { font-size: 0.8rem; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase; color: #fdba74; }
	.kiln-recap-event-stats { display: flex; gap: 8px; margin-bottom: 14px; }
	.kiln-recap-event-stats div { flex: 1; display: flex; flex-direction: column; padding: 8px 10px; border-radius: 10px; background: rgba(0, 0, 0, 0.45); border: 1px solid rgba(251, 146, 60, 0.25); }
	.kiln-recap-event-stats b { font-size: 1.15rem; line-height: 1.2; }
	.kiln-recap-event-stats small { font-size: 0.7rem; opacity: 0.7; text-transform: uppercase; letter-spacing: 0.06em; }
	.kiln-recap-loot-head { display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; }
	.kiln-recap-loot-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; }
	.kiln-recap-loot { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; border-radius: 8px; background: rgba(0, 0, 0, 0.22); color: rgba(255, 255, 255, 0.25); }
	.kiln-recap-loot img { width: 100%; height: 100%; object-fit: contain; filter: grayscale(1); opacity: 0.3; }
	.kiln-recap-loot.is-owned { background: #a98583; color: #3f2a35; }
	.kiln-recap-loot.is-owned img, .kiln-recap-coin.is-owned img { filter: none; opacity: 1; }
	.kiln-recap-panel { overflow: hidden; border-radius: 16px; background: #5c3d47; border-bottom: 4px solid #3f2a35; color: #fbe9e6; }
	.kiln-recap-panel-head { padding: 12px 14px; background: repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.035) 0 22px, transparent 22px 44px) #72484f; color: #e3c3c0; }
	.kiln-recap-panel-body { margin: 0 8px 7px; padding: 14px 12px; border: 3px solid #82585d; border-top: 0; border-radius: 0 0 10px 10px; }
	.kiln-recap-panel .kiln-recap-event-stats { margin: 14px 0; }
	.kiln-recap-panel .kiln-recap-event-stats div { border: 0; background: rgba(0, 0, 0, 0.22); }
	.kiln-recap-areas { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
	.kiln-recap-area { padding-top: 6px; border-top: 8px solid rgba(0, 0, 0, 0.3); font-size: 0.65rem; font-weight: 700; line-height: 1.15; text-align: center; opacity: 0.55; }
	.kiln-recap-area.is-lit { border-top-color: #e08a3c; opacity: 1; }
	.kiln-recap-loot, .kiln-recap-coin { cursor: pointer; transition: scale 0.15s ease; }
	.kiln-recap-loot:hover, .kiln-recap-loot:focus-visible, .kiln-recap-coin:hover, .kiln-recap-coin:focus-visible { scale: 1.3; }
	.kiln-recap-tip { position: absolute; z-index: 7; width: 168px; padding: 10px; border-radius: 14px; background: #5c3d47; border-bottom: 4px solid #3f2a35; box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45); color: #fbe9e6; text-align: center; text-shadow: none; line-height: 1.25; pointer-events: none; }
	.kiln-recap-tip img, .kiln-recap-tip i { display: block; width: 120px; height: 120px; margin: 0 auto 8px; border-radius: 10px; background: rgba(0, 0, 0, 0.22); object-fit: contain; font-size: 3rem; line-height: 120px; }
	.kiln-recap-tip small { opacity: 0.7; }
	.kiln-recap-full-set { display: inline-block; margin-top: 10px; padding: 4px 12px; border-radius: 999px; background: #f97316; color: #1c0a02; font-size: 0.85rem; font-weight: 900; }

	.kiln-recap-event-art { position: absolute !important; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 40% 30%; transform-origin: 40% 32%; z-index: 0 !important; }
	.kiln-recap-slide.is-active .kiln-recap-event-art { animation: recapCreep 10s ease-out both; }
	.kiln-recap-halloween { text-shadow: none; }

	.kiln-recap-sea { position: absolute !important; inset: 0; z-index: 0 !important; pointer-events: none; overflow: hidden; }
	.kiln-recap-wave { position: absolute; left: -10%; width: 120%; height: calc(90px + var(--i) * 20px); bottom: calc(var(--i) * -18px); fill: rgba(56, 189, 248, calc(0.16 + var(--i) * 0.12)); animation: recapSway calc(7s + var(--i) * 3s) ease-in-out infinite alternate; }
	.kiln-recap-treasure { margin: auto 0; }
	.kiln-recap-map { position: relative; padding: 22px 20px 16px; border-radius: 6px; color: #3b2412; background: radial-gradient(ellipse at center, #f6e7c8 40%, #e8cf9f 75%, #c9a56b 100%); box-shadow: 0 18px 40px rgba(0, 0, 0, 0.5), inset 0 0 30px rgba(120, 72, 24, 0.45); transform: rotate(-1.5deg); }
	.kiln-recap-map-title { font-family: Georgia, "Times New Roman", serif; font-size: clamp(1.6rem, 7vw, 2.1rem); font-weight: 700; line-height: 1.1; text-align: center; }
	.kiln-recap-map-note { margin-top: 2px; font-family: Georgia, "Times New Roman", serif; font-size: 0.9rem; font-style: italic; text-align: center; opacity: 0.75; }
	.kiln-recap-map-trail { position: relative; height: 90px; margin: 6px 0 10px; }
	.kiln-recap-map-route { display: block; width: 100%; height: 100%; }
	.kiln-recap-map-route path { fill: none; stroke: #8b1e1e; stroke-width: 3; stroke-dasharray: 8 7; stroke-linecap: round; vector-effect: non-scaling-stroke; }
	.kiln-recap-slide.is-active .kiln-recap-map-route { animation: recapReveal 1.8s ease-in-out 0.9s both; }
	.kiln-recap-map-x { position: absolute; left: 87%; top: 38%; transform: translate(-50%, -50%); color: #b91c1c; font-size: 1.8rem; }
	.kiln-recap-slide.is-active .kiln-recap-map-x { animation: recapStamp 0.5s cubic-bezier(0.3, 1.6, 0.5, 1) 2.6s both; }
	.kiln-recap-map-anchor { position: absolute; left: 4%; top: 82%; transform: translate(-50%, -50%); color: #5b3a1a; }
	.kiln-recap-map .kiln-recap-event-stats { margin-bottom: 0; }
	.kiln-recap-map .kiln-recap-event-stats div { background: rgba(91, 58, 26, 0.12); border-color: rgba(91, 58, 26, 0.3); }
	.kiln-recap-treasure .kiln-recap-loot-head { margin-top: 22px; color: #fde68a; }
	.kiln-recap-coins { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
	.kiln-recap-coin { width: 46px; height: 46px; display: flex; align-items: center; justify-content: center; overflow: hidden; border-radius: 50%; background: rgba(2, 11, 26, 0.6); border: 2px dashed rgba(253, 230, 138, 0.35); color: rgba(253, 230, 138, 0.4); }
	.kiln-recap-coin img { width: 80%; height: 80%; object-fit: contain; filter: grayscale(1); opacity: 0.35; }
	.kiln-recap-coin.is-owned { border: 3px solid #f59e0b; background: radial-gradient(circle at 35% 30%, #fef3c7, #fbbf24 55%, #b45309); color: #78350f; box-shadow: 0 0 14px rgba(251, 191, 36, 0.6); }
	.kiln-recap-slide.is-active .kiln-recap-coin { animation: recapCoin 0.6s cubic-bezier(0.3, 1.5, 0.5, 1) both; animation-delay: var(--d, 0ms); }
	.kiln-recap-treasure .kiln-recap-full-set { background: #fbbf24; color: #451a03; }

	@keyframes recapCreep { from { transform: scale(1.25); filter: brightness(0.35); } to { transform: scale(1.04); filter: brightness(0.95); } }
	@keyframes recapEmber { 0% { transform: translate3d(0, 0, 0); opacity: 0; } 10% { opacity: 1; } 80% { opacity: 0.8; } 100% { transform: translate3d(var(--drift, 0px), -90vh, 0); opacity: 0; } }
	@keyframes recapSway { from { transform: translateX(-4%); } to { transform: translateX(4%); } }
	@keyframes recapReveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
	@keyframes recapStamp { from { opacity: 0; transform: translate(-50%, -50%) scale(3) rotate(-30deg); } to { opacity: 1; transform: translate(-50%, -50%); } }
	@keyframes recapCoin { from { opacity: 0; transform: translateY(-30px) rotateY(180deg); } to { opacity: 1; transform: none; } }

	@keyframes recapGrow { from { transform: scaleY(0); } to { transform: none; } }
	@keyframes recapWiden { from { width: 0; } to { width: var(--w); } }
	@property --p { syntax: "<percentage>"; inherits: false; initial-value: 100%; }
	@keyframes recapSweep { from { --p: 0%; } to { --p: 100%; } }

	@keyframes recapRise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
	@keyframes recapPop { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: none; } }
	@keyframes recapZoom { from { opacity: 0; transform: scale(1.6); filter: blur(8px); } to { opacity: 1; transform: none; filter: none; } }
	@keyframes recapFade { from { opacity: 0; } to { opacity: 1; } }
	@keyframes recapSpin { from { opacity: 0; transform: scale(0.2) rotate(-200deg); } to { opacity: 1; transform: none; } }
	@keyframes recapFill { from { width: 0; } to { width: 100%; } }
	@keyframes recapKenBurns { from { transform: scale(1.2) translate(2%, 1%); } to { transform: scale(1); } }
	@keyframes recapTumble { to { transform: rotate(360deg); } }
	@keyframes recapFall { from { transform: translate3d(0, 0, 0) rotate(0deg); } to { transform: translate3d(var(--drift, 20px), 120vh, 0) rotate(240deg); } }
	@keyframes recapRiseUp { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(var(--drift, 20px), -110vh, 0); } }

	.kiln-recap-forge-flash { position: absolute !important; inset: 0; z-index: 3 !important; pointer-events: none; background: radial-gradient(circle at 50% 56%, #fff7ed 0%, #fdba74 30%, rgba(234, 88, 12, 0.6) 60%, rgba(124, 45, 18, 0) 100%); opacity: 0; mix-blend-mode: screen; }
	.kiln-recap-slide.is-active .kiln-recap-forge-flash { animation: recapForgeFlash 1.1s ease-out 0.98s both; }
	.kiln-recap-inferno { position: absolute !important; inset: 0; z-index: 1 !important; pointer-events: none; overflow: hidden; }
	.kiln-recap-slide.is-active .kiln-recap-inferno, .kiln-recap-slide.is-active .kiln-recap-inferno-body { animation: recapRumble 1s linear both, recapShake 0.6s linear 1s both; }
	.kiln-recap-inferno-heat { position: absolute; left: -20%; right: -20%; bottom: -10%; height: 55%; background: radial-gradient(ellipse at 50% 100%, rgba(253, 186, 116, 0.85) 0%, rgba(234, 88, 12, 0.55) 35%, rgba(124, 45, 18, 0) 70%); transform-origin: 50% 100%; }
	.kiln-recap-slide.is-active .kiln-recap-inferno-heat { animation: recapHeatCharge 1s ease-in both, recapHeatOut 1.4s ease 2.2s forwards; }
	.kiln-recap-inferno-core { position: absolute; left: 50%; top: 56%; width: 520px; height: 520px; margin: -260px 0 0 -260px; border-radius: 50%; background: radial-gradient(circle, rgba(255, 247, 237, 0.9) 0%, rgba(251, 146, 60, 0.55) 25%, rgba(234, 88, 12, 0.2) 50%, rgba(234, 88, 12, 0) 70%); opacity: 0.5; }
	.kiln-recap-slide.is-active .kiln-recap-inferno-core { animation: recapCoreCharge 1.8s ease-out both, recapFlameOut 1.4s ease 2.2s forwards; }
	.kiln-recap-inferno-flame { position: absolute; left: 50%; top: 50%; height: 46%; aspect-ratio: 230 / 300; translate: -50% -50%; overflow: visible; transform-origin: 50% 100%; }
	.kiln-recap-inferno-flame path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
	.kiln-recap-inferno-flame .is-fill { fill: url(#kilnInfernoFill); stroke: none; }
	.kiln-recap-inferno-flame .is-glow { stroke: #f97316; stroke-width: 46px; opacity: 0.45; filter: blur(14px); }
	.kiln-recap-inferno-flame .is-line { stroke: #eb8838; stroke-width: 18px; filter: drop-shadow(0 0 8px #fb923c) drop-shadow(0 0 24px #ea580c); }
	.kiln-recap-slide.is-active .kiln-recap-inferno-flame { animation: recapErupt 0.9s cubic-bezier(0.2, 1.5, 0.35, 1) 1s both, recapFlameOut 1.4s ease 2.2s forwards; }
	.kiln-recap-slide.is-active .kiln-recap-inferno-flame .is-line { animation: recapLineHot 1.4s ease-out 1s both; }
	.kiln-recap-inferno-burst { position: absolute; left: 50%; top: 56%; }
	.kiln-recap-inferno-ring { position: absolute; left: -60px; top: -60px; width: 120px; height: 120px; border-radius: 50%; border: 8px solid #fed7aa; box-shadow: 0 0 30px #f97316, inset 0 0 22px #f97316; opacity: 0; }
	.kiln-recap-slide.is-active .kiln-recap-inferno-ring { animation: recapInfernoRing 1.1s cubic-bezier(0.1, 0.7, 0.3, 1) var(--d, 1000ms) forwards; }
	.kiln-recap-inferno-burst i, .kiln-recap-inferno-burst b { position: absolute; left: 0; top: 0; opacity: 0; transform: rotate(var(--a)) translateY(0); }
	.kiln-recap-inferno-burst i { height: 34px; margin: -17px 0 0 -2px; border-radius: 4px; background: linear-gradient(#fff7ed, #fb923c 40%, rgba(234, 88, 12, 0)); box-shadow: 0 0 10px #fb923c; }
	.kiln-recap-inferno-burst b { margin: -0.6em 0 0 -0.45em; color: #fdba74; text-shadow: 0 0 14px #ea580c, 0 0 4px #fff7ed; }
	.kiln-recap-slide.is-active .kiln-recap-inferno-burst i { animation: recapForgeSpark 1s cubic-bezier(0.1, 0.8, 0.3, 1) var(--d) forwards; }
	.kiln-recap-slide.is-active .kiln-recap-inferno-burst b { animation: recapForgeFlame 1.4s cubic-bezier(0.15, 0.7, 0.3, 1) var(--d) forwards; }
	.kiln-recap-inferno-embers i { position: absolute; bottom: -10px; border-radius: 50%; background: #fed7aa; box-shadow: 0 0 6px #fb923c, 0 0 12px #ea580c; opacity: 0; }
	.kiln-recap-slide.is-active .kiln-recap-inferno-embers i { animation-name: recapEmber; animation-timing-function: ease-out; animation-iteration-count: infinite; }
	.kiln-recap-inferno-body { padding: 0 22px; text-shadow: 0 2px 6px rgba(0, 0, 0, 0.8), 0 0 18px rgba(67, 20, 7, 0.9); }
	.kiln-recap-inferno-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 10px; }
	@keyframes recapRumble { 0%, 100% { transform: none; } 10% { transform: translate(-1px, 1px); } 20% { transform: translate(1px, -1px); } 30% { transform: translate(-2px, 0); } 40% { transform: translate(2px, 1px); } 50% { transform: translate(-2px, -2px); } 60% { transform: translate(3px, 1px); } 70% { transform: translate(-3px, 2px); } 80% { transform: translate(3px, -2px); } 90% { transform: translate(-4px, 1px); } }
	@keyframes recapFlameOut { to { opacity: 0; } }
	@keyframes recapHeatOut { to { opacity: 0.35; } }
	@keyframes recapHeatCharge { from { opacity: 0.2; transform: scaleY(0.35); } to { opacity: 1; transform: scaleY(1.1); } }
	@keyframes recapCoreCharge { 0% { opacity: 0; transform: scale(0.05); } 50% { opacity: 0.9; transform: scale(0.22); } 58% { opacity: 1; transform: scale(2.2); } 100% { opacity: 0.5; transform: none; } }
	@keyframes recapErupt { from { opacity: 0; transform: scale(0.35, 0.05); } 15% { opacity: 1; } 55% { transform: scale(1.06, 1.12); } to { opacity: 1; transform: none; } }
	@keyframes recapLineHot { from { stroke: #fff7ed; stroke-width: 30px; } to { stroke: #eb8838; stroke-width: 18px; } }
	@keyframes recapInfernoRing { from { opacity: 1; transform: scale(0.3); border-width: 14px; } to { opacity: 0; transform: scale(8); border-width: 1px; } }
	@keyframes recapForgeSpark { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-20px) scaleY(0.4); } 60% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--r) * -1)) scaleY(1); } }
	@keyframes recapForgeFlame { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-10px) scale(0.3); } 50% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--r) * -1)) scale(1.3); } }
	@keyframes recapForgeFlash { 0% { opacity: 0; } 12% { opacity: 0.9; } 100% { opacity: 0; } }
	@keyframes recapShake { 0%, 100% { transform: none; } 15% { transform: translate(-7px, 4px); } 30% { transform: translate(6px, -5px); } 45% { transform: translate(-5px, -3px); } 60% { transform: translate(4px, 4px); } 80% { transform: translate(-2px, 1px); } }

	@media (prefers-reduced-motion: reduce) {
		.kiln-recap-slide [data-a] { opacity: 1 !important; }
		.kiln-recap-slide, .kiln-recap-slide * { animation: none !important; transition: none !important; }
		.kiln-recap-particles, .kiln-recap-inferno-flame { display: none !important; }
	}
	`;
}
