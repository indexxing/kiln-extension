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
import { escapeHtml, safeHttpUrl } from "@/utils/escapeHtml";
import {
	beeMovieComparison,
	displayedEras,
	eventParticipated,
	formatDay,
	formatDuration,
	formatHour,
	kilnStats,
	monthRange,
	oneLine,
	playStyleFor,
	playtimeComparison,
	RECAP_NAME,
	type Recap,
	type RecapEvent,
	type RecapInsight,
	recapGrowth,
	recapInsights,
	reelSlideIds,
	WEEKDAY_NAMES,
} from "@/utils/recap";
import {
	INSIGHT_BACKGROUNDS,
	RECAP_BACKGROUNDS,
} from "@/utils/recapBackgrounds";
import { RECAP_PRIZE_SOURCES } from "@/utils/recapPrizes";
import {
	RECAP_EVENT_ART,
	recapCountUp,
	recapFillPlaceThumbnails,
	recapItemImage,
	recapPlural,
} from "@/utils/recapView";

type SlideBackground = (
	| { url: string; placeId?: never }
	| { placeId: number; url?: never }
) & { tint?: string };

type Slide = {
	id: string;
	color: string;
	duration: number;
	html: string;
	background?: SlideBackground;
};

export type RecapReelOptions = {
	imageUrl: string;
	assetUrl: (path: PublicPath) => string;
	onShare: () => void;
	onSaveImage: (button: HTMLButtonElement) => void;
	copyText: string;
	hiddenSlides?: string[];
};

const DEFAULT_DURATION = 6500;

function anim(
	kind: "rise" | "pop" | "zoom" | "fade" | "spin" | "drop" | "stamp",
	delay: number,
	inner: string,
	classes = "",
) {
	return `<div data-a="${kind}" class="${classes}" style="--d:${delay}ms;">${inner}</div>`;
}

function particles(icon: string, count: number, rising = false) {
	const spans = Array.from({ length: count }, (_, i) => {
		const left = (i * 97) % 100;
		const size = 10 + ((i * 37) % 22);
		const duration = 7 + ((i * 53) % 9);
		const delay = -((i * 71) % 12);
		const drift = ((i * 29) % 80) - 40;
		return `<span style="left:${left}%;font-size:${size}px;opacity:${0.15 + ((i * 13) % 35) / 100};animation-duration:${duration}s;animation-delay:${delay}s;--drift:${drift}px;"><i class="fas ${icon}"></i></span>`;
	}).join("");
	return `<div class="kiln-recap-particles${rising ? " is-rising" : ""}" aria-hidden="true">${spans}</div>`;
}

const BLOCKS = `<div class="kiln-recap-blocks" aria-hidden="true"><span></span><span></span><span></span></div>`;

function introSlide(summary: Recap, imageUrl: string): Slide {
	return {
		id: "intro",
		color: "#120a07",
		duration: 5000,
		html: `
			<img class="kiln-recap-kenburns" src="${escapeHtml(imageUrl)}" alt="">
			${particles("fa-snowflake", 22)}
			<div class="mt-auto text-shadow">
				${anim("zoom", 300, `${summary.year}`, "kiln-recap-big")}
				${anim("rise", 800, `Ready to see your year, ${escapeHtml(summary.username)}?`, "fs-3 fw-bold mb-3")}
				${anim("fade", 1600, `Tap to start <i class="fas fa-chevron-right ms-1"></i>`, "small")}
			</div>
		`,
	};
}

function playtimeSlide(summary: Recap): Slide {
	const { worlds } = summary;
	const hours = Math.round(worlds.playtimeMs / 3_600_000);
	const amount =
		hours >= 1
			? `<span data-kiln-count="${hours}" data-kiln-delay="900">${hours}</span> ${hours === 1 ? "hour" : "hours"}`
			: formatDuration(worlds.playtimeMs);
	const comparison = playtimeComparison(worlds.playtimeMs);
	return {
		id: "playtime",
		background: { url: RECAP_BACKGROUNDS.summerBeach },
		color: "#146c43",
		duration: DEFAULT_DURATION,
		html: `
			${BLOCKS}
			${particles("fa-cube", 14)}
			<div class="text-center">
				${anim("rise", 150, "This year, you played for", "fs-4 mb-2")}
				${anim("zoom", 800, amount, "kiln-recap-big")}
				${anim("rise", 1500, `${recapPlural(worlds.sessions, "session")} across ${recapPlural(worlds.worldsPlayed, "world")}`, "fs-5 mt-3 opacity-75")}
				${comparison ? anim("rise", 2400, comparison, "fs-4 fw-bold mt-4") : ""}
			</div>
		`,
	};
}

function topWorldSlide(summary: Recap): Slide {
	const top = summary.worlds.top[0];
	const others = summary.worlds.worldsPlayed - 1;
	return {
		id: "topWorld",
		background: { placeId: top.placeId },
		color: "#0a58ca",
		duration: 7000,
		html: `
			${BLOCKS}
			<div class="text-center">
				${anim("rise", 150, others > 0 ? `You played ${recapPlural(others + 1, "world")}.<br>But one stood out.` : "You knew what you liked.", "fs-4 mb-4")}
				${anim("zoom", 1400, `<img class="kiln-recap-feature-art" data-kiln-place-thumb="${top.placeId}" alt="">`)}
				${anim("pop", 2000, escapeHtml(top.name), "kiln-recap-mid mt-4 mb-2")}
				${anim("rise", 2500, `${formatDuration(top.playtimeMs)} over ${recapPlural(top.sessions, "visit")}`, "fs-5")}
			</div>
		`,
	};
}

function placeThumb(placeId: number, classes: string): string {
	return `<img class="${classes}" data-kiln-place-thumb="${placeId}" alt="">`;
}

