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

import { Gifts } from "@kiln/schemas";
import { escapeHtml } from "@/utils/escapeHtml";
import { sendMessage } from "@/utils/messaging";
import { _giftAccess, _giftCardDismissed, apiSessions } from "@/utils/storage";
import {
	getConfig,
	getFlag,
	getUserDetails,
	injectNotification,
	kilnDisclosureBadgeHtml,
	openVerificationModal,
} from "@/utils/utilities";

function liveApi(userId: number) {
	return {
		claim: async () => await sendMessage("claimGift", userId),
		status: async () => await sendMessage("getGiftStatus", userId),
		checkWorld: async (placeId: number) =>
			await sendMessage("checkGiftWorld", { userId, placeId }),
		submit: async (input: {
			kind: Gifts.Kind;
			name: string;
			placeId: number;
			fileName: string;
			file: string;
		}) => await sendMessage("submitGiftUpload", { userId, ...input }),
		withdraw: async (id: string) =>
			await sendMessage("withdrawGiftUpload", { userId, id }),
		setPose: async (poseId: string) =>
			await sendMessage("setAvatarPose", { userId, poseId }),
		poses: async () => await sendMessage("getMyAvatarPoses", userId),
	};
}

type GiftApi = ReturnType<typeof liveApi>;

export type GiftDemo = "eligible" | "locked" | "winner" | "ineligible";

function demoApi(demo: GiftDemo): GiftApi {
	const ok = <T>(data: T) => Promise.resolve({ ok: true as const, data });
	const eligible = demo !== "ineligible";
	const upload = (
		id: string,
		kind: Gifts.Kind,
		name: string,
		status: Gifts.Upload["status"],
		assetId: number | null = null,
	): Gifts.Upload => ({
		id,
		kind,
		name,
		status,
		assetId,
		costBricks: kind === "audio" ? 30 : 0,
		reason: null,
		createdAt: new Date().toISOString(),
	});
	let uploads = eligible
		? [
				...(demo === "locked"
					? []
					: [upload("demo-ready", "audio", "Forest ambience", "ready", 12345)]),
				upload("demo-pending", "mesh", "Treasure chest", "pending"),
			]
		: [];
	const pose = async () => {
		await wait(1500);
		return ok({ data: { status: "ready" as const, url: null } } as never);
	};

	return {
		claim: () => ok(undefined),
		status: () =>
			ok<Gifts.Status>({
				eligible,
				checks: [
					{
						id: "kilnAge",
						passed: eligible,
						current: eligible ? 200 : 12,
						required: 30,
					},
					{ id: "standing", passed: true, current: null, required: null },
				],
				audioBricks: {
					total: 150,
					used: eligible && demo !== "locked" ? 30 : 0,
				},
				meshes: { total: 5, used: eligible ? 1 : 0 },
				worldIdleDays: 60,
				audioLocked: demo === "locked",
				audioPoolLeft: demo === "locked" ? 0 : 900,
				draw: {
					excluded: false,
					entered: demo !== "winner",
					drawn: demo === "winner",
					minKilnDays: 30,
					code: demo === "winner" ? "DEMO-CODE-1234" : null,
				},
				uploads,
			}),
		checkWorld: () =>
			ok({ eligible: true, name: "Your demo world", reason: null }),
		submit: ({ kind, name }) => {
			const sent = upload(`demo-${Date.now()}`, kind, name, "pending");
			uploads = [sent, ...uploads];
			return ok(sent);
		},
		withdraw: (id) => {
			uploads = uploads.filter((entry) => entry.id !== id);
			return ok(undefined);
		},
		setPose: (_poseId: string) => pose(),
		poses: pose,
	};
}

type Wrapping = "red" | "gold" | "green" | "blue";

function presentHtml(wrapping: Wrapping) {
	const src = (part: "base" | "lid") =>
		browser.runtime.getURL(`/images/gifts/${wrapping}-${part}.webp`);
	return `
		<div class="kiln-gift-model" aria-hidden="true">
			<img src="${src("base")}" alt="">
			<img class="kiln-gift-lid" src="${src("lid")}" alt="">
		</div>`;
}

type PoseKey = "unboxed" | "snowman";
type GiftKey = "poses" | "draw" | Gifts.Kind;

const GIFTS: Record<
	GiftKey,
	{ present: Wrapping; title: string; color: string }
> = {
	poses: { present: "red", title: "2 Holiday Poses", color: "#c8323c" },
	draw: {
		present: "gold",
		title: `${Gifts.DRAW_PRIZE_BRICKS.toLocaleString()} Brick Draw`,
		color: "#a8700f",
	},
	audio: { present: "green", title: "Bricks of Audio", color: "#2f9e58" },
	mesh: { present: "blue", title: "Free Meshes", color: "#3567b8" },
};
function giftTitle(key: GiftKey, status: Gifts.Status | null) {
	const { title } = GIFTS[key];
	if (!status) return title;
	if (key === "audio") return `${status.audioBricks.total} ${title}`;
	if (key === "mesh") return `${status.meshes.total} ${title}`;
	return title;
}

