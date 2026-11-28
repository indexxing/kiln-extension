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
import { handle, safeFetch } from "./shared";

onMessage("getFeedSearch", ({ data: filters }) =>
	handle(async () => {
		const query = new URLSearchParams({ page: String(filters.page) });
		if (filters.search) query.set("search", filters.search);
		if (filters.sort) query.set("sort", filters.sort);
		if (filters.kind) query.set("kind", filters.kind);
		if (filters.authorIds.length)
			query.set("authorIds", filters.authorIds.join(","));
		if (filters.postedAfter) query.set("postedAfter", filters.postedAfter);
		if (filters.postedBefore) query.set("postedBefore", filters.postedBefore);

		return safeFetch(
			`${endpoints.polytrack}api/feed?${query.toString()}`,
			PolyTrack.FeedSearchApiSchema,
		);
	}),
);
