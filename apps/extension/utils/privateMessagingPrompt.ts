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

import { initPrivateMessaging } from "@/utils/privateMessaging";
import { dismissedNotices, preferences } from "@/utils/storage";
import {
	getApiSession,
	getConfig,
	getFlag,
	getKilnBan,
} from "@/utils/utilities";

const NOTICE_ID = "kiln-messaging-prompt";

async function isEligible(userId: number): Promise<boolean> {
	if ((await dismissedNotices.getValue()).includes(NOTICE_ID)) return false;

	const values = await preferences.getPreferences();
	if (
		values.enabled.includes("privateMessaging") ||
		values.disabled.includes("privateMessaging")
	)
		return false;

	if ((await getApiSession(userId))?.state !== "verified") return false;
	if (await getKilnBan(userId)) return false;

	const config = await getConfig();
	return getFlag(config.flags, "features.privateMessaging.enabled", false);
}

async function dismiss(banner: HTMLElement) {
	const dismissed = await dismissedNotices.getValue();
	if (!dismissed.includes(NOTICE_ID))
		await dismissedNotices.setValue([...dismissed, NOTICE_ID]);
	banner.remove();
}

async function turnOn(
	userId: number,
	showDisclosures: boolean,
	banner: HTMLElement,
) {
	const values = await preferences.getPreferences();
	await preferences.setValue({
		...values,
		enabled: [...values.enabled, "privateMessaging"],
		disabled: values.disabled.filter((id) => id !== "privateMessaging"),
	});
	await dismiss(banner);
	await initPrivateMessaging(userId, showDisclosures);
}

export async function injectMessagingPrompt(
	userId: number,
	showDisclosures: boolean,
): Promise<void> {
	if (!(await isEligible(userId))) return;

	const mainContent = document.querySelector(
		'#main-content div[style^="min-height"]',
	);
	if (!mainContent || document.getElementById(NOTICE_ID)) return;

	const banner = document.createElement("div");
	banner.id = NOTICE_ID;
	banner.className =
		"alert alert-info d-flex align-items-center gap-2 p-3 rounded-0 border-0 text-dark";
	banner.style.cssText =
		"background-image: repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.05) 10px, rgba(0,0,0,0.05) 20px); margin: 0;";
	banner.role = "alert";

	const icon = document.createElement("i");
	icon.className = "fa-solid fa-comments";
	const text = document.createElement("span");
	text.textContent =
		"Kiln now has private messages. Chat one-on-one with other Kiln users. People you haven't talked to yet have to send a request first, and you can block or report anyone.";

	const turnOnBtn = document.createElement("button");
	turnOnBtn.type = "button";
	turnOnBtn.className = "btn btn-sm btn-dark ms-auto flex-shrink-0";
	turnOnBtn.textContent = "Turn on";
	turnOnBtn.addEventListener("click", () => {
		turnOnBtn.disabled = true;
		turnOn(userId, showDisclosures, banner).catch(() => {
			turnOnBtn.disabled = false;
		});
	});

	const dismissBtn = document.createElement("button");
	dismissBtn.type = "button";
	dismissBtn.className = "btn-close";
	dismissBtn.setAttribute("aria-label", "Dismiss");
	dismissBtn.addEventListener("click", () => dismiss(banner));

	banner.append(icon, text, turnOnBtn, dismissBtn);
	mainContent.prepend(banner);
}
