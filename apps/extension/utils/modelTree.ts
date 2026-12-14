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

import { Polytoria } from "@kiln/schemas";
import { unzipSync } from "fflate";
import { decompress } from "fzstd";

export interface ModelProperty {
	name: string;
	value: string | boolean;
	multiline?: boolean;
}

export interface ModelNode {
	name: string;
	className: string;
	children: ModelNode[];
	properties: ModelProperty[];
}

const SCRIPT_PATH = /\.(lua|luau)$/i;
const HEX_COLOR = /^[0-9a-f]{8}$/i;

export function isXmlModel(bytes: Uint8Array): boolean {
	return bytes[0] === 0xef || bytes[0] === 0x3c;
}

export function parsePackedModel(bytes: Uint8Array): ModelNode[] {
	const files = unzipSync(bytes, {
		filter: ({ name }) =>
			name === "model.ptmodel" ||
			name === "index.json" ||
			SCRIPT_PATH.test(name),
	});

	const modelFile = files["model.ptmodel"];
	if (!modelFile) throw new Error("model.ptmodel is missing");

	const decoder = new TextDecoder();
	const model = Polytoria.PackedModelSchema.parse(
		JSON.parse(
			decoder.decode(modelFile[0] === 0x7b ? modelFile : decompress(modelFile)),
		),
	);
	const index: Record<string, string> = files["index.json"]
		? JSON.parse(decoder.decode(files["index.json"]))
		: {};

	const objects = new Map<string, Polytoria.PackedModelObject>();
	const nonInstances = new Set<string>();
	const collect = (object: Polytoria.PackedModelObject) => {
		objects.set(object.ID, object);
		object.Children.forEach(collect);
	};
	model.Objects.forEach(collect);
	for (const object of model.NonInstanceObjects) {
		objects.set(object.ID, object);
		nonInstances.add(object.ID);
	}

	const formatValue = (
		name: string,
		value: unknown,
		seen: Set<string>,
	): string | boolean => {
		if (typeof value === "boolean") return value;
		if (typeof value === "string") {
			if (index[value]) return index[value];
			const target = objects.get(value);
			if (target) {
				if (!nonInstances.has(value) || seen.has(value)) return target.Name;
				seen.add(value);
				const details = Object.entries(target.Properties)
					.map(([key, inner]) => `${key}=${formatValue(key, inner, seen)}`)
					.join(", ");
				return details ? `${target.ClassName} (${details})` : target.ClassName;
			}
			return name.endsWith("Color") && HEX_COLOR.test(value)
				? `#${value}`
				: value;
		}
		if (Array.isArray(value)) {
			return value.every((item) => typeof item !== "object")
				? value.join(", ")
				: JSON.stringify(value);
		}
		return value !== null && typeof value === "object"
			? JSON.stringify(value)
			: String(value);
	};

	const toNode = (object: Polytoria.PackedModelObject): ModelNode => {
		const properties: ModelProperty[] = [
			{ name: "Name", value: object.Name },
			...Object.entries(object.Properties).map(([name, value]) => ({
				name,
				value: formatValue(name, value, new Set()),
			})),
		];

		for (const value of Object.values(object.Properties)) {
			if (typeof value !== "string") continue;
			const path = index[value];
			if (!path || !SCRIPT_PATH.test(path) || !files[path]) continue;
			properties.push({
				name: "Source",
				value: decoder.decode(files[path]),
				multiline: true,
			});
		}

		return {
			name: object.Name,
			className: object.ClassName,
			children: object.Children.map(toNode),
			properties,
		};
	};

	return model.Objects.map(toNode);
}