const EVENT_CARDS =
	"#home-eventProgress, .jolly26-container, .home-event-container";

const STYLES = `
#home-gift .kiln-gift-card { border: 2px solid #c8323c; }
#home-gift-win .kiln-gift-card { border: 2px solid #f2b01e; }
:is(#home-gift, #home-gift-win) .kiln-gift-art { width: 96px; flex-shrink: 0; }
.kiln-gift-model { position: relative; aspect-ratio: 1; }
.kiln-gift-model img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; max-width: none; }
.kiln-gift-overlay { position: fixed; inset: 0; z-index: 2147483000; display: flex; flex-direction: column; align-items: center; overflow: hidden auto; padding: 56px 16px 24px; background: rgb(10 12 16 / 94%); }
.kiln-gift-overlay [hidden] { display: none !important; }
.kiln-gift-overlay [data-kiln="gift-message"]:empty { display: none; }
.kiln-gift-overlay [data-kiln="gift-form"]:last-child { margin-bottom: 0 !important; }
.kiln-gift-overlay .kiln-gift-close { position: fixed; top: 16px; right: 24px; z-index: 1; font-size: 1.25rem; line-height: 1; }
.kiln-gift-title { margin: auto 0 24px; color: #fff; font-weight: 900; font-size: clamp(2rem, 6vw, 4rem); text-align: center; text-transform: uppercase; text-shadow: 0 4px 0 #c8323c; }
.kiln-gift-stage { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 32px; width: 100%; margin-bottom: auto; }
.kiln-gift-box { width: min(240px, 26vw); min-width: 110px; text-align: center; animation: kiln-gift-drop 0.6s cubic-bezier(0.5, 0, 0.8, 0.6) backwards; }
.kiln-gift-box .kiln-gift-model { transform-origin: 50% 100%; }
.kiln-gift-box.is-landed .kiln-gift-model { animation: kiln-gift-squash 0.3s ease-out; }
.kiln-gift-box.is-shaking .kiln-gift-model { animation: kiln-gift-shake 0.16s linear infinite; }
.kiln-gift-box.is-shaking.is-wild .kiln-gift-model { animation: kiln-gift-wild 0.1s linear infinite; }
.kiln-gift-box .kiln-gift-lid { transform-origin: 50% 28%; transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.4, 1), opacity 0.25s 0.5s; }
.kiln-gift-box.is-open .kiln-gift-model { animation: kiln-gift-pop 0.45s ease-out; }
.kiln-gift-box.is-open .kiln-gift-lid { transform: translate(-30%, -110%) rotate(-95deg); opacity: 0; }
.kiln-gift-label { display: inline-block; margin-top: 12px; padding: 6px 14px; border-radius: 8px; color: #fff; font-weight: 800; visibility: hidden; }
.kiln-gift-box.is-open .kiln-gift-label { visibility: visible; animation: kiln-gift-slam 0.35s cubic-bezier(0.2, 0.8, 0.3, 1.4); }
.kiln-gift-stage.is-thud { animation: kiln-gift-thud 0.25s; }
.kiln-gift-result { width: min(100%, var(--kiln-gift-width)); margin: 0 0 auto; }
.kiln-gift-result > .kiln-gift-title { margin-top: 0; }
.kiln-gift-columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 16px; align-items: start; }
.kiln-gift-column { border: 2px solid var(--kiln-gift-color); animation: kiln-gift-in 0.45s cubic-bezier(0.2, 0.8, 0.3, 1.3) backwards; }
.kiln-gift-column > .card-header { background: var(--kiln-gift-color); color: #fff; }
.kiln-gift-column > .card-header .kiln-gift-model { width: 52px; flex-shrink: 0; }
.kiln-gift-column.is-locked .kiln-gift-model { filter: grayscale(1); }
.kiln-gift-column img.kiln-gift-pose { width: 100%; max-width: 280px; aspect-ratio: 1; }
@keyframes kiln-gift-drop { from { transform: translateY(-100vh); } }
@keyframes kiln-gift-squash { 40% { transform: scale(1.18, 0.78); } 70% { transform: scale(0.94, 1.08); } }
@keyframes kiln-gift-shake { 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
@keyframes kiln-gift-wild { 25% { transform: rotate(-11deg) translateY(-8px); } 75% { transform: rotate(11deg) translateY(-2px); } }
@keyframes kiln-gift-pop { 35% { transform: translateY(-36px) scale(1.12); } }
@keyframes kiln-gift-thud { 30% { transform: translateY(10px); } 60% { transform: translateY(-5px); } }
@keyframes kiln-gift-slam { from { opacity: 0; transform: scale(2.2); } }
@keyframes kiln-gift-in { from { opacity: 0; transform: translateY(80px); } }
@media (prefers-reduced-motion: reduce) { .kiln-gift-overlay * { animation: none !important; } }
`;

