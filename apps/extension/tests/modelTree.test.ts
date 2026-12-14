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

import { describe, expect, test } from "bun:test";
import { strToU8, zipSync } from "fflate";
import { isXmlModel, parsePackedModel } from "@/utils/modelTree";

const model = {
	Version: "2.0.29",
	FileType: 1,
	Objects: [
		{
			Name: "Thing",
			ClassName: "Model",
			ID: "root",
			Properties: { LocalPosition: [1, 2.5, -3] },
			Children: [
				{
					Name: "Part",
					ClassName: "Part",
					ID: "part",
					Properties: { Color: "ff1500ff", Anchored: true, Asset: "mesh" },
					Children: [],
				},
				{
					Name: "Script",
					ClassName: "ServerScript",
					ID: "script",
					Properties: { LinkedScript: "file1" },
					Children: [],
				},
			],
		},
	],
	NonInstanceObjects: [
		{
			Name: "PTMeshAsset",
			ClassName: "PTMeshAsset",
			ID: "mesh",
			Properties: { AssetID: 12 },
		},
	],
};

function pack(modelData: Uint8Array): Uint8Array {
	return zipSync({
		"model.ptmodel": modelData,
		"index.json": strToU8(JSON.stringify({ file1: "scripts/a.luau" })),
		"scripts/a.luau": strToU8('print("hi")'),
	});
}

const json = JSON.stringify(model);

describe("parsePackedModel", () => {
	test.each([
		["zstd", new Uint8Array(Bun.zstdCompressSync(json))],
		["uncompressed", strToU8(json)],
	])("reads %s model data", (_, data) => {
		const [root] = parsePackedModel(pack(data));
		const [part, script] = root.children;

		expect(root.name).toBe("Thing");
		expect(root.properties).toContainEqual({
			name: "LocalPosition",
			value: "1, 2.5, -3",
		});
		expect(part.properties).toEqual([
			{ name: "Name", value: "Part" },
			{ name: "Color", value: "#ff1500ff" },
			{ name: "Anchored", value: true },
			{ name: "Asset", value: "PTMeshAsset (AssetID=12)" },
		]);
		expect(script.properties).toContainEqual({
			name: "LinkedScript",
			value: "scripts/a.luau",
		});
		expect(script.properties).toContainEqual({
			name: "Source",
			value: 'print("hi")',
			multiline: true,
		});
	});

	test("rejects a zip without model data", () => {
		expect(() =>
			parsePackedModel(zipSync({ "index.json": strToU8("{}") })),
		).toThrow();
	});

	test("tells XML models apart from packed ones", () => {
		expect(isXmlModel(strToU8("<game></game>"))).toBe(true);
		expect(isXmlModel(pack(strToU8(json)))).toBe(false);
	});
});
