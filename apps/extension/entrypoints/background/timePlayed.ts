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

import { PolyTrack } from "@kiln/schemas";
import { endpoints } from "@/utils/endpoints";
import { onMessage } from "@/utils/messaging";
import { pullKVCache } from "@/utils/utilities";
import { handle, safeFetch } from "./shared";

onMessage(
	"getGameActivity",
	({
		data: { userId, gameId, page = 1, pageSize = 25, forceRefresh = false },
	}) =>
		handle(async () =>
			pullKVCache(
				"gameActivity",
				`${userId}-${gameId}-${page}-${pageSize}`,
				() =>
					safeFetch(
						`${endpoints.polytrack}api/users/${userId}/game-activity-kiln?page=${page}&pageSize=${pageSize}&gameId=${gameId}`,
						PolyTrack.GameActivityApiSchema,
					),
				60 * 1000,
				forceRefresh,
			),
		),
);