const CHECK_LABELS: Record<Gifts.Check["id"], (check: Gifts.Check) => string> =
	{
		kilnAge: (c) =>
			`On Kiln for ${c.required} days <span class="text-muted">(you: ${c.current})</span>`,
		standing: () => "Account in good standing",
		visits: (c) =>
			`${c.required?.toLocaleString()} world visits <span class="text-muted">(you: ${c.current?.toLocaleString()})</span>`,
	};

const STATUS_BADGES: Record<Gifts.Upload["status"], string> = {
	pending: '<span class="badge text-bg-warning">Waiting for Index</span>',
	ready: '<span class="badge text-bg-success">Ready</span>',
	declined: '<span class="badge text-bg-danger">Declined</span>',
};

const parsePlaceId = (value: string) =>
	Number(value.trim().match(/(?:places\/)?(\d+)/)?.[1]) || null;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function toBase64(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});
}

function audioSeconds(file: File): Promise<number | null> {
	return new Promise((resolve) => {
		const url = URL.createObjectURL(file);
		const audio = new Audio();
		const done = (value: number | null) => {
			URL.revokeObjectURL(url);
			resolve(value);
		};
		audio.onloadedmetadata = () =>
			done(Number.isFinite(audio.duration) ? audio.duration : null);
		audio.onerror = () => done(null);
		audio.src = url;
	});
}

function uploadRow(upload: Gifts.Upload) {
	const detail =
		upload.status === "ready" && upload.assetId
			? `<div class="small"><a href="/store/${upload.assetId}" target="_blank" rel="noopener">Asset ${upload.assetId}</a>
				<button type="button" class="btn btn-link btn-sm p-0 ms-2" data-copy="${upload.assetId}">Copy ID</button></div>`
			: upload.reason
				? `<div class="small text-muted">${escapeHtml(upload.reason)}</div>`
				: "";
	return `
		<li class="list-group-item d-flex justify-content-between align-items-start gap-2">
			<div style="min-width:0;">
				<div class="fw-bold text-truncate"><i class="fas fa-${upload.kind === "audio" ? "music" : "cube"} me-2"></i>${escapeHtml(upload.name)}</div>
				${detail}
			</div>
			<div class="text-end flex-shrink-0">
				${STATUS_BADGES[upload.status]}
				${upload.status === "pending" ? `<div><button type="button" class="btn btn-link btn-sm text-danger p-0" data-withdraw="${escapeHtml(upload.id)}">Withdraw</button></div>` : ""}
			</div>
		</li>`;
}

function formHtml(status: Gifts.Status, kind: Gifts.Kind) {
	const accept = Gifts.EXTENSIONS[kind]
		.map((extension) => `.${extension}`)
		.join(",");
	return `
		<form data-kiln="gift-form" class="row g-2 mb-3">
			<div class="col-12"><input class="form-control" name="name" maxlength="50" placeholder="Name it" required></div>
			<div class="col-12">
				<input class="form-control" type="file" name="file" accept="${accept}" required>
				<div class="small text-muted mt-1" data-kiln="gift-cost"></div>
			</div>
			<div class="col-12">
				<input class="form-control" name="world" placeholder="Link to the world you're building" required>
				<div class="small mt-1 text-muted" data-kiln="gift-world">${status.worldIdleDays ? `Updated in the last ${status.worldIdleDays} days.` : ""}</div>
			</div>
			<div class="col-12 form-check ms-2">
				<input class="form-check-input" type="checkbox" id="kiln-gift-rights-${kind}" required>
				<label class="form-check-label small" for="kiln-gift-rights-${kind}">I made this or have the right to use it, and it follows Polytoria's rules.</label>
			</div>
			<div class="col-12"><button type="submit" class="btn btn-success w-100 fw-bold">Send to Index</button></div>
			<div class="col-12 small" data-kiln="gift-message" role="status"></div>
		</form>`;
}

