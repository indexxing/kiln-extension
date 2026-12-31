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

import { describe, expect, test } from "bun:test";
import { Extension, type PolyTrack } from "@kiln/schemas";
import {
	beeMovieComparison,
	buildRecap,
	countWords,
	daysInYear,
	estimateForumWords,
	formatDuration,
	formatRecapPost,
	kilnStats,
	longestStreak,
	parseRecapYearParam,
	playStyleFor,
	RECAP_NAME,
	type RecapInput,
	recapGrowth,
	recapInsights,
	recapSnapshot,
	recapYearFor,
	reelSlideIds,
	seriesToDaily,
	shareOf,
} from "@/utils/recap";
import { RECAP_EVENT_PRIZES } from "@/utils/recapPrizes";

const YEAR = 2026;

function series(
	key: string,
	label: string,
	counts: Record<string, number>,
): PolyTrack.ActivityStatsSeries {
	return {
		key,
		label,
		points: Object.entries(counts).map(([date, value]) => ({
			_time: `${date}T00:00:00.000Z`,
			_value: value,
		})),
	};
}

function stats(
	...entries: PolyTrack.ActivityStatsSeries[]
): PolyTrack.ActivityStatsApi {
	return {
		window: "24h",
		start: `${YEAR}-01-01T00:00:00.000Z`,
		stop: `${YEAR + 1}-01-01T00:00:00.000Z`,
		series: entries,
	};
}

const HOUR = 3_600_000;

function session(
	id: string,
	gameId: number,
	gameName: string,
	startedAt: string,
	hours: number,
): PolyTrack.GameActivitySession {
	return {
		id,
		gameId,
		gameName,
		startedAt,
		endedAt: null,
		duration: hours * HOUR,
		isOpen: false,
		serverId: null,
		lastServerId: null,
		closeReason: null,
	};
}

const SAMHAVEN = {
	slug: "halloween26",
	name: "Trick O' Toria 2026",
	placeId: 145500,
	icon: "fa-ghost",
	accent: "#fb923c",
};

const author = { polytoriaId: 1, username: "Tester", avatarUrl: "" };

function input(overrides: Partial<RecapInput> = {}): RecapInput {
	return {
		year: YEAR,
		userId: 1,
		username: "Tester",
		forumByCategory: stats(
			series("5", "Off Topic", {
				"2026-03-01": 2,
				"2026-03-02": 4,
				"2026-03-03": 1,
			}),
			series("1", "Polytoria General", { "2026-07-10": 1 }),
		),
		forumByType: stats(
			series("thread", "Threads", { "2026-03-01": 2 }),
			series("reply", "Replies", { "2026-03-02": 4, "2026-03-03": 2 }),
		),
		feedByType: stats(
			series("parent", "Posts", { "2026-03-04": 1 }),
			series("reply", "Replies", { "2026-12-30": 1 }),
		),
		forumSitewide: stats(series("posts", "Posts", { "2026-01-01": 800 })),
		feedSitewide: null,
		topThread: null,
		mostViewedThread: null,
		feedPosts: [
			{
				id: 10,
				parentId: null,
				parentUnavailable: false,
				kind: "parent",
				content: "hello world",
				mediaUrl: null,
				replyCount: 3,
				postedAt: "2026-03-04T10:00:00.000Z",
				author,
				parent: null,
			},
			{
				id: 11,
				parentId: null,
				parentUnavailable: false,
				kind: "parent",
				content: "quiet one",
				mediaUrl: null,
				replyCount: 0,
				postedAt: "2026-05-04T10:00:00.000Z",
				author,
				parent: null,
			},
		],
		ranks: {
			data: {
				visits: [
					{
						_time: "2026-01-01T00:00:00Z",
						_value: "40.4",
						_field: "rank",
						_measurement: "visits",
					},
					{
						_time: "2026-01-08T00:00:00Z",
						_value: "22.6",
						_field: "rank",
						_measurement: "visits",
					},
				],
				networth: [],
			},
			meta: { metric: "allranks", window: "7d", start: "", stop: "" },
		},
		profile: null,
		worldSessions: [],
		events: [],
		ownedAssetIds: null,
		now: new Date("2026-12-05T00:00:00Z"),
		...overrides,
	};
}

