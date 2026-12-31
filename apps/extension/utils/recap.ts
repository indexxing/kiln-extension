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

import type { Extension, PolyTrack } from "@kiln/schemas";
import preferences from "@/public/preferences.json";
import { RECAP_GIFT_EVENTS } from "@/utils/recapGifts";
import { RECAP_EVENT_PRIZES, type RecapPrize } from "@/utils/recapPrizes";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const ERA_MIN_MS = 30 * 60_000;

export type RecapEventConfig = Extension.RecapEventConfig;

export type KilnUsage = Extension.KilnRecapUsageApi["data"];

export const RECAP_NAME =
	preferences.preferences.find((feature) => feature.id === "recap")?.name ??
	"Recap";

export const RECAP_FIRST_YEAR = 2024;

export const RECAP_CACHE_VERSION = 12;

const RECAP_LAST_DAYS: Record<number, string> = {
	2026: "2026-12-30",
};

export function recapLastDay(year: number): string {
	return RECAP_LAST_DAYS[year] ?? `${year}-12-31`;
}

function recapEndDay(year: number): string {
	return new Date(Date.parse(`${recapLastDay(year)}T00:00:00Z`) + DAY_MS)
		.toISOString()
		.slice(0, 10);
}

export const MONTH_NAMES = [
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

export const WEEKDAY_NAMES = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
];

const RANK_LABELS: Record<string, string> = {
	networth: "Net Worth",
	visits: "Place Visits",
	profileviews: "Profile Views",
	forumposts: "Forum Posts",
	sales: "Sales",
	snowflakes: "Snowflakes",
	xp: "XP",
};

export type RecapWorld = {
	placeId: number;
	name: string;
	playtimeMs: number;
	sessions: number;
};

export type RecapEra = {
	placeId: number;
	name: string;
	startMonth: number;
	endMonth: number;
	playtimeMs: number;
};

export type RecapEventItem = {
	id: number;
	name: string;
	thumbnailUrl: string;
	owned: boolean;
	prize?: RecapPrize;
};

export type RecapGift = {
	id: number;
	world: string;
	name: string;
	thumbnailUrl: string;
	owned: boolean;
	playtimeMs: number;
};

export type RecapEvent = RecapEventConfig & {
	gifts?: RecapGift[] | null;
	playtimeMs: number;
	sessions: number;
	firstPlayed: string | null;
	peakPlayers: number | null;
	items: RecapEventItem[] | null;
	missingPrizes?: number;
};

export type RecapPersona = {
	id: string;
	title: string;
	blurb: string;
	icon: string;
};

export type RecapDay = { date: string; count: number };

export type RecapStreak = { days: number; start: string; end: string } | null;

export type RecapThread = {
	id: number;
	title: string;
	replyCount: number;
	viewCount: number;
};

export type Recap = {
	year: number;
	userId: number;
	username: string;
	avatarUrl: string | null;
	generatedAt: string;
	totalPosts: number;
	activeDays: number;
	daily: number[];
	monthly: number[];
	longestStreak: RecapStreak;
	busiestDay: RecapDay | null;
	busiestWeekday: { day: number; count: number } | null;
	busiestMonth: { month: number; count: number } | null;
	forum: {
		total: number;
		threads: number;
		replies: number;
		activeDays: number;
		sitewideTotal: number | null;
		words: number | null;
		categories: { id: string; label: string; count: number }[];
	};
	feed: {
		total: number;
		posts: number;
		replies: number;
		activeDays: number;
		sitewideTotal: number | null;
	};
	topThread: RecapThread | null;
	mostViewedThread: RecapThread | null;
	topFeedPost: {
		id: number;
		content: string;
		replyCount: number;
		postedAt: string;
	} | null;
	ranks: { metric: string; label: string; best: number }[];
	profile: {
		snapshots: number;
		usernames: string[];
		nameChanges: number;
		avatarChanges: number;
		bioChanges: number;
	} | null;
	worlds: {
		playtimeMs: number;
		sessions: number;
		worldsPlayed: number;
		checked: number;
		top: RecapWorld[];
		longestSession: {
			placeId: number;
			name: string;
			durationMs: number;
			startedAt: string;
		} | null;
		firstSession: { placeId: number; name: string; startedAt: string } | null;
		monthlyMs: number[];
		hourlyMs: number[];
		weekdayMs: number[];
		dailyMs: number[];
		activeDays: number;
		favoriteHour: number | null;
		biggestDay: {
			date: string;
			durationMs: number;
			placeId: number;
			name: string;
		} | null;
		loyalWorld: { placeId: number; name: string; months: number } | null;
		eras: RecapEra[];
		newWorlds: { count: number; favorite: RecapWorld | null };
		previousPlaytimeMs: number | null;
	};
	presence: { days: number; streak: RecapStreak };
	previousYear: {
		year: number;
		posts: number | null;
		playtimeMs: number | null;
	} | null;
	events: RecapEvent[];
	kiln: KilnUsage | null;
	persona: RecapPersona;
};

export type RecapInput = {
	year: number;
	userId: number;
	username: string;
	forumByCategory: PolyTrack.ActivityStatsApi;
	forumByType: PolyTrack.ActivityStatsApi;
	feedByType: PolyTrack.ActivityStatsApi;
	forumSitewide: PolyTrack.ActivityStatsApi | null;
	feedSitewide: PolyTrack.ActivityStatsApi | null;
	topThread: PolyTrack.ForumEntry | null;
	mostViewedThread: PolyTrack.ForumEntry | null;
	feedPosts: PolyTrack.FeedEntry[];
	forumSample?: PolyTrack.ForumEntry[];
	ranks: PolyTrack.UserChartsApi | null;
	profile: PolyTrack.UserApi | null;
	worldSessions: {
		placeId: number;
		sessions: PolyTrack.GameActivitySession[];
		complete?: boolean;
	}[];
	previousYear?: {
		forum: PolyTrack.ActivityStatsApi | null;
		feed: PolyTrack.ActivityStatsApi | null;
	} | null;
	events: {
		config: RecapEventConfig;
		items: { id: number; name: string; thumbnailUrl: string }[] | null;
		peakPlayers: number | null;
		ownedItemIds?: number[] | null;
	}[];
	ownedAssetIds: number[] | null;
	kilnUsage?: KilnUsage | null;
	now?: Date;
};