function drawColumn(draw: Gifts.Status["draw"], index: number) {
	const { color, present, title } = GIFTS.draw;
	const prize = Gifts.DRAW_PRIZE_BRICKS.toLocaleString();
	const day = (time: number) =>
		new Date(time).toLocaleDateString(undefined, {
			month: "long",
			day: "numeric",
		});
	const amount = `
		<div class="display-4 fw-bold">${prize}</div>
		<div class="text-muted mb-3">Bricks for one winner</div>`;
	const body = draw.code
		? `<h4 class="fw-bold">You won ${prize} Bricks!</h4>
			<p class="mb-1">Your gift code:</p>
			<p class="fs-5 fw-bold user-select-all mb-2">${escapeHtml(draw.code)}</p>
			<a class="btn btn-success fw-bold w-100 mb-2" href="${escapeHtml(Gifts.redeemUrl(draw.code))}" target="_blank" rel="noopener noreferrer">Redeem</a>
			<button type="button" class="btn btn-secondary w-100" data-copy="${escapeHtml(draw.code)}">Copy code</button>`
		: draw.drawn
			? `${amount}<p class="mb-0">The draw is over and the winner has been picked. ${draw.entered ? "Thanks for entering!" : "Thanks for using Kiln!"}</p>`
			: draw.entered
				? `${amount}<p class="alert alert-success fw-bold">You're entered!</p>
					<p class="mb-0">I'll draw one winner at random on or after ${day(Gifts.DRAWS_AT)}. If it's you, you'll get a Kiln notification with your gift. There's nothing else to do.</p>`
				: Date.now() >= Gifts.DRAWS_AT
					? `${amount}<p class="mb-0">Entries closed on ${day(Gifts.DRAWS_AT)}, so you're not entered.</p>`
					: `${amount}<p class="mb-0">The draw is for accounts that joined Kiln by ${day(Gifts.DRAWS_AT - draw.minKilnDays * 86_400_000)}, so you're not entered this time.</p>`;
	const element = column(
		title,
		color,
		present,
		`<div class="text-center">${body}</div>`,
		index,
	);
	wireCopy(element);
	return element;
}

const bricksLeft = (status: Gifts.Status) =>
	Math.max(
		0,
		Math.min(
			status.audioBricks.total - status.audioBricks.used,
			status.audioPoolLeft,
		),
	);

function wonGifts(status: Gifts.Status | null): GiftKey[] {
	if (!status) return ["poses"];
	const gifts: GiftKey[] = ["poses"];
	if (!status.draw.excluded && (status.draw.entered || status.draw.code))
		gifts.push("draw");
	const sent = (kind: Gifts.Kind) =>
		status.uploads.some((upload) => upload.kind === kind);
	if (!status.eligible && status.uploads.length === 0) return gifts;
	if (bricksLeft(status) > 0 || sent("audio")) gifts.push("audio");
	return [...gifts, "mesh"];
}

function wireCopy(root: HTMLElement) {
	for (const button of root.querySelectorAll<HTMLButtonElement>("[data-copy]"))
		button.addEventListener("click", async () => {
			await navigator.clipboard.writeText(button.dataset.copy!);
			button.textContent = "Copied!";
		});
}

function column(
	title: string,
	color: string,
	present: Wrapping,
	body: string,
	index: number,
) {
	const element = document.createElement("div");
	element.className = "card kiln-gift-column";
	element.style.setProperty("--kiln-gift-color", color);
	element.style.animationDelay = `${index * 0.15}s`;
	element.innerHTML = `
		<div class="card-header d-flex align-items-center gap-3">
			${presentHtml(present)}
			<h4 class="mb-0 fw-bold">${title}</h4>
		</div>
		<div class="card-body">${body}</div>
	`;
	return element;
}

function fillUploads(
	body: HTMLElement,
	kind: Gifts.Kind,
	status: Gifts.Status,
	api: GiftApi,
) {
	const audio = kind === "audio";
	const left = audio
		? bricksLeft(status)
		: Math.max(0, status.meshes.total - status.meshes.used);
	const uploads = status.uploads.filter((upload) => upload.kind === kind);
	const notice =
		audio && status.audioLocked
			? '<p class="alert alert-warning small">Audio uploads are locked: this year\'s audio budget is used up.</p>'
			: !status.eligible
				? '<p class="alert alert-warning small">You can\'t send anything new right now.</p>'
				: "";

	const allowance = `<div class="text-center mb-3">
			<div class="display-4 fw-bold">${left}</div>
			<div class="text-muted">${audio ? "bricks of audio uploads, for free" : "free mesh uploads"}</div>
		</div>`;

	body.innerHTML = `
		${allowance}
		${notice}
		${!notice && left > 0 ? formHtml(status, kind) : ""}
		${uploads.length ? `<ul class="list-group">${uploads.map(uploadRow).join("")}</ul>` : ""}
	`;

	const refresh = async () => {
		const result = await api.status();
		if (result.ok) fillUploads(body, kind, result.data, api);
	};

	wireCopy(body);
	for (const button of body.querySelectorAll<HTMLButtonElement>(
		"[data-withdraw]",
	))
		button.addEventListener("click", async () => {
			button.disabled = true;
			const outcome = await api.withdraw(button.dataset.withdraw!);
			if (outcome.ok) return refresh();
			button.disabled = false;
			button.textContent = "Couldn't withdraw";
		});

	wireForm(body, api, kind, refresh);
}

