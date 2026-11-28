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

import backpacking from "@/assets/profile-themes/Backpacking.css?raw";
import cherryPop from "@/assets/profile-themes/Cherry-Pop.css?raw";
import deluxePower from "@/assets/profile-themes/Deluxe-Power.css?raw";
import emeraldGreen from "@/assets/profile-themes/Emerald-Green.css?raw";
import fracturedDivision from "@/assets/profile-themes/Fractured-Division.css?raw";
import hazySkyBlue from "@/assets/profile-themes/Hazy-Sky-Blue.css?raw";
import midasStudded from "@/assets/profile-themes/Midas-Studded.css?raw";
import retrofit from "@/assets/profile-themes/Retrofit.css?raw";
import roastedCoffee from "@/assets/profile-themes/Roasted-Coffee.css?raw";
import rubyRed from "@/assets/profile-themes/Ruby-Red.css?raw";
import throwback from "@/assets/profile-themes/Throwback.css?raw";
import totalEclipse from "@/assets/profile-themes/Total-Eclipse.css?raw";
import unitedInLove from "@/assets/profile-themes/United-in-Love.css?raw";

export const OFFICIAL_PROFILE_THEMES: Record<number, string> = {
	34379: emeraldGreen,
	34392: hazySkyBlue,
	34390: deluxePower,
	34391: retrofit,
	34698: rubyRed,
	34418: roastedCoffee,
	34715: unitedInLove,
	34380: fracturedDivision,
	34419: throwback,
	34389: cherryPop,
	34416: totalEclipse,
	35699: backpacking,
	151140: midasStudded,
};

export function getPreviewThemeId(): number | null {
	const raw = new URLSearchParams(window.location.search).get("previewThemeId");
	return raw && /^\d+$/.test(raw) ? Number(raw) : null;
}

export function findEquippedOfficialTheme(
	root: ParentNode = document,
): { id: number; css: string } | null {
	const card = root.querySelector("#user-equipped-items-card");
	if (!card) return null;
	for (const link of card.querySelectorAll<HTMLAnchorElement>(
		'a[href^="/store/"]',
	)) {
		const id = Number(link.getAttribute("href")?.match(/^\/store\/(\d+)/)?.[1]);
		const css = OFFICIAL_PROFILE_THEMES[id];
		if (css) return { id, css };
	}
	return null;
}
