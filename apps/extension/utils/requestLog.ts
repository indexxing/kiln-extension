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

export type RequestCounts = Record<string, number>;

export type RequestLogVisit = {
	id: string;
	tabId: number;
	path: string;
	ts: number;
	net: RequestCounts;
	cached: RequestCounts;
	pageApi: number | null;
	directApi: number | null;
	directWeb: number | null;
};

export type RequestLogData = {
	visits: RequestLogVisit[];
	unattributed: { since: number; net: RequestCounts; cached: RequestCounts };
};

export type RequestLogSink = {
	request(url: string, tabId?: number): void;
	cacheHit(store: string): void;
};

let sink: RequestLogSink | null = null;

export function setRequestLogSink(next: RequestLogSink | null) {
	sink = next;
}

export function logRequest(url: string, tabId?: number) {
	sink?.request(url, tabId);
}

export function logCacheHit(store: string) {
	sink?.cacheHit(store);
}

const activeContexts: { tabId: number }[] = [];

export function currentRequestTab(): number {
	return activeContexts[activeContexts.length - 1]?.tabId ?? -1;
}

export async function runInRequestContext<T>(
	tabId: number | undefined,
	fn: () => T | Promise<T>,
): Promise<T> {
	const context = { tabId: tabId ?? -1 };
	activeContexts.push(context);
	try {
		return await fn();
	} finally {
		const index = activeContexts.indexOf(context);
		if (index !== -1) activeContexts.splice(index, 1);
	}
}

export const POLYTORIA_API_URL =
	/^https:\/\/(?:polytoria\.com\/api\/|api\.polytoria\.com\/)/;

export function classifyRequest(rawUrl: string): string {
	let url: URL;
	try {
		url = new URL(rawUrl);
	} catch {
		return "other";
	}
	if (url.pathname === "/__page-session") return "pageSession";
	if (POLYTORIA_API_URL.test(rawUrl)) return "polytoriaApi";
	if (url.hostname === "polytoria.com" || url.hostname === "cdn.polytoria.com")
		return "polytoriaWeb";
	if (url.hostname === "kiln-api.indexx.dev")
		return url.pathname.includes("/proxy/") ? "kilnProxy" : "kilnApi";
	if (url.hostname === "kiln.indexx.dev") return "kilnSite";
	if (url.hostname === "polytrack.top") return "polytrack";
	if (url.hostname === "polytoria.trade") return "polytoriaTrade";
	return "other";
}
