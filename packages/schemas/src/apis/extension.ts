import z from "zod";

export const RecapEventConfigSchema = z.object({
	slug: z.string(),
	name: z.string(),
	placeId: z.number(),
	icon: z.string().regex(/^fa-[a-z0-9-]+$/),
	accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});
export type RecapEventConfig = z.infer<typeof RecapEventConfigSchema>;

export const CurrentEventConfigSchema = z.object({
	name: z.string(),
	link: z
		.string()
		.regex(/^(https:\/\/polytoria\.com\/|\/places\/)[^\s'"()\\]*$/),
	backgroundUrl: z.string().regex(/^https:\/\/[^\s'"()\\]+$/),
	description: z.string().optional(),
	entityLabel: z.string().optional(),
	slug: z.string().optional(),
	backgroundGradient: z
		.string()
		.regex(/^(linear|radial|conic)-gradient\([^'"\\;{}]*\)$/)
		.optional()
		.catch(undefined),
});
export type CurrentEventConfig = z.infer<typeof CurrentEventConfigSchema>;

export const ExtensionConfigSchema = z.object({
	latestVersion: z.string(),
	notices: z.array(
		z.object({
			id: z.string(),
			message: z.string(),
			type: z.enum(["info", "warning"]),
		}),
	),
	apiAvailability: z.object({
		public: z.boolean(),
		internal: z.boolean(),
		extension: z.boolean(),
		proxy: z.boolean(),
		currencyRates: z.boolean(),
	}),
	flags: z.record(z.string(), z.boolean()),
	limits: z.object({
		maxPinnedWorlds: z.number().positive().default(25),
		maxNFTItems: z.number().positive().default(50),
		maxNFTSerialsPerItem: z.number().positive().default(10),
		maxNLFItems: z.number().positive().default(50),
		maxBlockedTraders: z.number().positive().default(200),
		maxPublishedThemes: z.number().positive().default(15),
		maxPublishedAddons: z.number().positive().default(5),
		maxAddonThumbnailBytes: z.number().positive().default(524288),
		maxPinnedAchievements: z.number().positive().default(5),
		minReviewPlaytimeMinutes: z.number().nonnegative().default(5),
		maxStarredImages: z.number().positive().default(100),
		maxProfileThemeSlots: z.number().positive().default(3),
		maxProfileThemeStickers: z.number().positive().default(30),
		maxProfileThemeNotes: z.number().positive().default(10),
		maxTradeTemplateSlots: z.number().positive().default(3),
		maxGroupMembers: z.number().positive().default(50),
		maxAddonPackageBytes: z.number().positive().default(5242880),
		maxModelBytes: z.number().positive().default(41943040),
		maxProfileThemeVideos: z.number().positive().default(2),
		maxProfileThemeMusicTracks: z.number().positive().default(20),
		maxOutfits: z.number().positive().default(50),
		maxPublicOutfits: z.number().positive().default(100),
		maxGroupsPerUser: z.number().positive().default(50),
		maxPendingGroupInvites: z.number().positive().default(20),
		maxAddonInstalls: z.number().positive().default(10),
		maxDirectMessageLength: z.number().positive().default(1000),
		maxGroupMessageLength: z.number().positive().default(1000),
		maxSyncedBlocks: z.number().positive().default(5000),
		giftAudioBricks: z.number().nonnegative().default(150),
		giftAudioPoolBricks: z.number().nonnegative().default(1500),
		giftDrawMinKilnDays: z.number().nonnegative().default(30),
		giftMeshes: z.number().nonnegative().default(5),
		giftMinKilnDays: z.number().nonnegative().default(30),
		giftMinPlaceVisits: z.number().nonnegative().default(0),
		giftMaxRiskScore: z.number().nonnegative().default(30),
		giftMaxWorldIdleDays: z.number().nonnegative().default(60),
	}),
	users: z.object({
		generativeAI: z.array(z.number()),
	}),
	recapEvents: z.record(z.string(), z.array(RecapEventConfigSchema)).optional(),
	currentEvent: CurrentEventConfigSchema.optional(),
});
export type ExtensionConfig = z.infer<typeof ExtensionConfigSchema>;

export const MetadataSchema = z.object({
	endpoints: z.object({
		public: z.string(),
		internal: z.string(),
		extension: z.string(),
		proxy: z.string(),
		currencyRates: z.string(),
	}),
	economy: z.object({
		membershipTax: z.object({
			free: z.number().min(0).max(1),
			plus: z.number().min(0).max(1),
			plusDeluxe: z.number().min(0).max(1),
		}),
		visitsPerBrick: z.number().nonnegative(),
	}),
});
export type Metadata = z.infer<typeof MetadataSchema>;

export const JollytoriaApi = z.object({
	data: z.object({
		slug: z.string(),
		startsAt: z.iso.datetime(),
		endsAt: z.iso.datetime(),
		gifts: z.array(
			z.object({
				day: z.number().int(),
				placeId: z.number().int(),
				howTo: z.string(),
				itemId: z.number().int().nullable(),
			}),
		),
	}),
});
export type JollytoriaApi = z.infer<typeof JollytoriaApi>;

export const CurrentSessionApi = z.object({
	data: z.discriminatedUnion("state", [
		z.object({ state: z.literal("pending") }),
		z.object({
			state: z.literal("verified"),
			id: z.number(),
			likes: z.number(),
			linkedAt: z.string().nullable(),
			probation: z.boolean().optional(),
		}),
	]),
});
export type CurrentSessionApi = z.infer<typeof CurrentSessionApi>;

export const AuthStartApi = z.object({
	data: z.object({
		phrase: z.string(),
		token: z.string(),
	}),
});
export type AuthStartApi = z.infer<typeof AuthStartApi>;

export const AuthEndApi = z.object({
	data: z.object({
		userId: z.number(),
		accessToken: z.string(),
		refreshToken: z.string(),
	}),
});
export type AuthEndApi = z.infer<typeof AuthEndApi>;

export const RefreshTokenApi = z.object({
	data: z.object({
		accessToken: z.string(),
		refreshToken: z.string(),
	}),
});
export type RefreshTokenApi = z.infer<typeof RefreshTokenApi>;

export const AuthBanStatusApi = z.object({
	data: z.object({
		banned: z.boolean(),
		reason: z.string().nullable(),
		bannedAt: z.string().nullable(),
	}),
});
export type AuthBanStatusApi = z.infer<typeof AuthBanStatusApi>;

export const ErrorGeneric = z.object({
	data: z.null(),
	error: z.object({
		code: z.string(),
		message: z.string(),
	}),
});
export type ErrorGeneric = z.infer<typeof ErrorGeneric>;

export const CurrencyExchangeRate = z.object({
	date: z.iso.date(),
	usd: z.record(z.string(), z.number()),
});
export type CurrencyExchangeRate = z.infer<typeof CurrencyExchangeRate>;

export const RetroItemsApi = z.object({
	data: z.array(
		z.object({
			id: z.number(),
			accessoryType: z.string(),
			name: z.string(),
			assetUrl: z.url().nullable().optional(),
			createdAt: z.string().nullable().optional(),
			updatedAt: z.string().nullable().optional(),
		}),
	),
	meta: z.object({
		currentPage: z.number(),
		perPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
	}),
	links: z.object({
		self: z.string(),
		first: z.string(),
		last: z.string(),
		next: z.string().optional(),
		prev: z.string().optional(),
	}),
});
export type RetroItemsApi = z.infer<typeof RetroItemsApi>;

export const FavoritedPlaceIdsApi = z.object({
	data: z.array(z.number()),
	meta: z.object({
		currentPage: z.number(),
		perPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
	}),
	links: z.object({
		self: z.string(),
		first: z.string(),
		last: z.string(),
	}),
});
export type FavoritedPlaceIdsApi = z.infer<typeof FavoritedPlaceIdsApi>;

export const GreatDivideStatsApi = z.object({
	id: z.number().int().positive(),
	team: z.enum(["phantoms", "cobras"]),
	rank: z.enum([
		"recruit",
		"corporal",
		"sergeant",
		"lieutenant",
		"team captain",
	]),
	kills: z.int().nonnegative(),
	deaths: z.int().nonnegative(),
	pointsScored: z.int().nonnegative(),
	cashEarned: z.int().nonnegative(),
	flagsCaptured: z.int().nonnegative(),
	flagsReturned: z.int().nonnegative(),
	airdropsCollected: z.int().nonnegative(),
	obelisksDestroyed: z.int().nonnegative(),
	blocksPlaced: z.int().nonnegative(),
	blocksDestroyed: z.int().nonnegative(),
	headshots: z.int().nonnegative(),
	//enlistedAt: z.string(),
	lastRoundSeen: z.int().nonnegative(),
});
export type GreatDivideStatsApi = z.infer<typeof GreatDivideStatsApi>;

export const VersionOverride = z.object({
	id: z.number(),
	condition: z.object({
		minVersion: z.string().optional(),
		maxVersion: z.string().optional(),
	}),
	flags: z.record(z.string(), z.union([z.boolean(), z.number(), z.string()])),
	note: z.string().optional(),
});
export const VersionOverridesSchema = z.array(VersionOverride);
export type VersionOverride = z.infer<typeof VersionOverride>;

export const VersionPatch = z.object({
	version: z.string(),
	applied: z.boolean(),
	flags: z
		.record(z.string(), z.union([z.boolean(), z.number(), z.string()]))
		.optional(),
	notes: z.array(z.string()).optional(),
});
export const VersionPatchesSchema = z.array(VersionPatch);
export type VersionPatch = z.infer<typeof VersionPatch>;

export const BlockedTraders = z.object({
	data: z.array(z.number()),
});
export type BlockedTradersApi = z.infer<typeof BlockedTraders>;

export const LikeCountApi = z.object({
	data: z.object({ count: z.number() }),
});
export type LikeCountApi = z.infer<typeof LikeCountApi>;

export const KilnUsageApi = z.object({
	data: z.object({ linkedAt: z.string().nullable() }),
});
export type KilnUsageApi = z.infer<typeof KilnUsageApi>;

export const UserTimezoneApi = z.object({
	data: z.object({ timezone: z.string().nullable() }),
});
export type UserTimezoneApi = z.infer<typeof UserTimezoneApi>;

export const UserPronounsApi = z.object({
	data: z.object({ pronouns: z.string().nullable() }),
});
export type UserPronounsApi = z.infer<typeof UserPronounsApi>;

export const UserEditingStatusApi = z.object({
	data: z.object({ editing: z.boolean() }),
});
export type UserEditingStatusApi = z.infer<typeof UserEditingStatusApi>;

export const WorldEditTimeApi = z.object({
	data: z.array(z.object({ name: z.string(), totalSeconds: z.number() })),
});
export type WorldEditTimeApi = z.infer<typeof WorldEditTimeApi>;

export const UserDonationApi = z.object({
	data: z.object({ url: z.string().nullable() }),
});
export type UserDonationApi = z.infer<typeof UserDonationApi>;

export const PlaceAiDisclosuresApi = z.object({
	data: z.object({
		icon: z.boolean(),
		thumbnails: z.number(),
	}),
});
export type PlaceAiDisclosuresApi = z.infer<typeof PlaceAiDisclosuresApi>;

export const PlaceAiDisclosuresBatchApi = z.object({
	data: z.record(
		z.string(),
		z.object({ icon: z.boolean(), thumbnails: z.number() }),
	),
});
export type PlaceAiDisclosuresBatchApi = z.infer<
	typeof PlaceAiDisclosuresBatchApi
>;

export const PlaceRecommendationTag = z.enum(["early_gem", "new", "safe"]);
export type PlaceRecommendationTag = z.infer<typeof PlaceRecommendationTag>;

export const PlaceRecommendation = z.object({
	placeId: z.number(),
	name: z.string().nullable(),
	thumbnailUrl: z.string().nullable(),
	/** distinct players with a 60s+ visit in the recommender's data */
	players: z.number(),
	/** estimated age in days (from placeId order and first sighting) */
	ageDays: z.number(),
	tag: PlaceRecommendationTag.nullable(),
	/** cosine similarity to the closest input place, null for "rising" picks */
	similarity: z.number().nullable(),
	/** the input place this is most similar to, null for "rising" picks */
	becausePlaceId: z.number().nullable(),
});
export type PlaceRecommendation = z.infer<typeof PlaceRecommendation>;

export const PlaceRecommendationsApi = z.object({
	data: z.object({
		/** "similar" = co-play based; "rising" = cold-start fallback of new worlds */
		source: z.enum(["similar", "rising"]),
		recommendations: z.array(PlaceRecommendation),
	}),
});
export type PlaceRecommendationsApi = z.infer<typeof PlaceRecommendationsApi>;

export const LikeStatusApi = z.object({
	data: z.object({ liked: z.boolean() }),
});
export type LikeStatusApi = z.infer<typeof LikeStatusApi>;

export const PublishThemeApi = z.object({
	data: z.object({
		id: z.string(),
		approvalStatus: z.string(),
	}),
});
export type PublishThemeApi = z.infer<typeof PublishThemeApi>;

const PendingTheme = z.object({
	id: z.string(),
	userId: z.number(),
	name: z.string(),
	accentColor: z.string(),
	navbarColor: z.string(),
	fontFamily: z.string().nullable().optional(),
	customCss: z.string().nullable().optional(),
	backgroundImage: z.string().nullable().optional(),
	approvalStatus: z.string(),
	createdAt: z.string().nullable().optional(),
});
export const AdminPendingThemesApi = z.object({ data: z.array(PendingTheme) });
export type AdminPendingThemesApi = z.infer<typeof AdminPendingThemesApi>;

export const AdminReviewThemeApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type AdminReviewThemeApi = z.infer<typeof AdminReviewThemeApi>;

export const AdminDeleteThemeApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type AdminDeleteThemeApi = z.infer<typeof AdminDeleteThemeApi>;

export const AdminDeletePlaceReviewApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type AdminDeletePlaceReviewApi = z.infer<
	typeof AdminDeletePlaceReviewApi
>;

export const PlaceAiReportApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type PlaceAiReportApi = z.infer<typeof PlaceAiReportApi>;

export const AdminAiReportsApi = z.object({
	data: z.array(
		z.object({
			id: z.string(),
			placeId: z.number(),
			userId: z.number(),
			kind: z.enum(["missing", "incorrect"]),
			details: z.string().nullable(),
			createdAt: z.string(),
		}),
	),
});
export type AdminAiReportsApi = z.infer<typeof AdminAiReportsApi>;

export const AdminPlaceImage = z.object({ hash: z.string(), url: z.string() });

export const AdminPlaceAiDisclosuresApi = z.object({
	data: z.object({
		images: z.object({
			icon: AdminPlaceImage.nullable(),
			thumbnails: z.array(AdminPlaceImage),
		}),
		disclosures: z.array(
			z.object({
				id: z.number(),
				placeId: z.number(),
				kind: z.enum(["icon", "thumbnail"]),
				imageHash: z.string(),
				active: z.boolean(),
				createdAt: z.string(),
			}),
		),
	}),
});
export type AdminPlaceAiDisclosuresApi = z.infer<
	typeof AdminPlaceAiDisclosuresApi
>;

export const AdminAiDisclosedPlacesApi = z.object({
	data: z.array(z.object({ placeId: z.number(), kinds: z.array(z.string()) })),
});
export type AdminAiDisclosedPlacesApi = z.infer<
	typeof AdminAiDisclosedPlacesApi
>;

export const AdminAiDisclosureOkApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type AdminAiDisclosureOkApi = z.infer<typeof AdminAiDisclosureOkApi>;

export const AdminBanUserApi = z.object({
	data: z.object({ ok: z.boolean(), banned: z.boolean() }),
});
export type AdminBanUserApi = z.infer<typeof AdminBanUserApi>;

export const AdminBannedUsersApi = z.object({
	data: z.array(
		z.object({
			userId: z.number(),
			username: z.string().nullable(),
			bannedAt: z.string(),
			reason: z.string().nullable(),
			version: z.string().nullable(),
			linked: z.boolean(),
			linkedAccounts: z
				.array(
					z.object({
						userId: z.number(),
						username: z.string().nullable(),
						bannedAt: z.string().nullable(),
						signals: z.array(z.enum(["client", "ip"])),
						lastSeenAt: z.string(),
					}),
				)
				.default([]),
		}),
	),
	meta: z.object({
		currentPage: z.number(),
		perPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
	}),
});
export type AdminBannedUsersApi = z.infer<typeof AdminBannedUsersApi>;

export const AdminUserRiskApi = z.object({
	data: z.object({
		userId: z.number(),
		username: z.string().nullable(),
		trusted: z.boolean(),
		profileChecked: z.boolean(),
		score: z.number(),
		verdict: z.enum(["allow", "review", "hold"]),
		factors: z.array(
			z.object({
				factor: z.string(),
				weight: z.number(),
				detail: z.string().optional(),
			}),
		),
		thresholds: z.object({ review: z.number(), hold: z.number() }),
		moderationTier: z.enum(["lenient", "standard", "strict"]),
		events: z.array(
			z.object({
				kind: z.string(),
				weight: z.number(),
				detail: z.string().nullable(),
				createdAt: z.string(),
			}),
		),
	}),
});
export type AdminUserRiskApi = z.infer<typeof AdminUserRiskApi>;

export const AdminTrustUserApi = z.object({
	data: z.object({ ok: z.boolean(), trusted: z.boolean() }),
});
export type AdminTrustUserApi = z.infer<typeof AdminTrustUserApi>;

export const AdminAdjustRiskApi = z.object({
	data: z.object({ ok: z.boolean(), adjustment: z.number() }),
});
export type AdminAdjustRiskApi = z.infer<typeof AdminAdjustRiskApi>;

export const AdminClearRiskHitsApi = z.object({
	data: z.object({ ok: z.boolean(), cleared: z.number() }),
});
export type AdminClearRiskHitsApi = z.infer<typeof AdminClearRiskHitsApi>;

export const UnpublishThemeApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type UnpublishThemeApi = z.infer<typeof UnpublishThemeApi>;

const PublishedThemeEffect = z.object({
	id: z.string(),
	slot: z.enum([
		"global",
		"cards",
		"buttons",
		"inputs",
		"navbar",
		"modals",
		"avatars",
	]),
	type: z.enum([
		"border-radius",
		"box-shadow",
		"border-width",
		"border-color",
		"border-style",
		"background-color",
		"letter-spacing",
		"text-transform",
		"frame-image",
		"frame-shape",
		"clicking-sound",
		"background-music",
	]),
	value: z.union([z.string(), z.number()]),
});

export const PROFILE_AMBIENT_TYPES = [
	"snow",
	"stars",
	"rain",
	"bubbles",
	"fireflies",
	"petals",
	"bats",
	"ghosts",
	"spiders",
	"leaves",
	"feathers",
	"snowflakes",
	"lights",
	"ornaments",
	"candycanes",
	"starsofdavid",
	"dreidels",
	"gelt",
	"menorah",
	"fireworks",
	"champagne",
	"confetti",
	"discoball",
	"balldrop",
] as const;

export const ProfileAmbient = z.object({
	type: z.enum(PROFILE_AMBIENT_TYPES),
	density: z.number(),
	color: z.string().optional(),
	side: z.enum(["left", "right"]).optional(),
});
export type ProfileAmbient = z.infer<typeof ProfileAmbient>;

export const ProfileCardStyle = z.object({
	preset: z.enum(["solid", "glass", "outline", "gradient"]),
	tint: z.string().optional(),
	opacity: z.number().optional(),
	radius: z.number().optional(),
	hover: z.enum(["none", "lift", "glow", "tilt"]).optional(),
	liquidGlass: z.boolean().optional(),
	snowHeaders: z.boolean().optional(),
});
export type ProfileCardStyle = z.infer<typeof ProfileCardStyle>;

export const ProfilePointerEffects = z.object({
	click: z
		.enum([
			"sparkles",
			"hearts",
			"ripples",
			"confetti",
			"pumpkins",
			"bats",
			"leaves",
			"acorns",
			"gifts",
			"bells",
			"snowflakes",
			"gelt",
			"dreidels",
			"starsofdavid",
			"fireworks",
			"champagne",
			"poppers",
		])
		.optional(),
	trail: z
		.enum([
			"sparkles",
			"dots",
			"hearts",
			"glow",
			"ghosts",
			"leaves",
			"snowflakes",
			"lights",
			"starsofdavid",
			"flames",
			"sparklers",
			"champagne",
		])
		.optional(),
	color: z.string().optional(),
});
export type ProfilePointerEffects = z.infer<typeof ProfilePointerEffects>;

export const GetPublishedThemeApi = z.object({
	data: z.object({
		id: z.string(),
		userId: z.number(),
		username: z.string().nullable().optional(),
		thumbnailUrl: z.string().nullable().optional(),
		name: z.string(),
		accentColor: z.string(),
		navbarColor: z.string(),
		fontFamily: z.string().nullable().optional(),
		customCss: z.string().nullable().optional(),
		backgroundImage: z.string().nullable().optional(),
		backgroundOverlayColor: z.string().nullable().optional(),
		backgroundOverlayOpacity: z.number().nullable().optional(),
		navbarIconColor: z.string().nullable().optional(),
		cursorUrl: z.string().nullable().optional(),
		effects: z.array(PublishedThemeEffect).nullable().optional(),
		colorTokens: z.record(z.string(), z.string()).nullable().optional(),
		ambient: ProfileAmbient.nullable().optional(),
		cardStyle: ProfileCardStyle.nullable().optional(),
		pointerEffects: ProfilePointerEffects.nullable().optional(),
	}),
});
export type GetPublishedThemeApi = z.infer<typeof GetPublishedThemeApi>;

const GalleryTheme = z.object({
	id: z.string(),
	userId: z.number(),
	username: z.string().nullable().optional(),
	name: z.string(),
	accentColor: z.string(),
	navbarColor: z.string(),
	fontFamily: z.string().nullable().optional(),
	backgroundImage: z.string().nullable().optional(),
	thumbnailUrl: z.string().nullable().optional(),
	effects: z.array(PublishedThemeEffect).nullable().optional(),
	hasCustomCss: z.boolean().optional(),
	inaccessible: z.boolean().optional(),
});
export const ThemeGalleryApi = z.object({
	data: z.array(GalleryTheme),
	meta: z.object({
		currentPage: z.number(),
		perPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
	}),
});
export type ThemeGalleryApi = z.infer<typeof ThemeGalleryApi>;

export const ReportThemeApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type ReportThemeApi = z.infer<typeof ReportThemeApi>;

export const AddonCapability = z.object({
	id: z.string(),
	label: z.string(),
	description: z.string(),
	risk: z.enum(["low", "medium", "high"]),
});
export type AddonCapability = z.infer<typeof AddonCapability>;

export const LibraryAddon = z.object({
	id: z.string(),
	identifier: z.string(),
	userId: z.number(),
	username: z.string().nullable(),
	downloads: z.number(),
	updatedAt: z.string(),
	name: z.string(),
	description: z.string(),
	version: z.string(),
	changelog: z.string().nullable(),
	sha256: z.string(),
	sizeBytes: z.number(),
	capabilities: z.array(AddonCapability),
	domains: z.array(z.string()),
	reviewedAt: z.string().nullable(),
	thumbnailUrl: z.string().nullable(),
});
export type LibraryAddon = z.infer<typeof LibraryAddon>;

export const AddonLibraryApi = z.object({
	data: z.array(LibraryAddon),
	meta: z.object({
		currentPage: z.number(),
		perPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
		disclaimer: z.string(),
	}),
});
export type AddonLibraryApi = z.infer<typeof AddonLibraryApi>;

export const MyAddonsApi = z.object({
	data: z.object({
		items: z.array(
			z.object({
				id: z.string(),
				identifier: z.string(),
				status: z.enum(["active", "removed", "deleted"]),
				removalReason: z.string().nullable(),
				downloads: z.number(),
				name: z.string(),
				live: z
					.object({
						name: z.string(),
						description: z.string(),
						thumbnailUrl: z.string().nullable(),
					})
					.nullable(),
				listed: z.boolean(),
				liveVersion: z.string().nullable(),
				latestVersion: z.string().nullable(),
				latestStatus: z
					.enum(["pending", "approved", "declined", "superseded"])
					.nullable(),
				declineReason: z.string().nullable(),
				capabilities: z.array(AddonCapability),
			}),
		),
		used: z.number(),
		limit: z.number(),
		canPublish: z.boolean(),
	}),
});
export type MyAddonsApi = z.infer<typeof MyAddonsApi>;

export const PublishAddonApi = z.object({
	data: z.object({
		id: z.string(),
		versionId: z.string(),
		identifier: z.string(),
		version: z.string(),
		sha256: z.string(),
		isUpdate: z.boolean(),
		capabilities: z.array(AddonCapability),
		domains: z.array(z.string()),
	}),
});
export type PublishAddonApi = z.infer<typeof PublishAddonApi>;

export const AddonOkApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type AddonOkApi = z.infer<typeof AddonOkApi>;

export const ProfileLayout = z.object({
	order: z.array(z.string()),
	hidden: z.array(z.string()),
});
export type ProfileLayout = z.infer<typeof ProfileLayout>;

export const ProfileUsernameStyle = z.object({
	mode: z.enum(["solid", "gradient"]),
	color1: z.string(),
	color2: z.string().optional(),
	animated: z.boolean().optional(),
	glowColor: z.string().optional(),
	glowSize: z.number().optional(),
	fontFamily: z.string().optional(),
});
export type ProfileUsernameStyle = z.infer<typeof ProfileUsernameStyle>;

export const ProfileBanner = z.object({
	url: z.string(),
	height: z.number(),
	position: z.enum(["top", "center", "bottom"]),
});
export type ProfileBanner = z.infer<typeof ProfileBanner>;

export const ProfileSticker = z.object({
	id: z.string(),
	url: z.string(),
	anchor: z.string(),
	x: z.number(),
	y: z.number(),
	size: z.number(),
	rotation: z.number(),
	layer: z.enum(["front", "back"]),
});
export type ProfileSticker = z.infer<typeof ProfileSticker>;

export const ProfileNote = z.object({
	id: z.string(),
	text: z.string(),
	anchor: z.string(),
	x: z.number(),
	y: z.number(),
	size: z.number(),
	rotation: z.number(),
	color: z.string(),
	background: z.string(),
	layer: z.enum(["front", "back"]),
});
export type ProfileNote = z.infer<typeof ProfileNote>;

export const ProfileVideo = z.object({
	id: z.string(),
	videoId: z.string(),
});
export type ProfileVideo = z.infer<typeof ProfileVideo>;

export const ProfileMusicTrack = z.object({
	id: z.string(),
	assetId: z.number(),
	title: z.string(),
});
export type ProfileMusicTrack = z.infer<typeof ProfileMusicTrack>;

export const ProfileAvatarBackdrop = z.discriminatedUnion("type", [
	z.object({
		type: z.literal("gradient"),
		color1: z.string(),
		color2: z.string(),
		angle: z.number(),
		opacity: z.number().optional(),
	}),
	z.object({
		type: z.literal("image"),
		url: z.string(),
		fit: z.enum(["cover", "contain"]),
		opacity: z.number().optional(),
	}),
]);
export type ProfileAvatarBackdrop = z.infer<typeof ProfileAvatarBackdrop>;

const ProfileTheme = z.object({
	userId: z.number(),
	accentColor: z.string(),
	navbarColor: z.string(),
	fontFamily: z.string().nullable().optional(),
	customCss: z.string().nullable().optional(),
	backgroundImage: z.string().nullable().optional(),
	backgroundOverlayColor: z.string().nullable().optional(),
	backgroundOverlayOpacity: z.number().nullable().optional(),
	navbarIconColor: z.string().nullable().optional(),
	cursorUrl: z.string().nullable().optional(),
	effects: z.array(PublishedThemeEffect).nullable().optional(),
	colorTokens: z.record(z.string(), z.string()).nullable().optional(),
	layout: ProfileLayout.nullable().optional(),
	usernameStyle: ProfileUsernameStyle.nullable().optional(),
	banner: ProfileBanner.nullable().optional(),
	ambient: ProfileAmbient.nullable().optional(),
	stickers: z.array(ProfileSticker).nullable().optional(),
	notes: z.array(ProfileNote).nullable().optional(),
	videos: z.array(ProfileVideo).nullable().optional(),
	music: z.array(ProfileMusicTrack).nullable().optional(),
	cardStyle: ProfileCardStyle.nullable().optional(),
	avatarBackdrop: ProfileAvatarBackdrop.nullable().optional(),
	pointerEffects: ProfilePointerEffects.nullable().optional(),
	inaccessible: z.boolean().optional(),
	enabled: z.number(),
	approvalStatus: z.string(),
	createdAt: z.string().nullable().optional(),
	updatedAt: z.string().nullable().optional(),
});

/** Data is null when the player has no theme, or none that's visible to the
 *  requester. */
export const ProfileThemeApi = z.object({ data: ProfileTheme.nullable() });
export type ProfileThemeApi = z.infer<typeof ProfileThemeApi>;

const ProfileThemeSlot = z.object({
	slot: z.number(),
	name: z.string().nullable().optional(),
	live: z.boolean(),
	theme: ProfileTheme.omit({
		userId: true,
		inaccessible: true,
		enabled: true,
		approvalStatus: true,
		createdAt: true,
		updatedAt: true,
	}),
	updatedAt: z.string().nullable().optional(),
});
export type ProfileThemeSlot = z.infer<typeof ProfileThemeSlot>;

export const ProfileThemeSlotsApi = z.object({
	data: z.array(ProfileThemeSlot),
});
export type ProfileThemeSlotsApi = z.infer<typeof ProfileThemeSlotsApi>;

export const ProfileThemeOkApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type ProfileThemeOkApi = z.infer<typeof ProfileThemeOkApi>;

export const AdminPendingProfileThemesApi = z.object({
	data: z.array(ProfileTheme),
});
export type AdminPendingProfileThemesApi = z.infer<
	typeof AdminPendingProfileThemesApi
>;

export const PinnedAchievementsApi = z.object({
	data: z.array(z.number()),
});
export type PinnedAchievementsApi = z.infer<typeof PinnedAchievementsApi>;

export const NFTItems = z.object({
	data: z.array(
		z.object({
			itemId: z.number(),
			serials: z.array(z.number()).nullable(),
		}),
	),
});
export type NFTItemsApi = z.infer<typeof NFTItems>;

export const NLFItems = z.object({
	data: z.array(z.number()),
});
export type NLFItemsApi = z.infer<typeof NLFItems>;

export const ItemThumbnailMap = z.object({
	data: z.record(z.string(), z.number().nullable()),
});
export type ItemThumbnailMapApi = z.infer<typeof ItemThumbnailMap>;

const EventItem = z.object({
	id: z.number(),
	name: z.string(),
	thumbnailUrl: z.string(),
});

export const EventForItemApi = z.object({
	data: z.object({
		event: z.object({ id: z.number(), slug: z.string(), name: z.string() }),
		items: z.array(EventItem),
	}),
});
export type EventForItemApi = z.infer<typeof EventForItemApi>;

export const EventsListApi = z.object({
	data: z.array(
		z.object({
			id: z.number(),
			slug: z.string(),
			name: z.string(),
			date: z.string().nullable(),
			link: z.string().nullable(),
		}),
	),
});
export type EventsListApi = z.infer<typeof EventsListApi>;

export const EventItemsApi = z.object({
	data: z.array(EventItem),
});
export type EventItemsApi = z.infer<typeof EventItemsApi>;

export const EventOwnershipApi = z.object({
	data: z.array(z.object({ slug: z.string(), itemIds: z.array(z.number()) })),
});
export type EventOwnershipApi = z.infer<typeof EventOwnershipApi>;

export const KilnRecapUsageApi = z.object({
	data: z.object({
		year: z.number(),
		memberSince: z.string().nullable(),
		likesReceived: z.number(),
		reviewsWritten: z.number(),
		reviewReplies: z.number(),
		messagesSent: z.number(),
		worldsFavorited: z.number(),
		outfitsSaved: z.number(),
		themesCreated: z.number(),
		achievementsPinned: z.number(),
	}),
});
export type KilnRecapUsageApi = z.infer<typeof KilnRecapUsageApi>;

const RecapCount = z.number().int().nonnegative();
const RecapMs = z.number().nonnegative();
const RecapDays = z.number().int().min(0).max(366);

export const RecapSnapshotSchema = z.object({
	version: z.number().int().positive(),
	year: z.number().int().min(2024).max(2100),
	generatedAt: z.iso.datetime(),
	persona: z.string().min(1).max(40),
	posts: z.object({
		total: RecapCount,
		forum: RecapCount,
		forumThreads: RecapCount,
		forumReplies: RecapCount,
		feed: RecapCount,
		feedPosts: RecapCount,
		feedReplies: RecapCount,
		activeDays: RecapDays,
		longestStreak: RecapDays,
		monthly: z.array(RecapCount).length(12),
	}),
	play: z.object({
		playtimeMs: RecapMs,
		sessions: RecapCount,
		worldsPlayed: RecapCount,
		worldsChecked: RecapCount,
		newWorlds: RecapCount,
		activeDays: RecapDays,
		longestSessionMs: RecapMs,
		favoriteHour: z.number().int().min(0).max(23).nullable(),
		monthlyMs: z.array(RecapMs).length(12),
		hourlyMs: z.array(RecapMs).length(24),
		weekdayMs: z.array(RecapMs).length(7),
		topWorlds: z
			.array(
				z.object({
					placeId: z.number().int().positive(),
					playtimeMs: RecapMs,
					sessions: RecapCount,
				}),
			)
			.max(5),
	}),
	activeDays: RecapDays,
	activeStreak: RecapDays,
	previousYear: z
		.object({
			posts: RecapCount.nullable(),
			playtimeMs: RecapMs.nullable(),
		})
		.nullable(),
	events: z
		.array(
			z.object({
				slug: z.string().min(1).max(64),
				playtimeMs: RecapMs,
				sessions: RecapCount,
				itemsOwned: RecapCount.nullable(),
				itemsTotal: RecapCount.nullable(),
			}),
		)
		.max(20),
	ranks: z
		.array(
			z.object({
				metric: z.string().min(1).max(32),
				best: z.number().int().positive(),
			}),
		)
		.max(20),
	profile: z
		.object({
			nameChanges: RecapCount,
			avatarChanges: RecapCount,
			bioChanges: RecapCount,
		})
		.nullable(),
	highlights: z.array(z.string().min(1).max(40)).max(20),
	slides: z.array(z.string().min(1).max(80)).max(60),
});
export type RecapSnapshot = z.infer<typeof RecapSnapshotSchema>;

export const RecapSnapshotSaveApi = z.object({ success: z.literal(true) });
export type RecapSnapshotSaveApi = z.infer<typeof RecapSnapshotSaveApi>;

const AvatarState = z.object({
	useCharacter: z.boolean(),
	items: z.array(z.union([z.number(), z.string()])),
	clothing: z.array(z.union([z.number(), z.string()])).optional(),
	face: z.union([z.number(), z.string()]).optional(),
	body: z.union([z.number(), z.string()]).optional(),
	tool: z.union([z.number(), z.string()]).optional(),
	headColor: z.string(),
	torsoColor: z.string(),
	leftArmColor: z.string(),
	rightArmColor: z.string(),
	leftLegColor: z.string(),
	rightLegColor: z.string(),
});

const AvatarOutfit = z.object({
	id: z.string(),
	name: z.string(),
	createdAt: z.string(),
	data: AvatarState,
});

export const AvatarOutfitsApi = z.object({
	data: z.array(AvatarOutfit),
});
export type AvatarOutfitsApi = z.infer<typeof AvatarOutfitsApi>;

export const AvatarOutfitApi = z.object({
	data: AvatarOutfit,
});
export type AvatarOutfitApi = z.infer<typeof AvatarOutfitApi>;

const PublicOutfit = z.object({
	id: z.number(),
	name: z.string(),
	thumbnail: z.string(),
});

export const PublicOutfitsApi = z.object({
	data: z.array(PublicOutfit),
});
export type PublicOutfitsApi = z.infer<typeof PublicOutfitsApi>;

const PlaceReviewReply = z.object({
	id: z.string(),
	reviewId: z.string(),
	userId: z.number(),
	username: z.string(),
	thumbnail: z.string().nullable(),
	anonymous: z.boolean(),
	body: z.string(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

const PlaceReview = z.object({
	id: z.string(),
	placeId: z.number(),
	userId: z.number(),
	username: z.string(),
	thumbnail: z.string().nullable(),
	anonymous: z.boolean(),
	rating: z.number().min(1).max(5),
	body: z.string().nullable(),
	migrated: z.boolean(),
	nativeRatingId: z.number().nullable(),
	public: z.boolean(),
	createdAt: z.string(),
	updatedAt: z.string(),
	replies: z.array(PlaceReviewReply),
});

export const PlaceReviewsApi = z.object({
	data: z.object({
		reviews: z.array(PlaceReview),
		averageRating: z.number().nullable(),
		totalReviews: z.number(),
		myReview: PlaceReview.nullable(),
	}),
});
export type PlaceReviewsApi = z.infer<typeof PlaceReviewsApi>;

export const PlaceReviewApi = z.object({
	data: PlaceReview,
});
export type PlaceReviewApi = z.infer<typeof PlaceReviewApi>;

// Keyed by review id: null means playtime is unknown (PolyTrack unavailable),
// not zero.
export const PlaceReviewPlaytimesApi = z.object({
	data: z.record(z.string(), z.number().nullable()),
});
export type PlaceReviewPlaytimesApi = z.infer<typeof PlaceReviewPlaytimesApi>;

export const PlaceReviewReplyApi = z.object({
	data: PlaceReviewReply,
});
export type PlaceReviewReplyApi = z.infer<typeof PlaceReviewReplyApi>;

// A review belonging to the requesting user, paired with a resolved world
// name so the migration tool can list it before recreating it natively.
export const MigratablePlaceReview = z.object({
	id: z.string(),
	placeId: z.number(),
	placeName: z.string().nullable(),
	rating: z.number().min(1).max(5),
	body: z.string().nullable(),
	anonymous: z.boolean(),
	approvalStatus: z.string(),
	migrated: z.boolean(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

export const MigratablePlaceReviewsApi = z.object({
	data: z.array(MigratablePlaceReview),
});
export type MigratablePlaceReviewsApi = z.infer<
	typeof MigratablePlaceReviewsApi
>;

export const MigratePlaceReviewApi = z.object({
	data: z.object({
		id: z.string(),
		migrated: z.boolean(),
	}),
});
export type MigratePlaceReviewApi = z.infer<typeof MigratePlaceReviewApi>;

export const TopReviewersApi = z.object({
	data: z.array(
		z.object({
			userId: z.number(),
			username: z.string(),
			thumbnail: z.string().nullable(),
			reviewCount: z.number(),
		}),
	),
});
export type TopReviewersApi = z.infer<typeof TopReviewersApi>;

export const MostLikedUsersApi = z.object({
	data: z.array(
		z.object({
			userId: z.number(),
			username: z.string(),
			thumbnail: z.string().nullable(),
			likeCount: z.number(),
		}),
	),
});
export type MostLikedUsersApi = z.infer<typeof MostLikedUsersApi>;

export const RatedWorldsLeaderboardApi = z.object({
	data: z.array(
		z.object({
			placeId: z.number(),
			averageRating: z.number(),
			reviewCount: z.number(),
		}),
	),
});
export type RatedWorldsLeaderboardApi = z.infer<
	typeof RatedWorldsLeaderboardApi
>;

const KilnNotification = z.object({
	id: z.number(),
	userId: z.number(),
	type: z.string(),
	message: z.string(),
	url: z.string(),
	avatarUrl: z.string().nullable(),
	sourceId: z.string(),
	createdAt: z.string(),
	seenAt: z.string().nullable(),
});
export type KilnNotification = z.infer<typeof KilnNotification>;

export const NotificationsApi = z.object({
	data: z.array(KilnNotification),
});
export type NotificationsApi = z.infer<typeof NotificationsApi>;

export const MarkNotificationSeenApi = z.object({
	data: KilnNotification,
});
export type MarkNotificationSeenApi = z.infer<typeof MarkNotificationSeenApi>;

export const StateApi = z.object({
	data: z.object({
		notifications: z.array(KilnNotification),
		messaging: z.object({
			enabled: z.boolean(),
			canMessage: z.boolean(),
			unread: z.number(),
			requests: z.number().default(0),
			groupUnread: z.number().default(0),
			groupInvites: z.number().default(0),
			latestMessageId: z.number().default(0),
			latestGroupMessageId: z.number().default(0),
		}),
	}),
});
export type StateApi = z.infer<typeof StateApi>;

export const MESSAGE_REPORT_REASONS = [
	"harassment",
	"hate",
	"sexual",
	"scam",
	"spam",
	"threat",
	"other",
] as const;
export type MessageReportReason = (typeof MESSAGE_REPORT_REASONS)[number];

const MessageReply = z.object({
	id: z.number(),
	senderId: z.number().nullable(),
	senderUsername: z.string().nullable(),
	preview: z.string(),
});
export type MessageReply = z.infer<typeof MessageReply>;

const DirectMessage = z.object({
	id: z.number(),
	senderId: z.number(),
	recipientId: z.number(),
	body: z.string(),
	imageAssetId: z.number().nullable().default(null),
	imageUrl: z.string().nullable().default(null),
	audioAssetId: z.number().nullable().default(null),
	audioUrl: z.string().nullable().default(null),
	status: z.enum(["approved", "pending", "declined"]),
	createdAt: z.string(),
	readAt: z.string().nullable(),
	deleted: z.boolean().default(false),
	replyTo: MessageReply.nullable().default(null),
});
export type DirectMessage = z.infer<typeof DirectMessage>;

export const MessagingStatusApi = z.object({
	data: z.object({
		enabled: z.boolean(),
		canMessage: z.boolean(),
		unread: z.number(),
		requests: z.number().default(0),
		groupUnread: z.number().default(0),
		groupInvites: z.number().default(0),
	}),
});
export type MessagingStatusApi = z.infer<typeof MessagingStatusApi>;

export const MessagingSettingsApi = z.object({
	data: z.object({ enabled: z.boolean() }),
});

const DirectConversation = z.object({
	userId: z.number(),
	username: z.string(),
	thumbnail: z.string().nullable(),
	unread: z.number(),
	blocked: z.boolean(),
	lastMessage: DirectMessage,
});
export type DirectConversation = z.infer<typeof DirectConversation>;

export const DirectConversationsApi = z.object({
	data: z.array(DirectConversation),
});
export type DirectConversationsApi = z.infer<typeof DirectConversationsApi>;

export const DirectRequestsApi = DirectConversationsApi;
export type DirectRequestsApi = z.infer<typeof DirectRequestsApi>;

export const DirectMessagesApi = z.object({
	data: z.object({
		userId: z.number(),
		username: z.string(),
		thumbnail: z.string().nullable(),
		playing: z
			.object({
				placeId: z.number(),
				serverId: z.number(),
				name: z.string(),
			})
			.nullable()
			.default(null),
		blocked: z.boolean(),
		unavailableReason: z.string().nullable(),
		request: z.enum(["incoming", "outgoing"]).nullable().default(null),
		messages: z.array(DirectMessage),
		hasMore: z.boolean(),
	}),
});
export type DirectMessagesApi = z.infer<typeof DirectMessagesApi>;

export const SendDirectMessageApi = z.object({ data: DirectMessage });
export type SendDirectMessageApi = z.infer<typeof SendDirectMessageApi>;

export const ReportDirectMessageApi = z.object({
	data: z.object({ id: z.string() }),
});
export type ReportDirectMessageApi = z.infer<typeof ReportDirectMessageApi>;

export const MAX_GROUP_NAME_LENGTH = 50;

const GroupMessage = z.object({
	id: z.number(),
	groupId: z.number(),
	senderId: z.number(),
	senderUsername: z.string(),
	senderThumbnail: z.string().nullable(),
	body: z.string(),
	imageAssetId: z.number().nullable().default(null),
	imageUrl: z.string().nullable().default(null),
	audioAssetId: z.number().nullable().default(null),
	audioUrl: z.string().nullable().default(null),
	status: z.enum(["approved", "pending", "declined"]),
	createdAt: z.string(),
	deleted: z.boolean().default(false),
	replyTo: MessageReply.nullable().default(null),
});
export type GroupMessage = z.infer<typeof GroupMessage>;

const GroupConversation = z.object({
	id: z.number(),
	name: z.string(),
	memberCount: z.number(),
	unread: z.number(),
	muted: z.boolean().default(false),
	lastMessage: GroupMessage.nullable(),
	createdAt: z.string(),
});
export type GroupConversation = z.infer<typeof GroupConversation>;

export const GroupConversationsApi = z.object({
	data: z.array(GroupConversation),
});
export type GroupConversationsApi = z.infer<typeof GroupConversationsApi>;

const GroupInvite = z.object({
	groupId: z.number(),
	name: z.string(),
	memberCount: z.number(),
	invitedBy: z.object({
		userId: z.number(),
		username: z.string(),
		thumbnail: z.string().nullable(),
	}),
	createdAt: z.string(),
});
export type GroupInvite = z.infer<typeof GroupInvite>;

export const GroupInvitesApi = z.object({ data: z.array(GroupInvite) });
export type GroupInvitesApi = z.infer<typeof GroupInvitesApi>;

const GroupMember = z.object({
	userId: z.number(),
	username: z.string(),
	thumbnail: z.string().nullable(),
	status: z.enum(["active", "invited"]),
	owner: z.boolean(),
});
export type GroupMember = z.infer<typeof GroupMember>;

export const GroupChatApi = z.object({
	data: z.object({
		id: z.number(),
		name: z.string(),
		ownerId: z.number(),
		unavailableReason: z.string().nullable(),
		muted: z.boolean().default(false),
		mutedUserIds: z.array(z.number()).default([]),
		members: z.array(GroupMember),
		messages: z.array(GroupMessage),
		hasMore: z.boolean(),
	}),
});
export type GroupChatApi = z.infer<typeof GroupChatApi>;

export const CreateGroupApi = z.object({
	data: z.object({ id: z.number(), name: z.string() }),
});
export type CreateGroupApi = z.infer<typeof CreateGroupApi>;

export const RenameGroupApi = CreateGroupApi;
export type RenameGroupApi = z.infer<typeof RenameGroupApi>;

export const SendGroupMessageApi = z.object({ data: GroupMessage });
export type SendGroupMessageApi = z.infer<typeof SendGroupMessageApi>;

export const NullDataApi = z.object({ data: z.null() });

const AuthSession = z.object({
	id: z.string(),
	createdAt: z.string().nullable(),
	expiresAt: z.coerce.date(),
	lastUsedAt: z.coerce.date().nullable(),
	os: z.string().nullable(),
	browser: z.string().nullable(),
});
export const AuthSessionsApi = z.object({ data: z.array(AuthSession) });
export type AuthSessionsApi = z.infer<typeof AuthSessionsApi>;

const AddonInstall = z.object({
	id: z.string(),
	createdAt: z.string().nullable(),
	lastUsedAt: z.coerce.date().nullable(),
});

export const AddonInstallsApi = z.object({ data: z.array(AddonInstall) });
export type AddonInstallsApi = z.infer<typeof AddonInstallsApi>;

export const DownloadAddonApi = z.object({
	data: z.object({
		id: z.string(),
		createdAt: z.string().nullable(),
		version: z.string(),
		fileName: z.string(),
		content: z.string(),
	}),
});
export type DownloadAddonApi = z.infer<typeof DownloadAddonApi>;

const ActivitySearchResult = z.object({
	userId: z.number(),
	username: z.string(),
	thumbnailUrl: z.string().nullable(),
	isStaff: z.boolean(),
	userRoleClass: z.string().nullable(),
	registeredAt: z.string(),
	lastSeenAt: z.string(),
	previousUsernames: z.array(z.string()).optional(),
	usernameChangedAt: z.string().nullable().optional(),
	avatarChangedAt: z.string().nullable().optional(),
	description: z.string().nullable().optional(),
	signature: z.string().nullable().optional(),
	netWorth: z.number().nullable().optional(),
	placeVisits: z.number().nullable().optional(),
	profileViews: z.number().nullable().optional(),
	forumPosts: z.number().nullable().optional(),
	assetSales: z.number().nullable().optional(),
	membershipType: z.string().nullable().optional(),
	profileRefreshedAt: z.string().nullable().optional(),
	isBanned: z.boolean().optional(),
});
export const ActivitySearchApi = z.object({
	data: z.array(ActivitySearchResult),
});
export type ActivitySearchApi = z.infer<typeof ActivitySearchApi>;

export const ActivityUserApi = z.object({
	data: ActivitySearchResult.nullable(),
});
export type ActivityUserApi = z.infer<typeof ActivityUserApi>;

export const UserProfileApi = z.object({
	data: z.object({
		userId: z.number(),
		polytoria: ActivitySearchResult.nullable().catch(null),
		kiln: z
			.object({
				linkedAt: z.string().nullable(),
				timezone: z.string().nullable(),
				donationUrl: z.string().nullable(),
				pronouns: z.string().nullable(),
				editing: z.boolean(),
				likes: z.number(),
				giftBadge: z.boolean().optional(),
				pinnedAchievements: z.array(z.number()),
				publicOutfits: z.array(PublicOutfit),
				avatarPose: z
					.object({ url: z.string().url(), name: z.string().optional() })
					.nullable()
					.optional(),
			})
			.nullable(),
	}),
});
export type UserProfileApi = z.infer<typeof UserProfileApi>;

export const AvatarHashesApi = z.object({
	data: z.record(z.string(), z.string()),
});
export type AvatarHashesApi = z.infer<typeof AvatarHashesApi>;

export const UsernamesApi = z.object({
	data: z.record(z.string(), z.string()),
});
export type UsernamesApi = z.infer<typeof UsernamesApi>;

export const UserPronounsBatchApi = z.object({
	data: z.record(z.string(), z.string()),
});
export type UserPronounsBatchApi = z.infer<typeof UserPronounsBatchApi>;

const FeedbackEntry = z.object({
	id: z.string(),
	type: z.enum(["feature", "general", "bug"]),
	message: z.string(),
	version: z.string().nullable(),
	status: z.enum(["open", "resolved"]),
	response: z.string().nullable(),
	respondedAt: z.string().nullable(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

export const SubmitFeedbackApi = z.object({ data: FeedbackEntry });
export type SubmitFeedbackApi = z.infer<typeof SubmitFeedbackApi>;

export const MyFeedbackApi = z.object({ data: z.array(FeedbackEntry) });
export type MyFeedbackApi = z.infer<typeof MyFeedbackApi>;

const AdminFeedbackEntry = FeedbackEntry.extend({
	clientId: z.string(),
	userId: z.number().nullable(),
	username: z.string().nullable(),
});

export const AdminFeedbackListApi = z.object({
	data: z.array(AdminFeedbackEntry),
	meta: z.object({
		currentPage: z.number(),
		perPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
	}),
});
export type AdminFeedbackListApi = z.infer<typeof AdminFeedbackListApi>;

export const AdminFeedbackApi = z.object({ data: AdminFeedbackEntry });
export type AdminFeedbackApi = z.infer<typeof AdminFeedbackApi>;

export const AdminDeleteFeedbackApi = z.object({
	data: z.object({ ok: z.boolean() }),
});
export type AdminDeleteFeedbackApi = z.infer<typeof AdminDeleteFeedbackApi>;

export const AdminStatsApi = z.object({
	data: z.object({
		totalVerifiedUsers: z.number(),
		pendingFeedback: z.number(),
		versions: z.array(
			z.object({
				version: z.string().nullable(),
				users: z.number(),
			}),
		),
	}),
});
export type AdminStatsApi = z.infer<typeof AdminStatsApi>;

export const DataExportApi = z.object({
	data: z.object({
		exportedAt: z.string(),
		profile: z
			.object({
				id: z.number(),
				likes: z.number().nullable(),
				linkedAt: z.string().nullable(),
				version: z.string().nullable(),
				bannedAt: z.string().nullable(),
			})
			.nullable(),
		sessions: z.array(
			z.object({
				id: z.string(),
				createdAt: z.string(),
				expiresAt: z.coerce.date(),
				lastUsedAt: z.coerce.date().nullable(),
				revokedAt: z.coerce.date().nullable(),
				os: z.string().nullable(),
				browser: z.string().nullable(),
			}),
		),
		likes: z.object({
			received: z.array(z.object({ id: z.number(), originator: z.number() })),
			given: z.array(z.object({ id: z.number(), target: z.number() })),
		}),
		favoritedPlaces: z.array(
			z.object({
				id: z.number(),
				placeId: z.number(),
				favoritedAt: z.string(),
			}),
		),
		pinnedAchievements: z.array(
			z.object({ achievementId: z.number(), pinnedAt: z.string() }),
		),
		blockedTraders: z.array(z.number()),
		nfts: z.object({
			items: z.array(z.number()),
			serials: z.array(z.object({ itemId: z.number(), serial: z.number() })),
		}),
		nlfItems: z.array(z.number()),
		placeReviews: z.array(
			z.object({
				id: z.string(),
				placeId: z.number(),
				rating: z.number(),
				body: z.string().nullable(),
				anonymous: z.boolean(),
				approvalStatus: z.string(),
				migrated: z.boolean(),
				createdAt: z.string(),
				updatedAt: z.string(),
			}),
		),
		placeReviewReplies: z.array(
			z.object({
				id: z.string(),
				reviewId: z.string(),
				body: z.string(),
				approvalStatus: z.string(),
				createdAt: z.string(),
				updatedAt: z.string(),
			}),
		),
		notifications: z.array(KilnNotification),
		avatarOutfits: z.array(
			z.object({
				id: z.string(),
				name: z.string(),
				data: AvatarState,
				createdAt: z.string(),
				updatedAt: z.string().nullable(),
			}),
		),
		publicOutfits: z.array(
			z.object({
				userId: z.number(),
				outfitId: z.number(),
				name: z.string(),
				thumbnail: z.string(),
				position: z.number(),
				syncedAt: z.string(),
			}),
		),
		addons: z.array(z.record(z.string(), z.unknown())).optional(),
		addonVersions: z.array(z.record(z.string(), z.unknown())).optional(),
		themes: z.array(
			z.object({
				id: z.string(),
				name: z.string(),
				accentColor: z.string(),
				navbarColor: z.string(),
				fontFamily: z.string().nullable(),
				customCss: z.string().nullable(),
				backgroundImage: z.string().nullable(),
				effects: z.string().nullable(),
				navbarIconColor: z.string().nullable(),
				cursorUrl: z.string().nullable(),
				colorTokens: z.string().nullable(),
				published: z.number(),
				approvalStatus: z.string(),
				createdAt: z.string().nullable(),
				thumbnailUpdatedAt: z.string().nullable(),
			}),
		),
		feedback: z.array(
			z.object({
				id: z.string(),
				type: z.enum(["feature", "general", "bug"]),
				message: z.string(),
				version: z.string().nullable(),
				username: z.string().nullable(),
				status: z.enum(["open", "resolved"]),
				response: z.string().nullable(),
				respondedAt: z.string().nullable(),
				createdAt: z.string(),
				updatedAt: z.string(),
			}),
		),
		profileTheme: z
			.looseObject({
				userId: z.number(),
				approvalStatus: z.string(),
				createdAt: z.string(),
				updatedAt: z.string().nullable(),
			})
			.nullable()
			.optional(),
	}),
});
export type DataExportApi = z.infer<typeof DataExportApi>;
