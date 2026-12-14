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

import { resolveAudioUrl } from "@/utils/decal";

const MAX_SOUND_MS = 10_000;

let current: HTMLAudioElement | null = null;

export async function playMessageSound(assetId: number): Promise<boolean> {
	const url = await resolveAudioUrl(String(assetId));
	if (!url) return false;
	current?.pause();
	const audio = new Audio(url);
	current = audio;
	try {
		await audio.play();
	} catch {
		return false;
	}
	setTimeout(() => audio.pause(), MAX_SOUND_MS);
	return true;
}
