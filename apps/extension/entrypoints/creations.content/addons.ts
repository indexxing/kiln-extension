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
import errorIcon from "@/assets/error.svg";
import { endpoints } from "@/utils/endpoints";
import { sendMessage } from "@/utils/messaging";
import {
	createKilnDisclosureBadge,
	getConfig,
	openVerificationModal,
} from "@/utils/utilities";

type LibraryAddon = Extension.AddonLibraryApi["data"][number];
type AddonCapability = LibraryAddon["capabilities"][number];
type MyAddon = Extension.MyAddonsApi["data"]["items"][number];

const ADDON_CATEGORY = "addon";
const SEARCH_DEBOUNCE_MS = 250;
const NO_SESSION_MESSAGE =
	"Link your Kiln account in Settings → Kiln → Sync to do this.";
const DEFAULT_DISCLAIMER =
	"Addons are third-party code made by community members. Kiln scans and reviews each version, but can't guarantee an addon is safe. You are responsible for what you install.";

const CAPABILITY_ICONS: Record<string, string> = {
	http: "fa-globe",
	io_read: "fa-folder-open",
	io_write: "fa-file-pen",
	insert: "fa-cube",
	datastore: "fa-database",
	history: "fa-pen-ruler",
	selection: "fa-arrow-pointer",
	creator_ui: "fa-toolbox",
};

const REPORT_CATEGORIES: { value: ReportCategory; label: string }[] = [
	{ value: "malicious", label: "Malicious or unsafe" },
	{ value: "stolen", label: "Stolen or re-uploaded" },
	{ value: "broken", label: "Broken or misleading" },
	{ value: "inappropriate", label: "Inappropriate content" },
	{ value: "other", label: "Something else" },
];

type ReportCategory =
	| "malicious"
	| "stolen"
	| "broken"
	| "inappropriate"
	| "other";

type Attributes = Record<string, string | boolean | undefined>;

function el<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	attributes: Attributes = {},
	...children: (Node | string | null | undefined)[]
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	for (const [key, value] of Object.entries(attributes)) {
		if (value === undefined || value === false) continue;
		node.setAttribute(key, value === true ? "" : value);
	}
	for (const child of children) if (child != null) node.append(child);
	return node;
}

function icon(classes: string): HTMLElement {
	return el("i", { class: classes });
}

function capabilityClass(capability: AddonCapability): string {
	if (capability.risk === "high") return "text-warning";
	return "text-muted";
}

function capabilityIcon(capability: AddonCapability): HTMLElement {
	return icon(
		`fas ${CAPABILITY_ICONS[capability.id] ?? "fa-puzzle-piece"} fa-fw`,
	);
}

function capabilityBadges(capabilities: AddonCapability[]): HTMLElement {
	const row = el("div", {
		class: "d-flex flex-wrap gap-1 mt-1",
		style: "font-size: 0.75rem;",
	});
	for (const capability of capabilities) {
		const badge = el(
			"span",
			{
				class: capabilityClass(capability),
				title: capability.label,
				"aria-label": capability.label,
			},
			capabilityIcon(capability),
		);
		row.append(badge);
	}
	return row;
}

function thumbnailTile(addon: LibraryAddon): HTMLElement {
	if (!addon.thumbnailUrl)
		return el("div", { class: "kiln-addon-tile" }, icon("fas fa-puzzle-piece"));
	return el(
		"div",
		{ class: "kiln-addon-tile has-image" },
		el("img", { src: addon.thumbnailUrl, alt: "", loading: "lazy" }),
	);
}

function authorName(addon: LibraryAddon): string {
	return addon.username ?? `User ${addon.userId}`;
}

function formatDate(value: string | null): string {
	if (!value) return "Unknown";
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleDateString();
}