function countdownSlide(summary: Recap): Slide {
	const rest = summary.worlds.top.slice(1);
	const max = rest[0]?.playtimeMs || 1;
	const step = 650;
	const rows = rest
		.map((world, i) =>
			anim(
				"rise",
				500 + (rest.length - 1 - i) * step,
				`<div class="kiln-recap-rank-row">
					<span class="kiln-recap-rank">${i + 2}</span>
					${placeThumb(world.placeId, "kiln-recap-rank-thumb")}
					<div class="flex-grow-1" style="min-width:0;">
						<div class="fw-bold text-truncate">${escapeHtml(world.name)}</div>
						<div class="kiln-recap-meter"><span style="width:${Math.max(6, (world.playtimeMs / max) * 100)}%;"></span></div>
					</div>
					<span class="small fw-bold">${formatDuration(world.playtimeMs)}</span>
				</div>`,
			),
		)
		.join("");
	return {
		id: "countdown",
		background: rest[0] ? { placeId: rest[0].placeId } : undefined,
		color: "#3b0764",
		duration: 500 + rest.length * step + 3500,
		html: `
			${BLOCKS}
			<div>
				${anim("rise", 100, "Counting down your top worlds", "fs-4 fw-bold mb-4 text-center")}
				<div class="d-flex flex-column gap-2">${rows}</div>
			</div>
		`,
	};
}

function skyColor(hour: number): string {
	if (hour >= 5 && hour < 8) return "#fb923c";
	if (hour >= 8 && hour < 17) return "#facc15";
	if (hour >= 17 && hour < 22) return "#f472b6";
	return "#818cf8";
}

