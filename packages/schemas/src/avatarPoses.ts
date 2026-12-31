import { z } from "zod";

export const BONE_NAMES = [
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
] as const;

const vector = z.tuple([
	z.number().min(-360).max(360),
	z.number().min(-360).max(360),
	z.number().min(-360).max(360),
]);

const bones = z.partialRecord(z.enum(BONE_NAMES), vector);

export const PROP_ID_PATTERN = /^[a-z0-9-]{1,48}$/;

export const PosePropSchema = z.strictObject({
	model: z.string().regex(PROP_ID_PATTERN),
	position: vector.optional(),
	rotation: vector.optional(),
	scale: z.number().min(0.05).max(10).optional(),
});
export type PoseProp = z.infer<typeof PosePropSchema>;

export const PoseDataSchema = z.strictObject({
	aim: bones.optional(),
	turn: bones.optional(),
	hipDrop: z.number().min(-10).max(10).optional(),
	hideTool: z.boolean().optional(),
	props: z.array(PosePropSchema).max(6).optional(),
});
export type PoseData = z.infer<typeof PoseDataSchema>;

export const MyPosesSchema = z.object({
	data: z.object({
		poses: z.array(
			z.object({
				id: z.string(),
				name: z.string(),
				restricted: z.boolean(),
			}),
		),
		selected: z.string().nullable(),
		status: z.enum(["none", "pending", "ready", "failed"]),
		url: z.string().nullable(),
	}),
});
export type MyPoses = z.infer<typeof MyPosesSchema>;
