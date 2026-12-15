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
import {
	isXmlModel,
	type ModelNode,
	type ModelProperty,
	parsePackedModel,
} from "@/utils/modelTree";
import { createKilnDisclosureBadge, getConfig } from "@/utils/utilities";

const modelId = +window.location.pathname.split("/")[2];

export function modelTreeInspector(showDisclosures: boolean) {
	interface Vector3 {
		X: string;
		Y: string;
		Z: string;
	}

	interface Color {
		R: string;
		G: string;
		B: string;
		A: string;
	}

	function readVector(el: Element): Vector3 {
		const tag = (name: string): string =>
			el.getElementsByTagName(name)[0].textContent ?? "";
		return { X: tag("X"), Y: tag("Y"), Z: tag("Z") };
	}

	function readColor(el: Element): Color {
		const tag = (name: string): string =>
			el.getElementsByTagName(name)[0].textContent ?? "";
		return { R: tag("R"), G: tag("G"), B: tag("B"), A: tag("A") };
	}

	function getProperty(obj: Element, propertyName: string): string {
		try {
			const prop = obj
				.getElementsByTagName("Properties")[0]
				.querySelector<Element>(`*[name="${propertyName}"]`)!;

			if (prop.tagName === "vector3") {
				const { X, Y, Z } = readVector(prop);
				return `${X},${Y},${Z}`;
			}
			if (prop.tagName === "color") {
				const { R, G, B, A } = readColor(prop);
				return `${R},${G},${B},${A}`;
			}
			return prop.innerHTML;
		} catch {
			return `Unable to load Property "${propertyName}"`;
		}
	}

	function getAllProperties(obj: Element): ModelProperty[] {
		try {
			return Array.from(
				obj.getElementsByTagName("Properties")[0].querySelectorAll("*[name]"),
				(prop) => ({
					name: prop.getAttribute("name") ?? "",
					value: readValue(prop),
				}),
			);
		} catch {
			return [];
		}
	}

	function readValue(prop: Element): string | boolean {
		try {
			if (prop.tagName === "vector3") {
				const { X, Y, Z } = readVector(prop);
				return `${X}, ${Y}, ${Z}`;
			}
			if (prop.tagName === "color") {
				const { R, G, B, A } = readColor(prop);
				return `${R}, ${G}, ${B}, ${A}`;
			}
			if (prop.tagName === "boolean") return prop.textContent === "true";
			return prop.textContent ?? "";
		} catch {
			return "Unable to load property.";
		}
	}

	function getDisplayProperty({
		value,
		multiline,
	}: ModelProperty): HTMLElement {
		if (typeof value === "boolean") {
			const wrapper = document.createElement("div");
			wrapper.className = "form-check";
			const checkbox = document.createElement("input");
			checkbox.className = "form-check-input";
			checkbox.type = "checkbox";
			checkbox.disabled = true;
			checkbox.checked = value;
			wrapper.append(checkbox);
			return wrapper;
		}
		if (multiline) {
			const textarea = document.createElement("textarea");
			textarea.readOnly = true;
			textarea.rows = 10;
			textarea.className = "form-control form-control-sm font-monospace";
			textarea.value = value;
			return textarea;
		}
		const input = document.createElement("input");
		input.type = "text";
		input.disabled = true;
		input.className = "form-control form-control-sm";
		input.value = value;
		return input;
	}

	function getIcon(classType: string): string {
		const known = new Set([
			"StringValue",
			"CoreUI",
			"Insert",
			"BoolValue",
			"Tool",
			"Instance",
			"Event",
			"Particles",
			"Achievements",
			"ModuleScript",
			"NetworkEvent",
			"Text3D",
			"ImageSky",
			"Game",
			"Seat",
			"Type",
			"json",
			"UIFlowV",
			"ValueBase",
			"Enum",
			"NumberValue",
			"UIHVLayout",
			"GUI",
			"Players",
			"MeshPart",
			"Datastore",
			"Unknown",
			"Hidden",
			"Backpack",
			"GUI3D",
			"ColorValue",
			"Vector2Value",
			"Vector3Value",
			"BaseScript",
			"Http",
			"Model",
			"UIImage",
			"BasePart",
			"Sound",
			"RayResult",
			"Light",
			"UIHorizontalLayout",
			"Folder",
			"Truss",
			"UIVerticalLayout",
			"PlayerGUI",
			"Lighting",
			"Color",
			"NPC",
			"InstanceValue",
			"ScriptService",
			"SunLight",
			"BodyPosition",
			"Climbable",
			"Input",
			"Tween",
			"PlayerDefaults",
			"UIView",
			"Decal",
			"UI",
			"RemoteEvent",
			"UILabel",
			"BaseTextSource",
			"Vector2",
			"Camera",
			"Part",
			"DynamicInstance",
			"ScriptInstance",
			"Chat",
			"GradientSky",
			"ColorRange",
			"UITextInput",
			"NetMessage",
			"SpotLight",
			"Vector3",
			"NumberRange",
			"PointLight",
			"UIField",
			"LocalScript",
			"IntValue",
			"Environment",
			"old-BaseScript",
			"Player",
			"UIButton",
		]);
		const aliases: Record<string, string> = {
			ClientScript: "LocalScript",
			Mesh: "MeshPart",
			ServerScript: "ScriptInstance",
		};
		const resolved = aliases[classType] ?? classType;
		const name = known.has(resolved) ? resolved : "Unknown";
		return (browser.runtime.getURL as (path: string) => string)(
			`/images/classes/${name}.png`,
		);
	}

	function renderItems(modelData: Element | ChildNode): ModelNode[] {
		const nodes: ModelNode[] = [];

		for (const item of modelData.childNodes) {
			if ((item as Element).tagName !== "Item") continue;

			const el = item as Element;
			const name = getProperty(el, "Name").startsWith("Unable")
				? getProperty(el, "name")
				: getProperty(el, "Name");

			nodes.push({
				name,
				className: el.getAttribute("class") ?? "",
				children: renderItems(el),
				properties: getAllProperties(el),
			});
		}

		return nodes;
	}

	function renderPropertiesTable(
		properties: ModelProperty[],
		propertiesViewEl: HTMLElement,
	): void {
		propertiesViewEl.innerHTML = "";

		const table = document.createElement("table");
		table.style.cssText =
			"width:100%; border-collapse:collapse; font-size:13px;";

		const thead = document.createElement("thead");
		thead.innerHTML = `
			<tr>
				<th style="text-align:left; padding:4px 6px; border-bottom:1px solid var(--kiln-modal-line,rgba(255,255,255,0.15)); color:var(--kiln-modal-muted,#aaa); font-weight:600; white-space:nowrap;">Property</th>
				<th style="text-align:left; padding:4px 6px; border-bottom:1px solid var(--kiln-modal-line,rgba(255,255,255,0.15)); color:var(--kiln-modal-muted,#aaa); font-weight:600;">Value</th>
			</tr>
		`;
		table.append(thead);

		const tbody = document.createElement("tbody");
		for (const prop of properties) {
			const tr = document.createElement("tr");

			const nameTd = document.createElement("td");
			nameTd.style.cssText =
				"padding:3px 6px; border-bottom:1px solid var(--kiln-modal-line,rgba(255,255,255,0.06)); white-space:nowrap; color:var(--kiln-modal-text,#ccc); vertical-align:middle;";
			nameTd.textContent = prop.name;

			const valTd = document.createElement("td");
			valTd.style.cssText =
				"padding:3px 6px; border-bottom:1px solid var(--kiln-modal-line,rgba(255,255,255,0.06)); vertical-align:middle;";
			valTd.appendChild(getDisplayProperty(prop));

			tr.append(nameTd, valTd);
			tbody.append(tr);
		}
		table.append(tbody);
		propertiesViewEl.append(table);
	}

	function buildTreeDOM(
		nodes: ModelNode[],
		propertiesViewEl: HTMLElement,
	): HTMLUListElement {
		const ul = document.createElement("ul");
		ul.style.cssText = "list-style:none; padding-left:16px; margin:0;";

		for (const node of nodes) {
			const li = document.createElement("li");
			li.style.cssText = "margin:1px 0;";

			const row = document.createElement("div");
			row.style.cssText =
				"display:flex; align-items:center; gap:4px; padding:2px 4px; border-radius:3px; cursor:pointer; user-select:none;";

			const arrow = document.createElement("span");
			arrow.style.cssText =
				"display:inline-block; width:12px; font-size:10px; color:var(--kiln-modal-muted,#888); flex-shrink:0;";
			arrow.textContent = node.children.length > 0 ? "▶" : " ";

			const img = document.createElement("img");
			img.src = getIcon(node.className);
			img.style.cssText = "width:16px; height:16px; flex-shrink:0;";

			const label = document.createElement("span");
			label.textContent = node.name;
			label.style.cssText = "font-size:13px; white-space:nowrap;";

			row.append(arrow, img, label);

			let childrenEl: HTMLUListElement | null = null;
			let expanded = false;

			if (node.children.length > 0) {
				childrenEl = buildTreeDOM(node.children, propertiesViewEl);
				childrenEl.style.display = "none";
				arrow.addEventListener("click", (e) => {
					e.stopPropagation();
					expanded = !expanded;
					arrow.textContent = expanded ? "▼" : "▶";
					childrenEl!.style.display = expanded ? "block" : "none";
				});
			}

			row.addEventListener("click", () => {
				const prev = document.querySelector<HTMLElement>(
					".kiln-tree-row-selected",
				);
				if (prev) {
					prev.classList.remove("kiln-tree-row-selected");
					prev.style.background = "";
				}
				row.classList.add("kiln-tree-row-selected");
				row.style.background = "rgba(255,255,255,0.1)";

				renderPropertiesTable(node.properties, propertiesViewEl);
			});

			li.append(row);
			if (childrenEl) li.append(childrenEl);
			ul.append(li);
		}

		return ul;
	}

	async function openDialog(): Promise<void> {
		const modal = createModal("lg");

		modal.innerHTML = `
			<div class="d-flex justify-content-between align-items-center mb-2">
				<h5 class="mb-0" style="color:#fff;">Model Tree Viewer${kilnDisclosureBadgeHtml(showDisclosures)}</h5>
				<button class="btn btn-sm btn-secondary" id="kiln-model-tree-close">✕</button>
			</div>
			<div id="kiln-model-tree-status" class="text-muted mb-2" style="font-size:0.8rem;">Fetching...</div>
			<div class="d-flex gap-2" style="height:480px; overflow:hidden;">
				<div id="kiln-model-tree-view" style="flex:1; overflow-y:auto;"></div>
				<div id="kiln-model-tree-properties" style="flex:1; overflow-y:auto;"></div>
			</div>
		`;

		const statusEl = modal.querySelector<HTMLElement>(
			"#kiln-model-tree-status",
		)!;
		const treeViewEl = modal.querySelector<HTMLElement>(
			"#kiln-model-tree-view",
		)!;
		const propertiesViewEl = modal.querySelector<HTMLElement>(
			"#kiln-model-tree-properties",
		)!;

		modal
			.querySelector("#kiln-model-tree-close")!
			.addEventListener("click", () => modal.close());
		modal.showModal();

		let bytes: Uint8Array;
		try {
			const file = await sendMessage("getModelFile", modelId);
			bytes = Uint8Array.from(atob(file), (char) => char.charCodeAt(0));
		} catch {
			statusEl.textContent = "Invalid Model";
			return;
		}

		let nodes: ModelNode[];
		try {
			if (isXmlModel(bytes)) {
				const xmlDoc = new DOMParser().parseFromString(
					new TextDecoder().decode(bytes),
					"text/xml",
				);
				nodes = renderItems(xmlDoc.getElementsByTagName("model")[0]);
			} else {
				nodes = parsePackedModel(bytes);
			}
		} catch {
			statusEl.textContent = "Error while processing model tree.";
			return;
		}

		statusEl.textContent = "";
		treeViewEl.append(buildTreeDOM(nodes, propertiesViewEl));
	}

	const triggerButton = document.createElement("button");
	triggerButton.textContent = "Inspect Model Tree (Kiln)";
	triggerButton.classList.add(
		"btn",
		"btn-secondary",
		"btn-sm",
		"w-100",
		"mt-2",
	);
	triggerButton.addEventListener("click", openDialog);

	const thumbnailCard = document.querySelector(".card:has(.store-thumbnail)")!
		.parentElement!;
	thumbnailCard.append(triggerButton);
}