function daySlide(summary: Recap): Slide {
	const { hourlyMs, weekdayMs } = summary.worlds;
	const hour = summary.worlds.favoriteHour ?? 0;
	const style = playStyleFor(hour);
	const max = Math.max(...hourlyMs) || 1;
	const weekday = weekdayMs.indexOf(Math.max(...weekdayMs));
	const bars = hourlyMs
		.map(
			(ms, h) =>
				`<span class="${h === hour ? "is-peak" : ""}" style="--h:${Math.max(3, (ms / max) * 100)}%;--c:${skyColor(h)};--d:${700 + h * 45}ms;"></span>`,
		)
		.join("");
	return {
		id: "day",
		background: {
			url: style.night
				? RECAP_BACKGROUNDS.auroraVillage
				: RECAP_BACKGROUNDS.floatingIsland,
		},
		color: style.night
			? "linear-gradient(180deg, #0b1026 0%, #312e81 100%)"
			: "linear-gradient(180deg, #0c4a6e 0%, #f59e0b 140%)",
		duration: 7500,
		html: `
			${particles(style.night ? "fa-star" : "fa-cloud", 12)}
			<div class="text-center">
				${anim("rise", 100, "Your Polytoria day", "fs-4 mb-3")}
				${anim("fade", 400, `<div class="kiln-recap-sky">${bars}</div><div class="kiln-recap-sky-axis"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>12 AM</span></div>`)}
				${anim("spin", 1900, `<i class="fas ${style.icon}"></i>`, "kiln-recap-icon mt-4 mb-2")}
				${anim("pop", 2400, `You're a ${escapeHtml(style.title)}`, "kiln-recap-mid mb-2")}
				${anim("rise", 2900, `Your peak hour was ${formatHour(hour)}${weekday >= 0 && weekdayMs[weekday] > 0 ? `, and ${WEEKDAY_NAMES[weekday]}s were your biggest day` : ""}.`, "fs-5")}
			</div>
		`,
	};
}

function erasSlide(summary: Recap): Slide {
	const eras = displayedEras(summary);
	return {
		id: "eras",
		background: eras[0] ? { placeId: eras[0].placeId } : undefined,
		color: "linear-gradient(160deg, #4c1d95 0%, #be185d 100%)",
		duration: 2200 + eras.length * 1100,
		html: `
			${BLOCKS}
			<div>
				${anim("rise", 100, "Your year came in eras", "kiln-recap-mid text-center mb-4")}
				<div class="kiln-recap-eras">
					${eras
						.map((era, i) =>
							anim(
								"rise",
								700 + i * 700,
								`<div class="kiln-recap-era">
									${placeThumb(era.placeId, "kiln-recap-era-thumb")}
									<div style="min-width:0;">
										<div class="small text-uppercase fw-bold opacity-75">Era ${i + 1} · ${monthRange(era.startMonth, era.endMonth)}</div>
										<div class="fs-5 fw-bold text-truncate">${escapeHtml(era.name)}</div>
										<div class="small opacity-75">${formatDuration(era.playtimeMs)}</div>
									</div>
								</div>`,
							),
						)
						.join("")}
				</div>
			</div>
		`,
	};
}

function discoveriesSlide(summary: Recap): Slide {
	const { count, favorite } = summary.worlds.newWorlds;
	return {
		id: "discoveries",
		background: favorite
			? { placeId: favorite.placeId }
			: { url: RECAP_BACKGROUNDS.floatingIsland },
		color: "#115e59",
		duration: 7000,
		html: `
			${particles("fa-compass", 12, true)}
			<div class="text-center">
				${anim("rise", 100, "You went exploring", "fs-4 mb-2")}
				${anim("zoom", 500, `<span data-kiln-count="${count}" data-kiln-delay="600">${count}</span>`, "kiln-recap-big")}
				${anim("rise", 900, "worlds you'd never played before", "fs-5 mb-4")}
				${
					favorite
						? `${anim("zoom", 1700, placeThumb(favorite.placeId, "kiln-recap-feature-art mb-3"))}
							${anim("pop", 2300, `Best find: ${escapeHtml(favorite.name)}`, "fs-3 fw-bold")}
							${anim("rise", 2700, `${formatDuration(favorite.playtimeMs)} since your first visit`, "fs-5")}`
						: ""
				}
			</div>
		`,
	};
}

function marathonQuip(durationMs: number): string {
	const hours = durationMs / 3_600_000;
	if (hours >= 8) return "Did you sleep at all?";
	if (hours >= 4) return "Snacks were definitely involved.";
	if (hours >= 2) return "Longer than most movies.";
	return "Just one more round, right?";
}

function marathonSlide(summary: Recap): Slide {
	const session = summary.worlds.longestSession!;
	const day = new Date(session.startedAt).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
	});
	return {
		id: "marathon",
		background: { placeId: session.placeId },
		color: "#991b1b",
		duration: 7000,
		html: `
			${particles("fa-stopwatch", 10, true)}
			<div class="text-center">
				${anim("rise", 100, "Your longest session", "fs-4 mb-4")}
				${anim("zoom", 500, `<div class="kiln-recap-timer"><span>${formatDuration(session.durationMs)}</span></div>`)}
				${anim("pop", 1600, escapeHtml(session.name), "kiln-recap-mid mt-4 mb-2")}
				${anim("rise", 2000, `On ${day}`, "fs-5")}
				${anim("rise", 2700, marathonQuip(session.durationMs), "fs-4 fw-bold mt-4")}
			</div>
		`,
	};
}

function blocksSlide(summary: Recap): Slide {
	const { year, daily, presence } = summary;
	const { dailyMs } = summary.worlds;
	const offset = new Date(Date.UTC(year, 0, 1)).getUTCDay();
	const cells = [
		...Array.from({ length: offset }, () => `<i class="is-blank"></i>`),
		...daily.map((posts, day) => {
			const played = (dailyMs[day] ?? 0) > 0;
			const posted = posts > 0;
			const kind =
				played && posted ? "both" : played ? "play" : posted ? "post" : "";
			const column = Math.floor((day + offset) / 7);
			return `<i class="${kind ? `is-${kind}` : ""}" style="--d:${500 + column * 22}ms;"></i>`;
		}),
	].join("");
	const streak = presence.streak;
	return {
		id: "blocks",
		background: { url: RECAP_BACKGROUNDS.desertTown },
		color: "#0f172a",
		duration: 8000,
		html: `
			<div class="text-center">
				${anim("rise", 100, "Here's when you were around", "fs-4 mb-3")}
				<div class="kiln-recap-year">${cells}</div>
				<div class="kiln-recap-legend">
					<span><i class="is-play"></i>Played</span>
					<span><i class="is-post"></i>Posted</span>
					<span><i class="is-both"></i>Both</span>
				</div>
				${anim("zoom", 1900, `<span data-kiln-count="${presence.days}" data-kiln-delay="2000">${presence.days}</span>`, "kiln-recap-big mt-3")}
				${anim("rise", 2200, "days you showed up", "fs-5")}
				${streak && streak.days >= 3 ? anim("rise", 2800, `Your longest run was ${recapPlural(streak.days, "day")}, ${formatDay(streak.start)} to ${formatDay(streak.end)}.`, "fs-5 fw-bold mt-3") : ""}
			</div>
		`,
	};
}

const MIN_SHOWN_WORDS = 500;

function voiceSlide(summary: Recap): Slide {
	const { forum, feed, totalPosts, topFeedPost, topThread } = summary;
	const forumShare = totalPosts > 0 ? (forum.total / totalPosts) * 100 : 0;
	const category = forum.categories[0];
	const quote = topFeedPost
		? `<div class="kiln-recap-bubble">
				<div>${escapeHtml(oneLine(topFeedPost.content, 140))}</div>
				<small class="opacity-75">${recapPlural(topFeedPost.replyCount, "reply", "replies")} on the feed</small>
			</div>`
		: topThread
			? `<div class="kiln-recap-bubble">
				<div class="fw-bold">${escapeHtml(oneLine(topThread.title, 100))}</div>
				<small class="opacity-75">${recapPlural(topThread.replyCount, "reply", "replies")} on the forums</small>
			</div>`
			: "";
	return {
		id: "voice",
		background: { url: RECAP_BACKGROUNDS.beachPier },
		color: "#1e3a8a",
		duration: forum.words && forum.words >= MIN_SHOWN_WORDS ? 9500 : 7500,
		html: `
			${particles("fa-comment", 12, true)}
			<div class="text-center">
				${anim("rise", 100, "You had things to say", "fs-4 mb-2")}
				${anim("zoom", 500, `<span data-kiln-count="${totalPosts}" data-kiln-delay="600">${totalPosts}</span>`, "kiln-recap-big")}
				${anim("rise", 900, "posts this year", "fs-5 mb-4")}
				${anim(
					"fade",
					1400,
					`<div class="kiln-recap-split"><span style="width:${forumShare}%;"></span></div>
					<div class="d-flex justify-content-between small fw-bold mt-1">
						<span>Forums · ${forum.total.toLocaleString("en-US")}</span>
						<span>Feed · ${feed.total.toLocaleString("en-US")}</span>
					</div>`,
				)}
				${category ? anim("pop", 2100, `Mostly in <b>${escapeHtml(category.label)}</b>`, "fs-5 mt-3") : ""}
				${
					forum.words && forum.words >= MIN_SHOWN_WORDS
						? anim(
								"rise",
								2700,
								`<div class="fs-4 fw-bold">About ${forum.words.toLocaleString("en-US")} words on the forums</div>
								<div class="fs-5">${escapeHtml(beeMovieComparison(forum.words))}</div>`,
								"mt-3",
							)
						: ""
				}
				${quote ? anim("pop", 3500, quote, "mt-4") : ""}
			</div>
		`,
	};
}

function growthSlide(summary: Recap): Slide {
	const growth = recapGrowth(summary);
	return {
		id: "growth",
		background: { url: RECAP_BACKGROUNDS.skyIslands },
		color: "#065f46",
		duration: 7500,
		html: `
			${particles("fa-arrow-trend-up", 12, true)}
			<div>
				${anim("rise", 100, `You leveled up since ${summary.year - 1}`, "kiln-recap-mid text-center mb-4")}
				<div class="d-flex flex-column gap-4">
					${growth
						.map((entry, i) =>
							anim(
								"rise",
								700 + i * 1000,
								`<div>
									<div class="fw-bold mb-2">${escapeHtml(entry.label)}</div>
									<div class="kiln-recap-compare is-previous" style="--w:${Math.max(4, (entry.previous / entry.current) * 100)}%;--d:${900 + i * 1000}ms;"><span></span><small>${summary.year - 1} · ${escapeHtml(entry.display[0])}</small></div>
									<div class="kiln-recap-compare" style="--w:100%;--d:${1200 + i * 1000}ms;"><span></span><small>${summary.year} · ${escapeHtml(entry.display[1])}</small></div>
									<div class="fs-5 fw-bold mt-2">${escapeHtml(entry.change)}</div>
								</div>`,
							),
						)
						.join("")}
				</div>
			</div>
		`,
	};
}

function insightSlide(insight: RecapInsight): Slide {
	return {
		id: `insight:${insight.id}`,
		background: insight.placeId
			? { placeId: insight.placeId }
			: {
					url:
						INSIGHT_BACKGROUNDS[insight.id] ??
						RECAP_BACKGROUNDS.jollytoriaVillage,
				},
		color: insight.color,
		duration: DEFAULT_DURATION,
		html: `
			${BLOCKS}
			${particles(insight.icon, 14, true)}
			<div class="text-center">
				${anim("rise", 150, escapeHtml(insight.lead), "fs-4 mb-4")}
				${
					insight.placeId
						? anim(
								"zoom",
								700,
								`<img class="kiln-recap-feature-art mb-4" data-kiln-place-thumb="${insight.placeId}" alt="">`,
							)
						: anim(
								"spin",
								700,
								`<i class="fas ${insight.icon}"></i>`,
								"kiln-recap-icon mb-4",
							)
				}
				${anim("pop", 1300, escapeHtml(insight.headline), "kiln-recap-mid mb-3")}
				${anim("rise", 1900, escapeHtml(insight.detail), "fs-5")}
			</div>
		`,
	};
}

function eventSlide(event: RecapEvent): Slide {
	const items = event.items ?? [];
	const owned = items.filter((item) => item.owned);
	const line =
		items.length === 0
			? `You spent ${formatDuration(event.playtimeMs)} there.`
			: owned.length === items.length
				? `And you got all ${items.length} items.`
				: owned.length > 0
					? `You came away with ${owned.length} of ${items.length} items.`
					: "You joined in, even without grabbing any items.";
	return {
		id: `event:${event.slug}`,
		background: { url: RECAP_BACKGROUNDS.foggyShip },
		color: `color-mix(in srgb, ${event.accent} 45%, #101012)`,
		duration: 7000,
		html: `
			${particles(event.icon, 18)}
			<div class="text-center">
				${anim("spin", 150, `<i class="fas ${event.icon}"></i>`, "kiln-recap-icon mb-3")}
				${anim("rise", 500, "You showed up for", "fs-5")}
				${anim("zoom", 800, escapeHtml(event.name), "kiln-recap-mid mb-4")}
				<div class="d-flex flex-wrap justify-content-center gap-2 mb-4">
					${owned
						.slice(0, 12)
						.map((item, i) =>
							anim(
								"pop",
								1400 + i * 100,
								`<img src="${recapItemImage(item)}" width="64" height="64" class="rounded bg-dark bg-opacity-25 p-1" alt="${escapeHtml(item.name)}">`,
							),
						)
						.join("")}
				</div>
				${anim("rise", 2200, line, "fs-5")}
			</div>
		`,
	};
}

function eventStats(event: RecapEvent): string {
	const stats = [
		event.playtimeMs > 0 ? ["Played", formatDuration(event.playtimeMs)] : null,
		event.sessions > 0
			? ["Visits", event.sessions.toLocaleString("en-US")]
			: null,
		event.peakPlayers
			? ["Peak players", event.peakPlayers.toLocaleString("en-US")]
			: null,
	].filter((stat) => stat !== null);
	if (stats.length === 0) return "";
	return `<div class="kiln-recap-event-stats">${stats
		.map(
			([label, value]) =>
				`<div><b>${escapeHtml(value)}</b><small>${escapeHtml(label)}</small></div>`,
		)
		.join("")}</div>`;
}

function lootTiles(event: RecapEvent, shape: string, start: number): string {
	return (event.items ?? [])
		.slice(0, 24)
		.map((item, i) => {
			const url = safeHttpUrl(item.thumbnailUrl);
			const inner = url
				? `<img src="${escapeHtml(url)}" alt="">`
				: `<i class="fas ${item.owned ? event.icon : "fa-question"}"></i>`;
			return `<a class="${shape}${item.owned ? " is-owned" : ""}" href="/store/${item.id}" target="_blank" rel="noopener" data-kiln-item="${escapeHtml(item.name)}" data-kiln-owned="${item.owned}" aria-label="${escapeHtml(item.name)}${item.owned ? ", owned" : ", not owned"}" style="--d:${start + i * 70}ms;">${inner}</a>`;
		})
		.join("");
}

function lootCount(event: RecapEvent) {
	const items = event.items ?? [];
	const owned = items.filter((item) => item.owned).length;
	return {
		owned,
		total: items.length,
		percent: items.length > 0 ? (owned / items.length) * 100 : 0,
		complete: items.length > 0 && owned === items.length,
	};
}

function prizeHaul(event: RecapEvent): string {
	const loot = lootCount(event);
	if (loot.total === 0) return "";
	const groups = RECAP_PRIZE_SOURCES.map((source) => {
		const items = (event.items ?? []).filter(
			(item) => item.prize?.source === source.id,
		);
		const owned = items.filter((item) => item.owned);
		return {
			...source,
			items,
			owned: owned.length,
			spent: owned.reduce((sum, item) => sum + (item.prize?.cost ?? 0), 0),
		};
	}).filter((group) => group.items.length > 0);
	const best = [...groups].sort(
		(a, b) => b.owned / b.items.length - a.owned / a.items.length,
	)[0];
	const headline =
		loot.complete && !event.missingPrizes
			? "You cleared out Samhaven"
			: best?.owned
				? best.headline
				: "You visited Samhaven";
	const count = (value: number, delay: number) =>
		`<span data-kiln-count="${value}" data-kiln-delay="${delay}">${value}</span>`;
	const cards = groups
		.map((group, index) => {
			const start = 900 + index * 900;
			const note =
				group.spent > 0
					? `${count(group.spent, start + 300)} ${group.label.toLowerCase()} traded`
					: group.id === "quests"
						? "Quest rewards"
						: "Nothing traded";
			return anim(
				"pop",
				start,
				`<div class="d-flex justify-content-between fw-bold"><span><i class="fas ${group.icon} me-1"></i>${group.label}</span><span>${count(group.owned, start + 300)} / ${group.items.length}</span></div>
				<div class="kiln-recap-haul-tiles">${lootTiles({ ...event, items: group.items }, "kiln-recap-loot", start + 300)}</div>
				<small>${note}</small>`,
				`kiln-recap-haul-group${group.id === best.id && group.owned > 0 ? " is-best" : ""}`,
			);
		})
		.join("");
	const end = 900 + groups.length * 900;
	return `${anim("stamp", end, headline, "fs-5 fw-bold text-center mb-2")}<div class="kiln-recap-haul" style="--best:${end}ms;">${cards}</div>`;
}

function halloweenSlide(event: RecapEvent, art: string | null): Slide {
	return {
		id: `event:${event.slug}`,
		color: "#140d14",
		duration: 11000,
		html: `
			${art ? `<img class="kiln-recap-event-art" src="${escapeHtml(art)}" alt="">` : ""}
			${particles("fa-candy-corn", 14)}
			<div class="kiln-recap-event-body kiln-recap-halloween">
				${anim(
					"drop",
					300,
					`<div class="kiln-recap-panel">
						<div class="kiln-recap-panel-head text-center text-uppercase fw-bold">${escapeHtml(event.name)}</div>
						<div class="kiln-recap-panel-body">
							${prizeHaul(event)}
							${anim("rise", 5000, eventStats(event))}
						</div>
					</div>`,
				)}
			</div>
		`,
	};
}

function jollySlide(event: RecapEvent): Slide {
	const gifts = event.gifts ?? [];
	const owned = gifts.filter((gift) => gift.owned).length;
	const favorite = [...gifts].sort((a, b) => b.playtimeMs - a.playtimeMs)[0];
	const doors = gifts
		.map((gift, index) => {
			const tile = lootTiles({ ...event, items: [gift] }, "kiln-recap-loot", 0);
			return `<div class="kiln-recap-door${gift.owned ? " is-owned" : ""}" style="--d:${1000 + index * 180}ms;">${tile}<span class="kiln-recap-door-lid" aria-hidden="true">${index + 1}</span></div>`;
		})
		.join("");
	const total = `<span data-kiln-count="${owned}" data-kiln-delay="1100">${owned}</span>`;
	const headline =
		owned === gifts.length
			? `You collected all ${total} gifts`
			: `You collected ${total} of ${gifts.length} gifts`;
	const after = 1200 + gifts.length * 180;
	return {
		id: `event:${event.slug}`,
		color: "#12301f",
		background: { url: RECAP_BACKGROUNDS.jollytoriaVillage },
		duration: 11000,
		html: `
			${particles("fa-snowflake", 22)}
			<div class="kiln-recap-event-body kiln-recap-halloween">
				${anim(
					"drop",
					300,
					`<div class="kiln-recap-panel is-jolly">
						<div class="kiln-recap-panel-head text-center text-uppercase fw-bold">${escapeHtml(event.name)}</div>
						<div class="kiln-recap-panel-body">
							<div class="fs-5 fw-bold text-center mb-2">${headline}</div>
							<div class="kiln-recap-gifts${owned === gifts.length ? " is-complete" : ""}" style="--best:${after}ms;">${doors}</div>
							${anim("rise", after, eventStats(event))}
							${favorite && favorite.playtimeMs > 0 ? anim("rise", after + 400, `Most of that was in <b>${escapeHtml(favorite.world)}</b>`, "small text-center") : ""}
						</div>
					</div>`,
				)}
			</div>
		`,
	};
}

function eventSlideFor(
	event: RecapEvent,
	assetUrl: (path: PublicPath) => string,
): Slide {
	if (event.slug.startsWith("halloween")) {
		const art = RECAP_EVENT_ART[event.slug];
		return halloweenSlide(event, art ? assetUrl(art) : null);
	}
	if (event.gifts?.length) return jollySlide(event);
	return eventSlide(event);
}

const KILN_STAMPS: Record<string, string> = {
	"Messages sent": "Chatterbox",
	"Reviews written": "Critic",
	"Review replies": "Has a comeback",
	"Worlds favorited": "World collector",
	"Outfits saved": "Best dressed",
	"Themes created": "Decorator",
	"Achievements pinned": "Show-off",
};

function kilnSlide(summary: Recap): Slide {
	const stats = kilnStats(summary);
	const likes = stats.find((stat) => stat.label === "Likes received");
	const activity = stats
		.filter((stat) => stat !== likes)
		.sort((a, b) => b.count - a.count);
	const total = activity.reduce((sum, stat) => sum + stat.count, 0);
	const since = summary.kiln?.memberSince
		? new Date(summary.kiln.memberSince).toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				year: "numeric",
				timeZone: "UTC",
			})
		: null;
	const row = (label: string, value: string, classes = "") =>
		`<div class="kiln-recap-receipt-row ${classes}"><span>${escapeHtml(label)}</span><i></i><b>${escapeHtml(value)}</b></div>`;
	const rule = `<div class="kiln-recap-receipt-rule"></div>`;
	return {
		id: "kiln",
		background: { url: RECAP_BACKGROUNDS.sunlitHall },
		color: "#1c0a04",
		duration: 10000,
		html: `
			<div class="kiln-recap-receipt">
				<div class="kiln-recap-printer" aria-hidden="true"><span></span></div>
				<div class="kiln-recap-feed">
					<div class="kiln-recap-paper">
						<div class="kiln-recap-receipt-title"><i class="fas fa-fire me-1"></i>KILN</div>
						<div>Your ${summary.year} receipt</div>
						${since ? `<div>Customer since ${since}</div>` : ""}
						${rule}
						${activity.map((stat, i) => row(stat.label, stat.count.toLocaleString("en-US"), i === 0 ? "is-top" : "")).join("")}
						${rule}
						${row("Total", total.toLocaleString("en-US"), "is-total")}
						${likes ? row("Likes received", likes.count.toLocaleString("en-US")) : ""}
						<div class="kiln-recap-receipt-foot">
							${activity[0] ? anim("stamp", 3600, `<span class="kiln-recap-stamp">${KILN_STAMPS[activity[0].label]}</span>`) : ""}
							<div class="kiln-recap-barcode" aria-hidden="true"></div>
							<div>Thanks for using Kiln</div>
						</div>
					</div>
				</div>
			</div>
		`,
	};
}

