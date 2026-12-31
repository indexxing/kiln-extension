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
import { applyKilnDisclosureTitle } from "@/utils/utilities";

const FILE_EXTENSIONS: Record<string, string> = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/gif": "gif",
	"image/webp": "webp",
	"image/bmp": "bmp",
};

function assetIdOf(card: Element): number | null {
	const match = card
		.querySelector('a[href^="/store/"]')
		?.getAttribute("href")
		?.match(/^\/store\/(\d+)/);
	return match ? Number(match[1]) : null;
}

function fileNameOf(name: string, id: number, type: string): string {
	const base = name
		.replace(/\.(png|jpe?g|gif|webp|bmp)$/i, "")
		.replace(/[\\/:*?"<>|\p{Cc}]+/gu, "_")
		.replace(/^\.+/, "")
		.trim();
	return `${base || id}.${FILE_EXTENSIONS[type] ?? "png"}`;
}

async function downloadImage(id: number, name: string) {
	const result = await sendMessage("getImageDownloadUrl", id);
	if (!result.ok) throw new Error(result.message);
	const { success, url: source } = result.data;
	if (!success || !source) throw new Error("Image is unavailable");

	const response = await fetch(source);
	if (!response.ok)
		throw new Error(`Image request failed (${response.status})`);
	const blob = await response.blob();

	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = fileNameOf(name, id, blob.type);
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function downloadWithStatus(
	indicator: HTMLElement,
	id: number,
	name: string,
) {
	if (indicator.dataset.kilnBusy) return;
	indicator.dataset.kilnBusy = "true";
	const original = indicator.innerHTML;
	indicator.innerHTML =
		'<span class="spinner-border spinner-border-sm"></span>';
	try {
		await downloadImage(id, name);
		indicator.innerHTML = original;
	} catch (error) {
		console.error("[Kiln] Image download failed:", error);
		indicator.innerHTML =
			'<i class="fas fa-exclamation-triangle text-warning"></i>';
		setTimeout(() => {
			indicator.innerHTML = original;
		}, 3000);
	} finally {
		delete indicator.dataset.kilnBusy;
	}
}

export function createImageDownloads(showDisclosures: boolean) {
	for (const card of document.querySelectorAll(".card.mcard.card-decal")) {
		const id = assetIdOf(card);
		const menu = card.querySelector(".dropdown-menu");
		const toggle = card.querySelector<HTMLElement>(
			'[data-bs-toggle="dropdown"]',
		);
		if (!id || !menu || !toggle) continue;

		const name =
			card.querySelector('h6 a[href^="/store/"]')?.textContent?.trim() ?? "";
		const item = document.createElement("button");
		item.type = "button";
		item.className = "dropdown-item";
		item.innerHTML = '<i class="fad fa-download"></i> Download';
		applyKilnDisclosureTitle(item, showDisclosures, "Download image");
		item.addEventListener("click", () => downloadWithStatus(toggle, id, name));
		menu.appendChild(item);
	}
}

export function libraryImageDownloads(showDisclosures: boolean) {
	const grid = document.getElementById("assets");
	if (!grid) return;

	const attachButton = (card: Element) => {
		if (
			document
				.querySelector("#categories .active")
				?.getAttribute("data-category") !== "decal"
		)
			return;

		const wrapper = card.firstElementChild as HTMLElement | null;
		const id = assetIdOf(card);
		if (!wrapper || !id || wrapper.querySelector("[data-kiln-download]"))
			return;

		const name = card.querySelector("h6")?.textContent?.trim() ?? "";
		const button = document.createElement("button");
		button.type = "button";
		button.dataset.kilnDownload = "true";
		button.className =
			"btn btn-primary btn-sm position-absolute top-0 end-0 m-1";
		button.innerHTML = '<i class="fas fa-download"></i>';
		applyKilnDisclosureTitle(button, showDisclosures, "Download image");
		button.addEventListener("click", () =>
			downloadWithStatus(button, id, name),
		);
		wrapper.classList.add("position-relative");
		wrapper.appendChild(button);
	};

	new MutationObserver((records) => {
		for (const record of records) {
			for (const node of record.addedNodes) {
				if (node instanceof HTMLDivElement) attachButton(node);
			}
		}
	}).observe(grid, { childList: true });

	for (const card of grid.children) attachButton(card);
}
