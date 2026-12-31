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

import { Gifts } from "@kiln/schemas";
import { escapeHtml } from "@/utils/escapeHtml";
import { featureFlag } from "@/utils/featureFlags";
import type { FeatureId } from "@/utils/featureIds.generated";
import { playMessageSound } from "@/utils/messageSound";
import { parsePolytoriaAudioId } from "@/utils/profileThemeExtras";
import {
	_savedThemes,
	defaultPreferences,
	isChrome,
	isMobileDevice,
	preferences,
	type preferencesSchema,
} from "@/utils/storage";
import { applyKilnTheme, THEME_PRESETS } from "@/utils/theme";
import { createModal, getFlag } from "@/utils/utilities";

export type Tags =
	| "all"
	| "utility"
	| "social"
	| "economy"
	| "development"
	| "expression"
	| "addon"
	| "experimental"
	| "seasonal"
	| "new"
	| "deprecated"
	| "misc";

export type NoteType = "warning" | "info" | "secondary";

export type CategoryData = {
	id: Tags;
	name: string;
	description: string;
	icon: string;
	sections?: string[];
};

export type SettingData = {
	name: string;
	desc: string;
	id: FeatureId;
	requiresSync?: boolean;
	notes?: Array<{ type: NoteType; text: string }>;
	config?: Array<{
		type: "select" | "check" | "searchable-select" | "audio";
		subsetting: string;
		label?: string;
		default?: string | boolean;
		options?: Array<{ value: string; label: string }>;
		hide?: boolean;
	}>;
	tags: Array<Tags>;
	hide?: boolean;
	desktopOnly?: boolean;
	chromeOnly?: boolean;
	requiresAddon?: boolean;
	page?: string;
	section?: string;
	defaultEnabled?: boolean;
	on?: string[];
};

export type ThemeSettings = (
	container: HTMLElement,
	values: preferencesSchema,
	enabled: boolean,
) => { setEnabled: (enabled: boolean) => void };

type RowContext = {
	values: preferencesSchema;
	flags: Record<string, unknown>;
	themeSettings?: ThemeSettings;
};

export function isSettingAvailable(
	setting: SettingData,
	flags: Record<string, unknown>,
): boolean {
	return !(
		setting.tags.includes("misc") ||
		setting.hide ||
		(setting.id === "avatarPoses" && !Gifts.posesRevealed()) ||
		flags[featureFlag(setting.id, "hide")] === true ||
		(setting.desktopOnly && isMobileDevice()) ||
		(setting.requiresAddon &&
			!getFlag(flags as Record<string, any>, "general.addon.released"))
	);
}

export function compareSettings(a: SettingData, b: SettingData): number {
	const aIsNew = a.tags.includes("new");
	const bIsNew = b.tags.includes("new");
	if (aIsNew !== bIsNew) return aIsNew ? -1 : 1;
	const sortKey = (name: string) =>
		name.replace(/^[^A-Za-z]+/, "").toLowerCase();
	return sortKey(a.name).localeCompare(sortKey(b.name));
}

const KEPT_CONFIG = new Set(["themeCreator", "favoredDevelopmentGuild"]);

export function isSettingChanged(
	setting: SettingData,
	values: preferencesSchema,
): boolean {
	const toggled = setting.defaultEnabled
		? values.disabled.includes(setting.id)
		: values.enabled.includes(setting.id);
	return (
		toggled ||
		(setting.config ?? []).some(({ subsetting }) => {
			const current = values.config[setting.id]?.[subsetting];
			const fallback = defaultPreferences.config[setting.id]?.[subsetting];
			return (
				current !== undefined &&
				fallback !== undefined &&
				String(current) !== String(fallback)
			);
		})
	);
}

export function turnOffSetting(
	setting: SettingData,
	values: preferencesSchema,
) {
	values.enabled = values.enabled.filter((id) => id !== setting.id);
	if (!values.disabled.includes(setting.id)) values.disabled.push(setting.id);
}