function personaSlide(summary: Recap): Slide {
	return {
		id: "persona",
		background: { url: RECAP_BACKGROUNDS.jollytoriaVillage },
		color: "#c2410c",
		duration: 7000,
		html: `
			${BLOCKS}
			${particles("fa-star", 18, true)}
			<div class="text-center">
				${anim("rise", 150, "Put it all together, and you're...", "fs-4 mb-4")}
				${anim("spin", 1200, `<i class="fas ${summary.persona.icon}"></i>`, "kiln-recap-icon")}
				${anim("zoom", 2000, escapeHtml(summary.persona.title), "kiln-recap-mid mt-4 mb-3")}
				${anim("rise", 2500, escapeHtml(summary.persona.blurb), "fs-5")}
			</div>
		`,
	};
}

function summarySlide(summary: Recap, imageUrl: string): Slide {
	const { worlds } = summary;
	const avatar = safeHttpUrl(summary.avatarUrl);
	const rows = [
		worlds.top[0] ? ["Top world", worlds.top[0].name] : null,
		worlds.playtimeMs > 0
			? ["Time played", formatDuration(worlds.playtimeMs)]
			: null,
		summary.presence.days > 0
			? ["Days you showed up", summary.presence.days.toLocaleString("en-US")]
			: null,
		...recapInsights(summary)
			.filter((insight) => insight.id !== "loyal")
			.slice(0, 2)
			.map((insight) => [insight.lead, insight.headline]),
	].filter((row) => row !== null);
	return {
		id: "summary",
		background: { url: imageUrl },
		color: "#212529",
		duration: 0,
		html: `
			${anim(
				"pop",
				150,
				`<div class="card text-start">
					<div class="card-header d-flex align-items-center gap-3">
						${avatar ? `<img src="${escapeHtml(avatar)}" width="52" height="52" class="rounded-circle" alt="">` : ""}
						<div style="min-width:0;">
							<div class="fw-bold text-truncate">${escapeHtml(summary.username)}</div>
							<small class="text-muted"><i class="fas ${summary.persona.icon} me-1"></i>${escapeHtml(summary.persona.title)}</small>
						</div>
						<span class="badge bg-primary ms-auto">${summary.year}</span>
					</div>
					<ul class="list-group list-group-flush">
						${rows.map(([label, value]) => `<li class="list-group-item"><small class="text-muted d-block">${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong></li>`).join("")}
					</ul>
				</div>`,
			)}
			${anim(
				"rise",
				600,
				`<div class="d-flex flex-wrap gap-2 justify-content-center mt-3">
					<button type="button" class="btn btn-success" data-kiln="reel-image"><i class="fas fa-image me-1"></i>Save image</button>
					<button type="button" class="btn btn-primary" data-kiln="reel-share"><i class="fas fa-paper-plane me-1"></i>Post to Forums</button>
					<button type="button" class="btn btn-secondary" data-kiln="reel-copy"><i class="fas fa-copy me-1"></i>Copy</button>
					<button type="button" class="btn btn-outline-light" data-kiln="reel-replay"><i class="fas fa-rotate-left me-1"></i>Watch again</button>
				</div>
				<div class="text-center mt-2"><button type="button" class="btn btn-link btn-sm text-white-50" data-kiln="reel-close">Close</button></div>`,
			)}
		`,
	};
}

