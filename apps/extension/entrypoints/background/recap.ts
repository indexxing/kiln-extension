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

import { Extension, PolyTrack } from "@kiln/schemas";
import { endpoints } from "@/utils/endpoints";
import { onMessage } from "@/utils/messaging";
import {
	buildRecap,
	eventParticipated,
	RECAP_CACHE_VERSION,
	RECAP_FIRST_YEAR,
	type Recap,
	type RecapEventConfig,
	recapLastDay,
	recapSnapshot,
	reelSlideIds,
} from "@/utils/recap";
import { RECAP_GIFT_EVENTS } from "@/utils/recapGifts";
import { pullKVCache } from "@/utils/utilities";
import {
	fetchConfig,
	handle,
	safeFetch,
	withApi,
	withAuthSession,
} from "./shared";
import { fetchOwnedAssetMap } from "./users";

const MAX_FEED_PAGES = 10;
const MAX_FORUM_SAMPLE_PAGES = 8;
const FORUM_PAGE_SIZE = 30;
const MAX_WORLDS = 55;
const MAX_SESSION_PAGES = 20;
const SESSION_PAGE_SIZE = 25;
const WORLD_CONCURRENCY = 6;

async function mapPool<T, R>(
	values: T[],
	limit: number,
	fn: (value: T) => Promise<R>,
): Promise<R[]> {
	const results = new Array<R>(values.length);
	let next = 0;
	const workers = Array.from(
		{ length: Math.min(limit, values.length) },
		async () => {
			while (next < values.length) {
				const index = next++;
				results[index] = await fn(values[index]);
			}
		},
	);
	await Promise.all(workers);
	return results;
}

async function fetchWorldSessions(
	userId: number,
	placeId: number,
	year: number,
): Promise<{ sessions: PolyTrack.GameActivitySession[]; complete: boolean }> {
	const stopBefore = new Date(year - 1, 0, 1).getTime();
	const sessions: PolyTrack.GameActivitySession[] = [];
	for (let page = 1; page <= MAX_SESSION_PAGES; page++) {
		const result = await safeFetch(
			`${endpoints.polytrack}api/users/${userId}/game-activity-kiln?page=${page}&pageSize=${SESSION_PAGE_SIZE}&gameId=${placeId}`,
			PolyTrack.GameActivityApiSchema,
		);
		sessions.push(...result.sessions);
		const oldest = result.sessions[result.sessions.length - 1];
		if (
			!oldest ||
			Date.parse(oldest.startedAt) < stopBefore ||
			page * SESSION_PAGE_SIZE >= result.totalSessions
		)
			return { sessions, complete: true };
	}
	return { sessions, complete: false };
}

async function fetchPeakPlayers(placeId: number, year: number) {
	const result = await safeFetch(
		`${endpoints.polytrack}api/charts/world/${placeId}/ingame?start=${year}-01-01T00:00:00.000Z&stop=${recapLastDay(year)}T23:59:59.999Z&window=7d`,
		PolyTrack.WorldIngameChartApiSchema,
	);
	const peak = Math.max(0, ...result.max.map((point) => point._value));
	return peak > 0 ? Math.round(peak) : null;
}

async function fetchEventItems(configs: RecapEventConfig[]) {
	if (configs.length === 0)
		return new Map<string, Extension.EventItemsApi["data"]>();
	const config = await withApi("kiln_api", "extension");
	const list = await safeFetch(
		`${config.resolvedUrls.extension}events`,
		Extension.EventsListApi,
	);
	const entries = await Promise.all(
		configs.map(async (event) => {
			const match = list.data.find((entry) => entry.slug === event.slug);
			if (!match) return null;
			const items = await optional(
				safeFetch(
					`${config.resolvedUrls.extension}events/${match.id}/items`,
					Extension.EventItemsApi,
				),
			);
			return items ? ([event.slug, items.data] as const) : null;
		}),
	);
	return new Map(entries.filter((entry) => entry !== null));
}

async function fetchEventOwnership(userId: number) {
	const config = await withApi("kiln_api", "extension");
	const result = await safeFetch(
		`${config.resolvedUrls.extension}events/recap/${userId}`,
		Extension.EventOwnershipApi,
	);
	return new Map(result.data.map((event) => [event.slug, event.itemIds]));
}

function fetchKilnUsage(userId: number, year: number) {
	return withAuthSession(userId, (token, config) =>
		safeFetch(
			`${config.resolvedUrls.extension}me/recap?year=${year}`,
			Extension.KilnRecapUsageApi,
			{
				headers: {
					Authorization: `Bearer ${token}`,
					"x-kiln-version": browser.runtime.getManifest().version,
				},
			},
		),
	).then((result) => result.data);
}