function injectLibraryStyles() {
	if (document.getElementById("kiln-addon-library-css")) return;
	const style = el("style", { id: "kiln-addon-library-css" });
	style.textContent = `
		#assets[data-kiln-addon-library] > :not([data-kiln-addon]) {
			display: none !important;
		}
		.kiln-addon-tile {
			width: 100%;
			aspect-ratio: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 3rem;
			opacity: 0.6;
			border-radius: 0.75rem;
			overflow: hidden;
		}
		.kiln-addon-tile img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			border-radius: inherit;
		}
		.kiln-addon-tile.has-image {
			opacity: 1;
		}
		.kiln-addon-modal-thumb {
			width: 96px;
			height: 96px;
			flex-shrink: 0;
			object-fit: cover;
			border-radius: 0.75rem;
		}
		.kiln-addon-modal-thumb.placeholder {
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 2.25rem;
			background: rgba(255, 255, 255, 0.06);
			opacity: 0.7;
		}
		.kiln-addon-body {
			flex: 1 1 auto;
			min-height: 0;
			overflow-y: auto;
			display: flex;
			flex-direction: column;
			gap: 1.25rem;
			padding: 1.5rem;
		}
		.kiln-addon-hero {
			display: flex;
			align-items: flex-start;
			gap: 1rem;
		}
		.kiln-addon-hero-text {
			flex: 1;
			min-width: 0;
		}
		.kiln-addon-chip {
			display: inline-flex;
			align-items: center;
			gap: 0.25rem;
			padding: 0.2rem 0.6rem;
			font-size: 0.75rem;
			border-radius: 999px;
			background: rgba(255, 255, 255, 0.08);
		}
		.kiln-addon-changelog {
			padding: 0.75rem 1rem;
			font-size: 0.875rem;
			border-left: 3px solid var(--bs-primary, #3b82f6);
			border-radius: 0.25rem;
			background: rgba(255, 255, 255, 0.04);
		}
		.kiln-addon-heading {
			margin-bottom: 0.5rem;
			font-size: 0.75rem;
			font-weight: 600;
			letter-spacing: 0.05em;
			text-transform: uppercase;
			opacity: 0.6;
		}
		.kiln-addon-caps {
			display: flex;
			flex-direction: column;
			gap: 0.5rem;
		}
		.kiln-addon-cap {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			padding: 0.6rem 0.75rem;
			border-radius: 0.6rem;
			background: rgba(255, 255, 255, 0.05);
		}
		.kiln-addon-cap.high {
			background: rgba(255, 193, 7, 0.1);
		}
		.kiln-addon-cap-icon {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 2rem;
			height: 2rem;
			flex-shrink: 0;
			border-radius: 0.5rem;
			background: rgba(255, 255, 255, 0.08);
		}
		.kiln-addon-cap.high .kiln-addon-cap-icon {
			color: var(--bs-warning, #ffc107);
			background: rgba(255, 193, 7, 0.15);
		}
		.kiln-addon-details summary {
			cursor: pointer;
			font-size: 0.8rem;
			opacity: 0.7;
		}
		.kiln-addon-tech {
			display: flex;
			flex-direction: column;
			gap: 0.5rem;
			margin-top: 0.5rem;
			font-size: 0.75rem;
			word-break: break-all;
		}
		.kiln-addon-notice {
			display: flex;
			gap: 0.6rem;
			padding: 0.6rem 0.75rem;
			font-size: 0.8rem;
			border-radius: 0.6rem;
			background: rgba(255, 255, 255, 0.05);
		}
		.kiln-addon-notice > i {
			margin-top: 0.15rem;
		}
		.kiln-addon-footer {
			flex: 0 0 auto;
			display: flex;
			flex-direction: column;
			gap: 0.75rem;
			padding: 1rem 1.5rem;
			border-top: 1px solid rgba(255, 255, 255, 0.1);
		}
		.kiln-addon-modal {
			position: fixed;
			inset: 0;
			z-index: 2147483000;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 16px;
			background: rgba(0, 0, 0, 0.65);
		}
		.kiln-addon-modal > .card {
			width: 100%;
			max-width: 560px;
			max-height: 100%;
			display: flex;
			flex-direction: column;
			overflow: hidden;
			margin: 0;
		}
	`;
	document.head.append(style);
}