describe("seriesToDaily", () => {
	test("sums every series into the matching UTC day", () => {
		const daily = seriesToDaily(YEAR, [
			series("a", "A", { "2026-01-01": 2, "2026-12-31": 1 }),
			series("b", "B", { "2026-01-01": 3, "2027-01-01": 9 }),
		]);
		expect(daily).toHaveLength(365);
		expect(daily[0]).toBe(5);
		expect(daily[364]).toBe(1);
		expect(daily.reduce((a, b) => a + b, 0)).toBe(6);
	});

	test("handles leap years", () => {
		expect(daysInYear(2028)).toBe(366);
	});
});

describe("longestStreak", () => {
	test("finds the longest run of active days", () => {
		const daily = new Array(365).fill(0);
		daily[0] = 1;
		daily[10] = 1;
		daily[11] = 2;
		daily[12] = 1;
		expect(longestStreak(YEAR, daily)).toEqual({
			days: 3,
			start: "2026-01-11",
			end: "2026-01-13",
		});
	});

	test("returns null without activity", () => {
		expect(longestStreak(YEAR, new Array(365).fill(0))).toBeNull();
	});
});

describe("buildRecap", () => {
	test("aggregates forum and feed activity", () => {
		const summary = buildRecap(input());
		expect(summary.forum).toMatchObject({
			total: 8,
			threads: 2,
			replies: 6,
			activeDays: 4,
			sitewideTotal: 800,
		});
		expect(summary.forum.categories.map((c) => c.label)).toEqual([
			"Off Topic",
			"Polytoria General",
		]);
		expect(summary.feed).toMatchObject({ total: 2, posts: 1, replies: 1 });
		expect(summary.totalPosts).toBe(10);
		expect(summary.activeDays).toBe(6);
		expect(summary.longestStreak?.days).toBe(4);
		expect(summary.busiestDay).toEqual({ date: "2026-03-02", count: 4 });
		expect(summary.busiestMonth).toEqual({ month: 2, count: 8 });
		expect(summary.topFeedPost?.id).toBe(10);
		expect(summary.ranks).toEqual([
			{ metric: "visits", label: "Place Visits", best: 23 },
		]);
		expect(summary.persona.id).toBe("socialite");
	});

	test("picks the lurker persona with no posts", () => {
		const summary = buildRecap(
			input({
				forumByCategory: stats(),
				forumByType: stats(),
				feedByType: stats(),
				feedPosts: [],
			}),
		);
		expect(summary.totalPosts).toBe(0);
		expect(summary.persona.id).toBe("lurker");
		expect(summary.busiestDay).toBeNull();
	});

	test("counts profile changes within the year only", () => {
		const state = (
			createdAt: string,
			username: string,
			avatar: string,
			about: string,
		) => ({
			id: createdAt,
			polytoriaId: 1,
			avatarUrl: `https://cdn.polytoria.com/thumbnails/avatars/${avatar}.png`,
			username,
			aboutText: about,
			forumSignature: null,
			membership: "free" as const,
			isStaff: false,
			checksum: createdAt,
			createdAt,
		});
		const summary = buildRecap(
			input({
				profile: {
					user: {
						polytoriaId: 1,
						username: "Newer",
						avatarUrl: "https://x/a.png",
					},
					profileStates: [
						state("2026-08-01T00:00:00.000Z", "Newer", "b", "bio 2"),
						state("2026-04-01T00:00:00.000Z", "Old", "b", "bio"),
						state("2025-06-01T00:00:00.000Z", "Old", "a", "bio"),
						state("2025-01-01T00:00:00.000Z", "Ancient", "z", "x"),
					],
				},
			}),
		);
		expect(summary.username).toBe("Newer");
		expect(summary.profile).toEqual({
			snapshots: 2,
			usernames: ["Old", "Newer"],
			nameChanges: 1,
			avatarChanges: 1,
			bioChanges: 1,
		});
	});
});

