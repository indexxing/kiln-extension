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
import {
	classifyRequest,
	currentRequestTab,
	runInRequestContext,
} from "@/utils/requestLog";

describe("classifyRequest", () => {
	test("separates Polytoria's API from its web pages", () => {
		expect(classifyRequest("https://polytoria.com/api/users/1")).toBe(
			"polytoriaApi",
		);
		expect(classifyRequest("https://api.polytoria.com/v1/users/1")).toBe(
			"polytoriaApi",
		);
		expect(classifyRequest("https://polytoria.com/trade/view/1")).toBe(
			"polytoriaWeb",
		);
	});

	test("labels proxied, Kiln and third-party hosts", () => {
		expect(
			classifyRequest("https://kiln-api.indexx.dev/v1/proxy/users/1"),
		).toBe("kilnProxy");
		expect(classifyRequest("https://kiln-api.indexx.dev/v1/state")).toBe(
			"kilnApi",
		);
		expect(classifyRequest("https://polytrack.top/api/x")).toBe("polytrack");
		expect(classifyRequest("https://polytoria.com/__page-session")).toBe(
			"pageSession",
		);
		expect(classifyRequest("not a url")).toBe("other");
	});
});

describe("runInRequestContext", () => {
	test("reports the tab of the most recent active context", async () => {
		expect(currentRequestTab()).toBe(-1);
		let inside = -2;
		await runInRequestContext(7, async () => {
			await Promise.resolve();
			inside = currentRequestTab();
		});
		expect(inside).toBe(7);
		expect(currentRequestTab()).toBe(-1);
	});

	test("clears the context even when the callback throws", async () => {
		await runInRequestContext(3, () => {
			throw new Error("boom");
		}).catch(() => {});
		expect(currentRequestTab()).toBe(-1);
	});
});
