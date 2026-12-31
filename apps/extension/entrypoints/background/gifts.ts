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

import { Gifts } from "@kiln/schemas";
import { onMessage } from "@/utils/messaging";
import { _giftCheckIns, apiSessions } from "@/utils/storage";
import { getFlag } from "@/utils/utilities";
import { handle, safeFetch, withApi, withAuthSession } from "./shared";

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 60 * 60 * 1000;

export async function checkInForGift() {
	const sessions = (await apiSessions.getValue()).filter((s) => s.accessToken);
	if (!sessions.length) return;
	const { flags } = await withApi("kiln_api", "extension");
	if (!getFlag(flags, "features.gifts.enabled", false)) return;

	for (const { userId } of sessions) {
		const due = await _giftCheckIns.getValue();
		if (Date.now() < (due[userId] ?? 0)) continue;
		const ok = await withAuthSession(userId, (token, config) =>
			safeFetch(`${config.resolvedUrls.extension}gifts/me/check-in`, null, {
				method: "POST",
				headers: auth(token),
			}),
		).then(
			() => true,
			() => false,
		);
		await _giftCheckIns.setValue({
			...due,
			[userId]: Date.now() + (ok ? DAY_MS : RETRY_MS),
		});
	}
}

onMessage("claimGift", ({ data: userId }) =>
	handle(() =>
		withAuthSession(userId, async (token, config) => {
			await safeFetch(`${config.resolvedUrls.extension}gifts/me/claim`, null, {
				method: "POST",
				headers: auth(token),
			});
		}),
	),
);

onMessage("getGiftAccess", ({ data: userId }) =>
	handle(() =>
		withAuthSession(userId, async (token, config) => {
			const result = await safeFetch(
				`${config.resolvedUrls.extension}gifts/me/access`,
				Gifts.AccessSchema,
				{ headers: auth(token) },
			);
			return result.data.eligible;
		}),
	),
);

onMessage("getGiftStatus", ({ data: userId }) =>
	handle(() =>
		withAuthSession(userId, async (token, config) => {
			const result = await safeFetch(
				`${config.resolvedUrls.extension}gifts/me`,
				Gifts.StatusSchema,
				{ headers: auth(token) },
			);
			return result.data;
		}),
	),
);

onMessage("checkGiftWorld", ({ data }) =>
	handle(() =>
		withAuthSession(data.userId, async (token, config) => {
			const result = await safeFetch(
				`${config.resolvedUrls.extension}gifts/me/worlds/${data.placeId}`,
				Gifts.WorldSchema,
				{ headers: auth(token) },
			);
			return result.data;
		}),
	),
);

onMessage("submitGiftUpload", ({ data }) =>
	handle(() =>
		withAuthSession(data.userId, async (token, config) => {
			const bytes = Uint8Array.from(atob(data.file), (c) => c.charCodeAt(0));
			const form = new FormData();
			form.append("kind", data.kind);
			form.append("name", data.name);
			form.append("placeId", String(data.placeId));
			form.append("file", new Blob([bytes]), data.fileName);

			const response = await safeFetch<string>(
				`${config.resolvedUrls.extension}gifts/me/uploads`,
				null,
				{ method: "POST", headers: auth(token), body: form },
			);
			return Gifts.UploadSchema.parse(JSON.parse(response).data);
		}),
	),
);

onMessage("withdrawGiftUpload", ({ data }) =>
	handle(() =>
		withAuthSession(data.userId, async (token, config) => {
			await safeFetch(
				`${config.resolvedUrls.extension}gifts/me/uploads/${data.id}`,
				null,
				{ method: "DELETE", headers: auth(token) },
			);
		}),
	),
);
