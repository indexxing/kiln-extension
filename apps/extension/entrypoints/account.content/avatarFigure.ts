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

import { escapeHtml } from "@/utils/escapeHtml";

type BodyColorKey =
	| "headColor"
	| "rightArmColor"
	| "torsoColor"
	| "leftArmColor"
	| "rightLegColor"
	| "leftLegColor";

const BODY_PARTS: [BodyColorKey, number, number, string][] = [
	[
		"headColor",
		128,
		0,
		"M 120.15 15.3 Q 111.55 8.95 100.85 5.05 95.05 2.95 89 1.65 81.65 0.1 74.05 0 73.05 0 72.05 0 L 72 0 Q 71 0 70 0 62.4 0.1 55.05 1.65 49 2.95 43.2 5.05 32.5 8.95 23.9 15.3 6.9 27.85 2.25 52.5 1.3 57.25 0 61.45 0 71.45 0.55 81.4 2.15 108.85 16.25 124.15 30.45 139.5 55.05 144.2 62.4 145.6 70 145.8 71 145.85 72 145.85 73.05 145.85 74.05 145.8 81.65 145.6 89 144.2 113.6 139.5 127.8 124.15 141.9 108.85 143.5 81.4 144.05 71.45 144.05 61.45 142.75 57.25 141.8 52.5 137.15 27.85 120.15 15.3 Z",
	],
	[
		"rightArmColor",
		-6,
		176,
		"M 140.1 28.2 Q 141.75 21.7 139.4 15 135.5 3.95 124.4 0 123.9 0 123.4 0 119.9 0 116.4 0 106.35 3.45 100.7 11.5 94.95 19.55 90 28.35 79.25 47.35 68.55 66.1 57.8 84.9 47.05 103.8 36.4 122.5 25.8 141.65 15.4 160.5 6.85 181.75 4.8 186.85 3.6 193.05 2.35 199.45 0.4 205 -0.85 223.25 1.75 237.1 4.2 250.25 17.4 252 25.1 250.7 29.65 246.25 32.4 243.5 35.75 241.6 45.15 236.25 58.4 235 68.45 226.55 73.4 213 74.2 210.8 75.25 208.4 79.65 198.25 84.15 187.3 88.4 177 92.55 166.65 101.15 145.25 109.05 123.9 109.4 123 109.75 122.15 118.4 101.5 125.95 79.2 133.3 57.4 138.75 33.85 139.4 31 140.1 28.2 Z",
	],
	[
		"torsoColor",
		140,
		154,
		"M 118.05 39.55 Q 111.2 16.9 90.35 7.9 82.9 4.7 74.85 2.2 68.15 0.15 61.05 0 60.05 0 59.05 0 L 59 0 Q 58 0 57 0 49.9 0.15 43.2 2.2 35.15 4.7 27.7 7.9 6.85 16.9 0 39.55 -0.05 56.6 3.55 70.4 6.55 82.05 6.2 97.55 6 105.05 5.2 112.45 4.5 118.55 3.9 125.55 2.75 139.25 1.4 152.6 -1.8 184.85 12.9 199.65 27.35 214.2 57 213.8 57.5 213.75 58 213.75 58.5 213.75 59 213.75 59.5 213.75 60.05 213.75 60.55 213.75 61.05 213.8 90.7 214.2 105.15 199.65 119.85 184.85 116.65 152.6 115.3 139.25 114.15 125.55 113.55 118.55 112.85 112.45 112.05 105.05 111.85 97.55 111.5 82.05 114.5 70.4 118.1 56.6 118.05 39.55 Z",
	],
	[
		"leftArmColor",
		263,
		176,
		"M 1.4 15 Q -0.95 21.7 0.7 28.2 1.4 31 2.05 33.85 7.5 57.4 14.85 79.2 22.4 101.5 31.05 122.15 31.4 123 31.75 123.9 39.65 145.25 48.25 166.65 52.4 177 56.65 187.3 61.15 198.25 65.55 208.4 66.6 210.8 67.4 213 72.35 226.55 82.4 235 95.65 236.25 105.05 241.6 108.4 243.5 111.15 246.25 115.7 250.7 123.4 252 136.6 250.25 139.05 237.1 141.65 223.25 140.4 205 138.45 199.45 137.2 193.05 136 186.85 133.95 181.75 125.4 160.5 115 141.65 104.4 122.5 93.75 103.8 83 84.9 72.25 66.1 61.55 47.35 50.8 28.35 45.85 19.55 40.1 11.5 34.45 3.45 24.4 0 20.9 0 17.4 0 16.9 0 16.4 0 5.3 3.95 1.4 15 Z",
	],
	[
		"rightLegColor",
		100,
		376,
		"M 86.3 74.8 Q 86.3 59.8 87.15 44.85 88.9 12.7 69.15 3.1 57.7 -2.4 44.3 1.8 33.8 9.35 30.05 23 23.55 46.55 22.9 75.8 22.45 96.95 20.5 117.7 18 144 14.05 169.75 10.1 195.1 5.75 219.9 3.45 232.95 1.85 246.75 1.8 247.3 1.8 247.8 2.05 256.05 0.3 261.8 0.3 262.3 0.3 262.8 -1.15 293.75 4.1 317.85 6.8 330.35 14.75 337.45 18.7 340.95 24.4 342.25 33.7 344.4 45.3 344.6 61.45 344.95 72.45 341.2 83.85 337.35 87.8 326.6 95.9 304.9 95.15 273.8 94.75 258.35 93.35 244.8 90.55 218.05 88.1 190.8 85.7 163.95 86 133.8 86.3 104.3 86.3 74.8 Z",
	],
	[
		"leftLegColor",
		203,
		376,
		"M 65.15 23 Q 61.4 9.35 50.9 1.8 37.5 -2.4 26.05 3.1 6.3 12.7 8.05 44.85 8.9 59.8 8.9 74.8 8.9 104.3 9.2 133.8 9.5 163.95 7.1 190.8 4.65 218.05 1.85 244.8 0.45 258.35 0.05 273.8 -0.7 304.9 7.4 326.6 11.35 337.35 22.75 341.2 33.75 344.95 49.9 344.6 61.5 344.4 70.8 342.25 76.5 340.95 80.45 337.45 88.4 330.35 91.1 317.85 96.35 293.75 94.9 262.8 94.9 262.3 94.9 261.8 93.15 256.05 93.4 247.8 93.4 247.3 93.35 246.75 91.75 232.95 89.45 219.9 85.1 195.1 81.15 169.75 77.2 144 74.7 117.7 72.75 96.95 72.3 75.8 71.65 46.55 65.15 23 Z",
	],
];

const VIEW_BOX = "-8 -2 416 727";
const STROKE = 'stroke="rgba(255,255,255,0.2)" stroke-width="5"';

export function avatarFigureSvg(colors: Record<BodyColorKey, string>): string {
	const paths = BODY_PARTS.map(
		([key, x, y, d]) =>
			`<path transform="translate(${x} ${y})" fill="${escapeHtml(colors[key])}" d="${d}"/>`,
	).join("");
	return `<svg viewBox="${VIEW_BOX}" width="69" height="120" ${STROKE} aria-hidden="true" focusable="false">${paths}</svg>`;
}

export function bodyColorPickerSvg(
	colors: Record<BodyColorKey, string>,
): string {
	const parts = BODY_PARTS.map(([key, x, y, d]) => {
		const id = key.replace("Color", "");
		const label = `${id.replace(/([A-Z])/g, " $1").toLowerCase()} color`;
		return `<g transform="translate(${x} ${y})"><path id="${id}" class="bodypart" role="button" tabindex="0" aria-label="${label}" fill="${escapeHtml(colors[key])}" d="${d}"/></g>`;
	}).join("");
	return `<svg viewBox="${VIEW_BOX}" width="126" height="220" ${STROKE} overflow="visible">${parts}</svg>`;
}