describe("worlds and events", () => {
	const worldSessions = [
		{
			placeId: 145500,
			sessions: [
				session("a", 145500, "Samhaven", "2026-11-02T19:00:00.000Z", 2),
				session("b", 145500, "Samhaven", "2026-10-25T10:00:00.000Z", 1),
				session("b", 145500, "Samhaven", "2026-10-25T10:00:00.000Z", 1),
				session("old", 145500, "Samhaven", "2025-12-30T10:00:00.000Z", 9),
			],
		},
		{
			placeId: 12536,
			sessions: [
				session("c", 12536, "Hangout", "2026-03-01T12:00:00.000Z", 0.5),
			],
		},
		{ placeId: 999, sessions: [] },
	];

	test("sums playtime inside the year only", () => {
		const { worlds } = buildRecap(input({ worldSessions }));
		expect(worlds.playtimeMs).toBe(3.5 * HOUR);
		expect(worlds.sessions).toBe(3);
		expect(worlds.worldsPlayed).toBe(2);
		expect(worlds.checked).toBe(3);
		expect(worlds.top.map((world) => world.name)).toEqual([
			"Samhaven",
			"Hangout",
		]);
		expect(worlds.longestSession?.durationMs).toBe(2 * HOUR);
		expect(worlds.firstSession?.name).toBe("Hangout");
		expect(worlds.monthlyMs[10]).toBe(2 * HOUR);
		expect(worlds.hourlyMs.reduce((a, b) => a + b, 0)).toBe(3.5 * HOUR);
	});

	test("marks owned event items and event playtime", () => {
		const summary = buildRecap(
			input({
				worldSessions,
				events: [
					{
						config: SAMHAVEN,
						items: [
							{
								id: 1,
								name: "Ghoulish Baseball Cap",
								thumbnailUrl: "https://x/1.png",
							},
							{ id: 2, name: "Trick-O-Tote", thumbnailUrl: "https://x/2.png" },
						],
						peakPlayers: 279,
					},
				],
				ownedAssetIds: [2, 50],
			}),
		);
		const [event] = summary.events;
		expect(event.playtimeMs).toBe(3 * HOUR);
		expect(event.sessions).toBe(2);
		expect(event.firstPlayed).toBe("2026-10-25T10:00:00.000Z");
		expect(event.peakPlayers).toBe(279);
		expect(event.items?.map((item) => item.owned)).toEqual([false, true]);
		expect(summary.persona.id).not.toBe("completionist");
	});

	test("leaves items unknown when the inventory is unavailable", () => {
		const summary = buildRecap(
			input({
				events: [
					{
						config: SAMHAVEN,
						items: [{ id: 1, name: "Ghoulish Baseball Cap", thumbnailUrl: "" }],
						peakPlayers: null,
					},
				],
			}),
		);
		expect(summary.events[0].items).toBeNull();
	});

	test("counts only the obtainable Samhaven prizes", () => {
		const summary = buildRecap(
			input({
				events: [
					{
						config: SAMHAVEN,
						items: [
							{ id: 1, name: "Sugar Rush Wings", thumbnailUrl: "" },
							{ id: 2, name: "Spirit", thumbnailUrl: "" },
						],
						peakPlayers: null,
					},
				],
				ownedAssetIds: [1],
			}),
		);
		const [event] = summary.events;
		expect(event.items?.map((item) => item.name)).toEqual(["Sugar Rush Wings"]);
		expect(event.items?.[0].prize).toEqual({ source: "candy", cost: 25000 });
		expect(event.missingPrizes).toBe(12);
		expect(summary.persona.id).not.toBe("completionist");
	});

	test("picks the completionist persona for a finished event", () => {
		const items = Object.keys(RECAP_EVENT_PRIZES.halloween26).map(
			(name, index) => ({ id: index + 1, name, thumbnailUrl: "" }),
		);
		const summary = buildRecap(
			input({
				events: [{ config: SAMHAVEN, items, peakPlayers: null }],
				ownedAssetIds: items.map((item) => item.id),
			}),
		);
		expect(summary.persona.id).toBe("completionist");
	});

	test("picks the devotee persona for one dominant world", () => {
		const summary = buildRecap(
			input({
				worldSessions: [
					{
						placeId: 1,
						sessions: [session("x", 1, "Home", "2026-05-01T00:00:00.000Z", 20)],
					},
					{
						placeId: 2,
						sessions: [session("y", 2, "Other", "2026-05-02T00:00:00.000Z", 1)],
					},
				],
			}),
		);
		expect(summary.persona.id).toBe("devotee");
	});

	test("picks the explorer persona for many worlds", () => {
		const summary = buildRecap(
			input({
				worldSessions: Array.from({ length: 6 }, (_, i) => ({
					placeId: i + 1,
					sessions: [
						session(
							`s${i}`,
							i + 1,
							`World ${i}`,
							"2026-06-01T00:00:00.000Z",
							1,
						),
					],
				})),
			}),
		);
		expect(summary.persona.id).toBe("explorer");
	});

	test("includes worlds and events in the forum post", () => {
		const post = formatRecapPost(
			buildRecap(
				input({
					worldSessions,
					events: [
						{
							config: SAMHAVEN,
							items: [{ id: 2, name: "Trick-O-Tote", thumbnailUrl: "" }],
							peakPlayers: null,
						},
					],
					ownedAssetIds: [2],
				}),
			),
		);
		expect(post.content).toContain("## My top worlds");
		expect(post.content).toContain("I played for __3h 30m__ this year.");
		expect(post.content).toContain("## Events");
		expect(post.content).toContain(
			"__Trick O' Toria 2026__: 1/1 items, 3h played",
		);
	});
});