function saveRecapSnapshot(userId: number, recap: Recap) {
	return withAuthSession(userId, (token, config) =>
		safeFetch(
			`${config.resolvedUrls.extension}me/recap`,
			Extension.RecapSnapshotSaveApi,
			{
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json",
					"x-kiln-version": browser.runtime.getManifest().version,
				},
				body: JSON.stringify(recapSnapshot(recap)),
			},
		),
	);
}

async function optional<T>(promise: Promise<T>): Promise<T | null> {
	try {
		return await promise;
	} catch (err) {
		console.warn("[Kiln] Recap: optional data unavailable", err);
		return null;
	}
}

function fetchStats(
	source: "forums" | "feed",
	year: number,
	params: Record<string, string>,
) {
	const query = new URLSearchParams({
		start: `${year}-01-01`,
		stop: `${year}-12-31`,
		kind: "all",
		...params,
	});
	return safeFetch(
		`${endpoints.polytrack}api/${source}/stats?${query.toString()}`,
		PolyTrack.ActivityStatsApiSchema,
	);
}

async function fetchTopThread(userId: number, year: number, sort: string) {
	const query = new URLSearchParams({
		page: "1",
		type: "thread",
		sort,
		authorIds: String(userId),
		postedAfter: `${year}-01-01`,
		postedBefore: `${year}-12-31`,
	});
	const result = await safeFetch(
		`${endpoints.polytrack}api/forums?${query.toString()}`,
		PolyTrack.ForumSearchApiSchema,
	);
	return (
		result.entries.find(
			(entry) =>
				entry.kind === "thread" &&
				entry.postedAt.slice(0, 10) <= recapLastDay(year),
		) ?? null
	);
}

async function fetchFeedPosts(userId: number, year: number) {
	const entries: PolyTrack.FeedEntry[] = [];
	let page: number | null = 1;
	for (let i = 0; i < MAX_FEED_PAGES && page !== null; i++) {
		const query = new URLSearchParams({
			page: String(page),
			kind: "parents",
			sort: "newest",
			authorIds: String(userId),
			postedAfter: `${year}-01-01`,
			postedBefore: `${year}-12-31`,
		});
		const result: PolyTrack.FeedSearchApi = await safeFetch(
			`${endpoints.polytrack}api/feed?${query.toString()}`,
			PolyTrack.FeedSearchApiSchema,
		);
		entries.push(...result.entries);
		page = result.nextPage;
	}
	return entries;
}

async function fetchForumSample(
	userId: number,
	year: number,
	totalPosts: number,
) {
	const pages = Math.ceil(totalPosts / FORUM_PAGE_SIZE);
	const count = Math.min(MAX_FORUM_SAMPLE_PAGES, pages);
	const results = await Promise.all(
		Array.from({ length: count }, (_, index) => {
			const query = new URLSearchParams({
				page: String(1 + Math.floor((index * pages) / count)),
				sort: "newest",
				authorIds: String(userId),
				postedAfter: `${year}-01-01`,
				postedBefore: `${year}-12-31`,
			});
			return optional(
				safeFetch(
					`${endpoints.polytrack}api/forums?${query.toString()}`,
					PolyTrack.ForumSearchApiSchema,
				),
			);
		}),
	);
	return results.flatMap((result) => result?.entries ?? []);
}