function wireForm(
	body: HTMLElement,
	api: GiftApi,
	kind: Gifts.Kind,
	refresh: () => Promise<void>,
) {
	const form = body.querySelector<HTMLFormElement>('[data-kiln="gift-form"]');
	if (!form) return;

	const field = <T extends HTMLElement = HTMLInputElement>(name: string) =>
		form.elements.namedItem(name) as unknown as T;
	const file = field("file");
	const world = field("world");
	const cost = form.querySelector<HTMLElement>('[data-kiln="gift-cost"]')!;
	const worldNote = form.querySelector<HTMLElement>(
		'[data-kiln="gift-world"]',
	)!;
	const message = form.querySelector<HTMLElement>(
		'[data-kiln="gift-message"]',
	)!;
	const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;

	const showCost = async () => {
		cost.textContent = "";
		const picked = file.files?.[0];
		if (!picked || kind !== "audio") return;
		const seconds = await audioSeconds(picked);
		if (seconds !== null && file.files?.[0] === picked)
			cost.textContent = `This uses about ${Gifts.audioCost(seconds)} Bricks of your gift.`;
	};

	file.addEventListener("change", showCost);

	world.addEventListener("change", async () => {
		const placeId = parsePlaceId(world.value);
		if (!placeId) return;
		worldNote.className = "small mt-1 text-muted";
		worldNote.textContent = "Checking...";
		const result = await api.checkWorld(placeId);
		if (parsePlaceId(world.value) !== placeId) return;
		const ok = result.ok && result.data.eligible;
		worldNote.className = `small mt-1 text-${ok ? "success" : "danger"}`;
		worldNote.textContent = !result.ok
			? result.message
			: result.data.eligible
				? `${result.data.name} counts!`
				: (result.data.reason ?? "This world doesn't count.");
	});

	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		const picked = file.files?.[0];
		const placeId = parsePlaceId(world.value);
		const fail = (text: string) => {
			submit.disabled = false;
			message.className = "col-12 small text-danger";
			message.textContent = text;
		};
		if (!picked) return fail("Choose a file first.");
		if (!placeId) return fail("Paste a link to your world.");
		const maxBytes =
			kind === "audio" ? Gifts.AUDIO_MAX_BYTES : Gifts.MESH_MAX_BYTES;
		if (picked.size > maxBytes)
			return fail(`That file is over ${maxBytes / (1024 * 1024)} MB.`);

		submit.disabled = true;
		message.className = "col-12 small text-muted";
		message.textContent = "Sending...";
		const result = await api.submit({
			kind,
			name: field("name").value,
			placeId,
			fileName: picked.name,
			file: await toBase64(picked),
		});
		if (!result.ok) return fail(result.message);
		await refresh();
	});
}

const POSE_POLL_MS = 3000;
const POSE_POLLS = 40;

async function wearPose(
	api: GiftApi,
	poseId: string,
	button: HTMLButtonElement,
	preview: HTMLElement,
) {
	const buttons = [
		...button
			.closest(".kiln-gift-columns")!
			.querySelectorAll<HTMLButtonElement>("[data-pose-label]"),
	];
	for (const other of buttons) {
		other.disabled = true;
		other.textContent = other.dataset.poseLabel!;
	}
	const release = () => {
		for (const other of buttons) other.disabled = false;
	};
	button.innerHTML =
		'<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Striking the pose...';
	let result = await api.setPose(poseId);
	for (let i = 0; i < POSE_POLLS; i++) {
		if (!result.ok || result.data.data.status !== "pending") break;
		await wait(POSE_POLL_MS);
		if (!button.isConnected) return;
		result = await api.poses();
	}
	release();

	if (!result.ok || result.data.data.status === "failed") {
		button.textContent = "Couldn't pose. Try again";
		return;
	}
	const { status, url } = result.data.data;
	button.disabled = true;
	button.textContent = "It's on your profile!";
	if (status !== "ready" || !url) return;
	const image = document.createElement("img");
	image.className = "kiln-gift-pose";
	image.alt = "Your avatar in your new pose";
	image.src = url;
	preview.replaceChildren(image);
}

const POSE_GIFTS: Record<PoseKey, { poseId: string; name: string }> = {
	unboxed: { poseId: Gifts.POSE_ID, name: "Unboxed" },
	snowman: { poseId: Gifts.BONUS_POSE_ID, name: "Snowman Friend" },
};

function poseExample(key: PoseKey, action: string) {
	const { name } = POSE_GIFTS[key];
	return `
		<div class="col-6 d-flex flex-column" data-pose="${key}">
			<h6 class="fw-bold mb-2">${name}</h6>
			<div data-kiln="gift-pose" class="mb-2">
				<img class="kiln-gift-pose" src="${browser.runtime.getURL(`/images/gifts/pose-${key}.webp`)}" alt="Example avatar in the ${name} pose">
				<div class="small text-muted">Example avatar</div>
			</div>
			${action}
		</div>`;
}