export function restoreSetting(
	setting: SettingData,
	values: preferencesSchema,
) {
	values.enabled = values.enabled.filter((id) => id !== setting.id);
	values.disabled = values.disabled.filter((id) => id !== setting.id);
	if (setting.defaultEnabled) values.enabled.push(setting.id);
	const config = defaultPreferences.config[setting.id];
	if (config && !KEPT_CONFIG.has(setting.id))
		values.config[setting.id] = structuredClone(config);
}

export async function applyThemeCreatorState(values: preferencesSchema) {
	const activeId =
		(values.config.themeCreator as any).activeThemeId || "default";
	if (!values.enabled.includes("themeCreator")) {
		applyKilnTheme(null);
	} else if (activeId !== "default") {
		const saved = await _savedThemes.getValue();
		applyKilnTheme(
			activeId in THEME_PRESETS
				? THEME_PRESETS[activeId]
				: (saved.find((t) => t.id === activeId) ?? null),
		);
	}
}

export function updateRowBorders(container: HTMLElement) {
	const rows = Array.from(container.children) as HTMLElement[];
	for (const [i, row] of rows.entries()) {
		const last = i === rows.length - 1;
		row.classList.toggle("border-bottom", !last);
		row.classList.toggle("border-secondary", !last);
		row.classList.toggle("pt-2", i > 0);
		row.classList.toggle("pb-2", !last);
	}
}

const BADGE_CLASSES: Record<string, string> = {
	experimental: "bg-warning text-dark",
	new: "bg-success",
	deprecated: "bg-danger",
	seasonal: "bg-info text-dark",
};

function setConfigDisabled(row: HTMLElement, disabled: boolean) {
	for (const el of Array.from(
		row.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
			"input:not(.toggle-btn), select, .input-group button",
		),
	)) {
		el.disabled = disabled;
	}
}