describe("recapInsights", () => {
	const day = (date: string, hours: number) => ({
		id: date,
		gameName: "Hangout",
		duration: hours * HOUR,
		startedAt: `${date}T12:00:00.000Z`,
	});

	test("surfaces a big day and a world played across many months", () => {
		const sessions = ["01", "02", "03", "04", "05"].map((month) =>
			day(`2026-${month}-10`, month === "03" ? 5 : 1),
		) as any;
		const summary = buildRecap(
			input({ worldSessions: [{ placeId: 3, sessions }] }),
		);
		expect(summary.worlds.biggestDay).toMatchObject({
			date: "2026-03-10",
			durationMs: 5 * HOUR,
		});
		const ids = recapInsights(summary).map((insight) => insight.id);
		expect(ids).toContain("bigDay");
		expect(ids).toContain("loyal");
		expect(ids.length).toBeLessThanOrEqual(4);
	});

	test("leaves out anything that isn't notable", () => {
		const ids = recapInsights(buildRecap(input())).map((insight) => insight.id);
		expect(ids).not.toContain("bigDay");
		expect(ids).not.toContain("streak");
	});
});

describe("recap cutoff", () => {
	test("ignores anything after December 30, 2026", () => {
		const play = (id: string, startedAt: string) => ({
			id,
			gameName: "Hangout",
			duration: HOUR,
			startedAt,
		});
		const summary = buildRecap(
			input({
				forumByCategory: stats(
					series("5", "Off Topic", {
						"2026-12-30": 2,
						"2026-12-31": 7,
					}),
				),
				worldSessions: [
					{
						placeId: 3,
						sessions: [
							play("a", "2026-12-30T12:00:00.000Z"),
							play("b", "2026-12-31T12:00:00.000Z"),
						] as any,
					},
				],
			}),
		);
		expect(summary.forum.total).toBe(2);
		expect(summary.worlds.sessions).toBe(1);
	});
});