function openAddonModal(
	addon: LibraryAddon,
	disclaimer: string,
	userId: number,
) {
	const reportStatus = el("div", { class: "small mt-2" });
	const reportCategory = el(
		"select",
		{ class: "form-select form-select-sm mb-2", "aria-label": "Report reason" },
		...REPORT_CATEGORIES.map(({ value, label }) =>
			el("option", { value }, label),
		),
	);
	const reportDetails = el("textarea", {
		class: "form-control form-control-sm mb-2",
		rows: "3",
		maxlength: "500",
		placeholder: "What is wrong with the addon?",
		required: true,
		"aria-label": "Report details",
	});
	const reportSubmit = el(
		"button",
		{ type: "submit", class: "btn btn-danger btn-sm" },
		"Send report",
	);
	const reportForm = el(
		"form",
		{ class: "d-none" },
		reportCategory,
		reportDetails,
		reportSubmit,
		reportStatus,
	);
	reportForm.addEventListener("submit", async (event) => {
		event.preventDefault();
		const details = reportDetails.value.trim();
		if (!details) {
			reportStatus.className = "small mt-2 text-danger";
			reportStatus.textContent = "Tell us what is wrong with the addon.";
			return;
		}
		reportSubmit.disabled = true;
		reportStatus.className = "small mt-2 text-muted";
		reportStatus.textContent = "Sending…";
		const result = await sendMessage("reportAddon", {
			userId,
			id: addon.id,
			category: reportCategory.value as ReportCategory,
			details,
		});
		if (result.ok) {
			reportStatus.className = "small mt-2 text-success";
			reportStatus.textContent = "Thanks. Your report was sent for review.";
			return;
		}
		reportSubmit.disabled = false;
		reportStatus.className = "small mt-2 text-danger";
		reportStatus.textContent =
			result.code === "NO_SESSION" ? NO_SESSION_MESSAGE : result.message;
	});

	const reportToggle = el(
		"button",
		{ type: "button", class: "btn btn-outline-danger btn-sm" },
		icon("fas fa-flag me-1"),
		"Report",
	);
	reportToggle.addEventListener("click", () =>
		reportForm.classList.toggle("d-none"),
	);

	const accept = el("input", {
		type: "checkbox",
		class: "form-check-input",
		id: "kiln-addon-accept",
	});
	const download = el(
		"a",
		{
			class: "btn btn-primary btn-sm disabled",
			"aria-disabled": "true",
			href: `${endpoints.extension}addons/${encodeURIComponent(addon.id)}/download`,
			rel: "noopener",
		},
		icon("fas fa-download me-1"),
		"Download .ptaddon",
	);
	accept.addEventListener("change", () => {
		download.classList.toggle("disabled", !accept.checked);
		download.setAttribute("aria-disabled", String(!accept.checked));
	});
	download.addEventListener("click", (event) => {
		if (!accept.checked) event.preventDefault();
	});

	const capabilityList = el(
		"ul",
		{ class: "kiln-addon-caps list-unstyled mb-0" },
		...addon.capabilities.map((capability) =>
			el(
				"li",
				{
					class: `kiln-addon-cap${capability.risk === "high" ? " high" : ""}`,
				},
				el(
					"span",
					{ class: "kiln-addon-cap-icon" },
					capabilityIcon(capability),
				),
				el(
					"div",
					{},
					el("div", { class: "fw-semibold" }, capability.label),
					el("small", { class: "text-muted" }, capability.description),
				),
			),
		),
	);

	const closeButton = el("button", {
		type: "button",
		class: "btn-close btn-close-white flex-shrink-0",
		"aria-label": "Close",
	});

	const chip = (iconClasses: string, text: string) =>
		el("span", { class: "kiln-addon-chip" }, icon(iconClasses), text);

	const thumb = addon.thumbnailUrl
		? el("img", {
				src: addon.thumbnailUrl,
				alt: "",
				class: "kiln-addon-modal-thumb",
			})
		: el(
				"div",
				{ class: "kiln-addon-modal-thumb placeholder" },
				icon("fas fa-puzzle-piece"),
			);

	const hero = el(
		"div",
		{ class: "kiln-addon-hero" },
		thumb,
		el(
			"div",
			{ class: "kiln-addon-hero-text" },
			el("h4", { class: "mb-1 text-break" }, addon.name),
			el(
				"div",
				{ class: "text-muted small mb-2" },
				"by ",
				el(
					"a",
					{ href: `/users/${addon.userId}`, class: "text-reset fw-semibold" },
					authorName(addon),
				),
			),
			el(
				"div",
				{ class: "d-flex flex-wrap gap-2" },
				chip("fas fa-tag fa-fw", `v${addon.version}`),
				chip(
					"fas fa-download fa-fw",
					`${addon.downloads} download${addon.downloads === 1 ? "" : "s"}`,
				),
				chip("fas fa-circle-check fa-fw", formatDate(addon.reviewedAt)),
			),
		),
		closeButton,
	);

	const section = (heading: string, ...children: (Node | null)[]) =>
		el(
			"div",
			{ class: "kiln-addon-section" },
			el("div", { class: "kiln-addon-heading" }, heading),
			...children,
		);

	const technical = el(
		"details",
		{ class: "kiln-addon-details" },
		el("summary", {}, "Technical details"),
		el(
			"div",
			{ class: "kiln-addon-tech" },
			addon.domains.length > 0
				? el(
						"div",
						{},
						el("div", { class: "text-muted" }, "Websites in its code"),
						el("div", {}, addon.domains.join(", ")),
					)
				: null,
			el(
				"div",
				{},
				el("div", { class: "text-muted" }, "Addon ID"),
				el("div", {}, addon.identifier),
			),
			el(
				"div",
				{},
				el("div", { class: "text-muted" }, "SHA-256"),
				el("div", {}, addon.sha256),
			),
		),
	);

	const card = el(
		"div",
		{ class: "card mcard" },
		el(
			"div",
			{ class: "kiln-addon-body" },
			hero,
			el(
				"p",
				{ class: "mb-0", style: "white-space: pre-wrap;" },
				addon.description,
			),
			addon.changelog
				? el(
						"div",
						{ class: "kiln-addon-changelog" },
						el("strong", {}, `What's new in v${addon.version}`),
						el("div", { style: "white-space: pre-wrap;" }, addon.changelog),
					)
				: null,
			section(
				"Permissions",
				addon.capabilities.length > 0
					? capabilityList
					: el(
							"p",
							{ class: "small text-muted mb-0" },
							"The scan didn't find any sensitive API use.",
						),
			),
			technical,
			reportForm,
		),
		el(
			"div",
			{ class: "kiln-addon-footer" },
			el(
				"div",
				{ class: "kiln-addon-notice", role: "note" },
				icon("fas fa-triangle-exclamation text-warning"),
				disclaimer,
			),
			el(
				"div",
				{ class: "form-check" },
				accept,
				el(
					"label",
					{ class: "form-check-label small", for: "kiln-addon-accept" },
					"I understand, and I'm responsible for what I install.",
				),
			),
			el("div", { class: "d-flex gap-2 flex-wrap" }, download, reportToggle),
		),
	);

	const overlay = el(
		"div",
		{
			class: "kiln-addon-modal",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": addon.name,
		},
		card,
	);

	const close = () => {
		overlay.remove();
		document.removeEventListener("keydown", onKeydown);
	};
	const onKeydown = (event: KeyboardEvent) => {
		if (event.key === "Escape") close();
	};
	closeButton.addEventListener("click", close);
	overlay.addEventListener("click", (event) => {
		if (event.target === overlay) close();
	});
	document.addEventListener("keydown", onKeydown);

	document.body.append(overlay);
	closeButton.focus();
}

