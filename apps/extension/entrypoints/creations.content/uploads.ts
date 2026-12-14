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

import { pageFetch } from "@/utils/pageFetch";
import { addPendingAssetApproval } from "@/utils/storage";
import { applyKilnDisclosureTitle, getUserDetails } from "@/utils/utilities";

function isPendingReview(card: HTMLElement): boolean {
	const title =
		card.getAttribute("data-bs-original-title") ??
		card.getAttribute("title") ??
		"";
	if (/pending review/i.test(title)) return true;

	return Array.from(card.querySelectorAll<HTMLElement>(".badge")).some(
		(badge) => /pending review/i.test(badge.textContent ?? ""),
	);
}

function extractAssetId(card: HTMLElement): number | null {
	const link = card.querySelector<HTMLAnchorElement>('a[href^="/store/"]');
	const match = link?.getAttribute("href")?.match(/^\/store\/(\d+)/);
	return match ? Number(match[1]) : null;
}

export async function trackPendingAssetApprovals(): Promise<void> {
	const user = await getUserDetails();
	if (!user) return;

	const cards = document.querySelectorAll<HTMLElement>(".card.mcard");

	for (const card of Array.from(cards)) {
		if (!isPendingReview(card)) continue;

		const assetId = extractAssetId(card);
		if (assetId === null) continue;

		await addPendingAssetApproval(assetId, user.userId);
	}
}

const PRIVATE_CHECKBOX_MARKER = "auto-private-assets";
const UPLOAD_MARKER_KEY = "kiln-auto-private-upload";
const UPLOAD_MARKER_TTL_MS = 5 * 60 * 1000;
const UPDATE_PATH = "/create/asset/update";

interface PrivateUpload {
	name: string;
	existingIds: number[];
	submittedAt: number;
}

function listAssetCards(): HTMLElement[] {
	return Array.from(document.querySelectorAll<HTMLElement>(".card.mcard"));
}

function rememberPrivateUpload(form: HTMLFormElement): void {
	const upload: PrivateUpload = {
		name: String(new FormData(form).get("name") ?? "").trim(),
		existingIds: listAssetCards()
			.map(extractAssetId)
			.filter((id) => id !== null),
		submittedAt: Date.now(),
	};
	sessionStorage.setItem(UPLOAD_MARKER_KEY, JSON.stringify(upload));
}

function readPrivateUpload(): PrivateUpload | null {
	try {
		const upload: PrivateUpload | null = JSON.parse(
			sessionStorage.getItem(UPLOAD_MARKER_KEY) ?? "null",
		);
		if (!upload?.name || !Array.isArray(upload.existingIds)) return null;
		return Date.now() - upload.submittedAt < UPLOAD_MARKER_TTL_MS
			? upload
			: null;
	} catch {
		return null;
	}
}

async function fetchAssetUpdateBody(assetId: number): Promise<FormData | null> {
	const page = await pageFetch(`/create/asset/${assetId}`);
	if (!page.ok) return null;

	const doc = new DOMParser().parseFromString(await page.text(), "text/html");
	const form = doc.querySelector<HTMLFormElement>(
		`form[action="${UPDATE_PATH}"]`,
	);
	return form ? new FormData(form) : null;
}

export async function privatizePendingUpload(): Promise<void> {
	const upload = readPrivateUpload();
	if (!upload) return;

	const candidateIds = new Set(
		listAssetCards()
			.filter(isPendingReview)
			.map(extractAssetId)
			.filter((id) => id !== null)
			.filter((id) => !upload.existingIds.includes(id)),
	);

	const matches: FormData[] = [];
	for (const assetId of candidateIds) {
		const body = await fetchAssetUpdateBody(assetId);
		if (!body) return;
		if (String(body.get("name") ?? "").trim() === upload.name) {
			matches.push(body);
		}
	}

	if (matches.length !== 1) return;

	const [body] = matches;
	body.set("isPrivate", "on");

	const response = await pageFetch(UPDATE_PATH, { method: "POST", body });
	if (!response.ok) return;

	sessionStorage.removeItem(UPLOAD_MARKER_KEY);
	window.location.reload();
}

export function addPrivateCheckboxToUploadForm(
	privateByDefault: boolean,
	showDisclosures: boolean,
): void {
	const forms = document.querySelectorAll<HTMLFormElement>(
		'form[action^="/create"]',
	);

	for (const form of forms) {
		if (form.querySelector(`[data-kiln="${PRIVATE_CHECKBOX_MARKER}"]`))
			continue;
		if (!form.querySelector('input[type="file"]')) continue;

		const wrapper = document.createElement("label");
		wrapper.classList.add("form-check", "form-switch", "mb-2");
		wrapper.dataset.kiln = PRIVATE_CHECKBOX_MARKER;

		const checkbox = document.createElement("input");
		checkbox.type = "checkbox";
		checkbox.classList.add("form-check-input");
		checkbox.checked = privateByDefault;

		const label = document.createElement("span");
		label.classList.add("form-check-label");
		label.textContent = "Private asset?";

		form.addEventListener("submit", () => {
			if (checkbox.checked) {
				rememberPrivateUpload(form);
			} else {
				sessionStorage.removeItem(UPLOAD_MARKER_KEY);
			}
		});

		wrapper.append(checkbox, label);
		applyKilnDisclosureTitle(wrapper, showDisclosures, "Private asset");

		const submitButton = form.querySelector<HTMLButtonElement>(
			'button[type="submit"]',
		);
		const submitGroup = submitButton?.closest(".form-group");

		if (submitGroup) {
			submitGroup.insertAdjacentElement("beforebegin", wrapper);
		} else if (submitButton) {
			submitButton.insertAdjacentElement("beforebegin", wrapper);
		} else {
			form.appendChild(wrapper);
		}
	}
}
