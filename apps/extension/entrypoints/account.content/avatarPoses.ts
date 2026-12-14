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

import * as THREE from "three";

type Vec3 = [number, number, number];

type BoneName =
	| "LowerTorso"
	| "UpperTorso"
	| "Head"
	| "UpperArmL"
	| "LowerArmL"
	| "UpperArmR"
	| "LowerArmR"
	| "UpperLegL"
	| "LowerLegL"
	| "UpperLegR"
	| "LowerLegR";

export interface AvatarPose {
	name: string;
	aim?: Partial<Record<BoneName, Vec3>>;
	turn?: Partial<Record<BoneName, Vec3>>;
	hipDrop?: number;
}

const ARMS_DOWN: AvatarPose["aim"] = {
	UpperArmL: [0.28, -1, 0],
	LowerArmL: [0.16, -1, 0.12],
	UpperArmR: [-0.28, -1, 0],
	LowerArmR: [-0.16, -1, 0.12],
};

export const AVATAR_POSES: Record<string, AvatarPose> = {
	tpose: { name: "T-Pose" },
	wave: {
		name: "Wave",
		aim: {
			...ARMS_DOWN,
			UpperArmR: [-1, 0.15, 0.1],
			LowerArmR: [-0.4, 1, 0.15],
		},
		turn: { Head: [0, 0, 8] },
	},
	cheer: {
		name: "Cheer",
		aim: {
			UpperArmL: [0.85, 0.65, 0],
			LowerArmL: [0.45, 1, 0],
			UpperArmR: [-0.85, 0.65, 0],
			LowerArmR: [-0.45, 1, 0],
			UpperLegL: [0.18, -1, 0],
			LowerLegL: [0.18, -1, 0],
			UpperLegR: [-0.18, -1, 0],
			LowerLegR: [-0.18, -1, 0],
		},
		turn: { Head: [-12, 0, 0] },
	},
	hero: {
		name: "Hands on Hips",
		aim: {
			UpperArmL: [0.8, -0.6, -0.15],
			LowerArmL: [-0.75, -0.65, 0.15],
			UpperArmR: [-0.8, -0.6, -0.15],
			LowerArmR: [0.75, -0.65, 0.15],
			UpperLegL: [0.16, -1, 0],
			LowerLegL: [0.12, -1, 0],
			UpperLegR: [-0.16, -1, 0],
			LowerLegR: [-0.12, -1, 0],
		},
		turn: { UpperTorso: [-4, 0, 0], Head: [-4, 0, 0] },
	},
	point: {
		name: "Point",
		aim: {
			...ARMS_DOWN,
			UpperArmR: [-0.25, 0.05, 1],
			LowerArmR: [-0.1, 0.05, 1],
		},
		turn: { UpperTorso: [0, 10, 0] },
	},
	flex: {
		name: "Flex",
		aim: {
			UpperArmL: [1, 0.05, 0],
			LowerArmL: [-0.15, 1, 0],
			UpperArmR: [-1, 0.05, 0],
			LowerArmR: [0.15, 1, 0],
			UpperLegL: [0.2, -1, 0],
			LowerLegL: [0.12, -1, 0],
			UpperLegR: [-0.2, -1, 0],
			LowerLegR: [-0.12, -1, 0],
		},
	},
	run: {
		name: "Running",
		aim: {
			UpperArmL: [0.28, -0.75, -0.65],
			LowerArmL: [0.18, -0.65, 0.75],
			UpperArmR: [-0.28, -0.6, 0.75],
			LowerArmR: [-0.15, 0.55, 0.85],
			UpperLegL: [0.04, -0.9, 0.45],
			LowerLegL: [0.02, -1, 0],
			UpperLegR: [-0.04, -0.93, -0.36],
			LowerLegR: [-0.02, -0.7, -0.7],
		},
		turn: { UpperTorso: [12, 0, 0], Head: [-8, 0, 0] },
	},
	sit: {
		name: "Sitting",
		aim: {
			UpperArmL: [0.28, -1, 0.2],
			LowerArmL: [0.05, -0.45, 1],
			UpperArmR: [-0.28, -1, 0.2],
			LowerArmR: [-0.05, -0.45, 1],
			UpperLegL: [0.12, 0, 1],
			LowerLegL: [0.08, -1, 0.05],
			UpperLegR: [-0.12, 0, 1],
			LowerLegR: [-0.08, -1, 0.05],
		},
		hipDrop: 2.5,
	},
};

const BONE_ORDER: BoneName[] = [
	"LowerTorso",
	"UpperTorso",
	"Head",
	"UpperArmL",
	"LowerArmL",
	"UpperArmR",
	"LowerArmR",
	"UpperLegL",
	"LowerLegL",
	"UpperLegR",
	"LowerLegR",
];

interface RigBone {
	bone: THREE.Object3D;
	position: THREE.Vector3;
	quaternion: THREE.Quaternion;
	worldQuaternion: THREE.Quaternion;
}

export type Rig = Map<string, RigBone>;

export function captureRig(root: THREE.Object3D): Rig {
	root.updateMatrixWorld(true);
	const rig: Rig = new Map();
	root.traverse((node) => {
		if (!(node instanceof THREE.SkinnedMesh)) return;
		for (const bone of node.skeleton.bones) {
			const name = bone.name.replace(/_\d+$/, "").replace(/\./g, "");
			if (rig.has(name)) continue;
			rig.set(name, {
				bone,
				position: bone.position.clone(),
				quaternion: bone.quaternion.clone(),
				worldQuaternion: bone.getWorldQuaternion(new THREE.Quaternion()),
			});
		}
	});
	return rig;
}

export function resetRig(rig: Rig): void {
	for (const { bone, position, quaternion } of rig.values()) {
		bone.position.copy(position);
		bone.quaternion.copy(quaternion);
	}
}

export function applyPose(rig: Rig, pose: AvatarPose): void {
	resetRig(rig);

	for (const name of BONE_ORDER) {
		const entry = rig.get(name);
		if (!entry) continue;
		const { bone, quaternion, worldQuaternion } = entry;

		const aim = pose.aim?.[name];
		if (aim) {
			const restDirection = new THREE.Vector3(0, 1, 0).applyQuaternion(
				worldQuaternion,
			);
			const target = new THREE.Quaternion()
				.setFromUnitVectors(
					restDirection,
					new THREE.Vector3(...aim).normalize(),
				)
				.multiply(worldQuaternion);
			const parent = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
			bone.quaternion.copy(parent.invert().multiply(target));
		}

		const turn = pose.turn?.[name];
		if (turn) {
			const [x, y, z] = turn.map(THREE.MathUtils.degToRad);
			bone.quaternion
				.copy(quaternion)
				.multiply(
					new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)),
				);
		}
	}

	const hips = rig.get("LowerTorso");
	if (hips && pose.hipDrop) hips.bone.position.y -= pose.hipDrop;
}