describe("Jollytoria gifts", () => {
	const jolly = {
		slug: "christmas26",
		name: "12 Days of Jollytoria",
		placeId: 76181,
		icon: "fa-gift",
		accent: "#ef4444",
	};
	const build = (ownedAssetIds: number[]) =>
		buildRecap(
			input({
				worldSessions: [
					{
						placeId: 76181,
						sessions: [
							{
								id: "before",
								gameName: "Rogue Murderer",
								duration: 5 * HOUR,
								startedAt: "2026-12-01T12:00:00.000Z",
							},
							{
								id: "during",
								gameName: "Rogue Murderer",
								duration: HOUR,
								startedAt: "2026-12-14T12:00:00.000Z",
							},
						] as any,
					},
				],
				events: [
					{
						config: jolly,
						items: [
							{ id: 278394, name: "Gift", thumbnailUrl: "" },
							{ id: 284435, name: "Unfortunate Snowman", thumbnailUrl: "" },
						],
						peakPlayers: null,
					},
				],
				ownedAssetIds,
			}),
		);

	test("counts a gift and its reward as one door", () => {
		const [event] = build([278394, 284435]).events;
		expect(event.gifts).toEqual([
			{
				id: 284435,
				world: "Rogue Murderer",
				name: "Unfortunate Snowman",
				thumbnailUrl: "",
				owned: true,
				playtimeMs: HOUR,
			},
		]);
		expect(event.playtimeMs).toBe(HOUR);
		expect(reelSlideIds(build([278394]))).toContain("event:christmas26");
	});

	test("skips the slide without a gift", () => {
		expect(reelSlideIds(build([]))).not.toContain("event:christmas26");
	});
});

describe("formatRecapPost", () => {
	test("fits the forum limits and includes the key stats", () => {
		const post = formatRecapPost(buildRecap(input()));
		expect(post.title).toBe(`My ${RECAP_NAME} 2026`);
		expect(post.title.length).toBeLessThanOrEqual(64);
		expect(post.content.length).toBeLessThanOrEqual(4750);
		expect(post.content).toContain("The Socialite");
		expect(post.content).toContain("#23");
	});
});

describe("helpers", () => {
	test("shareOf", () => {
		expect(shareOf(8, 800)).toBe(100);
		expect(shareOf(0, 800)).toBeNull();
		expect(shareOf(5, null)).toBeNull();
	});

	test("formatDuration", () => {
		expect(formatDuration(20_000)).toBe("<1m");
		expect(formatDuration(45 * 60_000)).toBe("45m");
		expect(formatDuration(3.5 * HOUR)).toBe("3h 30m");
		expect(formatDuration(2 * HOUR)).toBe("2h");
		expect(formatDuration(150 * HOUR)).toBe("150h");
	});

	test("recapYearFor only shows during December and January", () => {
		expect(recapYearFor(new Date(2026, 11, 5))).toBe(2026);
		expect(recapYearFor(new Date(2027, 0, 20))).toBe(2026);
		expect(recapYearFor(new Date(2026, 5, 1))).toBeNull();
	});

	test("parseRecapYearParam", () => {
		const now = new Date(2026, 11, 5);
		expect(parseRecapYearParam(null, now)).toBeNull();
		expect(parseRecapYearParam("", now)).toBe(2026);
		expect(parseRecapYearParam("2025", now)).toBe(2025);
		expect(parseRecapYearParam("1999", now)).toBe(2026);
		expect(parseRecapYearParam("2030", now)).toBe(2026);
	});
});

