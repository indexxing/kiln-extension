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

type Pattern = "clouds" | "stripes" | "swirls" | "dots" | "flakes" | "waves";

type Wrapping = [
	paper: string,
	print: string,
	ribbon: string,
	pattern: Pattern,
];

const WRAPPINGS: Wrapping[] = [
	["#4f9fe8", "#a9d4ff", "#eef4ff", "clouds"],
	["#d8313c", "#f0666b", "#f7f4f2", "clouds"],
	["#2fc4c9", "#fff176", "#ffd93b", "swirls"],
	["#3567b8", "#6fb4e8", "#3f66b0", "dots"],
	["#6cc3ee", "#ffffff", "#f4f6f9", "flakes"],
	["#2f9e58", "#8fe0a4", "#f7f4f2", "stripes"],
	["#3d434d", "#8fd0f5", "#8fc9ef", "flakes"],
	["#8a4fd0", "#c9a2f5", "#ffd451", "dots"],
	["#1d1d22", "#e9e9ee", "#f5f5f7", "waves"],
	["#1f5fbf", "#4f8fe8", "#f4f6f9", "waves"],
	["#e8649a", "#ffc2da", "#fff5f9", "stripes"],
	["#f0a81e", "#ffe28a", "#c8232f", "swirls"],
];

const PRINTS: Record<Pattern, (color: string) => string> = {
	clouds: (color) =>
		`<g fill="${color}" opacity="0.55"><circle cx="4" cy="5" r="5"/><circle cx="15" cy="15" r="7"/><circle cx="19" cy="3" r="3"/></g>`,
	stripes: (color) =>
		`<path d="M-5 5 5-5M0 20 20 0M15 25 25 15" stroke="${color}" stroke-width="5"/>`,
	swirls: (color) =>
		`<g fill="none" stroke="${color}" stroke-width="2.5"><circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="3"/></g>`,
	dots: (color) =>
		`<g fill="${color}" opacity="0.8"><circle cx="5" cy="5" r="4"/><circle cx="15" cy="15" r="4"/></g>`,
	flakes: (color) =>
		`<path d="M10 3v14M4 6.5l12 7M4 13.5l12-7" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`,
	waves: (color) =>
		`<path d="M0 4q5-6 10 0t10 0M0 12q5 7 10 0t10 0M3 17q4 4 8 0" fill="none" stroke="${color}" stroke-width="2.5"/>`,
};

const FRONT = "M12 42H72L68 101Q67 104 64 104H21Q18 104 17 101Z";
const SIDE = "M72 42 91 34 85 92 68 103Z";

export function presentSvg(day: number) {
	const [paper, print, ribbon, pattern] = WRAPPINGS[day - 1];
	const id = `kiln-present-${day}`;
	const shade = `url(#${id}-shade)`;
	const gloss = `url(#${id}-gloss)`;

	return `
		<svg class="kiln-advent-present" viewBox="0 0 104 112" aria-hidden="true">
			<defs>
				<pattern id="${id}-print" width="20" height="20" patternUnits="userSpaceOnUse">
					<rect width="20" height="20" fill="${paper}"/>${PRINTS[pattern](print)}
				</pattern>
				<linearGradient id="${id}-shade" x1="0" y1="0" x2="1" y2="0.6">
					<stop offset="0" stop-color="#fff" stop-opacity="0.38"/>
					<stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
					<stop offset="1" stop-color="#000" stop-opacity="0.35"/>
				</linearGradient>
				<linearGradient id="${id}-gloss" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stop-color="#000" stop-opacity="0.3"/>
					<stop offset="0.35" stop-color="#fff" stop-opacity="0.65"/>
					<stop offset="0.6" stop-color="#fff" stop-opacity="0"/>
					<stop offset="1" stop-color="#000" stop-opacity="0.25"/>
				</linearGradient>
			</defs>
			<ellipse cx="52" cy="104" rx="42" ry="7" fill="#000" opacity="0.4"/>
			<path d="${SIDE}" fill="url(#${id}-print)"/>
			<path d="${SIDE}" fill="#000" opacity="0.4"/>
			<path d="M79 39 85 36.500 80 95.500 75 99Z" fill="${ribbon}"/>
			<path d="M79 39 85 36.500 80 95.500 75 99Z" fill="#000" opacity="0.2"/>
			<path d="${FRONT}" fill="url(#${id}-print)"/>
			<path d="${FRONT}" fill="${shade}"/>
			<path d="M32 42H52L49 104H35Z" fill="${ribbon}"/>
			<path d="M32 42H52L49 104H35Z" fill="${gloss}"/>
			<path d="M12 42 31 34H91L72 42Z" fill="#24120c"/>
			<g class="kiln-advent-lid">
				<path d="M10 37 30 28H94L74 37Z" fill="url(#${id}-print)"/>
				<path d="M10 37 30 28H94L74 37Z" fill="#fff" opacity="0.25"/>
				<path d="M74 37 94 28V36L74 46Z" fill="url(#${id}-print)"/>
				<path d="M74 37 94 28V36L74 46Z" fill="#000" opacity="0.35"/>
				<path d="M10 37H74V46H10Z" fill="url(#${id}-print)"/>
				<path d="M10 37H74V46H10Z" fill="${shade}"/>
				<path d="M32 37H52V46H32ZM32 37 52 28H70L52 37Z" fill="${ribbon}"/>
				<path d="M32 37H52V46H32Z" fill="${gloss}"/>
				<g fill="${ribbon}" stroke="#000" stroke-opacity="0.18" stroke-width="0.8" stroke-linejoin="round">
					<path d="M50 30C42 8 22 6 17 15C13 24 28 34 50 33Z"/>
					<path d="M52 30C58 8 80 4 86 13C90 23 74 34 52 33Z"/>
					<path d="M49 32 26 40 31 33 27 30Z"/>
					<path d="M53 32 77 38 71 32 76 28Z"/>
				</g>
				<g fill="#000" opacity="0.22">
					<path d="M47 29C40 17 27 14 23 18C24 25 34 29 47 29Z"/>
					<path d="M55 29C62 16 75 12 80 16C79 24 68 29 55 29Z"/>
				</g>
				<g fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round">
					<path d="M21 15Q28 8 39 15"/>
					<path d="M64 13Q73 7 82 12"/>
				</g>
				<rect x="43" y="23" width="16" height="13" rx="5" fill="${ribbon}"/>
				<rect x="43" y="23" width="16" height="13" rx="5" fill="${gloss}"/>
			</g>
			<g class="kiln-advent-tag">
				<circle cx="42.500" cy="73" r="15.500" fill="#000" opacity="0.3"/>
				<circle cx="42" cy="71" r="15.500" fill="#fdf6e3" stroke="#d9ae4e" stroke-width="2.500"/>
				<text x="42" y="77.500" text-anchor="middle" font-size="19" font-weight="700" fill="#6e0d17">${day}</text>
			</g>
		</svg>
	`;
}