function poseColumn(
	api: GiftApi,
	claim: Awaited<ReturnType<GiftApi["claim"]>>,
	badge: boolean,
	index: number,
) {
	const { color, present, title } = GIFTS.poses;
	const keys = Object.keys(POSE_GIFTS) as PoseKey[];
	const examples = (action: string) =>
		`<div class="row g-3">${keys.map((key) => poseExample(key, action)).join("")}</div>`;
	if (!claim.ok) {
		const element = column(
			title,
			color,
			present,
			`
			<div class="text-center">
				${examples("")}
				${
					claim.code === "NO_SESSION"
						? `<p class="mt-3">Verify your account with Kiln to claim your holiday poses${badge ? ", your badge" : ""} and your entry to win ${Gifts.DRAW_PRIZE_BRICKS.toLocaleString()} Bricks.</p><button type="button" class="btn btn-dark">Verify Account</button>`
						: `<p class="alert alert-warning mt-3 mb-0">${escapeHtml(claim.message)}</p>`
				}
			</div>
		`,
			index,
		);
		element
			.querySelector("button")
			?.addEventListener("click", () => openVerificationModal());
		return element;
	}

	const label = "Use pose";
	const element = column(
		title,
		color,
		present,
		`
		<div class="text-center">
			${
				badge
					? `<img data-kiln="gift-badge" width="140" height="160" alt="">
			<h4 class="fw-bold mt-2">${Gifts.BADGE_NAME}</h4>
			<p class="text-muted">A badge for your profile.</p>`
					: ""
			}
			<p class="text-muted">Exclusive holiday poses for your avatar.</p>
			${examples(`<button type="button" class="btn btn-danger fw-bold w-100 mt-auto" data-pose-label="${label}">${label}</button>`)}
		</div>
	`,
		index,
	);
	const image = element.querySelector<HTMLImageElement>(
		'[data-kiln="gift-badge"]',
	);
	if (image) image.src = browser.runtime.getURL("/svgs/gift-2026.svg");
	for (const key of keys) {
		const pose = element.querySelector<HTMLElement>(`[data-pose="${key}"]`)!;
		const button = pose.querySelector("button")!;
		button.addEventListener("click", () =>
			wearPose(
				api,
				POSE_GIFTS[key].poseId,
				button,
				pose.querySelector<HTMLElement>('[data-kiln="gift-pose"]')!,
			),
		);
	}
	return element;
}

function lockedColumn(status: Gifts.Status) {
	const element = column(
		"For builders",
		"#6c757d",
		"blue",
		`
		<p>Building a world? I'll upload your audio and meshes for free. You just need:</p>
		<ul class="list-unstyled mb-0">${status.checks
			.map(
				(check) =>
					`<li><i class="fas fa-${check.passed ? "check text-success" : "xmark text-danger"} fa-fw me-2"></i>${CHECK_LABELS[check.id](check)}</li>`,
			)
			.join("")}</ul>
	`,
		2,
	);
	element.classList.add("is-locked");
	return element;
}

async function unwrap(
	overlay: HTMLElement,
	gifts: GiftKey[],
	status: Gifts.Status | null,
) {
	const stage = overlay.querySelector<HTMLElement>(".kiln-gift-stage")!;
	const title = overlay.querySelector<HTMLElement>(".kiln-gift-title")!;
	const boxes = gifts.map((key) => {
		const { present, color } = GIFTS[key];
		const label = giftTitle(key, status);
		const box = document.createElement("div");
		box.className = "kiln-gift-box";
		box.hidden = true;
		box.innerHTML = `${presentHtml(present)}<div class="kiln-gift-label" style="background: ${color};">${label}</div>`;
		stage.appendChild(box);
		return box;
	});

	await Promise.all(
		Array.from(stage.querySelectorAll("img"), (image) =>
			image.decode().catch(() => {}),
		),
	);

	const thud = () => {
		stage.classList.remove("is-thud");
		void stage.offsetWidth;
		stage.classList.add("is-thud");
	};

	for (const box of boxes) {
		box.hidden = false;
		await wait(600);
		box.classList.add("is-landed");
		thud();
		await wait(350);
	}
	await wait(400);
	for (const box of boxes) box.classList.add("is-shaking");
	await wait(1100);
	for (const box of boxes) box.classList.add("is-wild");
	await wait(900);
	for (const box of boxes) {
		box.classList.remove("is-landed", "is-shaking", "is-wild");
		box.classList.add("is-open");
		thud();
		await wait(650);
	}
	title.textContent =
		boxes.length === 1 ? "It's yours!" : `${boxes.length} gifts for you!`;
	title.style.visibility = "visible";
	title.style.animation =
		"kiln-gift-slam 0.5s cubic-bezier(0.2, 0.8, 0.3, 1.4)";
	await wait(1600);
}

function injectStyles() {
	if (document.getElementById("kiln-gift-styles")) return;
	const style = document.createElement("style");
	style.id = "kiln-gift-styles";
	style.textContent = STYLES;
	document.head.appendChild(style);
}