export function daysInYear(year: number): number {
	return (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / DAY_MS;
}

export function dateForDay(year: number, day: number): string {
	return new Date(Date.UTC(year, 0, 1) + day * DAY_MS)
		.toISOString()
		.slice(0, 10);
}

export function formatDay(date: string, withYear = false): string {
	return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: withYear ? "numeric" : undefined,
		timeZone: "UTC",
	});
}

export function formatDuration(ms: number): string {
	const minutes = Math.round(ms / 60_000);
	if (minutes < 1) return "<1m";
	if (minutes < 60) return `${minutes}m`;
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	if (hours >= 100 || rest === 0) return `${hours.toLocaleString("en-US")}h`;
	return `${hours}h ${rest}m`;
}

export function formatHour(hour: number): string {
	const suffix = hour < 12 ? "AM" : "PM";
	return `${hour % 12 === 0 ? 12 : hour % 12} ${suffix}`;
}

export function playtimeHours(ms: number): number {
	return Math.round((ms / 3_600_000) * 10) / 10;
}

function localYearBounds(year: number) {
	return {
		start: new Date(year, 0, 1).getTime(),
		end: new Date(`${recapEndDay(year)}T00:00:00`).getTime(),
	};
}

function localDate(time: Date): string {
	return `${time.getFullYear()}-${String(time.getMonth() + 1).padStart(2, "0")}-${String(time.getDate()).padStart(2, "0")}`;
}

function dayOfYear(year: number, date: string): number {
	return Math.round(
		(Date.parse(`${date}T00:00:00Z`) - Date.UTC(year, 0, 1)) / DAY_MS,
	);
}

function sessionsInYear(
	year: number,
	sessions: PolyTrack.GameActivitySession[],
): PolyTrack.GameActivitySession[] {
	const { start, end } = localYearBounds(year);
	const seen = new Set<string>();
	return sessions.filter((session) => {
		const time = Date.parse(session.startedAt);
		if (time < start || time >= end || seen.has(session.id)) return false;
		seen.add(session.id);
		return true;
	});
}

function buildEras(
	monthWorlds: Map<number, number>[],
	names: Map<number, string>,
): RecapEra[] {
	const eras: RecapEra[] = [];
	monthWorlds.forEach((perWorld, month) => {
		let best: [number, number] | null = null;
		for (const entry of perWorld) if (!best || entry[1] > best[1]) best = entry;
		if (!best || best[1] < ERA_MIN_MS) return;
		const [placeId, playtimeMs] = best;
		const last = eras.at(-1);
		if (last?.placeId === placeId) {
			last.endMonth = month;
			last.playtimeMs += playtimeMs;
			return;
		}
		eras.push({
			placeId,
			name: names.get(placeId) ?? "",
			startMonth: month,
			endMonth: month,
			playtimeMs,
		});
	});
	return eras;
}

function summarizeWorlds(
	year: number,
	worldSessions: RecapInput["worldSessions"],
): Recap["worlds"] {
	const worlds: RecapWorld[] = [];
	const monthlyMs = new Array<number>(12).fill(0);
	const hourlyMs = new Array<number>(24).fill(0);
	const weekdayMs = new Array<number>(7).fill(0);
	const dailyMs = new Array<number>(daysInYear(year)).fill(0);
	const monthWorlds = Array.from(
		{ length: 12 },
		() => new Map<number, number>(),
	);
	let longestSession: Recap["worlds"]["longestSession"] = null;
	let firstSession: Recap["worlds"]["firstSession"] = null;
	const checked = new Set<number>();
	const days = new Map<string, Map<number, number>>();
	const names = new Map<number, string>();
	let loyalWorld: Recap["worlds"]["loyalWorld"] = null;
	let loyalPlaytime = 0;
	const { start: yearStart } = localYearBounds(year);
	const { start: previousStart } = localYearBounds(year - 1);
	let previousPlaytimeMs = 0;
	let previousKnown = true;
	const newWorlds: RecapWorld[] = [];

	for (const { placeId, sessions, complete = false } of worldSessions) {
		if (checked.has(placeId)) continue;
		checked.add(placeId);
		const reachedPrevious = sessions.some(
			(session) => Date.parse(session.startedAt) < previousStart,
		);
		if (complete || reachedPrevious)
			previousPlaytimeMs += sessionsInYear(year - 1, sessions).reduce(
				(sum, session) => sum + Math.max(0, session.duration),
				0,
			);
		else previousKnown = false;
		const yearSessions = sessionsInYear(year, sessions);
		if (yearSessions.length === 0) continue;
		const playedBefore = sessions.some(
			(session) => Date.parse(session.startedAt) < yearStart,
		);

		const name = yearSessions[0].gameName;
		let playtimeMs = 0;
		const months = new Set<number>();
		names.set(placeId, name);
		for (const session of yearSessions) {
			const duration = Math.max(0, session.duration);
			playtimeMs += duration;
			const started = new Date(session.startedAt);
			const month = started.getMonth();
			monthlyMs[month] += duration;
			hourlyMs[started.getHours()] += duration;
			weekdayMs[started.getDay()] += duration;
			monthWorlds[month].set(
				placeId,
				(monthWorlds[month].get(placeId) ?? 0) + duration,
			);
			months.add(month);
			const date = localDate(started);
			const index = dayOfYear(year, date);
			if (index >= 0 && index < dailyMs.length) dailyMs[index] += duration;
			const day = days.get(date) ?? new Map<number, number>();
			day.set(placeId, (day.get(placeId) ?? 0) + duration);
			days.set(date, day);
			if (!longestSession || duration > longestSession.durationMs)
				longestSession = {
					placeId,
					name,
					durationMs: duration,
					startedAt: session.startedAt,
				};
			if (!firstSession || session.startedAt < firstSession.startedAt)
				firstSession = { placeId, name, startedAt: session.startedAt };
		}
		const world = { placeId, name, playtimeMs, sessions: yearSessions.length };
		worlds.push(world);
		if (complete && !playedBefore) newWorlds.push(world);
		if (
			!loyalWorld ||
			months.size > loyalWorld.months ||
			(months.size === loyalWorld.months && playtimeMs > loyalPlaytime)
		) {
			loyalWorld = { placeId, name, months: months.size };
			loyalPlaytime = playtimeMs;
		}
	}

	let biggestDay: Recap["worlds"]["biggestDay"] = null;
	for (const [date, perWorld] of days) {
		const durationMs = [...perWorld.values()].reduce((a, b) => a + b, 0);
		if (biggestDay && durationMs <= biggestDay.durationMs) continue;
		const [placeId] = [...perWorld].sort((a, b) => b[1] - a[1])[0];
		biggestDay = { date, durationMs, placeId, name: names.get(placeId) ?? "" };
	}

	worlds.sort((a, b) => b.playtimeMs - a.playtimeMs);
	newWorlds.sort((a, b) => b.playtimeMs - a.playtimeMs);
	const favoriteHour = maxIndex(hourlyMs);

	return {
		playtimeMs: worlds.reduce((sum, world) => sum + world.playtimeMs, 0),
		sessions: worlds.reduce((sum, world) => sum + world.sessions, 0),
		worldsPlayed: worlds.length,
		checked: checked.size,
		top: worlds.slice(0, 5),
		longestSession,
		firstSession,
		monthlyMs,
		hourlyMs,
		weekdayMs,
		dailyMs,
		activeDays: dailyMs.filter((ms) => ms > 0).length,
		favoriteHour: favoriteHour === -1 ? null : favoriteHour,
		biggestDay,
		loyalWorld,
		eras: buildEras(monthWorlds, names),
		newWorlds: { count: newWorlds.length, favorite: newWorlds[0] ?? null },
		previousPlaytimeMs:
			previousKnown && checked.size > 0 ? previousPlaytimeMs : null,
	};
}