function readAsBase64(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});
}

async function getModelFileError(file: File): Promise<string | null> {
	if (!file.name.toLowerCase().endsWith(".ptmd")) {
		return "Choose a .ptmd model file.";
	}
	const { limits } = await getConfig();
	if (file.size > limits.maxModelBytes) {
		return `Model files must be ${+(limits.maxModelBytes / (1024 * 1024)).toFixed(1)} MB or smaller.`;
	}
	const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
	const isZip = [0x50, 0x4b, 0x03, 0x04].every((byte, i) => header[i] === byte);
	return isZip ? null : "This isn't a valid Polytoria 2.0 model file.";
}

export function modelUploader(showDisclosures: boolean) {
	const column = document.querySelector<HTMLElement>(".col-lg-10");
	if (!column || column.querySelector('[data-kiln="model-uploader"]')) return;

	const card = document.createElement("div");
	card.className = "card mb-2";
	card.dataset.kiln = "model-uploader";

	const body = document.createElement("form");
	body.className = "card-body";

	const title = document.createElement("h5");
	title.className = "card-title";
	title.textContent = "Upload a 2.0 model";
	if (showDisclosures) title.append(createKilnDisclosureBadge());

	const hint = document.createElement("p");
	hint.className = "small text-muted mb-2";
	hint.textContent =
		"Export a model from Polytoria Creator 2.0 as a .ptmd file, then upload it here. Leave the model ID empty to create a new model, or enter one to update it.";
	if (new URLSearchParams(window.location.search).get("guildID")) {
		hint.textContent +=
			" It will be uploaded to your own account, not this guild.";
	}

	const group = document.createElement("div");
	group.className = "input-group";

	const input = document.createElement("input");
	input.type = "file";
	input.accept = ".ptmd";
	input.required = true;
	input.className = "form-control";

	const idInput = document.createElement("input");
	idInput.type = "number";
	idInput.min = "1";
	idInput.step = "1";
	idInput.placeholder = "Model ID (optional)";
	idInput.setAttribute("aria-label", "Model ID (optional)");
	idInput.className = "form-control flex-grow-0 w-25";

	const button = document.createElement("button");
	button.type = "submit";
	button.className = "btn btn-primary";
	button.innerHTML = '<i class="fas fa-upload me-1"></i> Upload';

	const status = document.createElement("div");
	status.className = "small mt-2";
	status.setAttribute("role", "status");

	const setStatus = (message: string, tone: string) => {
		status.className = `small mt-2 text-${tone}`;
		status.textContent = message;
	};

	body.addEventListener("submit", async (event) => {
		event.preventDefault();
		const file = input.files?.[0];
		if (!file) return;

		const targetId = Number(idInput.value);

		button.disabled = true;
		input.disabled = true;
		idInput.disabled = true;
		try {
			const fileError = await getModelFileError(file);
			if (fileError) {
				setStatus(fileError, "danger");
				return;
			}

			setStatus("Uploading...", "muted");
			const result = await sendMessage("uploadModel", {
				file: await readAsBase64(file),
				modelId: targetId,
			});
			if (!result.ok) {
				setStatus(result.message, "danger");
				return;
			}

			setStatus(targetId ? "Model updated. " : "Model uploaded. ", "success");
			const link = document.createElement("a");
			link.href = result.data.link;
			link.textContent = "View model";
			status.append(link);
			input.value = "";
		} catch (err) {
			setStatus(err instanceof Error ? err.message : String(err), "danger");
		} finally {
			button.disabled = false;
			input.disabled = false;
			idInput.disabled = false;
		}
	});

	group.append(input, idInput, button);
	body.append(title, hint, group, status);
	card.append(body);

	const uploadHint = column.querySelector(":scope > .card:not(.mcard)");
	const heading = column.querySelector(":scope > .row");
	if (uploadHint) {
		uploadHint.after(card);
	} else if (heading) {
		heading.after(card);
	} else {
		column.prepend(card);
	}
}
