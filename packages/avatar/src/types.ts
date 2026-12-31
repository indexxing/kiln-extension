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

export type AccessoryTransform = {
	position: [number, number, number];
	rotation: [number, number, number];
	scale: number;
};

export type AvatarIFrameState = {
	useCharacter: boolean;
	items: (number | string)[];
	clothing?: (number | string)[];
	face?: number | string;
	body?: number | string;
	tool?: number | string;
	headColor: string;
	torsoColor: string;
	leftArmColor: string;
	rightArmColor: string;
	leftLegColor: string;
	rightLegColor: string;
	itemTransforms?: Record<string, AccessoryTransform>;
};

export type AvatarProp = {
	url: string;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: number;
};