describe("highlight reel", () => {
	const worldSessions = [
		{
			placeId: 145500,
			sessions: [
				session("a", 145500, "Samhaven", "2026-11-02T23:00:00.000Z", 2),
			],
		},
	];
	const unvisited = { ...SAMHAVEN, slug: "egghunt26", placeId: 12341 };

	test("includes world and attended event slides only", () => {
		const ids = reelSlideIds(
			buildRecap(
				input({
					worldSessions,
					events: [
						{ config: unvisited, items: null, peakPlayers: null },
						{ config: SAMHAVEN, items: null, peakPlayers: 279 },
					],
				}),
			),
		);
		expect(ids[0]).toBe("intro");
		expect(ids.slice(-2)).toEqual(["persona", "summary"]);
		expect(ids).toContain("playtime");
		expect(ids).toContain("topWorld");
		expect(ids).toContain("event:halloween26");
		expect(ids).not.toContain("event:egghunt26");
		expect(ids).toContain("insight:rank");
	});

	test("counts an event as attended when an item is owned", () => {
		const ids = reelSlideIds(
			buildRecap(
				input({
					events: [
						{
							config: unvisited,
							items: [{ id: 7, name: "Coin", thumbnailUrl: "" }],
							peakPlayers: null,
						},
					],
					ownedAssetIds: [7],
				}),
			),
		);
		expect(ids).toContain("event:egghunt26");
	});

	test("skips world slides without playtime", () => {
		const ids = reelSlideIds(buildRecap(input()));
		expect(ids).not.toContain("playtime");
		expect(ids).not.toContain("topWorld");
	});

	test("adds a Kiln slide only when there is usage to show", () => {
		const usage = {
			year: YEAR,
			memberSince: null,
			likesReceived: 0,
			reviewsWritten: 3,
			reviewReplies: 0,
			messagesSent: 12,
			worldsFavorited: 0,
			outfitsSaved: 0,
			themesCreated: 0,
			achievementsPinned: 0,
		};
		expect(reelSlideIds(buildRecap(input()))).not.toContain("kiln");
		expect(
			reelSlideIds(
				buildRecap(
					input({
						kilnUsage: { ...usage, reviewsWritten: 0, messagesSent: 0 },
					}),
				),
			),
		).not.toContain("kiln");
		const summary = buildRecap(input({ kilnUsage: usage }));
		expect(reelSlideIds(summary)).toContain("kiln");
		expect(kilnStats(summary).map((stat) => stat.count)).toEqual([12, 3]);
		expect(formatRecapPost(summary).content).toContain("Messages sent: __12__");
	});

	test("names play styles by hour", () => {
		expect(playStyleFor(7).title).toBe("Early Bird");
		expect(playStyleFor(14).title).toBe("Afternoon Adventurer");
		expect(playStyleFor(20).title).toBe("Prime Time Player");
		expect(playStyleFor(2).night).toBe(true);
		expect(playStyleFor(23).title).toBe("Night Owl");
	});
});

function localTime(month: number, day: number, hour: number, year = YEAR) {
	return new Date(year, month - 1, day, hour).toISOString();
}

