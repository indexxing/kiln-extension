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

import { PolyTrack, Polytoria } from "@kiln/schemas";
import { endpoints } from "@/utils/endpoints";
import { onMessage } from "@/utils/messaging";
import { pullKVCache } from "@/utils/utilities";
import { handle, resolveInjectableTabId, safeFetch, withApi } from "./shared";

onMessage("getForumSearch", ({ data: filters }) =>
	handle(async () => {
		const query = new URLSearchParams({ page: String(filters.page) });
		if (filters.search) query.set("search", filters.search);
		if (filters.sort) query.set("sort", filters.sort);
		if (filters.type) query.set("type", filters.type);
		if (filters.authorIds.length)
			query.set("authorIds", filters.authorIds.join(","));
		if (filters.categoryIds.length)
			query.set("categoryIds", filters.categoryIds.join(","));
		if (filters.postedAfter) query.set("postedAfter", filters.postedAfter);
		if (filters.postedBefore) query.set("postedBefore", filters.postedBefore);
		if (filters.literal) query.set("literal", "true");

		return safeFetch(
			`${endpoints.polytrack}api/forums?${query.toString()}`,
			PolyTrack.ForumSearchApiSchema,
		);
	}),
);

onMessage("getForumReplyRedirect", ({ data: replyId }) =>
	handle(async () => {
		const response = await fetch(
			`${endpoints.polytrack}forums/${replyId}?_data=routes%2Fforums.%24threadId`,
			{ credentials: "include" },
		);

		const redirect = response.headers.get("x-remix-redirect");
		if (!redirect) throw new Error("No redirect found for this reply");

		return redirect;
	}),
);

onMessage("showHiddenCategoryAlert", ({ sender }) => {
	handle(async () => {
		const tabId = await resolveInjectableTabId(sender);
		if (tabId == null) return;

		await browser.scripting.executeScript({
			target: { tabId },
			world: "MAIN",
			func: () => {
				//@ts-expect-error
				window.Swal.fire({
					icon: "error",
					title: "Category Hidden",
					text: "This forum category is hidden and can no longer be viewed.",
				});
			},
		});
	});
});

onMessage("pickTradeTemplateItems", ({ data: groups, sender }) =>
	handle(async () => {
		const tabId = await resolveInjectableTabId(sender);
		if (tabId == null) return null;

		const results = await browser.scripting.executeScript({
			target: { tabId },
			world: "MAIN",
			args: [groups],
			func: async (
				groups: {
					side: "yours" | "theirs";
					image: string;
					options: { inventoryId: number; serial: string | null }[];
				}[],
			) => {
				const container = document.createElement("div");
				const selects: (HTMLSelectElement | null)[] = [];
				const missing = groups.filter((group) => !group.options.length);
				const available = groups.length - missing.length;

				const intro = document.createElement("p");
				intro.textContent = available
					? "Choose which serial of each item you'd like to give or request."
					: "None of the items in this template are available right now.";
				container.appendChild(intro);

				if (available && missing.length) {
					const warning = document.createElement("p");
					warning.className = "text-warning";
					warning.textContent = `${missing.length} item${missing.length === 1 ? " is" : "s are"} unavailable right now and will be skipped.`;
					container.appendChild(warning);
				}

				for (const group of groups) {
					const row = document.createElement("div");
					row.className =
						"d-flex align-items-center justify-content-between gap-3 mb-2";

					const left = document.createElement("div");
					left.className = "d-flex align-items-center gap-2";
					const img = document.createElement("img");
					img.src = group.image;
					img.width = 48;
					img.height = 48;
					left.appendChild(img);
					const label = document.createElement("span");
					label.textContent =
						group.side === "yours" ? "You give" : "You request";
					left.appendChild(label);
					row.appendChild(left);

					if (group.options.length) {
						const select = document.createElement("select");
						select.className = "form-select w-auto";
						for (const option of group.options) {
							const element = document.createElement("option");
							element.value = String(option.inventoryId);
							element.textContent = option.serial
								? `#${option.serial}`
								: "No serial";
							select.appendChild(element);
						}
						const skip = document.createElement("option");
						skip.value = "0";
						skip.textContent = "Skip this item";
						select.appendChild(skip);
						selects.push(select);
						row.appendChild(select);
					} else {
						selects.push(null);
						const none = document.createElement("span");
						none.className = "text-muted";
						none.textContent = "Unavailable";
						row.appendChild(none);
					}
					container.appendChild(row);
				}

				//@ts-expect-error
				const { isConfirmed } = await window.Swal.fire({
					icon: available ? "question" : "warning",
					title: available ? "Pick serials" : "Items unavailable",
					html: container,
					showCancelButton: !!available,
					confirmButtonText: available ? "Add to trade" : "OK",
				});
				if (!isConfirmed || !available) return null;
				return selects.map((select) => (select ? Number(select.value) : 0));
			},
		});

		return (results[0]?.result as number[] | null) ?? null;
	}),
);

onMessage("getForumThread", ({ data: threadId }) =>
	handle(async () => {
		const config = await withApi("public_api", "public");
		return pullKVCache(
			"forumThreads",
			String(threadId),
			() =>
				safeFetch(
					`${config.resolvedUrls.public}forums/${threadId}`,
					Polytoria.ForumThreadApiSchema,
				),
			5 * 60 * 1000,
			false,
		);
	}),
);