onMessage(
	"getRecap",
	({ data: { userId, username, year, placeIds, forceRefresh = false } }) =>
		handle(async () => {
			const { recapEvents } = await fetchConfig();
			const eventConfigs = recapEvents?.[String(year)] ?? [];
			const eventKey = eventConfigs.map((event) => event.slug).join(",");
			const cacheKey = `v${RECAP_CACHE_VERSION}-${userId}-${year}-${eventKey}`;
			const debug = import.meta.env.MODE === "development";
			let rebuilt = false;
			if (debug)
				console.info("[Kiln] Recap debug: request", {
					cacheKey,
					forceRefresh,
					eventConfigs,
				});
			const summary: Recap = await pullKVCache(
				"recap",
				cacheKey,
				async () => {
					rebuilt = true;
					const author = { authorIds: String(userId) };
					const hasPreviousYear = year - 1 >= RECAP_FIRST_YEAR;
					const worldIds = [
						...new Set([
							...eventConfigs.map((event) => event.placeId),
							...eventConfigs.flatMap(
								(event) =>
									RECAP_GIFT_EVENTS[event.slug]?.doors.map(
										(door) => door.placeId,
									) ?? [],
							),
							...placeIds,
						]),
					].slice(0, MAX_WORLDS);
					const [
						forumByCategory,
						forumByType,
						feedByType,
						forumSitewide,
						feedSitewide,
						topThread,
						mostViewedThread,
						feedPosts,
						ranks,
						profile,
						worldSessions,
						eventItems,
						peakPlayers,
						eventOwnership,
						kilnUsage,
						previousForum,
						previousFeed,
					] = await Promise.all([
						fetchStats("forums", year, {
							window: "24h",
							groupBy: "category",
							...author,
						}),
						fetchStats("forums", year, {
							window: "24h",
							groupBy: "type",
							...author,
						}),
						fetchStats("feed", year, {
							window: "24h",
							groupBy: "type",
							...author,
						}),
						optional(
							fetchStats("forums", year, { window: "24h", groupBy: "none" }),
						),
						optional(
							fetchStats("feed", year, { window: "24h", groupBy: "none" }),
						),
						optional(fetchTopThread(userId, year, "mostReplies")),
						optional(fetchTopThread(userId, year, "mostViews")),
						optional(fetchFeedPosts(userId, year)),
						optional(
							safeFetch(
								`${endpoints.polytrack}api/charts/user/${userId}/range?metric=allranks&start=${year}-01-01T00:00:00.000Z&stop=${recapLastDay(year)}T23:59:59.999Z&window=7d`,
								PolyTrack.UserChartsApiSchema,
							),
						),
						optional(
							safeFetch(
								`${endpoints.polytrack}users/${userId}?_data=routes%2Fusers.%24id`,
								PolyTrack.UserApiSchema,
							),
						),
						mapPool(worldIds, WORLD_CONCURRENCY, async (placeId) => ({
							placeId,
							...((await optional(
								fetchWorldSessions(userId, placeId, year),
							)) ?? { sessions: [], complete: false }),
						})),
						optional(fetchEventItems(eventConfigs)),
						Promise.all(
							eventConfigs.map((event) =>
								event.slug in RECAP_GIFT_EVENTS
									? null
									: optional(fetchPeakPlayers(event.placeId, year)),
							),
						),
						eventConfigs.length > 0
							? optional(fetchEventOwnership(userId))
							: null,
						optional(fetchKilnUsage(userId, year)),
						hasPreviousYear
							? optional(
									fetchStats("forums", year - 1, {
										window: "7d",
										groupBy: "none",
										...author,
									}),
								)
							: null,
						hasPreviousYear
							? optional(
									fetchStats("feed", year - 1, {
										window: "7d",
										groupBy: "none",
										...author,
									}),
								)
							: null,
					]);

					const forumSample = await fetchForumSample(
						userId,
						year,
						forumByCategory.series.reduce(
							(sum, series) =>
								sum +
								series.points.reduce((total, point) => total + point._value, 0),
							0,
						),
					);

					const ownedAssetIds = eventItems?.size
						? await optional(
								fetchOwnedAssetMap(userId).then((map) =>
									Object.keys(map).map(Number),
								),
							)
						: null;

					if (debug)
						console.info("[Kiln] Recap debug: event sources", {
							eventItems: eventItems
								? Object.fromEntries(
										[...eventItems].map(([slug, items]) => [
											slug,
											items.length,
										]),
									)
								: eventItems,
							eventOwnership: eventOwnership
								? Object.fromEntries(
										[...eventOwnership].map(([slug, ids]) => [
											slug,
											ids.length,
										]),
									)
								: eventOwnership,
							eventWorldSessions: eventConfigs.map((event) => ({
								slug: event.slug,
								placeId: event.placeId,
								sessions:
									worldSessions.find((world) => world.placeId === event.placeId)
										?.sessions.length ?? null,
							})),
						});
					const recap = buildRecap({
						year,
						userId,
						username,
						forumByCategory,
						forumByType,
						feedByType,
						forumSitewide,
						feedSitewide,
						topThread,
						mostViewedThread,
						feedPosts: feedPosts ?? [],
						forumSample,
						ranks,
						profile,
						worldSessions,
						events: eventConfigs.map((config, index) => ({
							config,
							items: eventItems?.get(config.slug) ?? null,
							peakPlayers: peakPlayers[index],
							ownedItemIds: eventOwnership?.get(config.slug) ?? null,
						})),
						ownedAssetIds,
						kilnUsage,
						previousYear: { forum: previousForum, feed: previousFeed },
					});
					void saveRecapSnapshot(userId, recap).catch(() => undefined);
					return recap;
				},
				60 * 60 * 1000,
				forceRefresh,
			);
			if (debug)
				console.info("[Kiln] Recap debug: result", {
					cacheKey,
					rebuilt,
					generatedAt: summary.generatedAt,
					events: summary.events.map((event) => ({
						slug: event.slug,
						placeId: event.placeId,
						sessions: event.sessions,
						playtimeMs: event.playtimeMs,
						items: event.items?.length ?? null,
						owned: event.items?.filter((item) => item.owned).length ?? null,
						participated: eventParticipated(event),
					})),
					slides: reelSlideIds(summary),
				});
			return summary;
		}),
);