export function addonLibrary(userId: number, showDisclosures: boolean) {
	let active = false;
	let page = 1;
	let totalPages = 1;
	let requestToken = 0;
	let searchTimer: ReturnType<typeof setTimeout> | null = null;
	let lastCards: HTMLElement[] = [];
	let disclaimer = DEFAULT_DISCLAIMER;
	let banner: HTMLElement | null = null;

	const getGrid = () => document.getElementById("assets");
	const getPagination = () => document.getElementById("pagination");
	const getAddonTab = () =>
		document.querySelector<HTMLElement>(
			`#categories [data-category="${ADDON_CATEGORY}"]`,
		);
	const isAddonTabActive = () => !!getAddonTab()?.classList.contains("active");
	const getSearch = () =>
		document.querySelector<HTMLInputElement>("#search-input")?.value.trim() ??
		"";

	const buildCard = (addon: LibraryAddon): HTMLElement => {
		const link = el(
			"a",
			{ class: "text-reset", href: `#kiln-addon-${addon.id}` },
			el(
				"div",
				{ class: "card mb-2" },
				el(
					"div",
					{ class: "p-2", style: "width: 128px; max-width: 100%;" },
					thumbnailTile(addon),
				),
			),
			el("h6", { class: "text-truncate mb-0" }, addon.name),
		);
		link.addEventListener("click", (event) => {
			event.preventDefault();
			openAddonModal(addon, disclaimer, userId);
		});

		return el(
			"div",
			{ class: "col-auto mb-3 itemCardCont", "data-kiln-addon": "card" },
			el(
				"div",
				{},
				link,
				el(
					"small",
					{ class: "text-muted d-block text-truncate" },
					"by ",
					el(
						"a",
						{ href: `/users/${addon.userId}`, class: "text-reset" },
						authorName(addon),
					),
				),
				capabilityBadges(addon.capabilities),
			),
		);
	};

	const buildMessage = (message: string, withLink = false): HTMLElement =>
		el(
			"div",
			{ class: "col-12", "data-kiln-addon": "message" },
			el(
				"div",
				{ class: "card mcard p-5 text-center text-muted" },
				el("h6", { class: "mb-0" }, message),
				withLink
					? el(
							"a",
							{ href: "/create/addon", class: "small mt-2" },
							"Publish your addon",
						)
					: null,
			),
		);

	const setDisabled = (id: string, disabled: boolean) => {
		document.getElementById(id)?.classList.toggle("disabled", disabled);
	};

	const syncPagination = () => {
		const pagination = getPagination();
		if (!pagination) return;
		const hidden = totalPages <= 1;
		if (pagination.classList.contains("d-none") !== hidden)
			pagination.classList.toggle("d-none", hidden);

		const current = document.getElementById("pagination-current");
		if (current && current.textContent !== String(page))
			current.textContent = String(page);
		setDisabled("pagination-first", page <= 1);
		setDisabled("pagination-prev", page <= 1);
		setDisabled("pagination-next", page >= totalPages);
		setDisabled("pagination-last", page >= totalPages);
	};

	const showCards = () => {
		getGrid()?.replaceChildren(...lastCards);
		syncPagination();
	};

	const load = async (target: number) => {
		const token = ++requestToken;
		const result = await sendMessage("getLibraryAddons", {
			page: target,
			search: getSearch(),
		});
		if (token !== requestToken || !active) return;

		if (!result.ok) {
			page = 1;
			totalPages = 1;
			lastCards = [
				buildMessage(
					"The Kiln addon library couldn't be loaded. Try again later.",
				),
			];
			showCards();
			return;
		}

		const { data, meta } = result.data;
		page = meta.currentPage;
		totalPages = meta.totalPages;
		disclaimer = meta.disclaimer;
		lastCards =
			data.length > 0
				? data.map(buildCard)
				: [
						buildMessage(
							getSearch()
								? "No addons matched your search."
								: "No addons have been published to the Kiln library yet.",
							!getSearch(),
						),
					];
		showCards();
	};

	const buildBanner = (): HTMLElement => {
		const notice = el(
			"div",
			{ class: "alert alert-info small mb-3", role: "note" },
			icon("fas fa-puzzle-piece me-1"),
			"You're browsing Kiln's community library of 2.0 creator addons. Polytoria doesn't have an official one, so these aren't made or reviewed by Polytoria.",
		);
		if (showDisclosures) notice.append(" ", createKilnDisclosureBadge());
		return notice;
	};

	const activate = () => {
		const grid = getGrid();
		if (active || !grid) return;
		active = true;
		page = 1;
		totalPages = 1;
		grid.dataset.kilnAddonLibrary = "true";
		banner = buildBanner();
		grid.before(banner);
		lastCards = [buildMessage("Loading addons…")];
		showCards();
		load(1);
	};

	const deactivate = () => {
		if (!active) return;
		active = false;
		requestToken++;
		const grid = getGrid();
		if (grid) {
			delete grid.dataset.kilnAddonLibrary;
			for (const child of grid.querySelectorAll("[data-kiln-addon]"))
				child.remove();
		}
		banner?.remove();
		banner = null;
	};

	const sync = () => (isAddonTabActive() ? activate() : deactivate());

	const pageForButton = (id: string): number | null => {
		if (id === "pagination-first") return 1;
		if (id === "pagination-prev") return Math.max(1, page - 1);
		if (id === "pagination-next") return Math.min(totalPages, page + 1);
		if (id === "pagination-last") return totalPages;
		return null;
	};

	const interceptPagination = () => {
		document.addEventListener(
			"click",
			(event) => {
				const target = event.target as HTMLElement;
				if (target.closest?.(`[data-category="${ADDON_CATEGORY}"]`)) {
					const grid = getGrid();
					if (grid) grid.dataset.kilnAddonLibrary = "true";
					return;
				}
				if (!active) return;

				const item = target.closest?.<HTMLElement>("#pagination .page-item");
				if (!item) return;
				const next = pageForButton(item.id);
				if (next === null) return;

				event.preventDefault();
				event.stopImmediatePropagation();
				if (!item.classList.contains("disabled")) load(next);
			},
			true,
		);

		document.addEventListener(
			"keydown",
			(event) => {
				if (!active || event.key !== "Enter") return;
				const input = event.target as HTMLInputElement;
				if (!input.classList?.contains("kiln-page-jump-input")) return;

				event.preventDefault();
				event.stopImmediatePropagation();
				const target = Number.parseInt(input.value, 10);
				if (Number.isFinite(target) && target >= 1)
					load(Math.min(target, totalPages));
				input.blur();
			},
			true,
		);
	};

	const attach = () => {
		const categories = document.getElementById("categories");
		const grid = getGrid();
		if (!categories || !grid) return;

		injectLibraryStyles();
		interceptPagination();

		new MutationObserver(sync).observe(categories, {
			attributes: true,
			attributeFilter: ["class"],
			subtree: true,
		});

		new MutationObserver(() => {
			if (!active) return;
			const overwritten = [...grid.children].some(
				(child) => !(child as HTMLElement).dataset.kilnAddon,
			);
			if (overwritten || grid.children.length === 0) showCards();
		}).observe(grid, { childList: true });

		const pagination = getPagination();
		if (pagination)
			new MutationObserver(() => {
				if (active) syncPagination();
			}).observe(pagination, {
				attributes: true,
				attributeFilter: ["class"],
			});

		document.getElementById("search-input")?.addEventListener("input", () => {
			if (!active) return;
			if (searchTimer) clearTimeout(searchTimer);
			searchTimer = setTimeout(() => load(1), SEARCH_DEBOUNCE_MS);
		});

		sync();
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", attach);
	} else {
		attach();
	}
}