describe("wrapped extras", () => {
	const eraSessions = [
		{
			placeId: 1,
			complete: true,
			sessions: [
				session("a1", 1, "Samhaven", localTime(1, 5, 20), 2),
				session("a2", 1, "Samhaven", localTime(2, 7, 21), 3),
				session("a3", 1, "Samhaven", localTime(5, 1, 21), 1),
			],
		},
		{
			placeId: 2,
			complete: true,
			sessions: [
				session("b1", 2, "Hangout", localTime(3, 3, 14), 4),
				session("b2", 2, "Hangout", localTime(4, 3, 14), 2),
				session("b0", 2, "Hangout", localTime(6, 1, 12, YEAR - 1), 1.5),
			],
		},
		{
			placeId: 3,
			complete: true,
			sessions: [session("c1", 3, "Obby", localTime(4, 9, 10), 1)],
		},
	];

	test("groups months into eras by the most played world", () => {
		const { worlds } = buildRecap(input({ worldSessions: eraSessions }));
		expect(
			worlds.eras.map((era) => [era.name, era.startMonth, era.endMonth]),
		).toEqual([
			["Samhaven", 0, 1],
			["Hangout", 2, 3],
			["Samhaven", 4, 4],
		]);
	});

	test("finds worlds played for the first time", () => {
		const { worlds } = buildRecap(input({ worldSessions: eraSessions }));
		expect(worlds.newWorlds.count).toBe(2);
		expect(worlds.newWorlds.favorite?.name).toBe("Samhaven");
	});

	test("doesn't call a world new without its full history", () => {
		const { worlds } = buildRecap(
			input({
				worldSessions: eraSessions.map((world) => ({
					...world,
					complete: false,
				})),
			}),
		);
		expect(worlds.newWorlds.count).toBe(0);
		expect(worlds.previousPlaytimeMs).toBe(null);
	});

	test("tracks playtime by local day and weekday", () => {
		const { worlds } = buildRecap(input({ worldSessions: eraSessions }));
		expect(worlds.activeDays).toBe(6);
		expect(worlds.dailyMs[4]).toBe(2 * HOUR);
		expect(worlds.weekdayMs.reduce((a, b) => a + b, 0)).toBe(worlds.playtimeMs);
	});

	test("compares against last year", () => {
		const summary = buildRecap(
			input({
				worldSessions: eraSessions,
				previousYear: {
					forum: stats(series("posts", "Posts", { "2025-02-01": 2 })),
					feed: stats(series("posts", "Posts", { "2025-02-01": 1 })),
				},
			}),
		);
		expect(summary.previousYear).toEqual({
			year: YEAR - 1,
			posts: 3,
			playtimeMs: 1.5 * HOUR,
		});
		const growth = recapGrowth(summary);
		expect(growth.map((entry) => entry.id)).toEqual(["playtime", "posts"]);
		expect(growth[0].change).toBe(`8.6× more than ${YEAR - 1}`);
		expect(reelSlideIds(summary)).toContain("growth");
	});

	test("counts days with either playtime or posts", () => {
		const summary = buildRecap(input({ worldSessions: eraSessions }));
		expect(summary.presence.days).toBe(
			summary.daily.filter(
				(count, day) => count > 0 || summary.worlds.dailyMs[day] > 0,
			).length,
		);
	});

	test("orders the new slides into the reel", () => {
		const ids = reelSlideIds(buildRecap(input({ worldSessions: eraSessions })));
		for (const id of [
			"day",
			"countdown",
			"topWorld",
			"eras",
			"discoveries",
			"marathon",
			"blocks",
			"voice",
		])
			expect(ids).toContain(id);
		expect(ids.indexOf("countdown")).toBe(ids.indexOf("topWorld") + 1);
		expect(ids.indexOf("growth")).toBe(ids.indexOf("playtime") + 1);
	});

	test("picks the marathoner and pioneer personas", () => {
		const marathon = buildRecap(
			input({
				worldSessions: [
					{
						placeId: 1,
						sessions: [session("m", 1, "Grind", localTime(6, 1, 9), 6)],
					},
					{
						placeId: 2,
						sessions: [session("n", 2, "Chill", localTime(6, 2, 9), 5)],
					},
				],
			}),
		);
		expect(marathon.persona.id).toBe("marathoner");

		const pioneer = buildRecap(
			input({
				worldSessions: Array.from({ length: 5 }, (_, i) => ({
					placeId: i + 1,
					complete: true,
					sessions: [
						session(`p${i}`, i + 1, `World ${i}`, localTime(7, i + 1, 12), 1),
					],
				})),
			}),
		);
		expect(pioneer.persona.id).toBe("pioneer");
	});

	test("builds a snapshot the API accepts", () => {
		const summary = buildRecap(
			input({
				worldSessions: eraSessions,
				previousYear: { forum: null, feed: null },
				events: [
					{
						config: SAMHAVEN,
						items: [{ id: 1, name: "Ghoulish Baseball Cap", thumbnailUrl: "" }],
						peakPlayers: null,
					},
				],
				ownedAssetIds: [1],
			}),
		);
		const snapshot = recapSnapshot(summary);
		expect(Extension.RecapSnapshotSchema.parse(snapshot)).toEqual(snapshot);
		expect(snapshot.play.newWorlds).toBe(2);
		expect(snapshot.events[0]).toMatchObject({ itemsOwned: 1, itemsTotal: 1 });
		expect(snapshot.previousYear).toEqual({
			posts: null,
			playtimeMs: 1.5 * HOUR,
		});
		expect(JSON.stringify(snapshot)).not.toContain("hello world");
	});
});

describe("forum word estimate", () => {
	test("skips quotes and links", () => {
		expect(
			countWords(
				"> quoted text\nI don't see [the docs](https://a.b/c) https://d.e",
			),
		).toBe(5);
	});

	test("extrapolates the sample average", () => {
		const sample = [
			{ content: "one two three" },
			{ content: "one two three four five" },
		] as Parameters<typeof estimateForumWords>[0];
		expect(estimateForumWords(sample, 1234)).toBe(4900);
		expect(estimateForumWords([], 1234)).toBeNull();
	});

	test("compares to the Bee Movie script", () => {
		expect(beeMovieComparison(3800)).toBe(
			"That's 40% of the Bee Movie script.",
		);
		expect(beeMovieComparison(9400)).toBe(
			"That's about the whole Bee Movie script.",
		);
		expect(beeMovieComparison(12_000)).toBe(
			"That's the Bee Movie script 1.3 times over.",
		);
	});
});
