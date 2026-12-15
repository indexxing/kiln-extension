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

const TOKENS: Record<string, string> = {
	"#": "\\d+",
	"+": "[^/]+",
	"*": ".*",
};

export function matchesPath(pattern: string, pathname: string): boolean {
	const path = pathname.replace(/(.)\/+$/, "$1");
	const source = pattern.replace(
		/[#+*]|[.?^${}()|[\]\\]/g,
		(char) => TOKENS[char] ?? `\\${char}`,
	);
	return new RegExp(`^${source}$`).test(path);
}
