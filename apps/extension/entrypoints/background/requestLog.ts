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

import { onMessage } from "@/utils/messaging";
import {
	classifyRequest,
	currentRequestTab,
	type RequestCounts,
	type RequestLogData,
	type RequestLogVisit,
	setRequestLogSink,
} from "@/utils/requestLog";
import { _requestLog, _requestLogEnabled } from "@/utils/storage";

const MAX_VISITS = 400;
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const FLUSH_DELAY_MS = 1000;

let enabled = false;
let data: RequestLogData | null = null;
let flushTimer: ReturnType<typeof setTimeout> | undefined;
const visitByTab = new Map<number, string>();

function emptyLog(): RequestLogData {
	return {
		visits: [],
		unattributed: { since: Date.now(), net: {}, cached: {} },
	};
}

function scheduleFlush() {
	if (flushTimer !== undefined) return;
	flushTimer = setTimeout(() => {
		flushTimer = undefined;
		if (data) _requestLog.setValue(data);
	}, FLUSH_DELAY_MS);
}

function findVisit(id: string): RequestLogVisit | undefined {
	if (!data) return undefined;
	for (let i = data.visits.length - 1; i >= 0; i--) {
		if (data.visits[i].id === id) return data.visits[i];
	}
	return undefined;
}

function bucketFor(tabId: number): {
	net: RequestCounts;
	cached: RequestCounts;
} {
	const id = visitByTab.get(tabId);
	return (id ? findVisit(id) : undefined) ?? data!.unattributed;
}

function bump(counts: RequestCounts, key: string) {
	counts[key] = (counts[key] ?? 0) + 1;
}

function prune(log: RequestLogData) {
	const cutoff = Date.now() - MAX_AGE_MS;
	log.visits = log.visits.filter((v) => v.ts >= cutoff).slice(-MAX_VISITS);
}

setRequestLogSink({
	request(url, tabId) {
		if (!enabled || !data) return;
		bump(bucketFor(tabId ?? currentRequestTab()).net, classifyRequest(url));
		scheduleFlush();
	},
	cacheHit(store) {
		if (!enabled || !data) return;
		bump(bucketFor(currentRequestTab()).cached, store);
		scheduleFlush();
	},
});

_requestLogEnabled.getValue().then((value) => {
	enabled = value;
});
_requestLogEnabled.watch((value) => {
	enabled = value;
});
_requestLog.getValue().then((stored) => {
	data = stored.unattributed.since ? stored : emptyLog();
	for (const visit of data.visits) visitByTab.set(visit.tabId, visit.id);
});

onMessage("logPageVisit", async ({ data: { path }, sender }) => {
	if (!enabled || !data) return null;
	const visit: RequestLogVisit = {
		id: crypto.randomUUID(),
		tabId: sender.tab?.id ?? -1,
		path,
		ts: Date.now(),
		net: {},
		cached: {},
		pageApi: null,
		directApi: null,
		directWeb: null,
	};
	data.visits.push(visit);
	prune(data);
	visitByTab.set(visit.tabId, visit.id);
	scheduleFlush();
	return visit.id;
});

onMessage("logPageStats", async ({ data: stats }) => {
	const visit = findVisit(stats.id);
	if (!visit) return;
	visit.pageApi = stats.pageApi;
	visit.directApi = stats.directApi;
	visit.directWeb = stats.directWeb;
	scheduleFlush();
});

onMessage("clearRequestLog", async () => {
	data = emptyLog();
	visitByTab.clear();
	if (flushTimer !== undefined) {
		clearTimeout(flushTimer);
		flushTimer = undefined;
	}
	await _requestLog.setValue(data);
});
