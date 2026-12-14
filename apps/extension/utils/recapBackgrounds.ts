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

const BLOG =
	"https://blog.polytoria.com/content/images/size/w1200/format/webp/";
const WORLD = "https://cdn.polytoria.com/places/thumbnails/";

export const RECAP_BACKGROUNDS = {
	jollytoriaVillage: `${BLOG}2026/12/Render.png`,
	summerBeach: `${BLOG}2026/08/summer-sale-render.png`,
	desertTown: `${BLOG}2024/12/image_2024-12-22_173106014.png`,
	snowCamp: `${BLOG}2024/12/IMG_1469.png`,
	fireplace: `${BLOG}2023/12/showcase18.png`,
	beachPier: `${BLOG}2023/08/Render5.png`,
	nightHouse: `${BLOG}2022/10/PolytoriaShowcase14.png`,
	foggyShip: `${BLOG}2025/04/thubm.png`,
	treasureIsland: `${BLOG}2025/08/image.png`,
	auroraVillage: `${WORLD}XF0Xrr-FZLZlEhoqnxTcf6YLOGt2Qdrt.png`,
	skyIslands: `${WORLD}D1UdmWNbMV5HILGvATo4P1T7_6R-iQ56.png`,
	floatingIsland: `${WORLD}oq8F-4URTcRapzgI8rQXTv8i2PA9Du7j.png`,
	sunlitHall: `${WORLD}Cf3W5vZFkfOedcqh8BesBMaDCxy6WvEq.png`,
	spiralTower: `${WORLD}Q6e6Ygbxv1g1vk-v50AtaeCrUfB5K4mR.png`,
	cityStreet: `${WORLD}PDJ0TJwlZGet_dkuHWShfnzKkmWVq8X_.png`,
	clockTower: `${WORLD}0lWQmJTvuWqFL7glMKs6zJzkpVrHVUZc.png`,
};

export const INSIGHT_BACKGROUNDS: Record<string, string> = {
	forumShare: RECAP_BACKGROUNDS.cityStreet,
	nightOwl: RECAP_BACKGROUNDS.nightHouse,
	streak: RECAP_BACKGROUNDS.spiralTower,
	rank: RECAP_BACKGROUNDS.clockTower,
	thread: RECAP_BACKGROUNDS.foggyShip,
	rebrand: RECAP_BACKGROUNDS.snowCamp,
	looks: RECAP_BACKGROUNDS.snowCamp,
};
