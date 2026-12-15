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

import data from "@/public/preferences.json";
import { matchesPath } from "@/utils/pagePaths";
import {
	compareSettings,
	createSettingRow,
	isSettingAvailable,
	type SettingData,
	updateRowBorders,
} from "@/utils/preferenceRows";
import { preferences } from "@/utils/storage";
import { createModal, getConfig } from "@/utils/utilities";

export function getPageSettings(
	pathname: string,
	flags: Record<string, unknown>,
) {
	const matching = (data.preferences as SettingData[])
		.filter(
			(s) =>
				isSettingAvailable(s, flags) &&
				s.on?.some((pattern) => matchesPath(pattern, pathname)),
		)
		.sort(compareSettings);
	return {
		page: matching.filter((s) => !s.on!.includes("*")),
		sitewide: matching.filter((s) => s.on!.includes("*")),
	};
}

export async function openPageFeaturesPanel() {
	const values = await preferences.getPreferences();
	const flags = (await getConfig())?.flags ?? {};
	const settings = getPageSettings(window.location.pathname, flags);

	const modal = createModal("lg");
	modal.addEventListener("close", () => modal.remove());
	modal.innerHTML = `
		<div class="d-flex justify-content-between align-items-center mb-3">
			<h5 class="mb-0 text-white"><i class="fad fa-fire me-2"></i>Kiln features on this page</h5>
			<button type="button" class="btn btn-sm btn-secondary" data-close aria-label="Close">✕</button>
		</div>
		<div data-body></div>
		<div class="alert border-info small mt-3 mb-0 d-none justify-content-between align-items-center" style="position: sticky; bottom: -16px; background-color: var(--kiln-modal-bg);" data-reload>
			<span>Reload the page to apply your changes.</span>
			<button type="button" class="btn btn-sm btn-primary">Reload</button>
		</div>
		<div class="mt-3">
			<a href="/my/settings/kiln?tab=prefs" class="small">All Kiln preferences</a>
		</div>
	`;

	const body = modal.querySelector<HTMLElement>("[data-body]")!;
	const addSection = (title: string, sectionSettings: SettingData[]) => {
		if (sectionSettings.length === 0) return;
		const heading = document.createElement("h6");
		heading.className = "text-muted mt-2";
		heading.textContent = title;
		const card = document.createElement("div");
		card.className = "card mb-3";
		const cardBody = document.createElement("div");
		cardBody.className = "card-body";
		cardBody.append(
			...sectionSettings.map((setting) =>
				createSettingRow(setting, { values, flags }),
			),
		);
		updateRowBorders(cardBody);
		card.appendChild(cardBody);
		body.append(heading, card);
	};
	addSection("This page", settings.page);
	addSection("Site-wide", settings.sitewide);

	const reload = modal.querySelector<HTMLElement>("[data-reload]")!;
	body.addEventListener("change", () => {
		reload.classList.replace("d-none", "d-flex");
	});
	reload
		.querySelector("button")!
		.addEventListener("click", () => window.location.reload());
	modal
		.querySelector("[data-close]")!
		.addEventListener("click", () => modal.close());
	modal.showModal();
}
