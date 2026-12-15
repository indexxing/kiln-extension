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

import { pageFetch } from "@/utils/pageFetch";
import { _reportedBlocks, preferences } from "@/utils/storage";
import { getApiSession, getConfig, getUserDetails } from "@/utils/utilities";

export const BLOCKED_LIST_FEATURE = "syncBlockedUsers";

const PRIVACY_PATH = "/my/settings/privacy";
const STALE_KEY = "kiln-blocks-stale";
const CRAWL_INTERVAL_MS = 30 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;
const REUPLOAD_MS = 24 * 60 * 60 * 1000;

export function parseBlockedUsers(page: Document, userId: number): number[] {
	const profileHref = page
		.querySelector('.navbar a.text-reset[href^="/users/"]')
		?.getAttribute("href");
	if (Number(profileHref?.split("/")[2]) !== userId)
		throw new Error("Privacy settings belong to a different account");

	const card = Array.from(page.querySelectorAll(".card-header"))
		.find((header) => header.textContent?.trim() === "Blocked People")
		?.closest(".card");
	if (!card) throw new Error("Couldn't find the blocked people list");

	const ids = Array.from(
		card.querySelectorAll('form[action^="/api/users/"][action$="/block"]'),
		(form) => Number(form.getAttribute("action")?.split("/")[3]),
	);
	const listed = card.querySelectorAll('a[href^="/users/"]').length;
	if (
		ids.length !== listed ||
		!ids.every((id) => Number.isInteger(id) && id > 0)
	)
		throw new Error("The blocked people list has an unexpected layout");

	return ids;
}

async function fetchBlockedUsers(userId: number) {
	const res = await pageFetch(PRIVACY_PATH, { credentials: "include" });
	if (!res.ok) throw new Error(`Failed to fetch blocked users (${res.status})`);
	const page = new DOMParser().parseFromString(await res.text(), "text/html");
	return parseBlockedUsers(page, userId);
}

function watchBlockForms() {
	document.addEventListener(
		"submit",
		(event) => {
			const action = (event.target as Element).getAttribute("action") ?? "";
			if (/^\/api\/users\/\d+\/block$/.test(action))
				sessionStorage.setItem(STALE_KEY, "1");
		},
		true,
	);
}

export async function getBlockedUserIds(): Promise<Set<number>> {
	const { enabled } = await preferences.getPreferences();
	if (!enabled.includes(BLOCKED_LIST_FEATURE)) return new Set();
	const user = await getUserDetails();
	if (!user) return new Set();
	return new Set((await _reportedBlocks.getValue())[user.userId]?.userIds);
}

export async function searchUnblockedUsers(query: string) {
	const [result, blocked] = await Promise.all([
		sendMessage("searchUsersByActivity", query),
		getBlockedUserIds(),
	]);
	if (!result.ok) return result;
	return { ...result, data: result.data.filter((u) => !blocked.has(u.userId)) };
}

async function forgetBlocks(userId: number) {
	const session = await getApiSession(userId);
	if (session?.state !== "verified") return;

	const result = await sendMessage("clearPolytoriaBlocks", userId);
	if (!result.ok) {
		console.warn("[Kiln] Failed to delete the synced blocked list:", result);
		return;
	}
	const { [userId]: _removed, ...rest } = await _reportedBlocks.getValue();
	await _reportedBlocks.setValue(rest);
}

export async function syncPolytoriaBlocks(
	userId: number,
	enabled: boolean,
	{ force = false }: { force?: boolean } = {},
) {
	if (!enabled) {
		if (force || (await _reportedBlocks.getValue())[userId])
			await forgetBlocks(userId);
		return;
	}

	watchBlockForms();

	const session = await getApiSession(userId);
	if (session?.state !== "verified") return;

	const stale =
		force ||
		sessionStorage.getItem(STALE_KEY) !== null ||
		window.location.pathname.startsWith(PRIVACY_PATH);
	const reported = await _reportedBlocks.getValue();
	const last = reported[userId];
	if (!stale && last && Date.now() - last.checkedAt < CRAWL_INTERVAL_MS) return;

	const claim = {
		userIds: last?.userIds ?? [],
		signature: last?.signature ?? "",
		uploadedAt: last?.uploadedAt ?? 0,
		checkedAt: Date.now() - CRAWL_INTERVAL_MS + RETRY_MS,
	};
	await _reportedBlocks.setValue({ ...reported, [userId]: claim });

	const { limits } = await getConfig();
	const userIds = (await fetchBlockedUsers(userId))
		.sort((a, b) => a - b)
		.slice(0, limits.maxSyncedBlocks);
	const signature = userIds.join(",");
	await _reportedBlocks.setValue({
		...(await _reportedBlocks.getValue()),
		[userId]: { ...claim, userIds },
	});

	const unchanged =
		last?.signature === signature && Date.now() - last.uploadedAt < REUPLOAD_MS;
	if (!unchanged) {
		const result = await sendMessage("syncPolytoriaBlocks", {
			userId,
			userIds,
		});
		if (!result.ok) {
			console.warn("[Kiln] Failed to sync blocked users:", result);
			return;
		}
	}

	sessionStorage.removeItem(STALE_KEY);
	await _reportedBlocks.setValue({
		...(await _reportedBlocks.getValue()),
		[userId]: {
			userIds,
			signature,
			checkedAt: Date.now(),
			uploadedAt: unchanged ? claim.uploadedAt : Date.now(),
		},
	});
}