export function createSettingRow(
	setting: SettingData,
	{ values, flags, themeSettings }: RowContext,
): HTMLElement {
	const state = values.enabled.includes(setting.id);
	const remotelyDisabled = flags[featureFlag(setting.id, "enabled")] === false;
	const chromeOnlyUnavailable = setting.chromeOnly && !isChrome();

	const tagBadges = setting.tags
		.filter((tag) => BADGE_CLASSES[tag])
		.map(
			(tag) =>
				`<span class="badge ${BADGE_CLASSES[tag]} me-1">${tag.charAt(0).toUpperCase() + tag.slice(1)}</span>`,
		)
		.join("");

	const allNotes = [
		...(setting.requiresSync
			? [
					{
						type: "info" as NoteType,
						text: "Requires a linked Kiln account.",
					},
				]
			: []),
		...(setting.requiresAddon
			? [
					{
						type: "info" as NoteType,
						text: "Requires the Kiln creator addon.",
					},
				]
			: []),
		...(setting.notes ?? []),
	];
	const noteHtml = allNotes
		.map((note) => {
			const cls =
				note.type === "warning"
					? "text-warning"
					: note.type === "info"
						? "text-info"
						: "text-secondary";
			const icon =
				note.type === "warning"
					? '<i class="fas fa-exclamation-triangle me-1"></i>'
					: note.type === "info"
						? '<i class="fas fa-info-circle me-1"></i>'
						: "* ";
			return `<span class="${cls} small d-block">${icon}${note.text}</span>`;
		})
		.join("");

	const unavailable = remotelyDisabled
		? "This feature is currently unavailable."
		: chromeOnlyUnavailable
			? "Unavailable on Firefox."
			: null;
	const hasOptions = setting.config?.some((sub) => !sub.hide);
	const detailsId = `kiln-details-${setting.id}`;

	const cardInnerHtml = `
		<div class="d-flex align-items-center gap-3">
			<button type="button" class="kiln-expand border-0 bg-transparent text-reset text-start p-0 flex-grow-1 d-flex align-items-center gap-2" aria-expanded="false" aria-controls="${detailsId}">
				<i class="fas fa-chevron-right fa-fw text-muted" style="font-size:0.7rem;transition:transform 150ms;"></i>
				<span class="fw-semibold">${setting.name}</span>
				<span>${tagBadges}</span>
				${hasOptions ? '<i class="fas fa-sliders text-muted" style="font-size:0.75rem;" title="Has extra options"></i>' : ""}
			</button>
			<div class="form-check form-switch mb-0">
				<input class="form-check-input toggle-btn" type="checkbox" role="switch" aria-label="${escapeHtml(setting.name)}" ${state ? "checked" : ""} ${unavailable ? "disabled" : ""} />
			</div>
		</div>
		${unavailable ? `<div class="text-warning small ps-4">${unavailable}</div>` : ""}
		<div id="${detailsId}" class="kiln-details d-none ps-4 pt-1">
			<div class="text-muted small mb-1">${setting.desc}</div>
			${noteHtml}
			<div class="kiln-config mt-1"></div>
		</div>
	`;

	const card = document.createElement("div");
	card.dataset.settingId = setting.id;
	card.innerHTML = cardInnerHtml;

	const expand = card.querySelector<HTMLButtonElement>(".kiln-expand")!;
	expand.addEventListener("click", () => {
		const open = expand.getAttribute("aria-expanded") !== "true";
		expand.setAttribute("aria-expanded", String(open));
		expand.querySelector("i")!.style.transform = open ? "rotate(90deg)" : "";
		card.querySelector(".kiln-details")!.classList.toggle("d-none", !open);
	});

	const configContainer = card.querySelector(".kiln-config") as HTMLElement;
	setConfigDisabled(card, !state);

	if (setting.config) {
		const configValues = () =>
			(values.config[setting.id as keyof typeof values.config] as Record<
				string,
				any
			>) ?? {};

		const writeConfig = (subsetting: string, value: boolean | number) => {
			if (!values.config[setting.id as keyof typeof values.config])
				(values.config as Record<string, any>)[setting.id] = {};
			(
				values.config[setting.id as keyof typeof values.config] as Record<
					string,
					any
				>
			)[subsetting] = value;
			preferences.setValue(values);
		};

		const renderCheck = (
			container: HTMLElement,
			sub: NonNullable<SettingData["config"]>[number],
		) => {
			const span = document.createElement("span");
			span.className = "form-check form-switch";
			const checkId = `check-${setting.id}-${sub.subsetting}`;
			span.innerHTML = `
					<input class="form-check-input" type="checkbox" role="switch" id="${checkId}" />
					<label class="form-check-label" for="${checkId}">${sub.label}</label>
				`;
			const checkbox =
				span.querySelector<HTMLInputElement>(".form-check-input")!;
			checkbox.checked =
				configValues()[sub.subsetting] ?? (sub.default as boolean) ?? false;
			checkbox.addEventListener("change", () =>
				writeConfig(sub.subsetting, checkbox.checked),
			);
			container.appendChild(span);
		};

		const isThemeConfig = setting.id === "customProfileThemes";
		const themeTopLevelSubs = ["viewOthers", "hideInaccessible", "simpleMode"];
		const themeEffectSubs = isThemeConfig
			? setting.config.filter(
					(s) => !s.hide && !themeTopLevelSubs.includes(s.subsetting),
				)
			: [];

		for (const sub of setting.config) {
			if (sub.hide) continue;
			if (isThemeConfig && !themeTopLevelSubs.includes(sub.subsetting))
				continue;

			if (sub.type === "select") {
				const select = document.createElement("select");
				select.className = "form-select form-select-sm mb-2";
				select.style.maxWidth = "350px";
				for (const opt of sub.options ?? []) {
					const option = document.createElement("option");
					option.value = opt.value;
					option.textContent = opt.label;
					select.appendChild(option);
				}
				const saved = (
					values.config[setting.id as keyof typeof values.config] as Record<
						string,
						any
					>
				)?.[sub.subsetting];
				select.value = saved ?? (sub.default as string) ?? "";
				select.addEventListener("change", () => {
					if (!values.config[setting.id as keyof typeof values.config])
						(values.config as Record<string, any>)[setting.id] = {};
					(
						values.config[setting.id as keyof typeof values.config] as Record<
							string,
							any
						>
					)[sub.subsetting] = select.options[select.selectedIndex].value;
					preferences.setValue(values);
				});
				configContainer.appendChild(select);
			} else if (sub.type === "searchable-select") {
				const wrapper = document.createElement("div");
				wrapper.className = "mb-2";
				wrapper.style.maxWidth = "350px";

				const input = document.createElement("input");
				input.type = "text";
				input.className = "form-control form-control-sm";
				const listId = `datalist-${setting.id}-${sub.subsetting}`;
				input.setAttribute("list", listId);
				input.autocomplete = "off";
				input.placeholder = "Search currencies…";

				const datalist = document.createElement("datalist");
				datalist.id = listId;
				for (const opt of sub.options ?? []) {
					const option = document.createElement("option");
					option.value = opt.label;
					datalist.appendChild(option);
				}

				const savedCode =
					(
						values.config[setting.id as keyof typeof values.config] as Record<
							string,
							any
						>
					)?.[sub.subsetting] ??
					(sub.default as string) ??
					"";
				const savedOption = sub.options?.find((o) => o.value === savedCode);
				input.value = savedOption?.label ?? savedCode;

				input.addEventListener("change", () => {
					const match = input.value.match(/\(([^)]+)\)$/);
					if (match) {
						const code = match[1];
						if (sub.options?.some((o) => o.value === code)) {
							if (!values.config[setting.id as keyof typeof values.config])
								(values.config as Record<string, any>)[setting.id] = {};
							(
								values.config[
									setting.id as keyof typeof values.config
								] as Record<string, any>
							)[sub.subsetting] = code;
							preferences.setValue(values);
							return;
						}
					}
					const cur = (
						values.config[setting.id as keyof typeof values.config] as Record<
							string,
							any
						>
					)?.[sub.subsetting];
					const curOpt = sub.options?.find((o) => o.value === cur);
					input.value = curOpt?.label ?? cur ?? "";
				});

				wrapper.appendChild(input);
				wrapper.appendChild(datalist);
				configContainer.appendChild(wrapper);
			} else if (sub.type === "audio") {
				configContainer.appendChild(
					createAudioSetting(
						`${setting.id}-${sub.subsetting}`,
						sub.label ?? "Sound",
						Number(configValues()[sub.subsetting]) || 0,
						(assetId) => writeConfig(sub.subsetting, assetId),
					),
				);
			} else if (sub.type === "check") {
				renderCheck(configContainer, sub);
			}
		}

		if (themeEffectSubs.length > 0) {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "btn btn-sm btn-outline-primary";
			button.innerHTML =
				'<i class="fas fa-sliders me-1"></i>Customize Allowed Effects';
			button.addEventListener("click", () =>
				openProfileThemeEffectsModal(
					themeEffectSubs,
					(subsetting) => configValues()[subsetting],
					writeConfig,
				),
			);
			configContainer.appendChild(button);
		}
	}

	const toggle = card.querySelector<HTMLInputElement>(".toggle-btn")!;

	const isThemeCreator = setting.id === "themeCreator";
	let themeManager: ReturnType<ThemeSettings> | undefined;
	if (isThemeCreator) {
		if (themeSettings) {
			themeManager = themeSettings(configContainer, values, state);
		} else {
			configContainer.innerHTML =
				'<a href="/my/settings/kiln?tab=prefs&category=everywhere" class="small">Manage themes in Kiln settings</a>';
		}
	}

	if (remotelyDisabled || chromeOnlyUnavailable) return card;

	toggle.addEventListener("change", async () => {
		const newState = !values.enabled.includes(setting.id);
		if (newState) {
			values.enabled.push(setting.id);
			values.disabled = values.disabled.filter((x) => x !== setting.id);
		} else {
			values.enabled = values.enabled.filter((x) => x !== setting.id);
			if (!values.disabled.includes(setting.id))
				values.disabled.push(setting.id);
		}
		toggle.checked = newState;

		if (isThemeCreator) {
			themeManager?.setEnabled(newState);
			await applyThemeCreatorState(values);
		} else {
			setConfigDisabled(card, !newState);
		}

		await preferences.setValue(values);
	});

	return card;
}

