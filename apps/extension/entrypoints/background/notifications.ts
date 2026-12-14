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

import { Extension } from "@kiln/schemas";
import { onMessage } from "@/utils/messaging";
import { expireKVCache, pullKVCache } from "@/utils/utilities";
import { dedupe, handle, safeFetch, withAuthSession } from "./shared";

const STATE_CACHE_TTL = 45 * 1000;

onMessage("getState", ({ data: userId }) =>
	handle(async () =>
		dedupe(`state:${userId}`, () =>
			pullKVCache(
				"state",
				String(userId),
				() =>
					withAuthSession(userId, (token, config) =>
						safeFetch(
							`${config.resolvedUrls.extension}state`,
							Extension.StateApi,
							{
								headers: {
									Authorization: `Bearer ${token}`,
									"x-kiln-version": browser.runtime.getManifest().version,
								},
							},
						),
					),
				STATE_CACHE_TTL,
				false,
			),
		),
	),
);

onMessage("markKilnNotificationSeen", ({ data: { userId, notificationId } }) =>
	handle(async () => {
		const result = await withAuthSession(userId, (token, config) =>
			safeFetch(
				`${config.resolvedUrls.extension}notifications/${notificationId}/seen`,
				Extension.MarkNotificationSeenApi,
				{
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
						"x-kiln-version": browser.runtime.getManifest().version,
					},
				},
			),
		);
		await expireKVCache("state", String(userId));
		return result;
	}),
);
