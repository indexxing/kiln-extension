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

import type { Extension } from "@kiln/schemas";
import { searchUnblockedUsers } from "@/utils/polytoriaBlocks";

type User = Extension.ActivitySearchApi["data"][number];

export function creatorAutocomplete(
	input: HTMLInputElement,
	onSubmit: (username: string) => void,
): void {
	const dropdown = document.createElement("div");
	dropdown.className =
		"kiln-creator-dropdown list-group position-absolute shadow-sm d-none w-100";
	dropdown.style.cssText =
		"z-index: 1000; top: 100%; left: 0; max-height: 220px; overflow-y: auto;";
	input.parentElement!.appendChild(dropdown);

	let users: User[] = [];
	let activeIndex = -1;
	let requestId = 0;
	let debounceTimer: ReturnType<typeof setTimeout> | undefined;

	const hide = () => {
		clearTimeout(debounceTimer);
		requestId++;
		dropdown.classList.add("d-none");
		dropdown.innerHTML = "";
		users = [];
		activeIndex = -1;
	};

	const submit = (username: string) => {
		input.value = username;
		hide();
		onSubmit(username);
	};

	const setActive = (index: number) => {
		activeIndex = index;
		const items = dropdown.querySelectorAll<HTMLElement>(".list-group-item");
		items.forEach((item, itemIndex) => {
			item.classList.toggle("active", itemIndex === index);
		});
		items[index]?.scrollIntoView({ block: "nearest" });
	};

	const render = () => {
		dropdown.innerHTML = "";

		for (const user of users) {
			const item = document.createElement("button");
			item.type = "button";
			item.className =
				"list-group-item list-group-item-action flex-shrink-0 py-1 px-2 d-flex align-items-center gap-2";

			if (user.thumbnailUrl) {
				const image = document.createElement("img");
				image.src = user.thumbnailUrl;
				image.width = 24;
				image.height = 24;
				image.className = "rounded";
				image.addEventListener("error", () => image.remove());
				item.appendChild(image);
			}

			const label = document.createElement("span");
			label.textContent = user.username;
			item.appendChild(label);

			item.addEventListener("mousedown", (event) => {
				event.preventDefault();
				submit(user.username);
			});

			dropdown.appendChild(item);
		}

		dropdown.classList.remove("d-none");
		setActive(-1);
	};

	input.addEventListener("input", () => {
		hide();
		const query = input.value.trim();
		if (!query) {
			onSubmit("");
			return;
		}

		debounceTimer = setTimeout(async () => {
			const currentRequest = ++requestId;
			const result = await searchUnblockedUsers(query);
			if (currentRequest !== requestId) return;
			if (!result.ok || result.data.length === 0) return;
			users = result.data.slice(0, 8);
			render();
		}, 250);
	});

	input.addEventListener("blur", hide);

	input.addEventListener("keydown", (event) => {
		if (event.key === "Enter") {
			event.preventDefault();
			submit(users[activeIndex]?.username ?? input.value.trim());
			return;
		}

		if (users.length === 0) return;

		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActive((activeIndex + 1) % users.length);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			setActive(activeIndex <= 0 ? users.length - 1 : activeIndex - 1);
		} else if (event.key === "Escape") {
			event.preventDefault();
			hide();
		}
	});
}
