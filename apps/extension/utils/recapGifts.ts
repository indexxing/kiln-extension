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

export type RecapGiftDoor = {
	world: string;
	placeId: number;
	giftId: number;
	rewardId: number | null;
};

const door = (
	world: string,
	placeId: number,
	giftId: number,
	rewardId: number | null,
): RecapGiftDoor => ({ world, placeId, giftId, rewardId });

export const RECAP_GIFT_EVENTS: Record<
	string,
	{ from: string; until: string; doors: RecapGiftDoor[] }
> = {
	christmas26: {
		from: "2026-12-13T19:00:00.000Z",
		until: "2026-12-27T00:00:00.000Z",
		doors: [
			door("Rogue Murderer", 76181, 278394, 284435),
			door("Parkour Universe", 127312, 278466, 284431),
			door("super martin obby!!", 61995, 278467, 284438),
			door("Bunny World", 146439, 278396, 284488),
			door("Candy Factory Tycoon!", 92061, 278468, 284433),
			door("Paint Online", 140231, 278397, 284554),
			door("PolyQuake", 140550, 278392, 284424),
			door("The Solar System Museum", 132458, 278399, 284430),
			door("POLYRUINS", 12536, 278398, 284429),
			door("15 Seconds", 12661, 279360, 284432),
			door("Unnatural Hazards Survival", 22695, 278469, 284437),
			door("Poly Racers", 143092, 278395, null),
			door("City of St. John", 125916, 278393, 284426),
			door("dodge the polish eggs of doom", 8766, 278391, 284428),
			door("Jollytoria Highschool 2", 148562, 279359, 284436),
		],
	},
};