function formatBytes(bytes: number): string {
	return bytes >= 1024 * 1024
		? `${+(bytes / (1024 * 1024)).toFixed(1)} MB`
		: `${Math.round(bytes / 1024)} KB`;
}

function readAsBase64(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(reader.error);
		reader.onload = () => {
			const url = String(reader.result ?? "");
			resolve(url.slice(url.indexOf(",") + 1));
		};
		reader.readAsDataURL(file);
	});
}

function statusBadge(addon: MyAddon): HTMLElement {
	const badge = (classes: string, text: string) =>
		el("span", { class: `badge ${classes}` }, text);

	if (addon.status === "removed") return badge("bg-danger", "Removed");
	if (addon.latestStatus === "pending")
		return badge("bg-warning text-dark", "Pending review");
	if (addon.latestStatus === "declined") return badge("bg-danger", "Declined");
	return addon.listed
		? badge("bg-success", "Live")
		: badge("bg-secondary", "Not listed");
}

export async function addonPublisher(userId: number, showDisclosures: boolean) {
	const heading = [...document.querySelectorAll(".col-lg-10 h4")].find(
		(node) => node.textContent?.trim() === "Your Addons",
	);
	const headingRow = heading?.closest(".row");
	if (!headingRow) return;

	const emptyState = document.querySelector(
		".col-lg-10 .card.mcard .fa-question-circle",
	);
	if (emptyState) {
		headingRow.classList.add("d-none");
		emptyState.closest(".card")?.classList.add("d-none");
	}

	const config = await getConfig().catch(() => null);
	const fallbackLimit = config?.limits.maxPublishedAddons ?? 5;

	const status = el("div", { class: "small mt-2", role: "status" });
	const setStatus = (message: string, tone: "muted" | "success" | "danger") => {
		status.className = `small mt-2 text-${tone}`;
		status.textContent = message;
	};

	const fileInput = el("input", {
		type: "file",
		class: "form-control",
		id: "kiln-addon-file",
		accept: ".ptaddon",
		required: true,
	});
	const thumbnailLimit = config?.limits.maxAddonThumbnailBytes ?? 524288;
	const packageLimit = config?.limits.maxAddonPackageBytes ?? 5242880;
	const thumbnailInput = el("input", {
		type: "file",
		class: "form-control",
		id: "kiln-addon-thumbnail",
		accept: "image/png,image/jpeg,image/gif,image/webp",
	});
	const nameInput = el("input", {
		type: "text",
		class: "form-control",
		id: "kiln-addon-name",
		maxlength: "64",
		required: true,
	});
	const descriptionInput = el("textarea", {
		class: "form-control",
		id: "kiln-addon-description",
		rows: "4",
		maxlength: "2000",
		required: true,
		placeholder: "What does your addon do, and why does it need its access?",
	});
	const changelogInput = el("input", {
		type: "text",
		class: "form-control",
		id: "kiln-addon-changelog",
		maxlength: "1000",
		placeholder: "Only needed for updates",
	});
	const ownership = el("input", {
		type: "checkbox",
		class: "form-check-input",
		id: "kiln-addon-ownership",
		required: true,
	});
	const submit = el(
		"button",
		{ type: "submit", class: "btn btn-primary" },
		icon("fas fa-upload me-1"),
		"Submit for Review",
	);
	const usage = el("div", { class: "small text-muted mb-3" });
	const ineligible = el("div", {
		class: "alert alert-warning small d-none",
		role: "alert",
	});

	const field = (id: string, label: string, control: HTMLElement) =>
		el(
			"div",
			{ class: "mb-3" },
			el("label", { class: "form-label", for: id }, label),
			control,
		);

	const form = el(
		"form",
		{},
		ineligible,
		usage,
		field(
			"kiln-addon-file",
			`Addon file (.ptaddon, up to ${formatBytes(packageLimit)})`,
			fileInput,
		),
		field("kiln-addon-name", "Name", nameInput),
		field(
			"kiln-addon-thumbnail",
			`Thumbnail (optional, PNG, JPEG, GIF or WebP, up to ${formatBytes(thumbnailLimit)})`,
			thumbnailInput,
		),
		field("kiln-addon-description", "Description", descriptionInput),
		field("kiln-addon-changelog", "What's new (optional)", changelogInput),
		el(
			"div",
			{ class: "form-check mb-3" },
			ownership,
			el(
				"label",
				{ class: "form-check-label small", for: "kiln-addon-ownership" },
				"I made this addon or have permission to publish it. It does nothing harmful or hidden.",
			),
		),
		submit,
		status,
	);

	const title = el(
		"h5",
		{ class: "mb-2" },
		icon("fas fa-puzzle-piece me-1"),
		"Publish to the Kiln Addon Library",
	);
	if (showDisclosures) title.append(" ", createKilnDisclosureBadge());

	const listBody = el("div", {});
	const verifyBtn = el(
		"button",
		{ class: "btn btn-dark", type: "button" },
		"Verify Account",
	);
	verifyBtn.addEventListener("click", () => openVerificationModal());
	const unlinked = el(
		"div",
		{ class: "card mcard align-items-center text-center p-3 mt-3 mb-0 d-none" },
		el("img", { src: errorIcon, width: "100", height: "100" }),
		el(
			"p",
			{ class: "text-muted mb-2" },
			"Verify your account with Kiln to publish addons to the library!",
		),
		verifyBtn,
	);
	const intro = el(
		"p",
		{ class: "small text-muted mb-1" },
		"Polytoria doesn't have an official addon library, so I decided to add one to Kiln! Any published addons only appear for people using Kiln.",
	);
	const yourAddonsHeading = el(
		"h4",
		{ class: "mx-4 m-lg-0 pb-lg-2 text-center text-lg-start" },
		"Your Kiln Addons",
	);
	const panel = el(
		"div",
		{ id: "kiln-addon-publisher" },
		el("div", { class: "card mcard p-4 mb-4" }, title, intro, form, unlinked),
		yourAddonsHeading,
		listBody,
	);
	headingRow.before(panel);

	const setFormEnabled = (enabled: boolean) => {
		for (const control of form.querySelectorAll<
			HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement
		>("input, textarea, button"))
			control.disabled = !enabled;
	};

	const buildEditor = (
		addon: MyAddon,
		live: NonNullable<MyAddon["live"]>,
	): HTMLElement => {
		const name = el("input", {
			type: "text",
			class: "form-control",
			maxlength: "64",
			required: true,
		});
		name.value = live.name;
		const description = el("textarea", {
			class: "form-control",
			rows: "4",
			maxlength: "2000",
			required: true,
		});
		description.value = live.description;
		const thumbnail = el("input", {
			type: "file",
			class: "form-control",
			accept: "image/png,image/jpeg,image/gif,image/webp",
		});
		const removeThumbnail = el("input", {
			type: "checkbox",
			class: "form-check-input",
		});
		const save = el(
			"button",
			{ type: "submit", class: "btn btn-primary btn-sm" },
			"Save changes",
		);
		const cancel = el(
			"button",
			{ type: "button", class: "btn btn-outline-secondary btn-sm" },
			"Cancel",
		);
		const message = el("div", { class: "small", role: "status" });

		const group = (label: string, control: HTMLElement) =>
			el(
				"div",
				{ class: "mb-2" },
				el("label", { class: "form-label small mb-1" }, label),
				control,
			);

		const form = el(
			"form",
			{ class: "d-none mt-3 pt-3 border-top" },
			el(
				"p",
				{ class: "small text-muted mb-2" },
				"Changes to a live addon apply right away. To change its code, upload a new version instead.",
			),
			group("Name", name),
			group("Description", description),
			group(
				`Thumbnail (optional, up to ${formatBytes(thumbnailLimit)})`,
				thumbnail,
			),
			live.thumbnailUrl
				? el(
						"div",
						{ class: "form-check mb-2" },
						removeThumbnail,
						el(
							"label",
							{ class: "form-check-label small" },
							"Remove the current thumbnail",
						),
					)
				: null,
			el(
				"div",
				{ class: "d-flex gap-2 align-items-center" },
				save,
				cancel,
				message,
			),
		);

		cancel.addEventListener("click", () => form.classList.add("d-none"));
		form.addEventListener("submit", async (event) => {
			event.preventDefault();
			const file = thumbnail.files?.[0];
			if (file && file.size > thumbnailLimit) {
				message.className = "small text-danger";
				message.textContent = `The thumbnail can be at most ${formatBytes(thumbnailLimit)}.`;
				return;
			}

			const nextName = name.value.trim();
			const nextDescription = description.value.trim();
			const changes = {
				name: nextName !== live.name ? nextName : undefined,
				description:
					nextDescription !== live.description ? nextDescription : undefined,
				thumbnail: file ? await readAsBase64(file) : undefined,
				removeThumbnail: !file && removeThumbnail.checked ? true : undefined,
			};
			if (Object.values(changes).every((value) => value === undefined)) {
				message.className = "small text-muted";
				message.textContent = "Nothing to change.";
				return;
			}

			save.disabled = true;
			message.className = "small text-muted";
			message.textContent = "Saving…";
			const result = await sendMessage("editMyAddon", {
				userId,
				id: addon.id,
				...changes,
			});
			save.disabled = false;
			if (!result.ok) {
				message.className = "small text-danger";
				message.textContent =
					result.code === "NO_SESSION" ? NO_SESSION_MESSAGE : result.message;
				return;
			}
			await refresh();
		});

		return form;
	};

	const buildUpdater = (addon: MyAddon): HTMLElement => {
		const fileField = el("input", {
			type: "file",
			class: "form-control",
			accept: ".ptaddon",
			required: true,
		});
		const changelog = el("input", {
			type: "text",
			class: "form-control",
			maxlength: "1000",
			placeholder: "What's new in this version",
		});
		const upload = el(
			"button",
			{ type: "submit", class: "btn btn-primary btn-sm" },
			"Upload version",
		);
		const cancel = el(
			"button",
			{ type: "button", class: "btn btn-outline-secondary btn-sm" },
			"Cancel",
		);
		const message = el("div", { class: "small", role: "status" });

		const form = el(
			"form",
			{ class: "d-none mt-3 pt-3 border-top" },
			el(
				"p",
				{ class: "small text-muted mb-2" },
				"The new version keeps the name, description and thumbnail. Increase Version in addonmeta.json. It goes live once it's approved.",
			),
			el(
				"div",
				{ class: "mb-2" },
				el(
					"label",
					{ class: "form-label small mb-1" },
					"Addon file (.ptaddon)",
				),
				fileField,
			),
			el(
				"div",
				{ class: "mb-2" },
				el(
					"label",
					{ class: "form-label small mb-1" },
					"What's new (optional)",
				),
				changelog,
			),
			el(
				"div",
				{ class: "d-flex gap-2 align-items-center" },
				upload,
				cancel,
				message,
			),
		);

		cancel.addEventListener("click", () => form.classList.add("d-none"));
		form.addEventListener("submit", async (event) => {
			event.preventDefault();
			const file = fileField.files?.[0];
			if (!file) return;

			message.className = "small text-danger";
			if (!file.name.toLowerCase().endsWith(".ptaddon")) {
				message.textContent = "Choose a .ptaddon file.";
				return;
			}
			if (file.size > packageLimit) {
				message.textContent = `Addons can be at most ${formatBytes(packageLimit)}.`;
				return;
			}

			upload.disabled = true;
			message.className = "small text-muted";
			message.textContent = "Uploading and scanning…";
			try {
				const result = await sendMessage("updateMyAddon", {
					userId,
					id: addon.id,
					changelog: changelog.value.trim() || undefined,
					content: await readAsBase64(file),
				});
				if (!result.ok) {
					message.className = "small text-danger";
					message.textContent =
						result.code === "NO_SESSION" ? NO_SESSION_MESSAGE : result.message;
					return;
				}
				await refresh();
				setStatus(
					`Version ${result.data.data.version} passed the scan and is waiting for review.`,
					"success",
				);
			} catch (err) {
				message.className = "small text-danger";
				message.textContent = err instanceof Error ? err.message : String(err);
			} finally {
				upload.disabled = false;
			}
		});

		return form;
	};

	const renderRow = (addon: MyAddon): HTMLElement => {
		const remove = el(
			"button",
			{ type: "button", class: "btn btn-outline-danger btn-sm" },
			"Delete",
		);
		remove.addEventListener("click", async () => {
			if (
				!confirm(
					`Remove "${addon.name}" from the Kiln addon library? Its files will be deleted.`,
				)
			)
				return;
			remove.disabled = true;
			const result = await sendMessage("deleteMyAddon", {
				userId,
				id: addon.id,
			});
			if (result.ok) return refresh();
			remove.disabled = false;
			setStatus(result.message, "danger");
		});

		const edit = el(
			"button",
			{ type: "button", class: "btn btn-outline-secondary btn-sm" },
			icon("fas fa-pen me-1"),
			"Edit",
		);
		const editor = addon.live ? buildEditor(addon, addon.live) : null;
		edit.addEventListener("click", () => {
			updater.classList.add("d-none");
			editor?.classList.toggle("d-none");
		});

		const update = el(
			"button",
			{ type: "button", class: "btn btn-outline-primary btn-sm" },
			icon("fas fa-upload me-1"),
			"New version",
		);
		const updater = buildUpdater(addon);
		update.addEventListener("click", () => {
			editor?.classList.add("d-none");
			updater.classList.toggle("d-none");
		});

		const reason =
			addon.status === "removed" ? addon.removalReason : addon.declineReason;
		const live =
			addon.liveVersion && addon.latestVersion !== addon.liveVersion
				? `v${addon.latestVersion} · v${addon.liveVersion} is still live`
				: `v${addon.latestVersion ?? addon.liveVersion ?? "?"}`;

		return el(
			"div",
			{ class: "card mcard p-3 mb-2" },
			el(
				"div",
				{ class: "d-flex justify-content-between align-items-start gap-3" },
				el(
					"div",
					{ style: "min-width: 0;" },
					el(
						"div",
						{ class: "d-flex align-items-center gap-2 flex-wrap" },
						el("strong", { class: "text-break" }, addon.name),
						statusBadge(addon),
					),
					el(
						"small",
						{ class: "text-muted d-block text-break" },
						`${addon.identifier} · ${live} · ${addon.downloads} download${addon.downloads === 1 ? "" : "s"}`,
					),
					reason
						? el(
								"small",
								{ class: "text-danger d-block text-break" },
								`Reason: ${reason}`,
							)
						: null,
					capabilityBadges(addon.capabilities),
				),
				addon.status === "active"
					? el(
							"div",
							{ class: "d-flex gap-2 flex-shrink-0" },
							update,
							addon.live ? edit : null,
							remove,
						)
					: null,
			),
			editor,
			updater,
		);
	};

	const refresh = async () => {
		const result = await sendMessage("getMyAddons", userId);
		const isUnlinked = !result.ok && result.code === "NO_SESSION";
		form.classList.toggle("d-none", isUnlinked);
		unlinked.classList.toggle("d-none", !isUnlinked);
		yourAddonsHeading.classList.toggle("d-none", isUnlinked);
		listBody.classList.toggle("d-none", isUnlinked);
		if (!result.ok) {
			setFormEnabled(false);
			usage.textContent = `You can publish up to ${fallbackLimit} addons.`;
			ineligible.classList.remove("d-none");
			ineligible.textContent = result.message;
			listBody.replaceChildren();
			return;
		}

		const { items, used, limit, canPublish } = result.data.data;
		usage.textContent = `You're using ${used} of ${limit} addon slots.`;
		setFormEnabled(canPublish);
		ineligible.classList.toggle("d-none", canPublish);
		ineligible.textContent = canPublish
			? ""
			: "Your account isn't eligible to publish addons right now. Keeping your account in good standing over time can change this.";
		listBody.replaceChildren(
			...(items.length > 0
				? items.map(renderRow)
				: [
						el(
							"div",
							{ class: "card mcard p-5 text-center text-muted" },
							el(
								"h6",
								{ class: "mb-0" },
								"You haven't published any addons to the Kiln library yet.",
							),
						),
					]),
		);
	};

	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		const file = fileInput.files?.[0];
		if (!file) return;

		if (!file.name.toLowerCase().endsWith(".ptaddon"))
			return setStatus("Choose a .ptaddon file.", "danger");
		if (file.size > packageLimit)
			return setStatus(
				`Addons can be at most ${formatBytes(packageLimit)}.`,
				"danger",
			);

		const thumbnail = thumbnailInput.files?.[0];
		if (thumbnail && thumbnail.size > thumbnailLimit)
			return setStatus(
				`The thumbnail can be at most ${formatBytes(thumbnailLimit)}.`,
				"danger",
			);

		submit.disabled = true;
		setStatus("Uploading and scanning…", "muted");
		try {
			const result = await sendMessage("publishAddon", {
				userId,
				name: nameInput.value.trim(),
				description: descriptionInput.value.trim(),
				changelog: changelogInput.value.trim() || undefined,
				content: await readAsBase64(file),
				thumbnail: thumbnail ? await readAsBase64(thumbnail) : undefined,
			});
			if (!result.ok) {
				setStatus(
					result.code === "NO_SESSION" ? NO_SESSION_MESSAGE : result.message,
					"danger",
				);
				return;
			}

			const { version, capabilities } = result.data.data;
			const detected = capabilities.map((c) => c.label).join(", ");
			setStatus(
				`Version ${version} passed the scan and is waiting for review.${detected ? ` Detected: ${detected}.` : ""}`,
				"success",
			);
			form.reset();
			await refresh();
		} catch (err) {
			setStatus(err instanceof Error ? err.message : String(err), "danger");
		} finally {
			submit.disabled = false;
		}
	});

	await refresh();
}