function summarizeGifts(
	year: number,
	input: RecapInput,
	slug: string,
	items: RecapEventItem[] | null,
) {
	const event = RECAP_GIFT_EVENTS[slug];
	const from = Date.parse(event.from);
	const until = Date.parse(event.until);
	const byWorld = event.doors.map((door) =>
		sessionsInYear(
			year,
			input.worldSessions.find((world) => world.placeId === door.placeId)
				?.sessions ?? [],
		).filter((session) => {
			const started = Date.parse(session.startedAt);
			return started >= from && started < until;
		}),
	);
	const gifts =
		items &&
		event.doors.flatMap((door, index) => {
			const gift = items.find((item) => item.id === door.giftId);
			const reward = items.find((item) => item.id === door.rewardId);
			const shown = reward?.owned ? reward : (gift ?? reward);
			if (!shown) return [];
			return [
				{
					id: shown.id,
					world: door.world,
					name: shown.name,
					thumbnailUrl: shown.thumbnailUrl,
					owned: Boolean(gift?.owned || reward?.owned),
					playtimeMs: byWorld[index].reduce(
						(sum, session) => sum + Math.max(0, session.duration),
						0,
					),
				},
			];
		});
	return { sessions: byWorld.flat(), gifts };
}

function summarizeEvents(year: number, input: RecapInput): RecapEvent[] {
	return input.events.map(({ config, items, peakPlayers, ownedItemIds }) => {
		const owned =
			input.ownedAssetIds || ownedItemIds
				? new Set([...(input.ownedAssetIds ?? []), ...(ownedItemIds ?? [])])
				: null;
		const prizes = RECAP_EVENT_PRIZES[config.slug];
		const listed =
			items && prizes ? items.filter((item) => item.name in prizes) : items;
		const marked =
			listed && owned
				? listed.map((item) => ({
						...item,
						owned: owned.has(item.id),
						prize: prizes?.[item.name],
					}))
				: null;
		const gifted =
			config.slug in RECAP_GIFT_EVENTS
				? summarizeGifts(year, input, config.slug, marked)
				: null;
		const sessions =
			gifted?.sessions ??
			sessionsInYear(
				year,
				input.worldSessions.find((world) => world.placeId === config.placeId)
					?.sessions ?? [],
			);
		const firstPlayed = sessions.reduce<string | null>(
			(first, session) =>
				!first || session.startedAt < first ? session.startedAt : first,
			null,
		);
		return {
			...config,
			missingPrizes:
				prizes && listed ? Object.keys(prizes).length - listed.length : 0,
			playtimeMs: sessions.reduce(
				(sum, session) => sum + Math.max(0, session.duration),
				0,
			),
			sessions: sessions.length,
			firstPlayed,
			peakPlayers,
			items: marked,
			gifts: gifted?.gifts,
		};
	});
}

export function recapYearFor(now: Date): number | null {
	const month = now.getMonth();
	if (month === 11) return now.getFullYear();
	if (month === 0) return now.getFullYear() - 1;
	return null;
}

export function parseRecapYearParam(
	value: string | null,
	now: Date,
): number | null {
	if (value === null) return null;
	const fallback =
		now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
	if (!/^\d{4}$/.test(value)) return fallback;
	const year = Number(value);
	if (year < RECAP_FIRST_YEAR || year > now.getFullYear()) return fallback;
	return year;
}

export function seriesToDaily(
	year: number,
	series: PolyTrack.ActivityStatsSeries[],
): number[] {
	const start = Date.UTC(year, 0, 1);
	const daily = new Array<number>(daysInYear(year)).fill(0);
	for (const entry of series) {
		for (const point of entry.points) {
			const index = Math.floor((Date.parse(point._time) - start) / DAY_MS);
			if (index >= 0 && index < daily.length) daily[index] += point._value;
		}
	}
	return daily;
}

function sumSeries(series: PolyTrack.ActivityStatsSeries[], key?: string) {
	return series
		.filter((entry) => key === undefined || entry.key === key)
		.reduce(
			(total, entry) =>
				total + entry.points.reduce((sum, point) => sum + point._value, 0),
			0,
		);
}

export function longestStreak(year: number, daily: number[]): RecapStreak {
	let best: { days: number; startIndex: number } | null = null;
	let runStart = -1;
	for (let i = 0; i <= daily.length; i++) {
		if (i < daily.length && daily[i] > 0) {
			if (runStart === -1) runStart = i;
			continue;
		}
		if (runStart !== -1) {
			const days = i - runStart;
			if (!best || days > best.days) best = { days, startIndex: runStart };
			runStart = -1;
		}
	}
	if (!best) return null;
	return {
		days: best.days,
		start: dateForDay(year, best.startIndex),
		end: dateForDay(year, best.startIndex + best.days - 1),
	};
}

