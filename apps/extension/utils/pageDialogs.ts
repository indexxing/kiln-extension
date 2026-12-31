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

import type { Polytoria } from "@kiln/schemas";

export async function showRandomPlaceCard(place: Polytoria.PlaceApi) {
	const card = document.createElement("a");

	card.href = `/places/${place.id}`;
	card.style.textDecoration = "none";
	card.style.color = "inherit";
	card.style.display = "block";

	card.classList.add("mcard", "card", "place-card", "mx-auto");
	card.style.textAlign = "left";
	card.innerHTML = `
					<div class="card-body">
						<img src="${place.thumbnail}" class="place-card-image">
						<div class="flex-grow-1 mx-2 mx-lg-1">
							<div class="mt-2 mb-1 place-card-title"></div>
							<div class="place-card-details">
								<span class="text-muted mx-e">
									<i class="fas fa-user"></i>
									<span class="place-playing"></span>
								</span>
								<span class="mx-1">
									<i class="fas fa-thumbs-up"></i>
									<span class="place-rating"></span>
								</span>
							</div>
						</div>
					</div>
				`;

	card.querySelector(".place-card-title")!.textContent = place.name;
	card.querySelector(".place-playing")!.textContent = String(place.playing);
	card.querySelector(".place-rating")!.textContent = String(
		place.rating.percent,
	);

	//@ts-expect-error
	window.Swal.fire({
		title: "The random place is...",
		html: card,
	});
}

export async function promptAlias(currentAlias: string) {
	// @ts-expect-error
	const { value, isConfirmed } = await window.Swal.fire({
		title: "Change alias",
		input: "text",
		inputLabel: "New alias",
		inputValue: currentAlias ?? "",
		inputPlaceholder: "Enter alias...",
		showCancelButton: true,
		confirmButtonText: "Save",
	});

	if (!isConfirmed) return null;
	return value as string;
}

export function toastAliasChanged(newAlias: string) {
	// @ts-expect-error
	window.Swal.fire({
		icon: "success",
		title: "Alias changed!",
		text: newAlias || "Alias removed",
		timer: 3000,
		timerProgressBar: true,
		showConfirmButton: false,
		toast: true,
		position: "bottom-end",
	});
}

export async function pickTemplateItemsDialog(
	groups: {
		side: "yours" | "theirs";
		image: string;
		options: { inventoryId: number; serial: string | null }[];
	}[],
) {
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
		label.textContent = group.side === "yours" ? "You give" : "You request";
		left.appendChild(label);
		row.appendChild(left);

		if (group.options.length) {
			const select = document.createElement("select");
			select.className = "form-select w-auto";
			for (const option of group.options) {
				const element = document.createElement("option");
				element.value = String(option.inventoryId);
				element.textContent = option.serial ? `#${option.serial}` : "No serial";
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
}