function backgroundHtml(slide: Slide): string {
	const background = slide.background;
	if (!background) return "";
	const image = background.placeId
		? `<img class="kiln-recap-bg is-blurred" data-kiln-place-thumb="${background.placeId}" alt="">`
		: `<img class="kiln-recap-bg" data-kiln-bg="${escapeHtml(background.url ?? "")}" alt="">`;
	const tint = background.tint
		? `background:${background.tint};opacity:1;`
		: `background:${slide.color};`;
	return `${image}<div class="kiln-recap-tint" style="${tint}" aria-hidden="true"></div>`;
}

function loadBackgrounds(section: HTMLElement | undefined) {
	if (!section) return;
	for (const image of section.querySelectorAll<HTMLImageElement>(
		"img[data-kiln-bg]",
	)) {
		const url = safeHttpUrl(image.dataset.kilnBg);
		image.removeAttribute("data-kiln-bg");
		if (!url) continue;
		image.addEventListener("error", () => {
			image.style.visibility = "hidden";
		});
		image.src = url;
	}
}

function buildSlides(
	summary: Recap,
	imageUrl: string,
	assetUrl: (path: PublicPath) => string,
	hiddenSlides: string[],
): Slide[] {
	const insights = recapInsights(summary);
	return reelSlideIds(summary).flatMap((id): Slide[] => {
		if (hiddenSlides.includes(id)) return [];
		if (id === "intro") return [introSlide(summary, imageUrl)];
		if (id === "playtime") return [playtimeSlide(summary)];
		if (id === "topWorld")
			return summary.worlds.top[0] ? [topWorldSlide(summary)] : [];
		if (id === "growth") return [growthSlide(summary)];
		if (id === "day") return [daySlide(summary)];
		if (id === "countdown") return [countdownSlide(summary)];
		if (id === "eras") return [erasSlide(summary)];
		if (id === "discoveries") return [discoveriesSlide(summary)];
		if (id === "marathon")
			return summary.worlds.longestSession ? [marathonSlide(summary)] : [];
		if (id === "blocks") return [blocksSlide(summary)];
		if (id === "voice") return [voiceSlide(summary)];
		if (id.startsWith("insight:")) {
			const insight = insights.find((entry) => `insight:${entry.id}` === id);
			return insight ? [insightSlide(insight)] : [];
		}
		if (id.startsWith("event:")) {
			const event = summary.events.find(
				(entry) => `event:${entry.slug}` === id,
			);
			return event && eventParticipated(event)
				? [eventSlideFor(event, assetUrl)]
				: [];
		}
		if (id === "kiln")
			return kilnStats(summary).length > 0 ? [kilnSlide(summary)] : [];
		if (id === "persona") return [personaSlide(summary)];
		if (id === "summary") return [summarySlide(summary, imageUrl)];
		return [];
	});
}

