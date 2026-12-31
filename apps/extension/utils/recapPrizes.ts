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

export type RecapPrizeSource = "candy" | "bones" | "tickets" | "quests";

export type RecapPrize = { source: RecapPrizeSource; cost?: number };

export const RECAP_PRIZE_SOURCES: {
	id: RecapPrizeSource;
	label: string;
	icon: string;
	headline: string;
}[] = [
	{
		id: "candy",
		label: "Candy",
		icon: "fa-candy-corn",
		headline: "You went door to door",
	},
	{
		id: "tickets",
		label: "Tickets",
		icon: "fa-ticket",
		headline: "You ran the carnival",
	},
	{
		id: "bones",
		label: "Bones",
		icon: "fa-bone",
		headline: "You were a bone collector",
	},
	{
		id: "quests",
		label: "Quests",
		icon: "fa-scroll",
		headline: "You answered Samhaven's call",
	},
];

export const RECAP_EVENT_PRIZES: Record<string, Record<string, RecapPrize>> = {
	halloween26: {
		"Ghoulish Baseball Cap": { source: "quests" },
		"Trick-O-Tote": { source: "quests" },
		"Maroon Ticket Top Hat": { source: "quests" },
		Crossface: { source: "quests" },
		"Candycorn Beats": { source: "candy", cost: 500 },
		Taffylicious: { source: "candy", cost: 3000 },
		"Sugar Rush Wings": { source: "candy", cost: 25000 },
		"Skateboard: Craving Brains": { source: "bones", cost: 250 },
		"Red Dragon Horns": { source: "bones", cost: 500 },
		"Bonebreaker Quiver": { source: "bones", cost: 800 },
		"Bonebreaker Bow": { source: "bones", cost: 800 },
		"Cleaver Clown": { source: "tickets", cost: 500 },
		"Bun The Killer": { source: "tickets", cost: 3000 },
	},
};