function busiestDay(year: number, daily: number[]): RecapDay | null {
	let bestIndex = -1;
	for (let i = 0; i < daily.length; i++) {
		if (daily[i] > 0 && (bestIndex === -1 || daily[i] > daily[bestIndex]))
			bestIndex = i;
	}
	if (bestIndex === -1) return null;
	return { date: dateForDay(year, bestIndex), count: daily[bestIndex] };
}

function toMonthly(year: number, daily: number[]): number[] {
	const monthly = new Array<number>(12).fill(0);
	daily.forEach((count, day) => {
		monthly[new Date(Date.UTC(year, 0, 1) + day * DAY_MS).getUTCMonth()] +=
			count;
	});
	return monthly;
}

function toWeekdays(year: number, daily: number[]): number[] {
	const weekdays = new Array<number>(7).fill(0);
	daily.forEach((count, day) => {
		weekdays[new Date(Date.UTC(year, 0, 1) + day * DAY_MS).getUTCDay()] +=
			count;
	});
	return weekdays;
}

function maxIndex(values: number[]): number {
	let best = -1;
	values.forEach((value, index) => {
		if (value > 0 && (best === -1 || value > values[best])) best = index;
	});
	return best;
}

function toThread(entry: PolyTrack.ForumEntry | null): RecapThread | null {
	if (!entry) return null;
	return {
		id: entry.thread.id,
		title: entry.thread.title,
		replyCount: entry.thread.replyCount ?? 0,
		viewCount: entry.thread.viewCount ?? 0,
	};
}

function avatarKey(url: string): string {
	const file = url.split("?")[0].split("/").pop() ?? url;
	return file.replace(/\.[a-z0-9]+$/i, "");
}

function summarizeProfile(
	year: number,
	profile: PolyTrack.UserApi | null,
): Recap["profile"] {
	if (!profile) return null;
	const states = [...profile.profileStates].sort((a, b) =>
		a.createdAt.localeCompare(b.createdAt),
	);
	const yearStart = `${year}-01-01`;
	const yearEnd = recapEndDay(year);
	const inYear = states.filter(
		(state) => state.createdAt >= yearStart && state.createdAt < yearEnd,
	);
	const before = states.filter((state) => state.createdAt < yearStart).pop();

	let nameChanges = 0;
	let avatarChanges = 0;
	let bioChanges = 0;
	let previous = before;
	const usernames: string[] = before ? [before.username] : [];
	for (const state of inYear) {
		if (previous) {
			if (previous.username !== state.username) nameChanges++;
			if (avatarKey(previous.avatarUrl) !== avatarKey(state.avatarUrl))
				avatarChanges++;
			if (previous.aboutText.trim() !== state.aboutText.trim()) bioChanges++;
		}
		if (!usernames.includes(state.username)) usernames.push(state.username);
		previous = state;
	}

	return {
		snapshots: inYear.length,
		usernames,
		nameChanges,
		avatarChanges,
		bioChanges,
	};
}

function summarizeRanks(ranks: PolyTrack.UserChartsApi | null) {
	if (!ranks) return [];
	return Object.entries(ranks.data)
		.map(([metric, records]) => {
			const values = (records ?? [])
				.filter((record) => record._field === "rank")
				.map((record) => Number(record._value))
				.filter((value) => Number.isFinite(value) && value > 0);
			if (values.length === 0) return null;
			return {
				metric,
				label: RANK_LABELS[metric] ?? metric,
				best: Math.max(1, Math.round(Math.min(...values))),
			};
		})
		.filter((rank) => rank !== null)
		.sort((a, b) => a.best - b.best);
}

const CATEGORY_PERSONAS: Record<string, RecapPersona> = {
	"1": {
		id: "townCrier",
		title: "The Town Crier",
		blurb: "Most of your forum posts were in General.",
		icon: "fa-bullhorn",
	},
	"2": {
		id: "exterminator",
		title: "The Exterminator",
		blurb: "Most of your forum posts were about bugs.",
		icon: "fa-bug",
	},
	"4": {
		id: "visionary",
		title: "The Visionary",
		blurb: "Most of your forum posts were ideas for Polytoria.",
		icon: "fa-lightbulb",
	},
	"5": {
		id: "socialite",
		title: "The Socialite",
		blurb: "Most of your forum posts were in Off Topic.",
		icon: "fa-champagne-glasses",
	},
	"8": {
		id: "architect",
		title: "The Architect",
		blurb: "Most of your forum posts were showing off things you built.",
		icon: "fa-trowel-bricks",
	},
	"9": {
		id: "architect",
		title: "The Architect",
		blurb: "Most of your forum posts were about building.",
		icon: "fa-trowel-bricks",
	},
	"10": {
		id: "scripter",
		title: "The Scripter",
		blurb: "Most of your forum posts were about scripting.",
		icon: "fa-code",
	},
};