export function openRecapReel(
	summary: Recap,
	options: RecapReelOptions,
): () => void {
	document.querySelector(".kiln-recap-reel")?.remove();
	const slides = buildSlides(
		summary,
		options.imageUrl,
		options.assetUrl,
		options.hiddenSlides ?? [],
	);
	const reel = document.createElement("div");
	reel.className = "kiln-recap-reel";
	reel.setAttribute("role", "dialog");
	reel.setAttribute("aria-modal", "true");
	reel.setAttribute(
		"aria-label",
		`${summary.username}'s ${RECAP_NAME} ${summary.year}`,
	);
	reel.innerHTML = `
		<div class="kiln-recap-stage" tabindex="-1">
			<div class="kiln-recap-progress">${slides.map((_, i) => `<button type="button" data-kiln="reel-jump" data-kiln-slide="${i}" aria-label="Go to slide ${i + 1}"><span><span></span></span></button>`).join("")}</div>
			<div class="kiln-recap-reel-brand">${RECAP_NAME}</div>
			<div class="kiln-recap-reel-controls">
				<button type="button" data-kiln="reel-pause" aria-label="Pause"><i class="fas fa-pause"></i></button>
				<button type="button" data-kiln="reel-close" aria-label="Close"><i class="fas fa-xmark"></i></button>
			</div>
			${slides
				.map(
					(slide, i) =>
						`<section class="kiln-recap-slide${slide.background ? " has-bg" : ""}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}" style="background:${slide.color};">${backgroundHtml(slide)}${slide.html}</section>`,
				)
				.join("")}
		</div>
	`;
	document.body.appendChild(reel);

	const stage = reel.querySelector<HTMLElement>(".kiln-recap-stage")!;
	const sections = Array.from(
		reel.querySelectorAll<HTMLElement>(".kiln-recap-slide"),
	);
	const bars = Array.from(
		reel.querySelectorAll<HTMLElement>(".kiln-recap-progress > button"),
	);
	const pauseButton = reel.querySelector<HTMLButtonElement>(
		'[data-kiln="reel-pause"]',
	)!;
	recapFillPlaceThumbnails(reel);

	const previousOverflow = document.documentElement.style.overflow;
	document.documentElement.style.overflow = "hidden";

	let index = -1;
	let paused = false;
	let timer = 0;
	let startedAt = 0;
	let remaining = 0;

	const schedule = () => {
		clearTimeout(timer);
		if (paused || remaining <= 0) return;
		startedAt = performance.now();
		timer = window.setTimeout(() => go(index + 1), remaining);
	};

	const setPaused = (value: boolean) => {
		if (paused === value) return;
		paused = value;
		reel.classList.toggle("is-paused", paused);
		pauseButton.innerHTML = `<i class="fas ${paused ? "fa-play" : "fa-pause"}"></i>`;
		pauseButton.setAttribute("aria-label", paused ? "Play" : "Pause");
		if (paused) {
			clearTimeout(timer);
			remaining -= performance.now() - startedAt;
		} else schedule();
	};

	const tip = document.createElement("div");
	tip.className = "kiln-recap-tip d-none";
	tip.setAttribute("aria-hidden", "true");
	stage.appendChild(tip);
	let tipTile: HTMLElement | null = null;
	let pausedByTip = false;

	const hideTip = () => {
		tipTile = null;
		tip.classList.add("d-none");
		if (!pausedByTip) return;
		pausedByTip = false;
		setPaused(false);
	};

	const showTip = (tile: HTMLElement) => {
		if (tile === tipTile) return;
		tipTile = tile;
		const art = tile.querySelector("img, i")!.cloneNode();
		const name = document.createElement("div");
		name.className = "fw-bold";
		name.textContent = tile.dataset.kilnItem!;
		const status = document.createElement("small");
		status.textContent =
			tile.dataset.kilnOwned === "true" ? "Owned" : "Not owned";
		tip.replaceChildren(art, name, status);
		tip.classList.toggle("is-jolly", tile.closest(".is-jolly") !== null);
		tip.classList.remove("d-none");

		const bounds = stage.getBoundingClientRect();
		const rect = tile.getBoundingClientRect();
		const left = rect.left - bounds.left + (rect.width - tip.offsetWidth) / 2;
		const above = rect.top - bounds.top - tip.offsetHeight - 10;
		tip.style.left = `${Math.max(8, Math.min(left, bounds.width - tip.offsetWidth - 8))}px`;
		tip.style.top = `${above < 8 ? rect.bottom - bounds.top + 10 : above}px`;

		if (paused || slides[index].duration === 0) return;
		pausedByTip = true;
		setPaused(true);
	};

	const tileFrom = (target: EventTarget | null) =>
		(target as HTMLElement | null)?.closest<HTMLElement>("[data-kiln-item]") ??
		null;

	stage.addEventListener("pointerover", (event) => {
		const tile = tileFrom(event.target);
		if (tile && event.pointerType === "mouse") showTip(tile);
	});
	stage.addEventListener("pointerout", (event) => {
		const tile = tileFrom(event.target);
		if (event.pointerType !== "mouse" || !tile || tile !== tipTile) return;
		if (tileFrom(event.relatedTarget) !== tile) hideTip();
	});
	stage.addEventListener("focusin", (event) => {
		const tile = tileFrom(event.target);
		if (tile) showTip(tile);
	});
	stage.addEventListener("focusout", (event) => {
		if (tileFrom(event.target) === tipTile) hideTip();
	});

	let pausedByLeave = false;
	let resumedAt = -Infinity;

	const go = (next: number) => {
		if (next < 0 || next >= slides.length || next === index) return;
		pausedByTip = false;
		pausedByLeave = false;
		hideTip();
		index = next;
		sections.forEach((section, i) => {
			section.classList.toggle("is-active", i === index);
			section.setAttribute("aria-hidden", String(i !== index));
		});
		bars.forEach((bar, i) => {
			bar.classList.remove("is-current");
			bar.classList.toggle("is-done", i < index);
		});
		const slide = slides[index];
		const bar = bars[index];
		if (slide.duration > 0) {
			void bar.offsetWidth;
			bar.style.setProperty("--dur", `${slide.duration}ms`);
			bar.classList.add("is-current");
		} else bar.classList.add("is-done");
		loadBackgrounds(sections[index]);
		loadBackgrounds(sections[index + 1]);
		recapCountUp(sections[index]);
		paused = false;
		reel.classList.remove("is-paused");
		pauseButton.innerHTML = `<i class="fas fa-pause"></i>`;
		pauseButton.hidden = slide.duration === 0;
		remaining = slide.duration;
		schedule();
	};

	let holdTimer = 0;
	let held = false;

	const close = () => {
		clearTimeout(timer);
		document.removeEventListener("keydown", onKey, true);
		document.removeEventListener("visibilitychange", onVisibility);
		window.removeEventListener("blur", pauseForLeave);
		window.removeEventListener("focus", resumeOnReturn);
		document.documentElement.style.overflow = previousOverflow;
		reel.remove();
	};

	const onKey = (event: KeyboardEvent) => {
		if (event.key === "Escape") close();
		else if (event.key === "ArrowRight") go(index + 1);
		else if (event.key === "ArrowLeft") go(index - 1);
		else if (event.key === " ") setPaused(!paused);
		else return;
		event.preventDefault();
		event.stopPropagation();
	};

	const pauseForLeave = () => {
		clearTimeout(holdTimer);
		if (!paused || pausedByTip || held) pausedByLeave = true;
		held = false;
		pausedByTip = false;
		setPaused(true);
		hideTip();
	};

	const resumeOnReturn = () => {
		if (!pausedByLeave || document.hidden || !document.hasFocus()) return;
		pausedByLeave = false;
		resumedAt = performance.now();
		setPaused(false);
	};

	const onVisibility = () => {
		if (document.hidden) pauseForLeave();
		else resumeOnReturn();
	};

	stage.addEventListener("pointerdown", (event) => {
		if ((event.target as HTMLElement).closest("button, a, [data-kiln-item]"))
			return;
		held = false;
		holdTimer = window.setTimeout(() => {
			held = true;
			setPaused(true);
		}, 220);
	});
	stage.addEventListener("pointerup", (event) => {
		if ((event.target as HTMLElement).closest("button, a, [data-kiln-item]"))
			return;
		clearTimeout(holdTimer);
		if (held) {
			held = false;
			setPaused(false);
			return;
		}
		const rect = stage.getBoundingClientRect();
		if (event.clientX - rect.left < rect.width / 3) go(index - 1);
		else go(index + 1);
	});
	stage.addEventListener("pointerleave", () => {
		clearTimeout(holdTimer);
		if (held) {
			held = false;
			setPaused(false);
		}
	});
	stage.addEventListener("contextmenu", (event) => event.preventDefault());

	reel.addEventListener("click", (event) => {
		const target = event.target as HTMLElement;
		if (target === reel) return close();
		const action = target.closest<HTMLElement>("[data-kiln]")?.dataset.kiln;
		if (action === "reel-close") close();
		else if (action === "reel-pause") {
			if (performance.now() - resumedAt > 500) setPaused(!paused);
		} else if (action === "reel-jump")
			go(
				Number(
					target.closest<HTMLElement>("[data-kiln-slide]")!.dataset.kilnSlide,
				),
			);
		else if (action === "reel-share") options.onShare();
		else if (action === "reel-image")
			options.onSaveImage(target.closest<HTMLButtonElement>("button")!);
		else if (action === "reel-replay") go(0);
		else if (action === "reel-copy") {
			const button = target.closest<HTMLButtonElement>("button")!;
			navigator.clipboard
				.writeText(options.copyText)
				.then(() => {
					button.innerHTML = `<i class="fas fa-check me-1"></i>Copied!`;
				})
				.catch(() => {
					button.innerHTML = `<i class="fas fa-xmark me-1"></i>Couldn't copy`;
				})
				.finally(() => {
					setTimeout(() => {
						button.innerHTML = `<i class="fas fa-copy me-1"></i>Copy`;
					}, 2000);
				});
		}
	});

	document.addEventListener("keydown", onKey, true);
	document.addEventListener("visibilitychange", onVisibility);
	window.addEventListener("blur", pauseForLeave);
	window.addEventListener("focus", resumeOnReturn);
	go(0);
	stage.focus();
	return close;
}