function createAudioSetting(
	idSuffix: string,
	label: string,
	saved: number,
	save: (assetId: number) => void,
): HTMLElement {
	const inputId = `audio-${idSuffix}`;
	const wrapper = document.createElement("div");
	wrapper.className = "my-2";
	wrapper.style.maxWidth = "350px";
	wrapper.innerHTML = `
		<label class="form-label small mb-1" for="${inputId}">${label}</label>
		<div class="input-group input-group-sm">
			<input type="text" class="form-control" id="${inputId}" autocomplete="off" placeholder="Audio asset ID or link" />
			<button type="button" class="btn btn-outline-primary" aria-label="Play sound"><i class="fas fa-play"></i></button>
		</div>
		<div class="small text-muted mt-1" role="status"></div>
	`;
	const input = wrapper.querySelector("input")!;
	const button = wrapper.querySelector("button")!;
	const status = wrapper.querySelector<HTMLElement>("[role=status]")!;
	const hint = "Leave empty for no sound. Plays for up to 10 seconds.";
	const play = async (assetId: number) => {
		status.textContent = (await playMessageSound(assetId))
			? hint
			: "Couldn't play that audio.";
	};

	input.value = saved ? String(saved) : "";
	status.textContent = hint;
	input.addEventListener("change", () => {
		const raw = input.value.trim();
		const assetId = raw ? parsePolytoriaAudioId(raw) : 0;
		if (assetId === null) {
			status.textContent = "Enter a Polytoria audio asset ID or link.";
			return;
		}
		input.value = assetId ? String(assetId) : "";
		save(assetId);
		if (assetId) void play(assetId);
		else status.textContent = hint;
	});
	button.addEventListener("click", () => {
		const assetId = parsePolytoriaAudioId(input.value);
		if (assetId) void play(assetId);
		else status.textContent = "Enter a Polytoria audio asset ID or link.";
	});
	return wrapper;
}

