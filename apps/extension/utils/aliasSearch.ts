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

import { sendMessage } from "@/utils/messaging";
import { _userAliases } from "@/utils/storage";

export type AliasSearchResult = {
	userId: number;
	alias: string;
	username: string | null;
	thumbnailUrl: string | null;
	isStaff: boolean;
	userRoleClass: string | null;
};

const ALIAS_RESULT_LIMIT = 5;

async function resolveAlias(
	userId: number,
	alias: string,
): Promise<AliasSearchResult> {
	const indexed = await sendMessage("getActivityUser", userId);
	if (indexed.ok && indexed.data) {
		const { username, thumbnailUrl, isStaff, userRoleClass } = indexed.data;
		return {
			userId,
			alias,
			username,
			thumbnailUrl,
			isStaff,
			userRoleClass,
		};
	}

	const user = await sendMessage("getUser", userId);
	return {
		userId,
		alias,
		username: user.ok ? user.data.username : null,
		thumbnailUrl: user.ok ? user.data.thumbnail.icon : null,
		isStaff: user.ok && user.data.isStaff,
		userRoleClass: null,
	};
}

export async function searchAliases(
	query: string,
): Promise<AliasSearchResult[]> {
	const needle = query.trim().toLowerCase();
	if (!needle) return [];

	const rank = (alias: string) => {
		const value = alias.toLowerCase();
		if (value === needle) return 0;
		return value.startsWith(needle) ? 1 : 2;
	};

	const matches = Object.entries(await _userAliases.getValue())
		.filter(([, alias]) => alias.toLowerCase().includes(needle))
		.sort(([, a], [, b]) => rank(a) - rank(b) || a.localeCompare(b))
		.slice(0, ALIAS_RESULT_LIMIT);

	return Promise.all(
		matches.map(([userId, alias]) => resolveAlias(Number(userId), alias)),
	);
}