export function pickPersona(
	summary: Pick<
		Recap,
		"totalPosts" | "longestStreak" | "forum" | "feed" | "worlds" | "events"
	>,
): RecapPersona {
	const { worlds } = summary;
	if (summary.totalPosts === 0 && worlds.playtimeMs === 0) {
		return {
			id: "lurker",
			title: "The Lurker",
			blurb: "No posts or playtime on record this year.",
			icon: "fa-user-secret",
		};
	}
	const completed = summary.events.find(
		(event) =>
			event.items &&
			event.items.length > 0 &&
			!event.missingPrizes &&
			event.items.every((item) => item.owned),
	);
	if (completed) {
		return {
			id: "completionist",
			title: "The Completionist",
			blurb: `You got every item from ${completed.name}.`,
			icon: "fa-medal",
		};
	}
	if ((summary.longestStreak?.days ?? 0) >= 60) {
		return {
			id: "unbreakable",
			title: "The Unbreakable",
			blurb: `You posted ${summary.longestStreak?.days} days in a row.`,
			icon: "fa-fire",
		};
	}
	const topWorld = worlds.top[0];
	if (
		topWorld &&
		topWorld.playtimeMs >= 10 * HOUR_MS &&
		topWorld.playtimeMs >= worlds.playtimeMs * 0.6
	) {
		return {
			id: "devotee",
			title: "The Devotee",
			blurb: `You spent ${formatDuration(topWorld.playtimeMs)} in ${topWorld.name}, more than everywhere else combined.`,
			icon: "fa-heart",
		};
	}
	const longest = worlds.longestSession;
	if (longest && longest.durationMs >= 5 * HOUR_MS) {
		return {
			id: "marathoner",
			title: "The Marathoner",
			blurb: `You once played ${longest.name} for ${formatDuration(longest.durationMs)} straight.`,
			icon: "fa-stopwatch",
		};
	}
	const discovered = worlds.newWorlds.count;
	if (discovered >= 5 && discovered * 2 >= worlds.worldsPlayed) {
		return {
			id: "pioneer",
			title: "The Pioneer",
			blurb: `${discovered} of the worlds you played this year were brand new to you.`,
			icon: "fa-map-location-dot",
		};
	}
	if (worlds.worldsPlayed >= 6 && summary.totalPosts < 100) {
		return {
			id: "explorer",
			title: "The Explorer",
			blurb: `You played ${worlds.worldsPlayed} different worlds.`,
			icon: "fa-compass",
		};
	}
	if (summary.totalPosts < 20 && worlds.playtimeMs > 0) {
		return {
			id: "adventurer",
			title: "The Adventurer",
			blurb: "You played a lot more than you posted.",
			icon: "fa-person-hiking",
		};
	}
	if (summary.feed.total > summary.forum.total) {
		return {
			id: "broadcaster",
			title: "The Broadcaster",
			blurb: "You posted more on the feed than on the forums.",
			icon: "fa-tower-broadcast",
		};
	}
	const topCategory = summary.forum.categories[0];
	if (topCategory && CATEGORY_PERSONAS[topCategory.id])
		return CATEGORY_PERSONAS[topCategory.id];
	return {
		id: "regular",
		title: "The Regular",
		blurb: "You played some, posted some and stuck around.",
		icon: "fa-mug-hot",
	};
}

function clipStats(
	year: number,
	stats: PolyTrack.ActivityStatsApi,
): PolyTrack.ActivityStatsApi {
	const end = Date.parse(`${recapEndDay(year)}T00:00:00Z`);
	return {
		...stats,
		series: stats.series.map((entry) => ({
			...entry,
			points: entry.points.filter((point) => Date.parse(point._time) < end),
		})),
	};
}

function clipInput(input: RecapInput): RecapInput {
	const { year } = input;
	const end = Date.parse(`${recapEndDay(year)}T00:00:00Z`);
	return {
		...input,
		forumByCategory: clipStats(year, input.forumByCategory),
		forumByType: clipStats(year, input.forumByType),
		feedByType: clipStats(year, input.feedByType),
		forumSitewide: input.forumSitewide && clipStats(year, input.forumSitewide),
		feedSitewide: input.feedSitewide && clipStats(year, input.feedSitewide),
		feedPosts: input.feedPosts.filter(
			(entry) => Date.parse(entry.postedAt) < end,
		),
		forumSample: input.forumSample?.filter(
			(entry) => Date.parse(entry.postedAt) < end,
		),
	};
}