async function openGift(
	api: GiftApi,
	showDisclosures: boolean,
	animate = true,
) {
	if (document.querySelector(".kiln-gift-overlay")) return;
	injectStyles();
	const overlay = document.createElement("div");
	overlay.className = "kiln-gift-overlay";
	overlay.setAttribute("role", "dialog");
	overlay.setAttribute("aria-modal", "true");
	overlay.setAttribute("aria-label", "A gift from Index");
	overlay.tabIndex = -1;
	overlay.innerHTML = `
		<button type="button" class="btn btn-light fw-bold kiln-gift-close" aria-label="Close">&times;</button>
		<h2 class="kiln-gift-title" style="visibility: hidden;"></h2>
		<div class="kiln-gift-stage"></div>
	`;

	const previousOverflow = document.body.style.overflow;
	const close = () => {
		overlay.remove();
		document.body.style.overflow = previousOverflow;
	};
	overlay.querySelector(".kiln-gift-close")!.addEventListener("click", close);
	overlay.addEventListener("keydown", (event) => {
		if (event.key === "Escape") close();
	});
	document.body.style.overflow = "hidden";
	document.body.appendChild(overlay);
	overlay.focus();

	const claim = await api.claim();
	const result = await api.status();
	const status = result.ok ? result.data : null;
	const gifts = wonGifts(status);
	const { flags } = await getConfig();
	const badge = getFlag(flags, "features.gifts.badge", false);

	if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		await unwrap(overlay, gifts, status);
	if (!overlay.isConnected) return;

	const panel = document.createElement("div");
	panel.className = "kiln-gift-result";
	panel.innerHTML = `
		<h2 class="kiln-gift-title">A Gift from Index${kilnDisclosureBadgeHtml(showDisclosures)}</h2>
		<p class="text-center text-white fs-5 mb-2">Thanks for using Kiln. Happy Holidays! - Index</p>
		<p class="text-center text-white mb-4">There are also new avatar poses available now for everyone. <a class="link-light fw-bold" href="/my/avatar">Choose one on your avatar page.</a></p>
		<div class="kiln-gift-columns"></div>
	`;
	const columns = panel.querySelector<HTMLElement>(".kiln-gift-columns")!;

	for (const [index, key] of gifts.entries()) {
		if (key === "poses") {
			columns.appendChild(poseColumn(api, claim, badge, index));
			continue;
		}
		if (!status) continue;
		if (key === "draw") {
			columns.appendChild(drawColumn(status.draw, index));
			continue;
		}
		const { color, present } = GIFTS[key];
		const element = column(giftTitle(key, status), color, present, "", index);
		columns.appendChild(element);
		fillUploads(
			element.querySelector<HTMLElement>(".card-body")!,
			key,
			status,
			api,
		);
	}
	if (status && !gifts.includes("draw") && !status.draw.excluded)
		columns.appendChild(drawColumn(status.draw, 1));
	if (status && !gifts.includes("mesh"))
		columns.appendChild(lockedColumn(status));
	if (!result.ok && result.code !== "NO_SESSION")
		columns.insertAdjacentHTML(
			"beforeend",
			`<p class="alert alert-danger mb-0">${escapeHtml(result.message)}</p>`,
		);

	panel.style.setProperty(
		"--kiln-gift-width",
		`${Math.max(1, columns.childElementCount) * 380}px`,
	);
	overlay.querySelector(".kiln-gift-stage")!.remove();
	overlay.querySelector(".kiln-gift-title")!.remove();
	overlay.appendChild(panel);
}

function placeWidget(column: Element, widget: HTMLElement) {
	const eventCard = Array.from(column.children).findLast(
		(child) => child.matches(EVENT_CARDS) || child.querySelector(EVENT_CARDS),
	);
	if (eventCard) eventCard.after(widget);
	else column.prepend(widget);
}

export function openGiftDemo(demo: GiftDemo, showDisclosures: boolean) {
	return openGift(demoApi(demo), showDisclosures);
}

async function giftEnabled() {
	const config = await getConfig();
	return getFlag(config.flags, "features.gifts.enabled", false);
}

async function hasGiftAccess(userId: number) {
	if (Date.now() >= Gifts.EXPIRES_AT) return false;
	if (Date.now() < Gifts.ENDS_AT) return true;
	const known = await _giftAccess.getValue();
	if (userId in known) return known[userId];
	const result = await sendMessage("getGiftAccess", userId);
	if (!result.ok) return false;
	await _giftAccess.setValue({ ...known, [userId]: result.data });
	return result.data;
}

export async function giftsAvailable(userId: number) {
	if (Date.now() < Gifts.REVEALS_AT || !(await giftEnabled())) return false;
	return hasGiftAccess(userId);
}

export async function openGifts(userId: number, showDisclosures: boolean) {
	await openGift(liveApi(userId), showDisclosures, false);
}

function onReveal(run: () => void) {
	if (Date.now() >= Gifts.REVEALS_AT) return run();
	const timer = setInterval(() => {
		if (Date.now() < Gifts.REVEALS_AT) return;
		clearInterval(timer);
		run();
	}, 1000);
}

