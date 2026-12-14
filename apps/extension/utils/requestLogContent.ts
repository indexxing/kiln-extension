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

import { POLYTORIA_API_URL } from "@/utils/requestLog";
import { _requestLogEnabled } from "@/utils/storage";

const REPORT_DELAY_MS = 4000;

export async function startRequestLogging(): Promise<void> {
	if (!(await _requestLogEnabled.getValue())) return;

	let directApi = 0;
	let directWeb = 0;
	let reportTimer: ReturnType<typeof setTimeout> | undefined;
	let visitId: string | null = null;

	const report = () => {
		if (!visitId) return;
		const pageApi = performance
			.getEntriesByType("resource")
			.filter((entry) => POLYTORIA_API_URL.test(entry.name)).length;
		sendMessage("logPageStats", {
			id: visitId,
			pageApi,
			directApi,
			directWeb,
		}).catch(() => {});
	};

	const schedule = () => {
		clearTimeout(reportTimer);
		reportTimer = setTimeout(report, REPORT_DELAY_MS);
	};

	const originalFetch = window.fetch.bind(window);
	window.fetch = (input, init) => {
		try {
			const raw = input instanceof Request ? input.url : String(input);
			const url = new URL(raw, location.href);
			if (
				url.hostname === "polytoria.com" ||
				url.hostname === "api.polytoria.com"
			) {
				directWeb++;
				if (POLYTORIA_API_URL.test(url.href)) directApi++;
				schedule();
			}
		} catch {}
		return originalFetch(input, init);
	};

	new PerformanceObserver(schedule).observe({
		type: "resource",
		buffered: true,
	});
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") report();
	});
	addEventListener("pagehide", report);

	visitId = await sendMessage("logPageVisit", {
		path: location.pathname + location.search,
	});
	schedule();
}