export function countWords(content: string): number {
	const text = content
		.replace(/^\s*>.*$/gm, " ")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/https?:\/\/\S+/g, " ");
	return text.match(/[\p{L}\p{N}]+(?:['’]\p{L}+)*/gu)?.length ?? 0;
}

export function estimateForumWords(
	sample: PolyTrack.ForumEntry[],
	totalPosts: number,
): number | null {
	if (sample.length === 0 || totalPosts <= 0) return null;
	const words = sample.reduce(
		(sum, entry) => sum + countWords(entry.content),
		0,
	);
	const estimate = (words / sample.length) * totalPosts;
	const step = 10 ** Math.max(0, Math.floor(Math.log10(estimate || 1)) - 1);
	return Math.round(estimate / step) * step;
}

const BEE_MOVIE_SCRIPT_WORDS = 9500;

export function beeMovieComparison(words: number): string {
	const ratio = words / BEE_MOVIE_SCRIPT_WORDS;
	if (ratio < 0.95)
		return `That's ${Math.max(1, Math.round(ratio * 100))}% of the Bee Movie script.`;
	if (ratio <= 1.05) return "That's about the whole Bee Movie script.";
	const times = ratio < 10 ? Math.round(ratio * 10) / 10 : Math.round(ratio);
	return `That's the Bee Movie script ${times.toLocaleString("en-US")} times over.`;
}

export function buildRecap(source: RecapInput): Recap {
	const input = clipInput(source);
	const { year } = input;
	const forumDaily = seriesToDaily(year, input.forumByCategory.series);
	const feedDaily = seriesToDaily(year, input.feedByType.series);
	const daily = forumDaily.map((count, day) => count + feedDaily[day]);
	const monthly = toMonthly(year, daily);
	const weekdays = toWeekdays(year, daily);

	const categories = input.forumByCategory.series
		.map((series) => ({
			id: series.key,
			label: series.label,
			count: sumSeries([series]),
		}))
		.filter((category) => category.count > 0)
		.sort((a, b) => b.count - a.count);

	const forumTotal = sumSeries(input.forumByCategory.series);
	const forum = {
		total: forumTotal,
		words: estimateForumWords(input.forumSample ?? [], forumTotal),
		threads: sumSeries(input.forumByType.series, "thread"),
		replies: sumSeries(input.forumByType.series, "reply"),
		activeDays: forumDaily.filter((count) => count > 0).length,
		sitewideTotal: input.forumSitewide
			? sumSeries(input.forumSitewide.series)
			: null,
		categories,
	};

	const feed = {
		total: sumSeries(input.feedByType.series),
		posts: sumSeries(input.feedByType.series, "parent"),
		replies: sumSeries(input.feedByType.series, "reply"),
		activeDays: feedDaily.filter((count) => count > 0).length,
		sitewideTotal: input.feedSitewide
			? sumSeries(input.feedSitewide.series)
			: null,
	};

	const topFeedEntry = input.feedPosts
		.filter((entry) => entry.kind === "parent")
		.reduce<PolyTrack.FeedEntry | null>(
			(best, entry) =>
				(entry.replyCount ?? 0) > (best?.replyCount ?? -1) ? entry : best,
			null,
		);

	const weekdayIndex = maxIndex(weekdays);
	const monthIndex = maxIndex(monthly);
	const streak = longestStreak(year, daily);
	const totalPosts = forum.total + feed.total;
	const worlds = summarizeWorlds(year, input.worldSessions);
	const events = summarizeEvents(year, input);
	const present = daily.map((count, day) =>
		count > 0 || worlds.dailyMs[day] > 0 ? 1 : 0,
	);
	const previousPosts =
		input.previousYear?.forum && input.previousYear.feed
			? sumSeries(input.previousYear.forum.series) +
				sumSeries(input.previousYear.feed.series)
			: null;

	return {
		year,
		userId: input.userId,
		username: input.profile?.user.username ?? input.username,
		avatarUrl: input.profile?.user.avatarUrl ?? null,
		generatedAt: (input.now ?? new Date()).toISOString(),
		totalPosts,
		activeDays: daily.filter((count) => count > 0).length,
		daily,
		monthly,
		longestStreak: streak,
		busiestDay: busiestDay(year, daily),
		busiestWeekday:
			weekdayIndex === -1
				? null
				: { day: weekdayIndex, count: weekdays[weekdayIndex] },
		busiestMonth:
			monthIndex === -1
				? null
				: { month: monthIndex, count: monthly[monthIndex] },
		forum,
		feed,
		topThread: toThread(input.topThread),
		mostViewedThread: toThread(input.mostViewedThread),
		topFeedPost:
			topFeedEntry && (topFeedEntry.replyCount ?? 0) > 0
				? {
						id: topFeedEntry.id,
						content: topFeedEntry.content,
						replyCount: topFeedEntry.replyCount ?? 0,
						postedAt: topFeedEntry.postedAt,
					}
				: null,
		ranks: summarizeRanks(input.ranks),
		profile: summarizeProfile(year, input.profile),
		worlds,
		presence: {
			days: present.filter((value) => value > 0).length,
			streak: longestStreak(year, present),
		},
		previousYear:
			previousPosts === null && worlds.previousPlaytimeMs === null
				? null
				: {
						year: year - 1,
						posts: previousPosts,
						playtimeMs: worlds.previousPlaytimeMs,
					},
		events,
		kiln: input.kilnUsage ?? null,
		persona: pickPersona({
			totalPosts,
			longestStreak: streak,
			forum,
			feed,
			worlds,
			events,
		}),
	};
}

export function shareOf(part: number, whole: number | null): number | null {
	if (!whole || part <= 0) return null;
	return Math.max(1, Math.round(whole / part));
}

export function oneLine(text: string, max: number): string {
	const flat = text.replace(/\s+/g, " ").trim();
	return flat.length > max ? `${flat.slice(0, max - 3)}...` : flat;
}

export function formatRecapPost(summary: Recap): {
	title: string;
	content: string;
} {
	const { worlds } = summary;
	const lines: string[] = [
		`# ${summary.username}'s ${RECAP_NAME} ${summary.year}`,
		"",
		`I got __${summary.persona.title}__.`,
		`> ${summary.persona.blurb}`,
	];

	if (worlds.playtimeMs > 0) {
		lines.push(
			"",
			"## My top worlds",
			`I played for __${formatDuration(worlds.playtimeMs)}__ this year.`,
			"",
		);
		worlds.top.slice(0, 3).forEach((world, index) => {
			lines.push(
				`- #${index + 1} __${oneLine(world.name, 60)}__ (${formatDuration(world.playtimeMs)})`,
			);
		});
		if (worlds.newWorlds.count > 0)
			lines.push(
				"",
				`I played __${worlds.newWorlds.count}__ ${worlds.newWorlds.count === 1 ? "world" : "worlds"} for the first time.`,
			);
	}

	const eras = displayedEras(summary);
	if (eras.length >= 2) {
		lines.push("", "## My eras");
		for (const era of eras)
			lines.push(
				`- ${monthRange(era.startMonth, era.endMonth)}: __${oneLine(era.name, 60)}__`,
			);
	}

	const growth = recapGrowth(summary);
	if (growth.length > 0) {
		lines.push("", `## Compared to ${summary.year - 1}`);
		for (const entry of growth)
			lines.push(
				`- ${entry.label}: __${entry.display[1]}__, up from ${entry.display[0]}`,
			);
	}

	const insights = recapInsights(summary);
	if (insights.length > 0) {
		lines.push("", "## Highlights");
		for (const insight of insights)
			lines.push(`- __${insight.headline}__: ${insight.detail}`);
	}

	const events = summary.events.filter(eventParticipated);
	if (events.length > 0) {
		lines.push("", "## Events");
		for (const event of events) {
			const parts: string[] = [];
			if (event.gifts && event.gifts.length > 0)
				parts.push(
					`${event.gifts.filter((gift) => gift.owned).length}/${event.gifts.length} gifts`,
				);
			else if (event.items && event.items.length > 0)
				parts.push(
					`${event.items.filter((item) => item.owned).length}/${event.items.length} items`,
				);
			if (event.playtimeMs > 0)
				parts.push(`${formatDuration(event.playtimeMs)} played`);
			lines.push(`- __${event.name}__: ${parts.join(", ")}`);
		}
	}

	const kilnLines = kilnStats(summary);
	if (kilnLines.length > 0) {
		lines.push("", "## Kiln");
		for (const stat of kilnLines.slice(0, 5))
			lines.push(`- ${stat.label}: __${stat.count.toLocaleString("en-US")}__`);
	}

	lines.push(
		"",
		"---",
		`_Made with ${RECAP_NAME}. Data from PolyTrack and Kiln._`,
	);

	return {
		title: `My ${RECAP_NAME} ${summary.year}`,
		content: lines.join("\n").slice(0, 4750),
	};
}

export type RecapInsight = {
	id: string;
	icon: string;
	color: string;
	lead: string;
	headline: string;
	detail: string;
	placeId?: number;
};

const MAX_INSIGHTS = 4;

export function playtimeComparison(ms: number): string | null {
	const hours = ms / 3_600_000;
	if (hours >= 48)
		return `That's ${Math.floor(hours / 24)} whole days of Polytoria.`;
	if (hours >= 4)
		return `You could have watched ${Math.floor(hours / 2)} movies in that time.`;
	return null;
}

export function recapInsights(summary: Recap): RecapInsight[] {
	const { worlds, forum, longestStreak: streak, topThread, profile } = summary;
	const insights: RecapInsight[] = [];

	const day = worlds.biggestDay;
	if (day && day.durationMs >= 3 * 3_600_000)
		insights.push({
			id: "bigDay",
			icon: "fa-bolt",
			color: "#6f42c1",
			lead: `${formatDay(day.date)} was a big one`,
			headline: `${formatDuration(day.durationMs)} in one day`,
			detail: `Your biggest day of the year, mostly spent in ${day.name}.`,
			placeId: day.placeId,
		});

	const forumShare = shareOf(forum.total, forum.sitewideTotal);
	if (forumShare && forumShare <= 5000 && forum.total >= 20)
		insights.push({
			id: "forumShare",
			icon: "fa-comments",
			color: "#0d6efd",
			lead: "You were hard to miss on the forums",
			headline: `1 in every ${forumShare.toLocaleString("en-US")} posts`,
			detail: "That's how many forum posts on all of Polytoria were yours.",
		});

	const loyal = worlds.loyalWorld;
	if (loyal && loyal.months >= 5)
		insights.push({
			id: "loyal",
			icon: "fa-heart",
			color: "#d63384",
			lead: "There's one world you kept coming back to",
			headline: loyal.name,
			detail: `You played it in ${loyal.months} different months.`,
			placeId: loyal.placeId,
		});

	if (worlds.playtimeMs >= 3_600_000) {
		const night = [22, 23, 0, 1, 2, 3, 4].reduce(
			(sum, hour) => sum + worlds.hourlyMs[hour],
			0,
		);
		const share = Math.round((night / worlds.playtimeMs) * 100);
		if (share >= 30)
			insights.push({
				id: "nightOwl",
				icon: "fa-moon",
				color: "#3d348b",
				lead: "While everyone else was asleep",
				headline: "You're a night owl",
				detail: `${share}% of your playtime was between 10 PM and 5 AM.`,
			});
	}

	if (streak && streak.days >= 7)
		insights.push({
			id: "streak",
			icon: "fa-fire",
			color: "#c2410c",
			lead: "You were on a roll",
			headline: `${streak.days} days straight`,
			detail: `You posted every day from ${formatDay(streak.start)} to ${formatDay(streak.end)}.`,
		});

	const rank = summary.ranks[0];
	if (rank)
		insights.push({
			id: "rank",
			icon: "fa-trophy",
			color: "#997404",
			lead: "You made the leaderboards",
			headline: `#${rank.best} in ${rank.label}`,
			detail: "Your highest spot on PolyTrack's weekly leaderboards.",
		});

	if (topThread && topThread.viewCount >= 100)
		insights.push({
			id: "thread",
			icon: "fa-eye",
			color: "#087990",
			lead: "People read what you wrote",
			headline: `${topThread.viewCount.toLocaleString("en-US")} views`,
			detail: `That's how far your thread "${oneLine(topThread.title, 60)}" got.`,
		});

	if (profile && profile.nameChanges > 0 && profile.usernames.length >= 2)
		insights.push({
			id: "rebrand",
			icon: "fa-signature",
			color: "#a21caf",
			lead: "New year, new name",
			headline: `${profile.usernames[0]} → ${profile.usernames[profile.usernames.length - 1]}`,
			detail: `You changed your username ${profile.nameChanges === 1 ? "once" : `${profile.nameChanges} times`} this year.`,
		});

	const looks = profile?.avatarChanges ?? 0;
	if (looks >= 10)
		insights.push({
			id: "looks",
			icon: "fa-shirt",
			color: "#146c43",
			lead: "You couldn't settle on a look",
			headline: `${looks} avatar changes`,
			detail: `About one every ${Math.max(1, Math.round(daysInYear(summary.year) / looks))} days.`,
		});

	return insights.slice(0, MAX_INSIGHTS);
}

export function playStyleFor(hour: number): {
	title: string;
	icon: string;
	night: boolean;
} {
	if (hour >= 5 && hour < 12)
		return { title: "Early Bird", icon: "fa-sun", night: false };
	if (hour >= 12 && hour < 18)
		return {
			title: "Afternoon Adventurer",
			icon: "fa-cloud-sun",
			night: false,
		};
	if (hour >= 18 && hour < 22)
		return { title: "Prime Time Player", icon: "fa-tv", night: true };
	return { title: "Night Owl", icon: "fa-moon", night: true };
}

export function eventParticipated(event: RecapEvent): boolean {
	const owned = event.items?.some((item) => item.owned) ?? false;
	if (event.slug in RECAP_GIFT_EVENTS) return owned;
	return event.sessions > 0 || owned;
}

export type KilnStat = { icon: string; label: string; count: number };

export function kilnStats(summary: Recap): KilnStat[] {
	const { kiln } = summary;
	if (!kiln) return [];
	const stats: KilnStat[] = [
		{
			icon: "fa-paper-plane",
			label: "Messages sent",
			count: kiln.messagesSent,
		},
		{ icon: "fa-star", label: "Reviews written", count: kiln.reviewsWritten },
		{ icon: "fa-reply", label: "Review replies", count: kiln.reviewReplies },
		{
			icon: "fa-heart",
			label: "Worlds favorited",
			count: kiln.worldsFavorited,
		},
		{ icon: "fa-shirt", label: "Outfits saved", count: kiln.outfitsSaved },
		{ icon: "fa-palette", label: "Themes created", count: kiln.themesCreated },
		{
			icon: "fa-thumbtack",
			label: "Achievements pinned",
			count: kiln.achievementsPinned,
		},
		{
			icon: "fa-thumbs-up",
			label: "Likes received",
			count: kiln.likesReceived,
		},
	];
	return stats.filter((stat) => stat.count > 0);
}

export type RecapGrowth = {
	id: "playtime" | "posts";
	label: string;
	current: number;
	previous: number;
	display: [string, string];
	change: string;
};

export function recapGrowth(summary: Recap): RecapGrowth[] {
	const previous = summary.previousYear;
	if (!previous) return [];
	const candidates = [
		{
			id: "playtime" as const,
			label: "Time played",
			current: summary.worlds.playtimeMs,
			previous: previous.playtimeMs,
			minimum: HOUR_MS,
			format: formatDuration,
		},
		{
			id: "posts" as const,
			label: "Posts",
			current: summary.totalPosts,
			previous: previous.posts,
			minimum: 10,
			format: (value: number) => value.toLocaleString("en-US"),
		},
	];
	return candidates.flatMap((entry) => {
		if (entry.previous === null || entry.current < entry.minimum) return [];
		if (entry.current <= entry.previous * 1.1) return [];
		const ratio = entry.previous > 0 ? entry.current / entry.previous : null;
		const change =
			ratio === null
				? `Up from nothing in ${previous.year}`
				: ratio >= 2
					? `${(Math.floor(ratio * 10) / 10).toLocaleString("en-US")}× more than ${previous.year}`
					: `${Math.round((ratio - 1) * 100)}% more than ${previous.year}`;
		return [
			{
				id: entry.id,
				label: entry.label,
				current: entry.current,
				previous: entry.previous,
				display: [entry.format(entry.previous), entry.format(entry.current)],
				change,
			},
		];
	});
}

export function monthRange(startMonth: number, endMonth: number): string {
	const short = (month: number) => MONTH_NAMES[month].slice(0, 3);
	return startMonth === endMonth
		? MONTH_NAMES[startMonth]
		: `${short(startMonth)} – ${short(endMonth)}`;
}

export function displayedEras(summary: Recap): RecapEra[] {
	const { eras } = summary.worlds;
	if (eras.length <= 4) return eras;
	const keep = new Set(
		[...eras].sort((a, b) => b.playtimeMs - a.playtimeMs).slice(0, 4),
	);
	return eras.filter((era) => keep.has(era));
}

export function reelSlideIds(summary: Recap): string[] {
	const { worlds } = summary;
	const ids = ["intro"];
	const growth = recapGrowth(summary).length > 0;
	if (worlds.playtimeMs > 0) {
		ids.push("playtime");
		if (growth) ids.push("growth");
		if (worlds.playtimeMs >= HOUR_MS && worlds.favoriteHour !== null)
			ids.push("day");
		ids.push("topWorld");
		if (worlds.top.length >= 3) ids.push("countdown");
		if (worlds.eras.length >= 2) ids.push("eras");
		if (worlds.newWorlds.count >= 2) ids.push("discoveries");
		if ((worlds.longestSession?.durationMs ?? 0) >= HOUR_MS)
			ids.push("marathon");
	}
	if (summary.presence.days >= 7) ids.push("blocks");
	if (summary.totalPosts >= 10) ids.push("voice");
	if (growth && worlds.playtimeMs === 0) ids.push("growth");
	for (const insight of recapInsights(summary)) {
		if (insight.id === "streak" && ids.includes("blocks")) continue;
		if (insight.id === "nightOwl" && ids.includes("day")) continue;
		ids.push(`insight:${insight.id}`);
	}
	for (const event of summary.events)
		if (eventParticipated(event)) ids.push(`event:${event.slug}`);
	if (kilnStats(summary).length > 0) ids.push("kiln");
	ids.push("persona", "summary");
	return ids;
}

export function recapSnapshot(summary: Recap): Extension.RecapSnapshot {
	const { worlds, forum, feed } = summary;
	const whole = (value: number) => Math.max(0, Math.round(value));
	return {
		version: RECAP_CACHE_VERSION,
		year: summary.year,
		generatedAt: summary.generatedAt,
		persona: summary.persona.id,
		posts: {
			total: whole(summary.totalPosts),
			forum: whole(forum.total),
			forumThreads: whole(forum.threads),
			forumReplies: whole(forum.replies),
			feed: whole(feed.total),
			feedPosts: whole(feed.posts),
			feedReplies: whole(feed.replies),
			activeDays: summary.activeDays,
			longestStreak: summary.longestStreak?.days ?? 0,
			monthly: summary.monthly.map(whole),
		},
		play: {
			playtimeMs: whole(worlds.playtimeMs),
			sessions: worlds.sessions,
			worldsPlayed: worlds.worldsPlayed,
			worldsChecked: worlds.checked,
			newWorlds: worlds.newWorlds.count,
			activeDays: worlds.activeDays,
			longestSessionMs: whole(worlds.longestSession?.durationMs ?? 0),
			favoriteHour: worlds.favoriteHour,
			monthlyMs: worlds.monthlyMs.map(whole),
			hourlyMs: worlds.hourlyMs.map(whole),
			weekdayMs: worlds.weekdayMs.map(whole),
			topWorlds: worlds.top.map((world) => ({
				placeId: world.placeId,
				playtimeMs: whole(world.playtimeMs),
				sessions: world.sessions,
			})),
		},
		activeDays: summary.presence.days,
		activeStreak: summary.presence.streak?.days ?? 0,
		previousYear: summary.previousYear
			? {
					posts:
						summary.previousYear.posts === null
							? null
							: whole(summary.previousYear.posts),
					playtimeMs:
						summary.previousYear.playtimeMs === null
							? null
							: whole(summary.previousYear.playtimeMs),
				}
			: null,
		events: summary.events.slice(0, 20).map((event) => ({
			slug: event.slug,
			playtimeMs: whole(event.playtimeMs),
			sessions: event.sessions,
			itemsOwned: event.items
				? event.items.filter((item) => item.owned).length
				: null,
			itemsTotal: event.items ? event.items.length : null,
		})),
		ranks: summary.ranks
			.slice(0, 20)
			.map((rank) => ({ metric: rank.metric, best: rank.best })),
		profile: summary.profile
			? {
					nameChanges: summary.profile.nameChanges,
					avatarChanges: summary.profile.avatarChanges,
					bioChanges: summary.profile.bioChanges,
				}
			: null,
		highlights: recapInsights(summary).map((insight) => insight.id),
		slides: reelSlideIds(summary),
	};
}