function winWidget(code: string, showDisclosures: boolean) {
	const prize = Gifts.DRAW_PRIZE_BRICKS.toLocaleString();
	const widget = document.createElement("div");
	widget.id = "home-gift-win";
	widget.innerHTML = `
		<div class="card card-dash mcard mb-3 kiln-gift-card">
			<div class="card-body d-flex align-items-center gap-3">
				<div class="kiln-gift-art">${presentHtml("gold")}</div>
				<div class="flex-grow-1">
					<h4 class="fw-bold mb-1">You won ${prize} Bricks!${kilnDisclosureBadgeHtml(showDisclosures)}</h4>
					<p class="text-muted mb-2">You're the winner of the Kiln holiday draw. Your code is <span class="fw-bold user-select-all">${escapeHtml(code)}</span>.</p>
					<a class="btn btn-success fw-bold" href="${escapeHtml(Gifts.redeemUrl(code))}" target="_blank" rel="noopener noreferrer"><i class="fas fa-gift me-2"></i>Redeem</a>
				</div>
			</div>
		</div>
	`;
	return widget;
}

function mountWidget(
	column: HTMLElement,
	api: GiftApi,
	showDisclosures: boolean,
	onDismiss: () => void,
) {
	injectStyles();
	const widget = document.createElement("div");
	widget.id = "home-gift";
	widget.innerHTML = `
			<div class="card card-dash mcard mb-3 kiln-gift-card">
				<div class="card-body d-flex align-items-center gap-3">
					<div class="kiln-gift-art">${presentHtml("red")}</div>
					<div class="flex-grow-1">
						<h4 class="fw-bold mb-1">A Gift from Index${kilnDisclosureBadgeHtml(showDisclosures)}</h4>
						<p class="text-muted mb-2">Your present is here, as a thank-you for using Kiln.</p>
						<button type="button" class="btn btn-danger fw-bold stretched-link" data-kiln="gift-open"><i class="fas fa-gift me-2"></i>Open</button>
					</div>
					<button type="button" class="btn-close position-absolute top-0 end-0 m-2 z-2" data-kiln="gift-dismiss" aria-label="Dismiss"></button>
				</div>
			</div>
		`;
	widget
		.querySelector('[data-kiln="gift-open"]')!
		.addEventListener("click", () => openGift(api, showDisclosures, false));
	widget
		.querySelector('[data-kiln="gift-dismiss"]')!
		.addEventListener("click", () => {
			widget.remove();
			onDismiss();
		});
	placeWidget(column, widget);
	return widget;
}

async function showPrize(
	widget: HTMLElement,
	api: GiftApi,
	showDisclosures: boolean,
) {
	const status = await api.status();
	const code = status.ok ? status.data.draw.code : null;
	if (code) widget.before(winWidget(code, showDisclosures));
	return code;
}

const PRIZE_DEMO_PARAM = "gift-prize-demo";
export const PRIZE_DEMO_URL = `/home?${PRIZE_DEMO_PARAM}`;

export async function canDemoGift() {
	if (import.meta.env.MODE === "development") return true;
	return (await apiSessions.getValue()).some(
		(s) => s.state === "verified" && s.userId === 2782 && s.accessToken,
	);
}

async function prizeDemo(column: HTMLElement, showDisclosures: boolean) {
	window.history.replaceState(null, "", window.location.pathname);
	const api = demoApi("winner");
	const widget = mountWidget(column, api, showDisclosures, () => {});
	const code = await showPrize(widget, api, showDisclosures);
	if (!code) return;
	injectNotification({
		message: Gifts.WIN_MESSAGE,
		date: new Date(),
		url: Gifts.redeemUrl(code),
		avatarUrl: "",
		icon: "gift",
		unread: true,
		lightBell: true,
	});
}

export async function giftWidget(showDisclosures: boolean) {
	const column = document.querySelector<HTMLElement>(".col-lg-8");
	if (!column) return;
	if (
		new URLSearchParams(window.location.search).has(PRIZE_DEMO_PARAM) &&
		(await canDemoGift())
	)
		return prizeDemo(column, showDisclosures);

	if (Date.now() >= Gifts.EXPIRES_AT) return;
	onReveal(async () => {
		if (!(await giftEnabled())) return;
		const user = await getUserDetails();
		if (!user || !(await hasGiftAccess(user.userId))) return;
		const api = liveApi(user.userId);
		const dismissed = await _giftCardDismissed.getValue();
		const hidden = dismissed.includes(user.userId);
		const widget = mountWidget(column, api, showDisclosures, async () => {
			await _giftCardDismissed.setValue([
				...(await _giftCardDismissed.getValue()),
				user.userId,
			]);
			await sendMessage("showGiftDismissedAlert");
		});
		widget.classList.toggle("d-none", hidden);
		if (Date.now() >= Gifts.DRAWS_AT)
			await showPrize(widget, api, showDisclosures);
		if (hidden) widget.remove();
	});
}
