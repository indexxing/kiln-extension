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
import data from "../public/preferences.json";
import { matchesPath } from "../utils/pagePaths";

type Preference = {
	id: string;
	hide?: boolean;
	tags: string[];
	page?: string;
	on?: string[];
	section?: string;
};

const listed = (data.preferences as Preference[]).filter(
	(p) => !p.hide && !p.tags.includes("misc"),
);

describe("preference pages", () => {
	test("every listed preference belongs to a known page and has paths", () => {
		const pages = new Set(data.pages.map((p) => p.id));
		const invalid = listed
			.filter((p) => !pages.has(p.page ?? "") || !p.on?.length)
			.map((p) => p.id);
		expect(invalid).toEqual([]);
	});

	test("pages with sections place every preference in one of them", () => {
		const invalid = data.pages.flatMap((page) =>
			listed
				.filter(
					(p) =>
						p.page === page.id &&
						(page.sections
							? !page.sections.includes(p.section ?? "")
							: p.section !== undefined),
				)
				.map((p) => p.id),
		);
		expect(invalid).toEqual([]);
	});

	test("matches path patterns", () => {
		expect(matchesPath("*", "/anything")).toBe(true);
		expect(matchesPath("/", "/")).toBe(true);
		expect(matchesPath("/", "/places")).toBe(false);
		expect(matchesPath("/places/#", "/places/12/")).toBe(true);
		expect(matchesPath("/store/#", "/store/create/shirt")).toBe(false);
		expect(matchesPath("/u/+", "/u/name")).toBe(true);
		expect(matchesPath("/u/+", "/u/name/inventory")).toBe(false);
		expect(matchesPath("/create/place/#*", "/create/place/5/stats")).toBe(true);
	});
});
