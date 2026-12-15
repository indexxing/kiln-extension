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

import {
	_tradeTemplates,
	type TradeTemplate,
	type TradeTemplateItem,
} from "@/utils/storage";
import { getConfig } from "@/utils/utilities";

type Side = "yours" | "theirs";

const CDN_PREFIX = "https://cdn.polytoria.com/";

const SIDES: Record<
	Side,
	{ inventory: string; selected: string; bricks: string }
> = {
	yours: {
		inventory: "#user-items",
		selected: "#trade-user-items",
		bricks: "user-bricks",
	},
	theirs: {
		inventory: "#other-items",
		selected: "#trade-other-items",
		bricks: "other-bricks",
	},
};

function cardHash(card: Element): string {
	const src = card.querySelector("img")?.getAttribute("src") ?? "";
	return src.split("/").pop()?.replace(".png", "") ?? "";
}

function cardSerial(card: Element): string | null {
	const text = card
		.querySelector(".trd-box-val span[style]")
		?.textContent?.trim()
		.replace(/^#/, "");
	return text || null;
}

function inventoryCards(side: Side): HTMLElement[] {
	return [
		...document.querySelectorAll<HTMLElement>(
			`${SIDES[side].inventory} .trd-box`,
		),
	];
}

function selectedBoxes(side: Side): HTMLElement[] {
	return [
		...document.querySelectorAll<HTMLElement>(
			`${SIDES[side].selected} .trd-box`,
		),
	].filter((box) => box.querySelector("img"));
}

function selectedIds(side: Side): Set<number> {
	return new Set(
		selectedBoxes(side)
			.map((box) => Number(box.dataset.id))
			.filter((id) => Number.isFinite(id) && id > 0),
	);
}

function captureSide(side: Side): TradeTemplateItem[] {
	const items: TradeTemplateItem[] = [];
	for (const box of selectedBoxes(side)) {
		const image = box.querySelector("img")?.getAttribute("src") ?? "";
		if (!image.startsWith(CDN_PREFIX)) continue;
		items.push({ image, hash: cardHash(box) });
	}
	return items;
}

function captureBricks(side: Side): number {
	const { bricks } = SIDES[side];
	const container = document.getElementById(bricks);
	if (!container || container.classList.contains("d-none")) return 0;
	const text = document.getElementById(`${bricks}-value`)?.textContent ?? "";
	return Number(text.replace(/\D/g, "")) || 0;
}

function brickInput(): HTMLInputElement | null {
	return (
		[...document.querySelectorAll<HTMLInputElement>(".swal2-popup input")].find(
			(input) =>
				["number", "text"].includes(input.type) && input.offsetParent !== null,
		) ?? null
	);
}

async function pollFor<T>(find: () => T | null): Promise<T | null> {
	for (let attempt = 0; attempt < 40; attempt++) {
		const found = find();
		if (found) return found;
		await new Promise((resolve) => setTimeout(resolve, 50));
	}
	return null;
}

async function applyBricks(side: Side, amount: number): Promise<boolean> {
	if (captureBricks(side) === amount) return true;
	const button = document.getElementById(`${SIDES[side].bricks}-button`);
	if (!button || button.classList.contains("d-none")) return true;
	button.click();

	const input = await pollFor(brickInput);
	if (!input) return false;
	input.value = String(amount);
	input.dispatchEvent(new Event("input", { bubbles: true }));
	document.querySelector<HTMLButtonElement>(".swal2-confirm")?.click();

	return !!(await pollFor(() => (brickInput() ? null : true)));
}

function availableCopies(side: Side, hash: string): HTMLElement[] {
	return inventoryCards(side)
		.filter(
			(card) =>
				cardHash(card) === hash &&
				!card.classList.contains("is-nft") &&
				!card.classList.contains("is-nlf"),
		)
		.sort(
			(a, b) =>
				Number(cardSerial(a) ?? Infinity) - Number(cardSerial(b) ?? Infinity),
		);
}

function summarize(template: TradeTemplate): string {
	const side = (items: number, bricks = 0) => {
		const count = `${items} item${items === 1 ? "" : "s"}`;
		return bricks ? `${count} + ${bricks.toLocaleString()} bricks` : count;
	};
	return `${side(template.yours.length, template.yoursBricks)} for ${side(template.theirs.length, template.theirsBricks)}`;
}

function thumbnails(items: TradeTemplateItem[]): HTMLElement {
	const row = document.createElement("div");
	row.className = "d-flex gap-1 flex-wrap";
	for (const item of items) {
		if (!item.image.startsWith(CDN_PREFIX)) continue;
		const img = document.createElement("img");
		img.src = item.image;
		img.width = 32;
		img.height = 32;
		row.appendChild(img);
	}
	return row;
}

async function applyTemplate(template: TradeTemplate) {
	const groups = (["yours", "theirs"] as const).flatMap((side) =>
		(side === "yours" ? template.yours : template.theirs).map((item) => ({
			side,
			image: item.image,
			options: availableCopies(side, item.hash).map((card) => ({
				inventoryId: Number(card.dataset.id),
				serial: cardSerial(card),
			})),
		})),
	);

	const result = await sendMessage("pickTradeTemplateItems", groups);
	if (!result.ok || !result.data) return;

	const alreadySelected = {
		yours: selectedIds("yours"),
		theirs: selectedIds("theirs"),
	};
	const clicked = new Set<string>();

	result.data.forEach((inventoryId, index) => {
		if (!inventoryId) return;
		const { side } = groups[index];
		const key = `${side}:${inventoryId}`;
		if (clicked.has(key) || alreadySelected[side].has(inventoryId)) return;
		const card = inventoryCards(side).find(
			(candidate) => Number(candidate.dataset.id) === inventoryId,
		);
		if (!card) return;
		clicked.add(key);
		card.click();
	});

	for (const side of ["yours", "theirs"] as const) {
		const amount =
			side === "yours" ? template.yoursBricks : template.theirsBricks;
		if (amount && !(await applyBricks(side, amount))) return;
	}
}

export async function tradeTemplates() {
	const tabs = await waitFor(() => document.getElementById("inv-tabs"));
	const anchor = tabs.closest(".card");
	if (!anchor) return;

	const { limits } = await getConfig();
	const slotCount = limits.maxTradeTemplateSlots ?? 3;

	const card = document.createElement("div");
	card.className = "card mt-3";
	card.innerHTML = `<div class="card-header">Trade templates</div><div class="list-group list-group-flush"></div>`;
	const list = card.querySelector(".list-group") as HTMLElement;
	anchor.after(card);

	async function render() {
		const stored = await _tradeTemplates.getValue();
		list.replaceChildren();

		for (let slot = 0; slot < slotCount; slot++) {
			const template = stored[slot] ?? null;

			const row = document.createElement("div");
			row.className =
				"list-group-item d-flex align-items-center justify-content-between gap-2";

			const info = document.createElement("div");
			const title = document.createElement("div");
			title.className = "small fw-bold";
			title.textContent = template
				? `Slot ${slot + 1}: ${summarize(template)}`
				: `Slot ${slot + 1}: empty`;
			info.appendChild(title);
			if (template) {
				const preview = document.createElement("div");
				preview.className = "d-flex align-items-center gap-2 mt-1";
				preview.appendChild(thumbnails(template.yours));
				const arrow = document.createElement("i");
				arrow.className = "fad fa-arrow-right-arrow-left text-muted";
				preview.appendChild(arrow);
				preview.appendChild(thumbnails(template.theirs));
				info.appendChild(preview);
			}
			row.appendChild(info);

			const buttons = document.createElement("div");
			buttons.className = "d-flex gap-1 flex-shrink-0";

			const save = document.createElement("button");
			save.className = "btn btn-outline-primary btn-sm";
			save.textContent = "Save";
			save.title = "Save the current trade into this slot";
			save.addEventListener("click", async () => {
				const yours = captureSide("yours");
				const theirs = captureSide("theirs");
				if (!yours.length && !theirs.length) {
					save.textContent = "Add items first";
					setTimeout(() => {
						save.textContent = "Save";
					}, 1500);
					return;
				}
				const next = [...(await _tradeTemplates.getValue())];
				while (next.length < slotCount) next.push(null);
				next[slot] = {
					yours,
					theirs,
					yoursBricks: captureBricks("yours"),
					theirsBricks: captureBricks("theirs"),
				};
				await _tradeTemplates.setValue(next);
				render();
			});
			buttons.appendChild(save);

			if (template) {
				const load = document.createElement("button");
				load.className = "btn btn-primary btn-sm";
				load.textContent = "Load";
				load.addEventListener("click", () => applyTemplate(template));
				buttons.appendChild(load);

				const clear = document.createElement("button");
				clear.className = "btn btn-outline-danger btn-sm";
				clear.innerHTML = `<i class="fas fa-trash"></i>`;
				clear.title = "Clear this slot";
				clear.addEventListener("click", async () => {
					const next = [...(await _tradeTemplates.getValue())];
					next[slot] = null;
					await _tradeTemplates.setValue(next);
					render();
				});
				buttons.appendChild(clear);
			}

			row.appendChild(buttons);
			list.appendChild(row);
		}
	}

	await render();
}

function waitFor<T extends Element>(find: () => T | null): Promise<T> {
	return new Promise((resolve) => {
		const existing = find();
		if (existing) return resolve(existing);
		const observer = new MutationObserver(() => {
			const found = find();
			if (found) {
				observer.disconnect();
				resolve(found);
			}
		});
		observer.observe(document.body, { childList: true, subtree: true });
	});
}
