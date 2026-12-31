import { z } from "zod";

export const REVEALS_AT = Date.parse("2026-12-25T08:00:00-06:00");
export const ENDS_AT = Date.parse("2027-01-01T08:00:00-06:00");
export const DRAWS_AT = ENDS_AT;
export const EXPIRES_AT = Date.parse("2027-01-31T08:00:00-06:00");
export const DRAW_PRIZE_BRICKS = 1150;
export const WIN_MESSAGE = `You won ${DRAW_PRIZE_BRICKS.toLocaleString("en-US")} Bricks from Index! Click to redeem your gift.`;
export const WIN_NOTIFICATION = "gift-draw";
export const redeemUrl = (code: string) =>
	`https://polytoria.gift/${encodeURIComponent(code)}`;
export const POSE_ID = "gift-2026";
export const BONUS_POSE_ID = "snowman";
export const posesRevealed = () => Date.now() >= REVEALS_AT;
export const BADGE_NAME = "2026 Kiln Gift";
export const AUDIO_BRICKS_PER_SECOND = 0.75;
export const AUDIO_MIN_BRICKS = 2;
export const AUDIO_MAX_SECONDS = 300;
export const AUDIO_MAX_BYTES = 20 * 1024 * 1024;
export const MESH_MAX_BYTES = 10 * 1024 * 1024;
export const EXTENSIONS = { audio: ["mp3"], mesh: ["glb"] } as const;

export function audioCost(seconds: number): number {
	return Math.max(
		AUDIO_MIN_BRICKS,
		Math.ceil(seconds * AUDIO_BRICKS_PER_SECOND),
	);
}

export const KindSchema = z.enum(["audio", "mesh"]);
export type Kind = z.infer<typeof KindSchema>;

export const UploadSchema = z.object({
	id: z.string(),
	kind: KindSchema,
	name: z.string(),
	status: z.enum(["pending", "ready", "declined"]),
	costBricks: z.number(),
	assetId: z.number().nullable(),
	reason: z.string().nullable(),
	createdAt: z.string(),
});
export type Upload = z.infer<typeof UploadSchema>;

export const CheckSchema = z.object({
	id: z.enum(["kilnAge", "standing", "visits"]),
	passed: z.boolean(),
	current: z.number().nullable(),
	required: z.number().nullable(),
});
export type Check = z.infer<typeof CheckSchema>;

export const StatusSchema = z.object({
	data: z.object({
		eligible: z.boolean(),
		checks: z.array(CheckSchema),
		audioBricks: z.object({ total: z.number(), used: z.number() }),
		meshes: z.object({ total: z.number(), used: z.number() }),
		worldIdleDays: z.number(),
		audioLocked: z.boolean(),
		audioPoolLeft: z.number(),
		draw: z.object({
			excluded: z.boolean(),
			entered: z.boolean(),
			drawn: z.boolean(),
			minKilnDays: z.number(),
			code: z.string().nullable(),
		}),
		uploads: z.array(UploadSchema),
	}),
});
export type Status = z.infer<typeof StatusSchema>["data"];

export const AccessSchema = z.object({
	data: z.object({ eligible: z.boolean() }),
});

export const WorldSchema = z.object({
	data: z.object({
		eligible: z.boolean(),
		name: z.string().nullable(),
		reason: z.string().nullable(),
	}),
});
export type World = z.infer<typeof WorldSchema>["data"];
