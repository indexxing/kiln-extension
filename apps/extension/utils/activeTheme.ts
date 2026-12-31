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

import { _savedThemes, preferences } from "@/utils/storage";
import { applyKilnTheme, THEME_PRESETS } from "@/utils/theme";

const THEME_BLOCKING_ITEM_IDS = new Set([
	151140, 43548, 35699, 34715, 34698, 34419, 34418, 34416, 34392, 34391, 34390,
	34389, 34380, 34379,
]);

export async function applyActiveKilnTheme(): Promise<void> {
	const values = await preferences.getPreferences();
	if (!values.enabled.includes("themeCreator")) return;
	const activeId = values.config.themeCreator.activeThemeId || "default";
	if (activeId === "default") return;
	const musicWidget = values.config.themeCreator.sitewideMusicWidget !== false;
	if (activeId in THEME_PRESETS) {
		applyKilnTheme(THEME_PRESETS[activeId], { musicWidget });
	} else {
		const saved = await _savedThemes.getValue();
		const theme = saved.find((t) => t.id === activeId);
		applyKilnTheme(theme ?? null, { musicWidget });
	}
}

export function profileBlocksTheme(): boolean {
	const card = document.querySelector("#user-equipped-items-card");
	if (!card) return false;
	return Array.from(
		card.querySelectorAll<HTMLAnchorElement>('a[href^="/store/"]'),
	).some((a) => {
		const match = a.getAttribute("href")?.match(/\/store\/(\d+)/);
		return match ? THEME_BLOCKING_ITEM_IDS.has(+match[1]) : false;
	});
}
