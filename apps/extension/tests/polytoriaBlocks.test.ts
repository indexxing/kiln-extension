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
import { parseHTML } from "linkedom";
import { parseBlockedUsers } from "@/utils/polytoriaBlocks";

const OWN_ID = 42;

function row(id: number) {
	return `<div class="card"><a href="/users/${id}">someone</a><form method="POST" action="/api/users/${id}/block"></form></div>`;
}

function page(body: string, ownId = OWN_ID) {
	return parseHTML(
		`<html><body><nav class="navbar"><a class="text-reset" href="/users/${ownId}">me</a></nav>${body}</body></html>`,
	).document as unknown as Document;
}

function blockedCard(rows: string) {
	return `<div class="card"><h6 class="card-header"><i></i> Blocked People </h6><div class="card-body">${rows}</div></div>`;
}

describe("parseBlockedUsers", () => {
	test("reads the blocked user IDs", () => {
		expect(
			parseBlockedUsers(page(blockedCard(row(1056) + row(809012))), OWN_ID),
		).toEqual([1056, 809012]);
	});

	test("returns nothing for an empty list", () => {
		expect(parseBlockedUsers(page(blockedCard("")), OWN_ID)).toEqual([]);
	});

	test("refuses a page without the list", () => {
		expect(() => parseBlockedUsers(page("<p>Log in</p>"), OWN_ID)).toThrow();
	});

	test("refuses another account's page", () => {
		expect(() =>
			parseBlockedUsers(page(blockedCard(row(1056)), 7), OWN_ID),
		).toThrow();
	});

	test("refuses a list it can't fully read", () => {
		const changed = '<div class="card"><a href="/users/5">someone</a></div>';
		expect(() =>
			parseBlockedUsers(page(blockedCard(row(1056) + changed)), OWN_ID),
		).toThrow();
	});
});