function openProfileThemeEffectsModal(
	subs: NonNullable<SettingData["config"]>,
	getValue: (subsetting: string) => unknown,
	setValue: (subsetting: string, value: boolean) => void,
) {
	const modal = createModal();
	modal.style.maxHeight = "85vh";
	modal.style.overflowY = "auto";
	modal.addEventListener("close", () => modal.remove());
	modal.innerHTML = `
		<div class="d-flex justify-content-between align-items-center mb-2">
			<h5 class="mb-0">Allowed Profile Theme Effects</h5>
			<button class="btn-close" data-close aria-label="Close"></button>
		</div>
		<p class="text-muted small mb-3">Choose which parts of other users' custom profile themes are allowed to load.</p>
		<div data-body></div>
		<div class="d-flex justify-content-end mt-3">
			<button class="btn btn-sm btn-primary" data-close>Done</button>
		</div>
	`;
	const body = modal.querySelector("[data-body]") as HTMLElement;
	for (const sub of subs) {
		const span = document.createElement("span");
		span.className = "form-check form-switch d-block mb-1";
		const id = `kiln-pte-opt-${sub.subsetting}`;
		span.innerHTML = `<input class="form-check-input" type="checkbox" role="switch" id="${id}" /><label class="form-check-label" for="${id}">${sub.label}</label>`;
		const checkbox = span.querySelector<HTMLInputElement>(".form-check-input")!;
		checkbox.checked = (getValue(sub.subsetting) ??
			sub.default ??
			false) as boolean;
		checkbox.addEventListener("change", () =>
			setValue(sub.subsetting, checkbox.checked),
		);
		body.appendChild(span);
	}
	for (const el of modal.querySelectorAll("[data-close]")) {
		el.addEventListener("click", () => modal.close());
	}
	modal.showModal();
}
