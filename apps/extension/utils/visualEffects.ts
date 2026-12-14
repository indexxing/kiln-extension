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

import { type Extension, Theme } from "@kiln/schemas";
import { hexToRgb } from "@/utils/theme";

export type Ambient = Extension.ProfileAmbient;
export type AmbientType = Ambient["type"];
export type CardStyle = Extension.ProfileCardStyle;
export type PointerEffects = Extension.ProfilePointerEffects;

export const NO_POINTER_EFFECTS_ATTR = "data-kiln-no-pointer-effects";

export const AMBIENT_TYPES: {
	key: AmbientType;
	label: string;
	color: string;
}[] = [
	{ key: "snow", label: "Snow", color: "#ffffff" },
	{ key: "stars", label: "Twinkling Stars", color: "#fff6c8" },
	{ key: "rain", label: "Rain", color: "#9cc7ff" },
	{ key: "bubbles", label: "Bubbles", color: "#bfe8ff" },
	{ key: "fireflies", label: "Fireflies", color: "#d7ff6b" },
	{ key: "petals", label: "Petals", color: "#ffb7d5" },
];

export const HALLOWEEN_AMBIENT_TYPES: typeof AMBIENT_TYPES = [
	{ key: "bats", label: "Bats", color: "#a58bd6" },
	{ key: "ghosts", label: "Ghosts", color: "#f2f2ff" },
	{ key: "spiders", label: "Spiders", color: "#e8e8e8" },
];

export const HALLOWEEN_POINTER_CLICKS: {
	key: NonNullable<PointerEffects["click"]>;
	label: string;
}[] = [
	{ key: "pumpkins", label: "Pumpkins" },
	{ key: "bats", label: "Bats" },
];

export const HALLOWEEN_POINTER_TRAILS: {
	key: NonNullable<PointerEffects["trail"]>;
	label: string;
}[] = [{ key: "ghosts", label: "Ghosts" }];

export const THANKSGIVING_AMBIENT_TYPES: typeof AMBIENT_TYPES = [
	{ key: "leaves", label: "Autumn Leaves", color: "#e07a2f" },
	{ key: "feathers", label: "Feathers", color: "#c9894a" },
];

export const THANKSGIVING_POINTER_CLICKS: {
	key: NonNullable<PointerEffects["click"]>;
	label: string;
}[] = [
	{ key: "leaves", label: "Leaves" },
	{ key: "acorns", label: "Acorns" },
];

export const THANKSGIVING_POINTER_TRAILS: {
	key: NonNullable<PointerEffects["trail"]>;
	label: string;
}[] = [{ key: "leaves", label: "Leaves" }];

const THANKSGIVING_LEAF_COLORS = ["#d2691e", "#e07a2f", "#b5451b", "#e0a526"];

export const CHRISTMAS_AMBIENT_TYPES: typeof AMBIENT_TYPES = [
	{ key: "snowflakes", label: "Snowflakes", color: "#e8f4ff" },
	{ key: "lights", label: "String Lights", color: "#ffd54a" },
	{ key: "ornaments", label: "Hanging Ornaments", color: "#d62839" },
	{ key: "candycanes", label: "Candy Canes", color: "#d62839" },
];

export const CHRISTMAS_POINTER_CLICKS: {
	key: NonNullable<PointerEffects["click"]>;
	label: string;
}[] = [
	{ key: "gifts", label: "Gifts" },
	{ key: "bells", label: "Jingle Bells" },
	{ key: "snowflakes", label: "Snowflake Burst" },
];

export const CHRISTMAS_POINTER_TRAILS: {
	key: NonNullable<PointerEffects["trail"]>;
	label: string;
}[] = [
	{ key: "snowflakes", label: "Snowflakes" },
	{ key: "lights", label: "Twinkle Lights" },
];

const CHRISTMAS_COLORS = [
	"#d62839",
	"#2a9d5c",
	"#f2c14e",
	"#3a86ff",
	"#e8e8f0",
];
const CHRISTMAS_GIFT_RIBBONS: Record<string, string> = {
	"#d62839": "#f2d36b",
	"#2a9d5c": "#e63946",
	"#f2c14e": "#c8202f",
	"#3a86ff": "#f5f5f5",
	"#e8e8f0": "#d62839",
};

export const HANUKKAH_AMBIENT_TYPES: typeof AMBIENT_TYPES = [
	{ key: "starsofdavid", label: "Stars of David", color: "#8fbfff" },
	{ key: "dreidels", label: "Spinning Dreidels", color: "#2f6fd6" },
	{ key: "gelt", label: "Chocolate Gelt", color: "#e2b23a" },
	{ key: "menorah", label: "Menorah", color: "#d9b23a" },
];

export const HANUKKAH_POINTER_CLICKS: {
	key: NonNullable<PointerEffects["click"]>;
	label: string;
}[] = [
	{ key: "gelt", label: "Gelt Shower" },
	{ key: "dreidels", label: "Dreidels" },
	{ key: "starsofdavid", label: "Star of David Burst" },
];

export const HANUKKAH_POINTER_TRAILS: {
	key: NonNullable<PointerEffects["trail"]>;
	label: string;
}[] = [
	{ key: "starsofdavid", label: "Stars of David" },
	{ key: "flames", label: "Candle Flames" },
];

const HANUKKAH_STAR_COLORS = ["#5aa2ff", "#e8eef8", "#9cc2ff", "#c9d3e0"];
const HANUKKAH_DREIDEL_COLORS = [
	"#2f6fd6",
	"#e8eef8",
	"#1f4fa8",
	"#c9a227",
	"#5aa2ff",
];
const GELT_COLORS = ["#e2b23a", "#d4a12a", "#e2b23a", "#c9ced8"];
const MENORAH_CANDLE_COLORS = ["#3d7be0", "#f2f5fb"];
const DREIDEL_LETTERS = ["\u05E0", "\u05D2", "\u05D4", "\u05E9"];

export const NEW_YEARS_AMBIENT_TYPES: typeof AMBIENT_TYPES = [
	{ key: "fireworks", label: "Fireworks", color: "#ffd166" },
	{ key: "champagne", label: "Champagne Bubbles", color: "#f7d774" },
	{ key: "confetti", label: "Confetti & Streamers", color: "#f5c542" },
	{ key: "discoball", label: "Disco Ball", color: "#c9d1dc" },
	{ key: "balldrop", label: "Ball Drop Countdown", color: "#9fd8ff" },
];

export const NEW_YEARS_POINTER_CLICKS: {
	key: NonNullable<PointerEffects["click"]>;
	label: string;
}[] = [
	{ key: "fireworks", label: "Firework Burst" },
	{ key: "champagne", label: "Champagne Pop" },
	{ key: "poppers", label: "Party Popper" },
];

export const NEW_YEARS_POINTER_TRAILS: {
	key: NonNullable<PointerEffects["trail"]>;
	label: string;
}[] = [
	{ key: "sparklers", label: "Sparkler" },
	{ key: "champagne", label: "Champagne Bubbles" },
];

const FIREWORK_COLORS = [
	"#ff4d6d",
	"#ffd166",
	"#4dd2ff",
	"#9b5cff",
	"#5cff9d",
	"#ff8c42",
	"#f5f5ff",
];
const NEW_YEARS_CONFETTI_COLORS = [
	"#f5c542",
	"#e8e8f0",
	"#ff5c8a",
	"#5ad1ff",
	"#b07cff",
	"#c0c6d4",
	"#ffd98a",
];
const DISCO_TINTS = ["#ff8ad8", "#8ad8ff", "#c8a2ff", "#ffe08a"];

export function ambientDefaultColor(
	type: AmbientType | undefined,
): string | undefined {
	return [
		...AMBIENT_TYPES,
		...HALLOWEEN_AMBIENT_TYPES,
		...THANKSGIVING_AMBIENT_TYPES,
		...CHRISTMAS_AMBIENT_TYPES,
		...HANUKKAH_AMBIENT_TYPES,
		...NEW_YEARS_AMBIENT_TYPES,
	].find((t) => t.key === type)?.color;
}

export const CARD_PRESET_OPACITY: Record<CardStyle["preset"], number> =
	Theme.CARD_PRESET_OPACITY;

type Particle = {
	x: number;
	y: number;
	size: number;
	speed: number;
	drift: number;
	phase: number;
	spin: number;
	limit?: number;
};

export const SIDED_AMBIENT_TYPES: AmbientType[] = ["discoball", "balldrop"];

const SINGLETON_AMBIENTS: AmbientType[] = [
	"menorah",
	"fireworks",
	"discoball",
	"balldrop",
];

const ambientKeys = new Map<string, string>();
const ambientTeardowns = new Map<string, () => void>();
const ambientApplyTokens = new Map<string, number>();

function stopAmbient(id: string) {
	ambientTeardowns.get(id)?.();
	ambientTeardowns.delete(id);
	ambientKeys.delete(id);
	ambientApplyTokens.set(id, (ambientApplyTokens.get(id) ?? 0) + 1);
}

function measureTopInset(): number {
	const bars: { top: number; bottom: number }[] = [];
	for (const el of document.querySelectorAll<HTMLElement>(
		"nav, header, .navbar, [class*='navbar']",
	)) {
		const rect = el.getBoundingClientRect();
		if (rect.height < 8 || rect.height > 200 || rect.bottom <= 0) continue;
		if (rect.width < window.innerWidth * 0.5) continue;
		bars.push({ top: rect.top, bottom: rect.bottom });
	}
	let bottom = 0;
	for (let grew = true; grew; ) {
		grew = false;
		for (const bar of bars)
			if (bar.top <= bottom + 4 && bar.bottom > bottom) {
				bottom = bar.bottom;
				grew = true;
			}
	}
	return Math.min(220, bottom);
}

function whenBodyReady(callback: () => void) {
	if (document.body) {
		callback();
		return;
	}
	document.addEventListener("DOMContentLoaded", callback, { once: true });
}

export function applyAmbient(id: string, ambient: Ambient | undefined) {
	const key = ambient ? JSON.stringify(ambient) : "";
	if (key === ambientKeys.get(id)) return;
	stopAmbient(id);
	if (!ambient) return;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const token = ambientApplyTokens.get(id)!;

	whenBodyReady(() => startAmbient(id, key, ambient, token));
}

function startAmbient(
	id: string,
	key: string,
	ambient: Ambient,
	token: number,
) {
	if (ambientApplyTokens.get(id) !== token) return;

	const type = ambient.type;
	const color = ambient.color ?? ambientDefaultColor(type) ?? "#fff";
	const [r, g, b] = hexToRgb(color);
	const rgba = (a: number) => `rgba(${r},${g},${b},${a})`;

	const canvas = document.createElement("canvas");
	canvas.id = id;
	Object.assign(canvas.style, {
		position: "fixed",
		inset: "0",
		width: "100vw",
		height: "100vh",
		pointerEvents: "none",
		zIndex: "1",
	});
	document.body.appendChild(canvas);
	ambientKeys.set(id, key);
	const ctx = canvas.getContext("2d")!;

	let width = 0;
	let height = 0;
	const resize = () => {
		const dpr = window.devicePixelRatio || 1;
		width = window.innerWidth;
		height = window.innerHeight;
		canvas.width = width * dpr;
		canvas.height = height * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	};
	resize();

	const perDensity: Record<AmbientType, number> = {
		snow: 60,
		stars: 70,
		rain: 90,
		bubbles: 25,
		fireflies: 20,
		petals: 25,
		bats: 6,
		ghosts: 5,
		spiders: 4,
		leaves: 14,
		feathers: 8,
		snowflakes: 22,
		lights: 1,
		ornaments: 7,
		candycanes: 10,
		starsofdavid: 18,
		dreidels: 7,
		gelt: 10,
		menorah: 1,
		fireworks: 1,
		champagne: 26,
		confetti: 34,
		discoball: 1,
		balldrop: 1,
	};
	const density = Math.min(6, Math.max(1, ambient.density));
	const count = SINGLETON_AMBIENTS.includes(type)
		? 1
		: Math.round(perDensity[type] * density);
	const menorahNight = type === "menorah" ? hanukkahNight() : 8;
	let menorahStart = -1;
	const fireworks =
		type === "fireworks" ? createFireworksShow(density, ambient.color) : null;
	const discoSpots =
		type === "discoball" ? createDiscoSpots(Math.round(22 * density)) : [];
	const ballDrop =
		type === "balldrop"
			? createBallDrop(density, ambient.color, ambient.side ?? "right")
			: null;
	const champagneStreams = Array.from(
		{ length: Math.round(5 * density) },
		() => 0.04 + Math.random() * 0.92,
	);
	const bubblePops: { x: number; y: number; r: number; age: number }[] = [];
	const spawn = (anywhere: boolean): Particle => {
		const phase = Math.random() * Math.PI * 2;
		if (type === "champagne") {
			const streamed = Math.random() < 0.7;
			const size = 1.6 + Math.random() * Math.random() * 4.5;
			const limit = height * (0.05 + Math.random() * 0.3);
			return {
				x: streamed
					? champagneStreams[
							Math.floor(Math.random() * champagneStreams.length)
						] *
							width +
						(Math.random() - 0.5) * 6
					: Math.random() * width,
				y: anywhere ? limit + Math.random() * (height - limit) : height + 10,
				size,
				speed: 0.25 + Math.random() * 0.4 + size * 0.09,
				drift: (Math.random() - 0.5) * 0.2,
				phase,
				spin: 0,
				limit,
			};
		}
		if (type === "confetti")
			return {
				x: Math.random() * width,
				y: anywhere ? Math.random() * height : -24,
				size: 5 + Math.random() * 4,
				speed: 0.5 + Math.random() * 1,
				drift: (Math.random() - 0.5) * 0.6,
				phase,
				spin: (Math.random() - 0.5) * 0.08,
			};
		if (type === "bats") {
			const drift = Math.random() < 0.5 ? -1 : 1;
			return {
				x: anywhere ? Math.random() * width : drift > 0 ? -20 : width + 20,
				y: Math.random() * height * 0.75,
				size: 5 + Math.random() * 5,
				speed: 1 + Math.random() * 1.4,
				drift,
				phase,
				spin: 0,
			};
		}
		if (type === "spiders")
			return {
				x: 20 + Math.random() * Math.max(0, width - 40),
				y: 40 + Math.random() * height * 0.35,
				size: 3 + Math.random() * 2,
				speed: 0.4 + Math.random() * 0.5,
				drift: 0,
				phase,
				spin: 0,
			};
		if (type === "snowflakes" || type === "candycanes")
			return {
				x: Math.random() * width,
				y: anywhere ? Math.random() * height : -20,
				size:
					type === "snowflakes" ? 5 + Math.random() * 8 : 9 + Math.random() * 5,
				speed: 0.4 + Math.random() * 1.1,
				drift: (Math.random() - 0.5) * 0.6,
				phase,
				spin: (Math.random() - 0.5) * 0.04,
			};
		if (type === "starsofdavid" || type === "dreidels" || type === "gelt")
			return {
				x: Math.random() * width,
				y: anywhere ? Math.random() * height : -24,
				size:
					type === "starsofdavid"
						? 5 + Math.random() * 7
						: type === "dreidels"
							? 12 + Math.random() * 6
							: 8 + Math.random() * 5,
				speed: 0.4 + Math.random() * 1.1,
				drift: (Math.random() - 0.5) * 0.6,
				phase,
				spin: (Math.random() - 0.5) * 0.04,
			};
		if (type === "ornaments")
			return {
				x: 24 + Math.random() * Math.max(0, width - 48),
				y: 50 + Math.random() * Math.max(40, height * 0.3),
				size: 9 + Math.random() * 6,
				speed: 0.5 + Math.random() * 0.5,
				drift: 0,
				phase,
				spin: 0,
			};
		if (type === "lights" || SINGLETON_AMBIENTS.includes(type))
			return { x: 0, y: 0, size: 1, speed: 1, drift: 0, phase, spin: 0 };
		const rising =
			type === "bubbles" || type === "fireflies" || type === "ghosts";
		return {
			x: Math.random() * width,
			y: anywhere ? Math.random() * height : rising ? height + 20 : -20,
			size:
				type === "rain"
					? 10 + Math.random() * 14
					: type === "bubbles"
						? 4 + Math.random() * 10
						: type === "petals"
							? 5 + Math.random() * 5
							: type === "ghosts"
								? 9 + Math.random() * 6
								: type === "leaves"
									? 10 + Math.random() * 6
									: type === "feathers"
										? 14 + Math.random() * 6
										: 1 + Math.random() * 2.5,
			speed:
				type === "rain"
					? 9 + Math.random() * 6
					: type === "stars"
						? 0
						: type === "fireflies"
							? 0.15 + Math.random() * 0.3
							: type === "ghosts"
								? 0.3 + Math.random() * 0.4
								: 0.4 + Math.random() * 1.1,
			drift: (Math.random() - 0.5) * 0.6,
			phase,
			spin: (Math.random() - 0.5) * 0.04,
		};
	};
	const particles = Array.from({ length: count }, () => spawn(true));

	let navBottom = 0;
	let lastInsetCheck = -1000;
	const tick = (time: number) => {
		ctx.clearRect(0, 0, width, height);
		if (
			(type === "lights" ||
				type === "ornaments" ||
				type === "discoball" ||
				type === "balldrop") &&
			time - lastInsetCheck > 250
		) {
			lastInsetCheck = time;
			navBottom = measureTopInset();
		}
		for (let i = 0; i < particles.length; i++) {
			const p = particles[i];
			const t = time / 1000;
			switch (type) {
				case "snow": {
					p.y += p.speed;
					p.x += Math.sin(t + p.phase) * 0.4 + p.drift;
					ctx.fillStyle = rgba(0.85);
					ctx.beginPath();
					ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
					ctx.fill();
					break;
				}
				case "rain": {
					p.y += p.speed;
					p.x += p.drift;
					ctx.strokeStyle = rgba(0.45);
					ctx.lineWidth = 1;
					ctx.beginPath();
					ctx.moveTo(p.x, p.y);
					ctx.lineTo(p.x + p.drift * 2, p.y + p.size);
					ctx.stroke();
					break;
				}
				case "stars": {
					const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.8 + p.phase));
					ctx.fillStyle = rgba(alpha);
					ctx.beginPath();
					ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
					ctx.fill();
					break;
				}
				case "bubbles": {
					p.y -= p.speed;
					p.x += Math.sin(t * 1.5 + p.phase) * 0.5;
					ctx.strokeStyle = rgba(0.55);
					ctx.lineWidth = 1.2;
					ctx.beginPath();
					ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
					ctx.stroke();
					break;
				}
				case "fireflies": {
					p.y -= p.speed * Math.sin(t * 0.5 + p.phase);
					p.x += Math.cos(t * 0.7 + p.phase) * 0.6;
					const alpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.3 + p.phase));
					ctx.shadowBlur = 12;
					ctx.shadowColor = rgba(alpha);
					ctx.fillStyle = rgba(alpha);
					ctx.beginPath();
					ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
					ctx.fill();
					ctx.shadowBlur = 0;
					break;
				}
				case "petals": {
					p.y += p.speed;
					p.x += Math.sin(t + p.phase) * 0.8 + p.drift;
					p.phase += p.spin;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(p.phase);
					ctx.fillStyle = rgba(0.8);
					ctx.beginPath();
					ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
					ctx.fill();
					ctx.restore();
					break;
				}
				case "bats": {
					p.x += p.speed * p.drift;
					p.y += Math.sin(t * 2 + p.phase) * 0.6;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.fillStyle = rgba(0.85);
					drawBat(ctx, p.size, Math.sin(t * 12 + p.phase));
					ctx.restore();
					break;
				}
				case "ghosts": {
					p.y -= p.speed;
					p.x += Math.sin(t * 0.9 + p.phase) * 0.5 + p.drift * 0.3;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.globalAlpha = 0.35 + 0.3 * Math.abs(Math.sin(t * 0.6 + p.phase));
					ctx.fillStyle = rgba(1);
					drawGhost(ctx, p.size, t * 3 + p.phase);
					ctx.restore();
					break;
				}
				case "leaves": {
					p.y += p.speed * 0.55;
					p.x += Math.sin(t * 0.6 + p.phase) * 0.6 + p.drift * 0.5;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(Math.sin(t * 0.5 + p.phase) * 0.8);
					ctx.scale(Math.max(0.6, Math.abs(Math.cos(t * 0.7 + p.phase))), 1);
					ctx.fillStyle = ambient.color
						? rgba(0.8)
						: hexToRgba(
								THANKSGIVING_LEAF_COLORS[i % THANKSGIVING_LEAF_COLORS.length],
								0.8,
							);
					drawLeaf(ctx, p.size);
					ctx.restore();
					break;
				}
				case "feathers": {
					p.y += p.speed * 0.4;
					p.x += Math.sin(t * 0.5 + p.phase) * 0.5 + p.drift * 0.4;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(Math.sin(t * 0.6 + p.phase) * 0.6);
					ctx.fillStyle = rgba(0.65);
					drawFeather(ctx, p.size);
					ctx.restore();
					break;
				}
				case "snowflakes": {
					p.y += p.speed * 0.5;
					p.x += Math.sin(t * 0.7 + p.phase) * 0.5 + p.drift * 0.4;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(t * p.spin * 10 + p.phase);
					ctx.scale(Math.max(0.55, Math.abs(Math.cos(t * 0.6 + p.phase))), 1);
					const alpha = 0.45 + (p.size / 13) * 0.5;
					ctx.strokeStyle = rgba(alpha);
					ctx.fillStyle = rgba(alpha);
					drawSnowflake(ctx, p.size);
					ctx.restore();
					break;
				}
				case "candycanes": {
					p.y += p.speed * 0.5;
					p.x += Math.sin(t * 0.5 + p.phase) * 0.5 + p.drift * 0.4;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(t * p.spin * 6 + p.phase);
					drawCandyCane(ctx, p.size, ambient.color ?? "#d62839");
					ctx.restore();
					break;
				}
				case "ornaments": {
					const angle = Math.sin(t * p.speed + p.phase) * 0.14;
					ctx.save();
					ctx.translate(p.x, navBottom);
					ctx.rotate(angle);
					ctx.strokeStyle = "rgba(210,210,220,0.55)";
					ctx.lineWidth = 1;
					ctx.beginPath();
					ctx.moveTo(0, 0);
					ctx.lineTo(0, p.y);
					ctx.stroke();
					ctx.translate(0, p.y + p.size * 1.25);
					drawBauble(
						ctx,
						p.size,
						ambient.color ?? CHRISTMAS_COLORS[i % CHRISTMAS_COLORS.length],
						i % 4,
					);
					ctx.restore();
					break;
				}
				case "lights": {
					drawLightStrand(
						ctx,
						width,
						navBottom + 6 + i * 54,
						t,
						i * 7,
						ambient.color,
					);
					break;
				}
				case "starsofdavid": {
					p.y += p.speed * 0.45;
					p.x += Math.sin(t * 0.6 + p.phase) * 0.45 + p.drift * 0.4;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(t * p.spin * 8 + p.phase);
					ctx.globalAlpha = 0.5 + 0.45 * Math.abs(Math.sin(t * 1.1 + p.phase));
					const starColor =
						ambient.color ??
						HANUKKAH_STAR_COLORS[i % HANUKKAH_STAR_COLORS.length];
					ctx.strokeStyle = starColor;
					ctx.fillStyle = starColor;
					drawStarOfDavid(ctx, p.size);
					ctx.restore();
					break;
				}
				case "dreidels": {
					p.y += p.speed * 0.4;
					p.x += Math.sin(t * 0.5 + p.phase) * 0.4 + p.drift * 0.3;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(Math.sin(t * 2.2 + p.phase) * 0.16);
					drawDreidel(
						ctx,
						p.size,
						t * (3 + p.spin * 60) + p.phase,
						ambient.color ??
							HANUKKAH_DREIDEL_COLORS[i % HANUKKAH_DREIDEL_COLORS.length],
					);
					ctx.restore();
					break;
				}
				case "gelt": {
					p.y += p.speed * 0.55;
					p.x += Math.sin(t * 0.5 + p.phase) * 0.35 + p.drift * 0.3;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(Math.sin(t * 0.4 + p.phase) * 0.4);
					drawGelt(
						ctx,
						p.size,
						t * (2 + Math.abs(p.spin) * 60) + p.phase,
						ambient.color ?? GELT_COLORS[i % GELT_COLORS.length],
					);
					ctx.restore();
					break;
				}
				case "menorah": {
					if (menorahStart < 0) menorahStart = t;
					const sp = 11 * (0.75 + density * 0.25);
					ctx.save();
					ctx.translate(24 + sp * 4.4, height - 14 - sp * 6);
					drawMenorah(
						ctx,
						sp,
						t,
						t - menorahStart,
						ambient.color ?? "#d9b23a",
						menorahNight,
					);
					ctx.restore();
					break;
				}
				case "fireworks": {
					fireworks?.(ctx, width, height, t);
					break;
				}
				case "champagne": {
					p.speed = Math.min(p.speed * 1.003, 3.2);
					p.y -= p.speed;
					p.size += 0.0025;
					p.x += Math.sin(t * 2.2 + p.phase) * 0.05 * p.size + p.drift * 0.2;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.globalAlpha = 0.85;
					drawBubble(ctx, p.size, ambient.color ?? "#f7d774");
					ctx.restore();
					if (p.y < (p.limit ?? 0)) {
						bubblePops.push({ x: p.x, y: p.y, r: p.size, age: 0 });
						particles[i] = spawn(false);
					}
					break;
				}
				case "confetti": {
					p.y += p.speed * 0.6;
					p.x += Math.sin(t * 0.9 + p.phase) * 0.7 + p.drift * 0.4;
					const confettiColor =
						ambient.color ??
						NEW_YEARS_CONFETTI_COLORS[i % NEW_YEARS_CONFETTI_COLORS.length];
					ctx.save();
					ctx.translate(p.x, p.y);
					if (i % 6 === 0) {
						ctx.rotate(Math.sin(t * 0.7 + p.phase) * 0.5 + p.phase);
						drawStreamer(ctx, p.size * 1.7, t * 3 + p.phase, confettiColor);
					} else {
						ctx.rotate(t * p.spin * 12 + p.phase);
						drawConfettiPiece(
							ctx,
							p.size,
							Math.cos(t * (2 + Math.abs(p.spin) * 30) + p.phase),
							confettiColor,
							i % 5 === 1,
						);
					}
					ctx.restore();
					break;
				}
				case "discoball": {
					const radius = 26 + density * 10;
					const cordLength = 54 + radius * 0.6;
					const inset = Math.max(radius + 40, width * 0.14);
					const cx = ambient.side === "left" ? inset : width - inset;
					const rot = t * 0.5;
					drawDiscoLights(
						ctx,
						discoSpots,
						cx,
						navBottom + cordLength + radius,
						radius,
						width,
						height,
						rot,
						ambient.color,
					);
					ctx.save();
					ctx.translate(cx, navBottom);
					ctx.rotate(Math.sin(t * 0.8) * 0.02);
					drawDiscoMount(ctx, cordLength, radius);
					ctx.translate(0, cordLength + radius);
					drawDiscoBall(ctx, radius, rot, t, ambient.color ?? "#c9d1dc");
					ctx.restore();
					break;
				}
				case "balldrop": {
					ballDrop?.(ctx, width, height, navBottom, t);
					break;
				}
				case "spiders": {
					const y = p.y + Math.sin(t * p.speed + p.phase) * 24;
					ctx.strokeStyle = rgba(0.35);
					ctx.lineWidth = 1;
					ctx.beginPath();
					ctx.moveTo(p.x, 0);
					ctx.lineTo(p.x, y);
					ctx.stroke();
					ctx.save();
					ctx.translate(p.x, y);
					ctx.fillStyle = rgba(0.9);
					ctx.strokeStyle = rgba(0.9);
					drawSpider(ctx, p.size, Math.sin(t * 4 + p.phase));
					ctx.restore();
					break;
				}
			}

			const out =
				p.y > height + 30 || p.y < -30 || p.x < -30 || p.x > width + 30;
			if (out) {
				particles[i] = type === "fireflies" ? spawn(true) : spawn(false);
			}
		}
		if (bubblePops.length)
			drawBubblePops(ctx, bubblePops, ambient.color ?? "#f7d774");
		frame = requestAnimationFrame(tick);
	};

	let frame = 0;
	window.addEventListener("resize", resize);
	ambientTeardowns.set(id, () => {
		cancelAnimationFrame(frame);
		window.removeEventListener("resize", resize);
		canvas.remove();
	});

	frame = requestAnimationFrame(tick);
}

const cardTiltTeardowns = new Map<string, () => void>();

function isChromiumBrowser(): boolean {
	return (
		/Chrome\/|Chromium\//.test(navigator.userAgent) &&
		!/Firefox\//.test(navigator.userAgent)
	);
}

function liquidGlassFilterId(id: string): string {
	return `${id}-liquid`;
}

function ensureLiquidGlassFilter(id: string) {
	if (!document.body) return;
	const svgId = liquidGlassFilterId(id);
	if (document.getElementById(svgId)) return;
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.id = svgId;
	svg.setAttribute("aria-hidden", "true");
	Object.assign(svg.style, {
		position: "absolute",
		width: "0",
		height: "0",
		overflow: "hidden",
	});
	svg.innerHTML = `
		<filter id="${svgId}-filter" color-interpolation-filters="sRGB">
			<feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
			<feGaussianBlur in="noise" stdDeviation="3" result="softNoise" />
			<feDisplacementMap in="SourceGraphic" in2="softNoise" scale="70" xChannelSelector="R" yChannelSelector="G" />
		</filter>
	`;
	document.body.appendChild(svg);
}

const TILT_MAX_VIEWPORT_RATIO = 0.6;

function isMassiveCard(card: HTMLElement): boolean {
	const { width, height } = card.getBoundingClientRect();
	return (
		width > window.innerWidth * TILT_MAX_VIEWPORT_RATIO ||
		height > window.innerHeight * TILT_MAX_VIEWPORT_RATIO
	);
}

function enableTilt(root: HTMLElement, cardSelector: string): () => void {
	let tilted: HTMLElement | null = null;
	const reset = () => {
		if (tilted) tilted.style.transform = "";
		tilted = null;
	};
	const onMove = (e: PointerEvent) => {
		const card = (e.target as Element | null)?.closest<HTMLElement>(
			cardSelector,
		);
		if (card !== tilted) reset();
		if (!card || !root.contains(card) || isMassiveCard(card)) return;
		tilted = card;
		const r = card.getBoundingClientRect();
		const px = (e.clientX - r.left) / r.width - 0.5;
		const py = (e.clientY - r.top) / r.height - 0.5;
		card.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
	};
	root.addEventListener("pointermove", onMove);
	root.addEventListener("pointerleave", reset);
	return () => {
		root.removeEventListener("pointermove", onMove);
		root.removeEventListener("pointerleave", reset);
		reset();
	};
}

export function applyCardStyle(
	id: string,
	style: CardStyle | undefined,
	cardSelector: string,
	root: HTMLElement,
) {
	document.getElementById(id)?.remove();
	document.getElementById(liquidGlassFilterId(id))?.remove();
	cardTiltTeardowns.get(id)?.();
	cardTiltTeardowns.delete(id);
	if (!style) return;

	const alpha = (style.opacity ?? CARD_PRESET_OPACITY[style.preset]) / 100;
	const tint = style.tint ? hexToRgb(style.tint).join(",") : null;
	const base = tint ?? "var(--bs-tertiary-bg-rgb, 33,37,41)";
	const accent = tint ?? "var(--bs-primary-rgb, 59,175,255)";

	const surfaceRules: string[] = [];
	const cardOnlyRules: string[] = [];
	switch (style.preset) {
		case "solid":
			surfaceRules.push(`background-color: rgba(${base}, ${alpha}) !important`);
			break;
		case "glass": {
			const liquid = !!style.liquidGlass && isChromiumBrowser();
			if (liquid) ensureLiquidGlassFilter(id);
			surfaceRules.push(
				`background-color: rgba(${base}, ${alpha}) !important`,
				liquid
					? `backdrop-filter: url(#${liquidGlassFilterId(id)}-filter) blur(6px) saturate(150%)`
					: "backdrop-filter: blur(12px) saturate(140%)",
				"-webkit-backdrop-filter: blur(12px) saturate(140%)",
			);
			cardOnlyRules.push(
				`border-color: rgba(255,255,255,${liquid ? 0.22 : 0.14}) !important`,
			);
			if (liquid)
				cardOnlyRules.push(
					"box-shadow: inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -1px 8px rgba(0,0,0,0.2) !important",
				);
			break;
		}
		case "outline":
			surfaceRules.push(`background-color: rgba(${base}, ${alpha}) !important`);
			cardOnlyRules.push(`border: 1px solid rgba(${accent}, 0.7) !important`);
			break;
		case "gradient":
			surfaceRules.push(
				"background-color: transparent !important",
				`background-image: linear-gradient(135deg, rgba(${accent}, ${alpha * 0.45}), rgba(${base}, ${alpha})) !important`,
			);
			break;
	}

	const headerSelector = `${cardSelector} > .card-header`;
	const tabsSelector = `${cardSelector} .nav-tabs`;

	let css = `${cardSelector} { ${[...surfaceRules, ...cardOnlyRules].join("; ")}; }`;
	css += `\n${headerSelector} { ${[...surfaceRules, "border-color: rgba(255,255,255,0.1) !important"].join("; ")}; }`;
	css += `\n${tabsSelector} { border-color: rgba(255,255,255,0.1) !important; }`;
	css += `\n${tabsSelector} .nav-link { background-color: transparent !important; border-color: transparent !important; }`;
	css += `\n${tabsSelector} .nav-link.active { background-color: rgba(${accent}, ${Math.max(alpha, 0.25)}) !important; border-color: transparent !important; }`;

	if (style.radius !== undefined) {
		css += `\n${cardSelector} { border-radius: ${style.radius}px !important; }`;
		css += `\n${headerSelector} { border-top-left-radius: ${style.radius}px !important; border-top-right-radius: ${style.radius}px !important; }`;
	}

	css += `\n${cardSelector}:has(.dropdown-menu.show, .dropdown.show, [aria-expanded="true"] + .dropdown-menu, .friendsPopup:not([style*="display: none"])) { position: relative; z-index: 1050; }`;

	const hover = style.hover ?? "none";
	if (hover !== "none")
		css += `\n${cardSelector} { transition: transform 0.2s ease, box-shadow 0.2s ease; }`;
	if (hover === "lift")
		css += `\n${cardSelector}:hover { transform: translateY(-4px); box-shadow: 0 12px 28px rgba(0,0,0,0.35); }`;
	if (hover === "glow")
		css += `\n${cardSelector}:hover { box-shadow: 0 0 0 1px rgba(${accent}, 0.6), 0 0 22px rgba(${accent}, 0.35); }`;

	if (style.snowHeaders) {
		const img = "url(https://cdn.polytoria.com/static/snow-border-DXAq0fCs.webp)";
		const snowCard = `${cardSelector}:not(.bg-transparent):not(.border-0):not(.shadow-none):not([class*=border-])`;
		css += `\n${snowCard}, ${snowCard} > .card-header:first-child { border-image-source: ${img}; border-image-slice: 50 50 0 50; border-image-width: 28px 34px 0 34px; border-image-repeat: round; }`;
		css += `\n${snowCard} { border-image-outset: 8px 3px 0 3px; }`;
		css += `\n${snowCard} > .card-header:first-child { border-image-outset: 9px 4px 0 4px; }`;
	}

	const el = document.createElement("style");
	el.id = id;
	el.textContent = css;
	(document.head ?? document.documentElement).appendChild(el);

	if (hover === "tilt" && root)
		cardTiltTeardowns.set(id, enableTilt(root, cardSelector));
}

type Spark = {
	kind:
		| "star"
		| "heart"
		| "ring"
		| "rect"
		| "dot"
		| "glow"
		| "pumpkin"
		| "bat"
		| "ghost"
		| "leaf"
		| "acorn"
		| "snowflake"
		| "gift"
		| "bell"
		| "bulb"
		| "davidstar"
		| "dreidel"
		| "gelt"
		| "flame"
		| "ember"
		| "cork"
		| "bubble"
		| "streamer"
		| "popper";
	x: number;
	y: number;
	vx: number;
	vy: number;
	gravity: number;
	drag: number;
	size: number;
	grow: number;
	life: number;
	maxLife: number;
	rotation: number;
	spin: number;
	color: string;
};

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
	ctx.beginPath();
	for (let i = 0; i < 8; i++) {
		const radius = i % 2 === 0 ? r : r * 0.35;
		const angle = (Math.PI / 4) * i;
		ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
	}
	ctx.closePath();
	ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
	const s = size / 2;
	ctx.beginPath();
	ctx.moveTo(0, s * 0.6);
	ctx.bezierCurveTo(-s * 1.2, -s * 0.2, -s * 0.5, -s * 1.1, 0, -s * 0.4);
	ctx.bezierCurveTo(s * 0.5, -s * 1.1, s * 1.2, -s * 0.2, 0, s * 0.6);
	ctx.fill();
}

function drawBat(ctx: CanvasRenderingContext2D, s: number, flap: number) {
	const lift = flap * s * 0.7;
	ctx.beginPath();
	ctx.ellipse(0, 0, s * 0.35, s * 0.6, 0, 0, Math.PI * 2);
	ctx.fill();
	for (const side of [-1, 1]) {
		ctx.beginPath();
		ctx.moveTo(side * s * 0.25, -s * 0.3);
		ctx.quadraticCurveTo(
			side * s * 1.1,
			-s * 0.9 - lift,
			side * s * 2.1,
			-s * 0.4 - lift,
		);
		ctx.quadraticCurveTo(
			side * s * 1.75,
			-s * 0.05 - lift * 0.5,
			side * s * 1.5,
			s * 0.25 - lift * 0.4,
		);
		ctx.quadraticCurveTo(
			side * s * 1.2,
			-s * 0.05 - lift * 0.3,
			side * s * 0.95,
			s * 0.3 - lift * 0.2,
		);
		ctx.quadraticCurveTo(side * s * 0.65, 0, side * s * 0.25, s * 0.3);
		ctx.closePath();
		ctx.fill();
	}
	ctx.beginPath();
	ctx.moveTo(-s * 0.3, -s * 0.45);
	ctx.lineTo(-s * 0.2, -s * 0.85);
	ctx.lineTo(-s * 0.05, -s * 0.5);
	ctx.lineTo(s * 0.05, -s * 0.5);
	ctx.lineTo(s * 0.2, -s * 0.85);
	ctx.lineTo(s * 0.3, -s * 0.45);
	ctx.closePath();
	ctx.fill();
}

function drawGhost(ctx: CanvasRenderingContext2D, s: number, wave: number) {
	const bottom = s * 1.2;
	const bumps = 3;
	ctx.beginPath();
	ctx.arc(0, 0, s, Math.PI, 0);
	ctx.lineTo(s, bottom);
	for (let i = 0; i < bumps; i++) {
		const x0 = s - (2 * s * i) / bumps;
		const x1 = s - (2 * s * (i + 1)) / bumps;
		const sway = Math.sin(wave + i) * s * 0.15;
		ctx.quadraticCurveTo((x0 + x1) / 2, bottom - s * 0.35 + sway, x1, bottom);
	}
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "rgba(20,10,30,0.7)";
	for (const side of [-1, 1]) {
		ctx.beginPath();
		ctx.ellipse(
			side * s * 0.35,
			-s * 0.1,
			s * 0.14,
			s * 0.22,
			0,
			0,
			Math.PI * 2,
		);
		ctx.fill();
	}
}

function drawSpider(ctx: CanvasRenderingContext2D, s: number, wiggle: number) {
	ctx.lineWidth = Math.max(1, s * 0.25);
	for (const side of [-1, 1])
		for (let i = 0; i < 4; i++) {
			const angle = -0.9 + i * 0.6 + wiggle * 0.12 * (i % 2 ? 1 : -1);
			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.quadraticCurveTo(
				side * Math.cos(angle) * s * 1.6,
				Math.sin(angle) * s * 1.6 - s * 0.6,
				side * Math.cos(angle) * s * 2.4,
				Math.sin(angle) * s * 2.4 + s * 0.4,
			);
			ctx.stroke();
		}
	ctx.beginPath();
	ctx.ellipse(0, s * 0.3, s * 0.8, s, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.arc(0, -s * 0.75, s * 0.5, 0, Math.PI * 2);
	ctx.fill();
}

function drawPumpkin(ctx: CanvasRenderingContext2D, s: number) {
	const body = ctx.fillStyle;
	ctx.fillStyle = "#3f6b2a";
	ctx.fillRect(-s * 0.12, -s * 1.05, s * 0.24, s * 0.4);
	ctx.fillStyle = body;
	ctx.beginPath();
	ctx.ellipse(0, 0, s, s * 0.8, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "rgba(0,0,0,0.18)";
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.ellipse(0, 0, s * 0.45, s * 0.8, 0, 0, Math.PI * 2);
	ctx.stroke();
	ctx.fillStyle = "rgba(40,18,0,0.8)";
	ctx.beginPath();
	for (const side of [-1, 1]) {
		ctx.moveTo(side * s * 0.5, -s * 0.1);
		ctx.lineTo(side * s * 0.2, -s * 0.1);
		ctx.lineTo(side * s * 0.35, -s * 0.4);
		ctx.closePath();
	}
	ctx.moveTo(-s * 0.55, s * 0.2);
	ctx.quadraticCurveTo(0, s * 0.65, s * 0.55, s * 0.2);
	ctx.quadraticCurveTo(0, s * 0.4, -s * 0.55, s * 0.2);
	ctx.fill();
}

function luminance(hex: string) {
	const [r, g, b] = hexToRgb(hex);
	return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function shadeHex(hex: string, amount: number) {
	const [r, g, b] = hexToRgb(hex);
	const target = amount < 0 ? 0 : 255;
	const k = Math.abs(amount);
	const mix = (c: number) => Math.round(c + (target - c) * k);
	return `rgb(${mix(r)},${mix(g)},${mix(b)})`;
}

export function drawSnowflake(ctx: CanvasRenderingContext2D, s: number) {
	const dir = (a: number): [number, number] => [Math.sin(a), -Math.cos(a)];
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.lineWidth = Math.max(0.6, s * 0.09);
	ctx.beginPath();
	for (let k = 0; k < 6; k++) {
		const a = (Math.PI / 3) * k;
		const [dx, dy] = dir(a);
		ctx.moveTo(0, 0);
		ctx.lineTo(dx * s, dy * s);
		for (const [at, len] of [
			[0.42, 0.3],
			[0.68, 0.22],
		]) {
			const bx = dx * s * at;
			const by = dy * s * at;
			for (const side of [-1, 1]) {
				const [sx, sy] = dir(a + side * 0.95);
				ctx.moveTo(bx, by);
				ctx.lineTo(bx + sx * s * len, by + sy * s * len);
			}
		}
		for (const side of [-1, 1]) {
			const [sx, sy] = dir(a + side * 0.7);
			ctx.moveTo(dx * s, dy * s);
			ctx.lineTo(dx * s + sx * s * 0.17, dy * s + sy * s * 0.17);
		}
	}
	ctx.stroke();
	ctx.beginPath();
	for (let k = 0; k < 6; k++) {
		const [dx, dy] = dir((Math.PI / 3) * k + Math.PI / 6);
		ctx.lineTo(dx * s * 0.2, dy * s * 0.2);
	}
	ctx.closePath();
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(0, 0, Math.max(0.5, s * 0.07), 0, Math.PI * 2);
	ctx.fill();
}

function drawBauble(
	ctx: CanvasRenderingContext2D,
	r: number,
	color: string,
	variant: number,
) {
	ctx.save();
	const body = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
	body.addColorStop(0, shadeHex(color, 0.55));
	body.addColorStop(0.5, color);
	body.addColorStop(1, shadeHex(color, -0.5));
	ctx.fillStyle = body;
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, Math.PI * 2);
	ctx.fill();

	ctx.save();
	ctx.clip();
	if (variant === 1) {
		ctx.fillStyle = "rgba(255,236,170,0.75)";
		for (let k = -2; k <= 2; k++)
			ctx.fillRect(-r, k * r * 0.55 - r * 0.07, r * 2, r * 0.14);
	} else if (variant === 2) {
		ctx.rotate(-0.6);
		ctx.fillStyle = "rgba(255,255,255,0.4)";
		ctx.fillRect(-r, -r * 0.18, r * 2, r * 0.36);
		ctx.fillStyle = "rgba(255,236,170,0.85)";
		ctx.fillRect(-r, -r * 0.22, r * 2, r * 0.05);
		ctx.fillRect(-r, r * 0.17, r * 2, r * 0.05);
	} else if (variant === 3) {
		ctx.fillStyle = "rgba(255,255,255,0.55)";
		for (let k = 0; k < 8; k++) {
			const a = (Math.PI / 4) * k;
			ctx.beginPath();
			ctx.arc(
				Math.cos(a) * r * 0.58,
				Math.sin(a) * r * 0.58,
				r * 0.08,
				0,
				Math.PI * 2,
			);
			ctx.fill();
		}
		ctx.beginPath();
		ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();

	ctx.strokeStyle = "rgba(0,0,0,0.25)";
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
	ctx.stroke();

	ctx.fillStyle = "rgba(255,255,255,0.78)";
	ctx.beginPath();
	ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.22, r * 0.12, -0.7, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255,255,255,0.25)";
	ctx.beginPath();
	ctx.arc(r * 0.38, r * 0.46, r * 0.07, 0, Math.PI * 2);
	ctx.fill();

	const cap = ctx.createLinearGradient(-r * 0.22, 0, r * 0.22, 0);
	cap.addColorStop(0, "#f4dc7a");
	cap.addColorStop(0.5, "#d9b23a");
	cap.addColorStop(1, "#9c7a1c");
	ctx.fillStyle = cap;
	ctx.fillRect(-r * 0.22, -r * 1.22, r * 0.44, r * 0.3);
	ctx.strokeStyle = "#d9b23a";
	ctx.lineWidth = Math.max(1, r * 0.08);
	ctx.beginPath();
	ctx.arc(0, -r * 1.32, r * 0.12, 0, Math.PI * 2);
	ctx.stroke();
	ctx.restore();
}

function drawCandyCane(
	ctx: CanvasRenderingContext2D,
	s: number,
	color: string,
) {
	const r = s * 0.42;
	const lw = s * 0.3;
	const trace = () => {
		ctx.beginPath();
		ctx.moveTo(r, s * 0.95);
		ctx.lineTo(r, -s * 0.4);
		ctx.arc(0, -s * 0.4, r, 0, Math.PI, true);
		ctx.lineTo(-r, -s * 0.2);
	};
	ctx.save();
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	ctx.lineWidth = lw + 1.4;
	ctx.strokeStyle = shadeHex(color, -0.4);
	trace();
	ctx.stroke();
	ctx.lineWidth = lw;
	ctx.strokeStyle = "#fbfbfb";
	trace();
	ctx.stroke();
	ctx.lineCap = "butt";
	ctx.strokeStyle = color;
	ctx.setLineDash([lw * 0.75, lw * 0.95]);
	trace();
	ctx.stroke();
	ctx.setLineDash([]);
	ctx.lineCap = "round";
	ctx.lineWidth = Math.max(0.6, lw * 0.18);
	ctx.strokeStyle = "rgba(255,255,255,0.55)";
	ctx.translate(-lw * 0.2, 0);
	trace();
	ctx.stroke();
	ctx.restore();
}

export function drawBulb(
	ctx: CanvasRenderingContext2D,
	s: number,
	color: string,
	intensity: number,
) {
	const glow = ctx.createRadialGradient(0, s * 1.1, 0, 0, s * 1.1, s * 2.8);
	glow.addColorStop(0, hexToRgba(color, 0.6 * intensity));
	glow.addColorStop(1, hexToRgba(color, 0));
	ctx.fillStyle = glow;
	ctx.beginPath();
	ctx.arc(0, s * 1.1, s * 2.8, 0, Math.PI * 2);
	ctx.fill();

	ctx.fillStyle = "#27382d";
	ctx.fillRect(-s * 0.32, -s * 0.15, s * 0.64, s * 0.55);
	ctx.fillStyle = "#53665a";
	for (let k = 0; k < 2; k++)
		ctx.fillRect(-s * 0.32, s * (0.0 + k * 0.2), s * 0.64, s * 0.07);

	const glass = ctx.createLinearGradient(-s * 0.6, s * 0.4, s * 0.6, s * 1.8);
	glass.addColorStop(0, shadeHex(color, 0.35 * intensity));
	glass.addColorStop(1, shadeHex(color, -0.55 * (1 - intensity) - 0.1));
	ctx.fillStyle = glass;
	ctx.beginPath();
	ctx.moveTo(-s * 0.34, s * 0.4);
	ctx.bezierCurveTo(-s * 0.75, s * 1.1, -s * 0.3, s * 1.9, 0, s * 1.95);
	ctx.bezierCurveTo(s * 0.3, s * 1.9, s * 0.75, s * 1.1, s * 0.34, s * 0.4);
	ctx.closePath();
	ctx.fill();

	ctx.fillStyle = `rgba(255,255,255,${0.55 * intensity + 0.1})`;
	ctx.beginPath();
	ctx.ellipse(-s * 0.2, s * 1.0, s * 0.1, s * 0.3, 0.25, 0, Math.PI * 2);
	ctx.fill();
}

export const BULB_ORDER = [
	"#ff3b3b",
	"#ffc63b",
	"#3bd16f",
	"#3b9bff",
	"#ff6bd6",
];

function drawLightStrand(
	ctx: CanvasRenderingContext2D,
	width: number,
	y: number,
	t: number,
	seed: number,
	mono: string | undefined,
) {
	const swags = Math.max(2, Math.round(width / 150));
	const span = width / swags;
	const sag = 26;
	ctx.lineCap = "round";
	ctx.strokeStyle = "rgba(20,52,34,0.9)";
	ctx.lineWidth = 1.6;
	ctx.beginPath();
	ctx.moveTo(0, y);
	for (let j = 0; j < swags; j++)
		ctx.quadraticCurveTo(j * span + span / 2, y + sag * 2, (j + 1) * span, y);
	ctx.stroke();

	const perSwag = 4;
	for (let j = 0; j < swags; j++) {
		const x0 = j * span;
		const cx = x0 + span / 2;
		const cy = y + sag * 2;
		const x2 = x0 + span;
		for (let k = 0; k < perSwag; k++) {
			const u = (k + 0.5) / perSwag;
			const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x2;
			const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * y;
			const tx = 2 * (1 - u) * (cx - x0) + 2 * u * (x2 - cx);
			const ty = 2 * (1 - u) * (cy - y) + 2 * u * (y - cy);
			const idx = j * perSwag + k + seed;
			const intensity = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4 - idx * 0.8));
			ctx.save();
			ctx.translate(px, py);
			ctx.rotate(Math.atan2(ty, tx));
			drawBulb(
				ctx,
				5.5,
				mono ?? BULB_ORDER[idx % BULB_ORDER.length],
				intensity,
			);
			ctx.restore();
		}
	}
}

function drawBell(
	ctx: CanvasRenderingContext2D,
	s: number,
	swing: number,
	color: string,
) {
	ctx.save();
	ctx.rotate(swing * 0.3);
	const body = ctx.createLinearGradient(-s * 0.8, 0, s * 0.8, 0);
	body.addColorStop(0, shadeHex(color, -0.35));
	body.addColorStop(0.3, shadeHex(color, 0.5));
	body.addColorStop(0.6, color);
	body.addColorStop(1, shadeHex(color, -0.45));
	ctx.fillStyle = body;
	ctx.beginPath();
	ctx.moveTo(-s * 0.25, -s * 0.65);
	ctx.bezierCurveTo(
		-s * 0.3,
		-s * 0.98,
		s * 0.3,
		-s * 0.98,
		s * 0.25,
		-s * 0.65,
	);
	ctx.bezierCurveTo(s * 0.3, -s * 0.2, s * 0.45, s * 0.25, s * 0.8, s * 0.55);
	ctx.quadraticCurveTo(s * 0.88, s * 0.72, s * 0.7, s * 0.74);
	ctx.lineTo(-s * 0.7, s * 0.74);
	ctx.quadraticCurveTo(-s * 0.88, s * 0.72, -s * 0.8, s * 0.55);
	ctx.bezierCurveTo(
		-s * 0.45,
		s * 0.25,
		-s * 0.3,
		-s * 0.2,
		-s * 0.25,
		-s * 0.65,
	);
	ctx.closePath();
	ctx.fill();
	ctx.strokeStyle = shadeHex(color, -0.5);
	ctx.lineWidth = Math.max(0.6, s * 0.06);
	ctx.stroke();

	ctx.strokeStyle = "rgba(255,255,255,0.45)";
	ctx.lineWidth = Math.max(0.6, s * 0.07);
	ctx.beginPath();
	ctx.moveTo(-s * 0.15, -s * 0.55);
	ctx.bezierCurveTo(
		-s * 0.2,
		-s * 0.1,
		-s * 0.35,
		s * 0.2,
		-s * 0.55,
		s * 0.45,
	);
	ctx.stroke();
	ctx.strokeStyle = shadeHex(color, -0.35);
	ctx.beginPath();
	ctx.moveTo(-s * 0.74, s * 0.58);
	ctx.lineTo(s * 0.74, s * 0.58);
	ctx.stroke();

	ctx.fillStyle = shadeHex(color, -0.3);
	ctx.beginPath();
	ctx.arc(swing * s * 0.28, s * 0.88, s * 0.18, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255,255,255,0.5)";
	ctx.beginPath();
	ctx.arc(swing * s * 0.28 - s * 0.05, s * 0.83, s * 0.05, 0, Math.PI * 2);
	ctx.fill();

	ctx.strokeStyle = shadeHex(color, -0.2);
	ctx.lineWidth = Math.max(0.8, s * 0.08);
	ctx.beginPath();
	ctx.arc(0, -s * 1.02, s * 0.12, 0, Math.PI * 2);
	ctx.stroke();
	ctx.fillStyle = "#c8202f";
	for (const side of [-1, 1]) {
		ctx.beginPath();
		ctx.moveTo(0, -s * 0.78);
		ctx.quadraticCurveTo(side * s * 0.45, -s * 1.0, side * s * 0.4, -s * 0.62);
		ctx.quadraticCurveTo(side * s * 0.15, -s * 0.66, 0, -s * 0.78);
		ctx.fill();
	}
	ctx.beginPath();
	ctx.arc(0, -s * 0.76, s * 0.08, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}

function drawGift(
	ctx: CanvasRenderingContext2D,
	s: number,
	color: string,
	ribbon: string,
) {
	const box = ctx.createLinearGradient(-s * 0.6, 0, s * 0.6, 0);
	box.addColorStop(0, shadeHex(color, 0.2));
	box.addColorStop(1, shadeHex(color, -0.3));
	ctx.fillStyle = box;
	ctx.fillRect(-s * 0.6, -s * 0.3, s * 1.2, s * 0.95);
	ctx.fillStyle = shadeHex(color, 0.15);
	ctx.fillRect(-s * 0.68, -s * 0.55, s * 1.36, s * 0.28);
	ctx.fillStyle = "rgba(0,0,0,0.2)";
	ctx.fillRect(-s * 0.6, -s * 0.27, s * 1.2, s * 0.06);

	ctx.fillStyle = ribbon;
	ctx.fillRect(-s * 0.12, -s * 0.55, s * 0.24, s * 1.2);
	ctx.fillStyle = "rgba(255,255,255,0.25)";
	ctx.fillRect(-s * 0.12, -s * 0.55, s * 0.07, s * 1.2);

	for (const side of [-1, 1]) {
		ctx.save();
		ctx.translate(side * s * 0.26, -s * 0.72);
		ctx.rotate(side * 0.55);
		ctx.fillStyle = ribbon;
		ctx.beginPath();
		ctx.ellipse(0, 0, s * 0.27, s * 0.15, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = shadeHex(ribbon, -0.3);
		ctx.beginPath();
		ctx.ellipse(0, 0, s * 0.13, s * 0.06, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}
	ctx.fillStyle = shadeHex(ribbon, -0.15);
	ctx.beginPath();
	ctx.arc(0, -s * 0.62, s * 0.1, 0, Math.PI * 2);
	ctx.fill();
}

function hanukkahNight(now = new Date()): number {
	try {
		const format = new Intl.DateTimeFormat("en-u-ca-hebrew", {
			month: "long",
			day: "numeric",
		});
		for (let back = 0; back < 8; back++) {
			const date = new Date(
				now.getFullYear(),
				now.getMonth(),
				now.getDate() - back,
				12,
			);
			const parts = format.formatToParts(date);
			const month = parts.find((part) => part.type === "month")?.value;
			const day = Number(parts.find((part) => part.type === "day")?.value);
			if (month === "Kislev" && day === 24) return back + 1;
		}
	} catch {}
	return 8;
}

function drawStarOfDavid(ctx: CanvasRenderingContext2D, s: number) {
	ctx.lineJoin = "round";
	ctx.lineWidth = Math.max(0.8, s * 0.16);
	ctx.beginPath();
	for (const offset of [0, Math.PI]) {
		for (let k = 0; k < 3; k++) {
			const a = offset + (Math.PI * 2 * k) / 3;
			const x = Math.sin(a) * s;
			const y = -Math.cos(a) * s;
			if (k === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.closePath();
	}
	ctx.save();
	ctx.globalAlpha *= 0.22;
	ctx.fill();
	ctx.restore();
	ctx.stroke();
}

function drawDreidel(
	ctx: CanvasRenderingContext2D,
	s: number,
	angle: number,
	color: string,
) {
	const half = s * 0.55;
	const radius = half * Math.SQRT2;
	const tilt = 0.22;
	const top = -s * 0.5;
	const mid = s * 0.45;
	const tip = s * 1.15;
	const corner = (a: number) => ({
		x: radius * Math.sin(a),
		z: radius * Math.cos(a),
	});
	const letterColor = luminance(color) < 0.6 ? "#f6d36b" : "#1f4fa8";
	ctx.save();
	ctx.lineJoin = "round";
	ctx.strokeStyle = "rgba(0,0,0,0.28)";
	ctx.lineWidth = Math.max(0.5, s * 0.04);

	for (let k = 0; k < 4; k++) {
		const face = angle + (Math.PI / 2) * k;
		const facing = Math.cos(face);
		if (facing <= 0) continue;
		const a = corner(face - Math.PI / 4);
		const b = corner(face + Math.PI / 4);
		const light = Math.min(
			1,
			Math.max(0, facing * 0.8 - Math.sin(face) * 0.35),
		);
		const shade = -0.45 + 0.6 * light;

		ctx.fillStyle = shadeHex(color, shade);
		ctx.beginPath();
		ctx.moveTo(a.x, top + a.z * tilt);
		ctx.lineTo(b.x, top + b.z * tilt);
		ctx.lineTo(b.x, mid + b.z * tilt);
		ctx.lineTo(a.x, mid + a.z * tilt);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();

		ctx.fillStyle = shadeHex(color, Math.max(-1, shade - 0.14));
		ctx.beginPath();
		ctx.moveTo(a.x, mid + a.z * tilt);
		ctx.lineTo(b.x, mid + b.z * tilt);
		ctx.lineTo(0, tip);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();

		if (light > 0.55) {
			ctx.fillStyle = `rgba(255,255,255,${(light - 0.55) * 0.5})`;
			const inset = (b.x - a.x) * 0.12;
			ctx.fillRect(
				a.x + inset,
				top + a.z * tilt + s * 0.08,
				inset,
				mid - top - s * 0.16,
			);
		}

		ctx.save();
		ctx.translate((a.x + b.x) / 2, (top + mid) / 2 + ((a.z + b.z) / 2) * tilt);
		ctx.scale(Math.max(0.05, facing), 1);
		ctx.fillStyle = letterColor;
		ctx.globalAlpha *= Math.min(1, facing * 1.6);
		ctx.font = `700 ${s * 0.72}px "Noto Sans Hebrew", "Arial Hebrew", Arial, sans-serif`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(DREIDEL_LETTERS[k], 0, s * 0.03);
		ctx.restore();
	}

	ctx.fillStyle = shadeHex(color, 0.3);
	ctx.beginPath();
	for (let k = 0; k < 4; k++) {
		const c = corner(angle + Math.PI / 4 + (Math.PI / 2) * k);
		if (k === 0) ctx.moveTo(c.x, top + c.z * tilt);
		else ctx.lineTo(c.x, top + c.z * tilt);
	}
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	const stem = ctx.createLinearGradient(-s * 0.1, 0, s * 0.1, 0);
	stem.addColorStop(0, shadeHex(color, 0.25));
	stem.addColorStop(1, shadeHex(color, -0.4));
	ctx.fillStyle = stem;
	ctx.fillRect(-s * 0.09, top - s * 0.5, s * 0.18, s * 0.5);
	ctx.beginPath();
	ctx.ellipse(0, top - s * 0.5, s * 0.13, s * 0.07, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}

function drawGelt(
	ctx: CanvasRenderingContext2D,
	s: number,
	flip: number,
	color: string,
) {
	const facing = Math.cos(flip);
	const squash = Math.max(0.08, Math.abs(facing));
	const thickness = Math.sin(flip) * s * 0.18;
	ctx.save();
	ctx.fillStyle = shadeHex(color, -0.45);
	ctx.beginPath();
	ctx.ellipse(
		thickness / 2,
		0,
		s * squash + Math.abs(thickness) / 2,
		s,
		0,
		0,
		Math.PI * 2,
	);
	ctx.fill();

	ctx.translate(-thickness / 2, 0);
	ctx.scale(squash, 1);
	const foil = ctx.createLinearGradient(-s, -s, s, s);
	foil.addColorStop(0, shadeHex(color, 0.55));
	foil.addColorStop(0.45, color);
	foil.addColorStop(1, shadeHex(color, -0.32));
	ctx.fillStyle = foil;
	ctx.beginPath();
	ctx.arc(0, 0, s, 0, Math.PI * 2);
	ctx.fill();

	ctx.strokeStyle = shadeHex(color, -0.22);
	ctx.lineWidth = Math.max(0.5, s * 0.05);
	ctx.beginPath();
	for (let k = 0; k < 28; k++) {
		const a = (Math.PI * 2 * k) / 28;
		ctx.moveTo(Math.cos(a) * s * 0.86, Math.sin(a) * s * 0.86);
		ctx.lineTo(Math.cos(a) * s * 0.98, Math.sin(a) * s * 0.98);
	}
	ctx.stroke();
	ctx.lineWidth = Math.max(0.6, s * 0.08);
	ctx.beginPath();
	ctx.arc(0, 0, s * 0.78, 0, Math.PI * 2);
	ctx.stroke();

	ctx.strokeStyle = shadeHex(color, -0.38);
	ctx.fillStyle = shadeHex(color, -0.38);
	if (facing > 0) {
		drawStarOfDavid(ctx, s * 0.45);
	} else {
		ctx.lineWidth = Math.max(0.6, s * 0.07);
		ctx.beginPath();
		ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(0, 0, s * 0.12, 0, Math.PI * 2);
		ctx.fill();
	}

	const glint = 0.2 + 0.5 * Math.max(0, Math.sin(flip + 0.8));
	ctx.fillStyle = `rgba(255,255,255,${glint})`;
	ctx.beginPath();
	ctx.ellipse(-s * 0.4, -s * 0.42, s * 0.24, s * 0.11, -0.75, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}

function flameTeardrop(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	lean: number,
) {
	ctx.beginPath();
	ctx.moveTo(lean, -h);
	ctx.bezierCurveTo(
		lean * 0.5 + w * 0.3,
		-h * 0.6,
		w * 1.05,
		-w * 1.9,
		w,
		-w * 0.9,
	);
	ctx.arc(0, -w * 0.9, w, 0, Math.PI);
	ctx.bezierCurveTo(
		-w * 1.05,
		-w * 1.9,
		lean * 0.5 - w * 0.3,
		-h * 0.6,
		lean,
		-h,
	);
	ctx.closePath();
}

function drawFlame(
	ctx: CanvasRenderingContext2D,
	s: number,
	flicker: number,
	glowColor = "#ffbe5a",
) {
	const h = s * (1.55 + 0.18 * flicker);
	const lean = s * 0.12 * flicker;
	const halo = ctx.createRadialGradient(0, -h * 0.4, 0, 0, -h * 0.4, s * 2.6);
	halo.addColorStop(0, hexToRgba(glowColor, 0.38));
	halo.addColorStop(1, hexToRgba(glowColor, 0));
	ctx.fillStyle = halo;
	ctx.beginPath();
	ctx.arc(0, -h * 0.4, s * 2.6, 0, Math.PI * 2);
	ctx.fill();

	const outer = ctx.createLinearGradient(0, 0, 0, -h);
	outer.addColorStop(0, "rgba(255,140,40,0.95)");
	outer.addColorStop(0.55, "rgba(255,196,74,0.95)");
	outer.addColorStop(1, "rgba(255,236,160,0.9)");
	ctx.fillStyle = outer;
	flameTeardrop(ctx, s * 0.48, h, lean);
	ctx.fill();

	ctx.fillStyle = "rgba(255,250,228,0.95)";
	flameTeardrop(ctx, s * 0.24, h * 0.55, lean * 0.6);
	ctx.fill();

	ctx.fillStyle = "rgba(110,160,255,0.5)";
	ctx.beginPath();
	ctx.ellipse(0, -s * 0.28, s * 0.2, s * 0.16, 0, 0, Math.PI * 2);
	ctx.fill();
}

function drawCandle(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	color: string,
) {
	const body = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
	body.addColorStop(0, shadeHex(color, 0.25));
	body.addColorStop(0.45, color);
	body.addColorStop(1, shadeHex(color, -0.32));
	ctx.fillStyle = body;
	ctx.fillRect(-w / 2, -h, w, h);
	ctx.fillStyle = shadeHex(color, 0.35);
	ctx.beginPath();
	ctx.ellipse(0, -h, w / 2, w * 0.16, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.ellipse(-w * 0.28, -h + w * 0.5, w * 0.13, w * 0.42, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#2b2118";
	ctx.lineWidth = Math.max(1, w * 0.13);
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(0, -h);
	ctx.lineTo(0, -h - w * 0.4);
	ctx.stroke();
}

function drawMenorah(
	ctx: CanvasRenderingContext2D,
	sp: number,
	t: number,
	elapsed: number,
	color: string,
	night: number,
) {
	const cupH = sp * 0.45;
	const shamashY = -sp * 1.1;
	const armY = cupH;
	const baseY = armY + sp * 4.9;
	const candleW = sp * 0.36;
	const candleH = sp * 1.25;

	const positions = [-4, -3, -2, -1, 1, 2, 3, 4];
	const lit = positions.slice(positions.length - night);
	const igniteAt = new Map<number, number>([
		[0, 0.4],
		...lit.map((pos, i): [number, number] => [pos, 0.4 + 0.5 * (i + 1)]),
	]);
	const flameScale = (pos: number) => {
		const start = igniteAt.get(pos);
		if (start === undefined) return 0;
		const k = Math.min(1, Math.max(0, (elapsed - start) / 0.35));
		return 1 - (1 - k) * (1 - k);
	};
	const litAmount =
		[0, ...lit].reduce((sum, pos) => sum + flameScale(pos), 0) / 9;

	const warm = ctx.createRadialGradient(0, -sp, 0, 0, -sp, sp * 6);
	warm.addColorStop(0, `rgba(255,190,90,${0.16 * litAmount})`);
	warm.addColorStop(1, "rgba(255,190,90,0)");
	ctx.fillStyle = warm;
	ctx.beginPath();
	ctx.arc(0, -sp, sp * 6, 0, Math.PI * 2);
	ctx.fill();

	const metal = ctx.createLinearGradient(-sp * 4.5, 0, sp * 4.5, 0);
	metal.addColorStop(0, shadeHex(color, 0.4));
	metal.addColorStop(0.35, color);
	metal.addColorStop(0.65, shadeHex(color, -0.3));
	metal.addColorStop(1, shadeHex(color, 0.25));

	ctx.lineCap = "round";
	ctx.strokeStyle = metal;
	ctx.lineWidth = sp * 0.24;
	for (let k = 1; k <= 4; k++) {
		ctx.beginPath();
		ctx.arc(0, armY, k * sp, 0, Math.PI);
		ctx.stroke();
	}
	ctx.lineWidth = sp * 0.3;
	ctx.beginPath();
	ctx.moveTo(0, shamashY + cupH);
	ctx.lineTo(0, baseY);
	ctx.stroke();

	ctx.fillStyle = metal;
	for (let k = 1; k <= 4; k++) {
		ctx.beginPath();
		ctx.arc(0, armY + k * sp, sp * 0.22, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.beginPath();
	ctx.moveTo(-sp * 0.55, baseY);
	ctx.lineTo(sp * 0.55, baseY);
	ctx.quadraticCurveTo(sp * 0.9, baseY + sp * 0.45, sp * 1.7, baseY + sp * 0.6);
	ctx.lineTo(-sp * 1.7, baseY + sp * 0.6);
	ctx.quadraticCurveTo(-sp * 0.9, baseY + sp * 0.45, -sp * 0.55, baseY);
	ctx.closePath();
	ctx.fill();
	ctx.fillRect(-sp * 1.8, baseY + sp * 0.6, sp * 3.6, sp * 0.22);

	const cup = (x: number, y: number) => {
		ctx.fillStyle = metal;
		ctx.beginPath();
		ctx.moveTo(x - sp * 0.36, y);
		ctx.lineTo(x + sp * 0.36, y);
		ctx.lineTo(x + sp * 0.2, y + cupH);
		ctx.lineTo(x - sp * 0.2, y + cupH);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = shadeHex(color, 0.45);
		ctx.fillRect(x - sp * 0.36, y, sp * 0.72, sp * 0.08);
	};

	const candle = (pos: number, x: number, y: number, candleColor: string) => {
		ctx.save();
		ctx.translate(x, y);
		drawCandle(ctx, candleW, candleH, candleColor);
		const scale = flameScale(pos);
		if (scale > 0) {
			ctx.translate(0, -candleH - candleW * 0.4);
			ctx.scale(scale, scale);
			const flicker =
				Math.sin(t * 9 + pos * 1.7) * 0.5 +
				Math.sin(t * 13.7 + pos * 2.3) * 0.5;
			drawFlame(ctx, sp * 0.4, flicker);
		}
		ctx.restore();
	};

	cup(0, shamashY);
	candle(0, 0, shamashY, "#f5e7c0");
	for (const pos of positions) {
		cup(pos * sp, 0);
		candle(
			pos,
			pos * sp,
			0,
			MENORAH_CANDLE_COLORS[(pos + 4) % MENORAH_CANDLE_COLORS.length],
		);
	}
}

type FireworkPattern =
	| "peony"
	| "ring"
	| "willow"
	| "crackle"
	| "heart"
	| "palm";

type FireworkShell = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	color: string;
	accent: string;
	pattern: FireworkPattern;
	trail: number[];
};

type FireworkEmber = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	color: string;
	life: number;
	maxLife: number;
	size: number;
	drag: number;
	gravity: number;
	trail: number[];
	trailLength: number;
	glitter: boolean;
	crackle: boolean;
};

const FIREWORK_PATTERNS: FireworkPattern[] = [
	"peony",
	"peony",
	"ring",
	"willow",
	"crackle",
	"heart",
	"palm",
];
const SHELL_GRAVITY = 0.12;
const MAX_FIREWORK_EMBERS = 1400;

function randomSphereDirection() {
	const z = Math.random() * 2 - 1;
	const phi = Math.random() * Math.PI * 2;
	const r = Math.sqrt(1 - z * z);
	return { x: r * Math.cos(phi), y: r * Math.sin(phi) };
}

function isNewYearsFinale(now = new Date()) {
	return (
		now.getMonth() === 0 &&
		now.getDate() === 1 &&
		now.getHours() === 0 &&
		now.getMinutes() < 3
	);
}

function createFireworksShow(density: number, customColor: string | undefined) {
	const extreme = density > 3;
	const emberCap = extreme ? 7000 : MAX_FIREWORK_EMBERS;
	const shells: FireworkShell[] = [];
	const embers: FireworkEmber[] = [];
	const flashes: { x: number; y: number; color: string; life: number }[] = [];
	let nextLaunch = -1;
	const pickColor = () =>
		customColor ??
		FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

	const ember = (
		x: number,
		y: number,
		vx: number,
		vy: number,
		color: string,
		options: Partial<FireworkEmber> = {},
	) => {
		if (embers.length >= emberCap) return;
		embers.push({
			x,
			y,
			vx,
			vy,
			color,
			life: 0,
			maxLife: 62 + Math.random() * 24,
			size: 2.2,
			drag: 0.977,
			gravity: 0.035,
			trail: [],
			trailLength: 8,
			glitter: false,
			crackle: false,
			...options,
		});
	};

	const launch = (width: number, height: number) => {
		const burstY = height * (0.1 + Math.random() * 0.32);
		const color = pickColor();
		shells.push({
			x: width * (0.12 + Math.random() * 0.76),
			y: height + 10,
			vx: (Math.random() - 0.5) * 1.1,
			vy: -Math.sqrt(2 * SHELL_GRAVITY * (height + 10 - burstY)),
			color,
			accent: Math.random() < 0.35 ? pickColor() : color,
			pattern:
				FIREWORK_PATTERNS[Math.floor(Math.random() * FIREWORK_PATTERNS.length)],
			trail: [],
		});
	};

	const burstOnce = ({ x, y, color, accent, pattern }: FireworkShell) => {
		flashes.push({ x, y, color, life: 0 });
		switch (pattern) {
			case "ring": {
				const speed = 3.6 + Math.random() * 1.1;
				const tilt = 0.3 + Math.random() * 0.7;
				const turn = Math.random() * Math.PI;
				const cos = Math.cos(turn);
				const sin = Math.sin(turn);
				for (let k = 0; k < 48; k++) {
					const a = (Math.PI * 2 * k) / 48;
					const ux = Math.cos(a) * speed;
					const uy = Math.sin(a) * speed * tilt;
					ember(
						x,
						y,
						ux * cos - uy * sin,
						ux * sin + uy * cos,
						k % 2 ? accent : color,
						{ maxLife: 55 + Math.random() * 15 },
					);
				}
				for (let k = 0; k < 12; k++) {
					const dir = randomSphereDirection();
					ember(x, y, dir.x, dir.y, "#fff4d6", {
						maxLife: 30 + Math.random() * 10,
						size: 1.4,
					});
				}
				break;
			}
			case "willow": {
				const gold = customColor ?? "#ffcf70";
				for (let k = 0; k < 70; k++) {
					const dir = randomSphereDirection();
					const speed = 2.8 + Math.random() * 0.8;
					ember(x, y, dir.x * speed, dir.y * speed, gold, {
						drag: 0.965,
						gravity: 0.025,
						maxLife: 130 + Math.random() * 50,
						trailLength: 18,
						size: 1.8,
					});
				}
				break;
			}
			case "crackle": {
				const gold = customColor ?? "#ffe08a";
				for (let k = 0; k < 60; k++) {
					const dir = randomSphereDirection();
					const speed = 3.6 + Math.random() * 0.6;
					ember(x, y, dir.x * speed, dir.y * speed, gold, {
						maxLife: 45 + Math.random() * 15,
						crackle: true,
					});
				}
				break;
			}
			case "heart": {
				const pink = customColor ?? "#ff5c8a";
				const scale = 0.26 + Math.random() * 0.05;
				for (let k = 0; k < 56; k++) {
					const a = (Math.PI * 2 * k) / 56;
					const hx = 16 * Math.sin(a) ** 3;
					const hy = -(
						13 * Math.cos(a) -
						5 * Math.cos(2 * a) -
						2 * Math.cos(3 * a) -
						Math.cos(4 * a)
					);
					ember(x, y, hx * scale, hy * scale, pink, {
						drag: 0.955,
						gravity: 0.012,
						maxLife: 60 + Math.random() * 10,
					});
				}
				break;
			}
			case "palm": {
				const arms = 7;
				for (let k = 0; k < arms; k++) {
					const a = (Math.PI * 2 * k) / arms + Math.random() * 0.3;
					for (let j = 0; j < 6; j++) {
						const speed = 2.4 + j * 0.55;
						const spread = (Math.random() - 0.5) * 0.08;
						ember(
							x,
							y,
							Math.cos(a + spread) * speed,
							Math.sin(a + spread) * speed,
							j < 2 ? accent : color,
							{
								trailLength: 9,
								size: 2.2 - j * 0.15,
								drag: 0.97,
								gravity: 0.04,
								maxLife: 70 + Math.random() * 15,
							},
						);
					}
				}
				break;
			}
			default: {
				const speed = 3.8 + Math.random() * 1.1;
				const glitter = Math.random() < 0.3;
				for (let k = 0; k < 84; k++) {
					const dir = randomSphereDirection();
					ember(x, y, dir.x * speed, dir.y * speed, k % 2 ? accent : color, {
						glitter,
					});
				}
			}
		}
	};

	const burst = (shell: FireworkShell) => {
		burstOnce(shell);
		if (!extreme) return;
		for (let k = 0; k < 2; k++) {
			const color = pickColor();
			burstOnce({
				...shell,
				x: shell.x + (Math.random() - 0.5) * 140,
				y: shell.y + (Math.random() - 0.5) * 100,
				color,
				accent: Math.random() < 0.5 ? pickColor() : color,
				pattern:
					FIREWORK_PATTERNS[
						Math.floor(Math.random() * FIREWORK_PATTERNS.length)
					],
			});
		}
		for (let k = 0; k < 80; k++) {
			const dir = randomSphereDirection();
			const speed = 5 + Math.random() * 5;
			ember(shell.x, shell.y, dir.x * speed, dir.y * speed, "#ffffff", {
				maxLife: 24 + Math.random() * 16,
				size: 1.4,
				glitter: true,
				drag: 0.95,
			});
		}
	};

	return (
		ctx: CanvasRenderingContext2D,
		width: number,
		height: number,
		t: number,
	) => {
		if (nextLaunch < 0 || t - nextLaunch > 3) nextLaunch = t + 0.4;
		if (t >= nextLaunch) {
			const volley = extreme
				? 3 + Math.floor(Math.random() * 4)
				: Math.random() < 0.18
					? 2 + Math.floor(Math.random() * 2)
					: 1;
			for (let k = 0; k < volley; k++) launch(width, height);
			nextLaunch =
				t +
				(2.6 / Math.min(density, 3)) *
				(extreme ? 0.35 : 1) *
					(0.45 + Math.random()) *
					(isNewYearsFinale() ? 0.25 : 1);
		}

		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		ctx.lineCap = "round";
		ctx.lineJoin = "round";

		for (let i = shells.length - 1; i >= 0; i--) {
			const s = shells[i];
			s.trail.push(s.x, s.y);
			if (s.trail.length > 16) s.trail.splice(0, 2);
			s.vy += SHELL_GRAVITY;
			s.x += s.vx;
			s.y += s.vy;
			if (Math.random() < 0.6)
				ember(
					s.x,
					s.y,
					(Math.random() - 0.5) * 0.6,
					0.2 + Math.random() * 0.6,
					"#ffc46b",
					{
						maxLife: 14 + Math.random() * 10,
						size: 1,
						trailLength: 1,
						drag: 0.95,
						gravity: 0.03,
					},
				);
			const segments = s.trail.length / 2;
			ctx.lineWidth = 1.6;
			ctx.strokeStyle = "#ffd9a0";
			for (let j = 1; j < segments; j++) {
				ctx.globalAlpha = (j / segments) * 0.6;
				ctx.beginPath();
				ctx.moveTo(s.trail[(j - 1) * 2], s.trail[(j - 1) * 2 + 1]);
				ctx.lineTo(s.trail[j * 2], s.trail[j * 2 + 1]);
				ctx.stroke();
			}
			ctx.globalAlpha = 1;
			ctx.fillStyle = "#fff3d6";
			ctx.beginPath();
			ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
			ctx.fill();
			if (s.vy >= -0.6) {
				burst(s);
				shells.splice(i, 1);
			}
		}

		for (let i = flashes.length - 1; i >= 0; i--) {
			const f = flashes[i];
			f.life++;
			if (f.life >= 10) {
				flashes.splice(i, 1);
				continue;
			}
			const radius = 110 * (0.6 + f.life / 10);
			const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
			glow.addColorStop(0, hexToRgba(f.color, 0.45 * (1 - f.life / 10)));
			glow.addColorStop(1, hexToRgba(f.color, 0));
			ctx.globalAlpha = 1;
			ctx.fillStyle = glow;
			ctx.beginPath();
			ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
			ctx.fill();
		}

		for (let i = embers.length - 1; i >= 0; i--) {
			const e = embers[i];
			e.life++;
			if (e.life >= e.maxLife) {
				embers.splice(i, 1);
				if (e.crackle)
					for (let k = 0; k < 3; k++) {
						const dir = randomSphereDirection();
						ember(e.x, e.y, dir.x * 1.2, dir.y * 1.2, "#ffffff", {
							maxLife: 8 + Math.random() * 6,
							size: 1,
							trailLength: 1,
							glitter: true,
							drag: 0.9,
							gravity: 0.02,
						});
					}
				continue;
			}
			e.trail.push(e.x, e.y);
			if (e.trail.length > e.trailLength * 2) e.trail.splice(0, 2);
			e.vx *= e.drag;
			e.vy *= e.drag;
			e.vy += e.gravity;
			e.x += e.vx;
			e.y += e.vy;

			let alpha = Math.min(1, (1 - e.life / e.maxLife) * 2.4);
			if (e.glitter) alpha *= Math.random() < 0.45 ? 1 : 0.15;
			ctx.globalAlpha = alpha * 0.55;
			ctx.strokeStyle = e.color;
			ctx.lineWidth = e.size;
			ctx.beginPath();
			ctx.moveTo(e.trail[0], e.trail[1]);
			for (let j = 2; j < e.trail.length; j += 2)
				ctx.lineTo(e.trail[j], e.trail[j + 1]);
			ctx.lineTo(e.x, e.y);
			ctx.stroke();
			ctx.globalAlpha = alpha * 0.22;
			ctx.fillStyle = e.color;
			ctx.beginPath();
			ctx.arc(e.x, e.y, e.size * 2.4, 0, Math.PI * 2);
			ctx.fill();
			ctx.globalAlpha = alpha;
			ctx.fillStyle = e.life < e.maxLife * 0.3 ? "#ffffff" : e.color;
			ctx.beginPath();
			ctx.arc(e.x, e.y, e.size * 0.75, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.restore();
	};
}

function drawBubble(ctx: CanvasRenderingContext2D, s: number, color: string) {
	const fill = ctx.createRadialGradient(-s * 0.35, -s * 0.35, s * 0.1, 0, 0, s);
	fill.addColorStop(0, hexToRgba(color, 0.05));
	fill.addColorStop(0.75, hexToRgba(color, 0.18));
	fill.addColorStop(1, hexToRgba(color, 0.5));
	ctx.fillStyle = fill;
	ctx.beginPath();
	ctx.arc(0, 0, s, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = hexToRgba(color, 0.75);
	ctx.lineWidth = Math.max(0.6, s * 0.12);
	ctx.stroke();
	ctx.fillStyle = "rgba(255,255,255,0.85)";
	ctx.beginPath();
	ctx.ellipse(-s * 0.38, -s * 0.38, s * 0.26, s * 0.16, -0.7, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255,255,255,0.35)";
	ctx.beginPath();
	ctx.arc(s * 0.4, s * 0.42, s * 0.1, 0, Math.PI * 2);
	ctx.fill();
}

function drawBubblePops(
	ctx: CanvasRenderingContext2D,
	pops: { x: number; y: number; r: number; age: number }[],
	color: string,
) {
	ctx.save();
	ctx.strokeStyle = hexToRgba(color, 0.8);
	ctx.fillStyle = hexToRgba(color, 0.8);
	for (let i = pops.length - 1; i >= 0; i--) {
		const pop = pops[i];
		pop.age++;
		if (pop.age > 14) {
			pops.splice(i, 1);
			continue;
		}
		const k = pop.age / 14;
		ctx.globalAlpha = 1 - k;
		ctx.lineWidth = Math.max(0.5, pop.r * 0.15);
		ctx.beginPath();
		ctx.arc(pop.x, pop.y, pop.r * (1 + k * 0.8), 0, Math.PI * 2);
		ctx.stroke();
		for (let d = 0; d < 4; d++) {
			const a = (Math.PI / 2) * d + Math.PI / 4;
			const dist = pop.r * (1.2 + k * 2.2);
			ctx.beginPath();
			ctx.arc(
				pop.x + Math.cos(a) * dist,
				pop.y + Math.sin(a) * dist,
				Math.max(0.4, pop.r * 0.16),
				0,
				Math.PI * 2,
			);
			ctx.fill();
		}
	}
	ctx.restore();
}

function drawConfettiPiece(
	ctx: CanvasRenderingContext2D,
	s: number,
	flip: number,
	color: string,
	round: boolean,
) {
	const squash = Math.max(0.06, Math.abs(flip));
	ctx.scale(1, squash);
	ctx.fillStyle = shadeHex(color, flip >= 0 ? 0.12 * squash : -0.3);
	ctx.beginPath();
	if (round) ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
	else ctx.rect(-s / 2, -s * 0.28, s, s * 0.56);
	ctx.fill();
	if (squash > 0.85) {
		ctx.fillStyle = `rgba(255,255,255,${(squash - 0.85) * 3})`;
		ctx.beginPath();
		if (round) ctx.arc(-s * 0.12, -s * 0.12, s * 0.16, 0, Math.PI * 2);
		else ctx.rect(-s / 2, -s * 0.28, s, s * 0.14);
		ctx.fill();
	}
}

function drawStreamer(
	ctx: CanvasRenderingContext2D,
	s: number,
	wave: number,
	color: string,
) {
	const length = s * 2.6;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.beginPath();
	for (let k = 0; k <= 14; k++) {
		const u = k / 14;
		const x = Math.sin(u * Math.PI * 3 + wave) * s * 0.32 * (0.4 + u * 0.6);
		const y = (u - 0.5) * length;
		if (k === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.strokeStyle = shadeHex(color, -0.25);
	ctx.lineWidth = Math.max(1, s * 0.24);
	ctx.stroke();
	ctx.strokeStyle = color;
	ctx.lineWidth = Math.max(0.7, s * 0.15);
	ctx.stroke();
	ctx.strokeStyle = "rgba(255,255,255,0.35)";
	ctx.lineWidth = Math.max(0.4, s * 0.05);
	ctx.stroke();
}

function drawCork(ctx: CanvasRenderingContext2D, s: number) {
	const body = ctx.createLinearGradient(-s * 0.75, 0, s * 0.75, 0);
	body.addColorStop(0, "#e0b87a");
	body.addColorStop(0.5, "#c89b5e");
	body.addColorStop(1, "#94693a");
	ctx.fillStyle = body;
	ctx.fillRect(-s * 0.42, -s * 0.15, s * 0.84, s * 1.05);
	ctx.beginPath();
	ctx.ellipse(0, s * 0.9, s * 0.42, s * 0.12, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(-s * 0.75, -s * 0.1);
	ctx.bezierCurveTo(-s * 0.8, -s, s * 0.8, -s, s * 0.75, -s * 0.1);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "rgba(60,35,10,0.35)";
	ctx.fillRect(-s * 0.75, -s * 0.16, s * 1.5, s * 0.08);
	ctx.fillStyle = "rgba(90,55,20,0.45)";
	for (const [dx, dy] of [
		[-0.2, 0.2],
		[0.15, 0.45],
		[-0.1, 0.7],
		[0.25, 0.05],
		[-0.28, 0.55],
	]) {
		ctx.beginPath();
		ctx.arc(dx * s, dy * s, s * 0.05, 0, Math.PI * 2);
		ctx.fill();
	}
	const foil = ctx.createLinearGradient(-s * 0.5, 0, s * 0.5, 0);
	foil.addColorStop(0, "#f7dc84");
	foil.addColorStop(0.5, "#e6c35c");
	foil.addColorStop(1, "#a8862c");
	ctx.fillStyle = foil;
	ctx.beginPath();
	ctx.ellipse(0, -s * 0.6, s * 0.5, s * 0.2, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "rgba(205,208,218,0.85)";
	ctx.lineWidth = Math.max(0.5, s * 0.07);
	ctx.beginPath();
	for (const side of [-1, 1]) {
		ctx.moveTo(0, -s * 0.72);
		ctx.quadraticCurveTo(side * s * 0.5, -s * 0.6, side * s * 0.6, -s * 0.14);
	}
	ctx.moveTo(-s * 0.44, s * 0.05);
	ctx.lineTo(s * 0.44, s * 0.05);
	ctx.stroke();
}

function drawPopper(ctx: CanvasRenderingContext2D, s: number, color: string) {
	const cone = ctx.createLinearGradient(-s * 0.55, 0, s * 0.55, 0);
	cone.addColorStop(0, shadeHex(color, 0.25));
	cone.addColorStop(0.5, color);
	cone.addColorStop(1, shadeHex(color, -0.35));
	ctx.fillStyle = cone;
	ctx.beginPath();
	ctx.moveTo(0, s * 1.1);
	ctx.lineTo(-s * 0.55, -s * 0.5);
	ctx.lineTo(s * 0.55, -s * 0.5);
	ctx.closePath();
	ctx.fill();
	ctx.save();
	ctx.clip();
	ctx.fillStyle = "#f5c542";
	for (const y of [-0.25, 0.15, 0.55]) {
		ctx.save();
		ctx.translate(0, y * s);
		ctx.rotate(-0.35);
		ctx.fillRect(-s, -s * 0.07, s * 2, s * 0.14);
		ctx.restore();
	}
	ctx.restore();
	ctx.fillStyle = shadeHex(color, -0.55);
	ctx.beginPath();
	ctx.ellipse(0, -s * 0.5, s * 0.55, s * 0.14, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = shadeHex(color, 0.4);
	ctx.lineWidth = Math.max(0.6, s * 0.07);
	ctx.stroke();
}

function drawEmber(
	ctx: CanvasRenderingContext2D,
	s: number,
	vx: number,
	vy: number,
	color: string,
) {
	ctx.globalCompositeOperation = "lighter";
	ctx.lineCap = "round";
	ctx.strokeStyle = color;
	ctx.lineWidth = s;
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.lineTo(-vx * 2.4, -vy * 2.4);
	ctx.stroke();
	ctx.fillStyle = "#ffffff";
	ctx.beginPath();
	ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2);
	ctx.fill();
}

function drawGlint(ctx: CanvasRenderingContext2D, s: number) {
	ctx.beginPath();
	ctx.moveTo(0, -s);
	ctx.lineTo(s * 0.18, -s * 0.18);
	ctx.lineTo(s, 0);
	ctx.lineTo(s * 0.18, s * 0.18);
	ctx.lineTo(0, s);
	ctx.lineTo(-s * 0.18, s * 0.18);
	ctx.lineTo(-s, 0);
	ctx.lineTo(-s * 0.18, -s * 0.18);
	ctx.closePath();
	ctx.fill();
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
	const length = Math.hypot(x, y, z);
	return [x / length, y / length, z / length];
}

const DISCO_LIGHTS: {
	dir: [number, number, number];
	rgb: [number, number, number];
	power: number;
}[] = [
	{ dir: normalize3(-0.55, 0.6, 0.6), rgb: [255, 255, 255], power: 1.1 },
	{ dir: normalize3(0.75, 0.25, 0.6), rgb: [255, 120, 215], power: 0.85 },
	{ dir: normalize3(-0.3, -0.55, 0.78), rgb: [110, 200, 255], power: 0.75 },
	{ dir: normalize3(0.35, -0.2, 0.92), rgb: [255, 220, 140], power: 0.6 },
];

function discoTileHash(row: number, col: number) {
	const v = Math.sin(row * 12.9898 + col * 78.233) * 43758.5453;
	return v - Math.floor(v);
}

function drawSphereFinish(ctx: CanvasRenderingContext2D, r: number) {
	const rim = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
	rim.addColorStop(0, "rgba(0,0,0,0)");
	rim.addColorStop(1, "rgba(0,0,0,0.5)");
	ctx.fillStyle = rim;
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, Math.PI * 2);
	ctx.fill();
	const sheen = ctx.createRadialGradient(
		-r * 0.4,
		-r * 0.45,
		0,
		-r * 0.4,
		-r * 0.45,
		r * 0.7,
	);
	sheen.addColorStop(0, "rgba(255,255,255,0.16)");
	sheen.addColorStop(1, "rgba(255,255,255,0)");
	ctx.fillStyle = sheen;
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, Math.PI * 2);
	ctx.fill();
}

function drawGlints(
	ctx: CanvasRenderingContext2D,
	glints: [number, number, number][],
	r: number,
	t: number,
) {
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	ctx.fillStyle = "#ffffff";
	for (const [x, y, power] of glints) {
		const twinkle = 0.6 + 0.4 * Math.sin(t * 9 + x * 1.7 + y);
		ctx.save();
		ctx.translate(x, y);
		ctx.globalAlpha = Math.min(1, power) * twinkle;
		drawGlint(ctx, (r * 0.1 + power * r * 0.14) * twinkle);
		ctx.restore();
	}
	ctx.restore();
}

function drawDiscoBall(
	ctx: CanvasRenderingContext2D,
	r: number,
	rot: number,
	t: number,
	color: string,
) {
	const [br, bg, bb] = hexToRgb(color);
	ctx.fillStyle = "#0d0f13";
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, Math.PI * 2);
	ctx.fill();

	const rows = Math.max(14, Math.round(r * 0.42));
	const project = (lat: number, lon: number) => [
		r * Math.cos(lat) * Math.sin(lon),
		-r * Math.sin(lat),
	];
	const glints: [number, number, number][] = [];
	for (let row = 0; row < rows; row++) {
		const lat0 = -Math.PI / 2 + (Math.PI * row) / rows;
		const lat1 = lat0 + Math.PI / rows;
		const latMid = (lat0 + lat1) / 2;
		const cols = Math.max(6, Math.round(rows * 2 * Math.cos(latMid)));
		const stagger = (row % 2) * 0.5;
		for (let col = 0; col < cols; col++) {
			const lon0 = (Math.PI * 2 * (col + stagger)) / cols + rot;
			const lon1 = lon0 + (Math.PI * 2) / cols;
			const lonMid = (lon0 + lon1) / 2;
			const nz = Math.cos(latMid) * Math.cos(lonMid);
			if (nz <= 0.03) continue;
			const nx = Math.cos(latMid) * Math.sin(lonMid);
			const ny = Math.sin(latMid);
			const hash = discoTileHash(row, col);
			const rx = 2 * nz * nx + (hash - 0.5) * 0.08;
			const ry = 2 * nz * ny;
			const rz = 2 * nz * nz - 1;
			const env = 0.3 + 0.24 * (ry * 0.5 + 0.5) + hash * 0.22;
			let red = br * env;
			let green = bg * env;
			let blue = bb * env;
			let hot = 0;
			for (const light of DISCO_LIGHTS) {
				const facing = Math.max(
					0,
					rx * light.dir[0] + ry * light.dir[1] + rz * light.dir[2],
				);
				const shine = facing ** 28 * light.power;
				red += light.rgb[0] * shine;
				green += light.rgb[1] * shine;
				blue += light.rgb[2] * shine;
				hot = Math.max(hot, shine);
			}
			ctx.fillStyle = `rgb(${Math.min(255, Math.round(red))},${Math.min(255, Math.round(green))},${Math.min(255, Math.round(blue))})`;
			const [cx, cy] = project(latMid, lonMid);
			ctx.beginPath();
			const corners: [number, number][] = [
				[lat0, lon0],
				[lat0, lon1],
				[lat1, lon1],
				[lat1, lon0],
			];
			corners.forEach(([lat, lon], k) => {
				const [x, y] = project(lat, lon);
				const ix = x + (cx - x) * 0.12;
				const iy = y + (cy - y) * 0.12;
				if (k === 0) ctx.moveTo(ix, iy);
				else ctx.lineTo(ix, iy);
			});
			ctx.closePath();
			ctx.fill();
			if (hot > 0.6) glints.push([cx, cy, hot]);
		}
	}
	drawSphereFinish(ctx, r);
	drawGlints(ctx, glints, r, t);
}

function drawDiscoMount(
	ctx: CanvasRenderingContext2D,
	cordLength: number,
	r: number,
) {
	ctx.strokeStyle = "rgba(200,205,215,0.7)";
	ctx.lineWidth = 1.2;
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.lineTo(0, cordLength - 9);
	ctx.stroke();
	ctx.lineWidth = 1.6;
	ctx.strokeStyle = "#9aa1ac";
	ctx.beginPath();
	ctx.arc(0, cordLength - 11, 3, 0, Math.PI * 2);
	ctx.stroke();
	const cap = ctx.createLinearGradient(-r * 0.18, 0, r * 0.18, 0);
	cap.addColorStop(0, "#d7dbe2");
	cap.addColorStop(0.5, "#9aa1ac");
	cap.addColorStop(1, "#5d636d");
	ctx.fillStyle = cap;
	ctx.fillRect(-r * 0.16, cordLength - 8, r * 0.32, 9);
}

type DiscoSpot = {
	lon: number;
	lat: number;
	tint: string;
	size: number;
	beam: boolean;
};

function createDiscoSpots(count: number): DiscoSpot[] {
	return Array.from({ length: count }, (_, k) => ({
		lon: Math.random() * Math.PI * 2,
		lat: -0.2 + Math.random() * 1.15,
		tint: k % 3 === 0 ? DISCO_TINTS[k % DISCO_TINTS.length] : "#ffffff",
		size: 0.5 + Math.random() * 0.7,
		beam: k % 3 === 1,
	}));
}

function drawDiscoLights(
	ctx: CanvasRenderingContext2D,
	spots: DiscoSpot[],
	bx: number,
	by: number,
	r: number,
	width: number,
	height: number,
	rot: number,
	color: string | undefined,
) {
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	const halo = ctx.createRadialGradient(bx, by, r * 0.8, bx, by, r * 2.6);
	halo.addColorStop(0, "rgba(255,255,255,0.12)");
	halo.addColorStop(1, "rgba(255,255,255,0)");
	ctx.fillStyle = halo;
	ctx.beginPath();
	ctx.arc(bx, by, r * 2.6, 0, Math.PI * 2);
	ctx.fill();
	for (const spot of spots) {
		const a = spot.lon + rot;
		const depth = Math.cos(a);
		if (depth <= 0.05) continue;
		const fade = Math.min(1, depth * 1.8);
		const x = width * 0.5 + Math.sin(a) * width * 0.75;
		const y = by + spot.lat * (height - by);
		const tint = color ?? spot.tint;
		const radius = 12 * spot.size * (0.7 + 0.3 * depth);
		const angle = Math.atan2(y - by, x - bx);
		if (spot.beam) {
			const nx = -Math.sin(angle);
			const ny = Math.cos(angle);
			const beam = ctx.createLinearGradient(bx, by, x, y);
			beam.addColorStop(0, hexToRgba(tint, 0.13 * fade));
			beam.addColorStop(1, hexToRgba(tint, 0.015 * fade));
			ctx.fillStyle = beam;
			ctx.beginPath();
			ctx.moveTo(bx + nx * 1.5, by + ny * 1.5);
			ctx.lineTo(x + nx * radius, y + ny * radius);
			ctx.lineTo(x - nx * radius, y - ny * radius);
			ctx.lineTo(bx - nx * 1.5, by - ny * 1.5);
			ctx.closePath();
			ctx.fill();
		}
		const stretch = 1 + (Math.hypot(x - bx, y - by) / width) * 0.7;
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(angle);
		ctx.scale(stretch, 1);
		const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
		glow.addColorStop(0, hexToRgba(tint, 0.75 * fade));
		glow.addColorStop(0.45, hexToRgba(tint, 0.5 * fade));
		glow.addColorStop(1, hexToRgba(tint, 0));
		ctx.fillStyle = glow;
		ctx.beginPath();
		ctx.arc(0, 0, radius, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}
	ctx.restore();
}

const BULB_DIGITS = [
	"111101101101111",
	"010110010010111",
	"111001111100111",
	"111001111001111",
	"101101111001001",
	"111100111001111",
	"111100111101111",
	"111001010010010",
	"111101111101111",
	"111101111001111",
];

function newYearCountdown(now = new Date()) {
	const celebrating = now.getMonth() === 0 && now.getDate() === 1;
	const newYear = celebrating ? now.getFullYear() : now.getFullYear() + 1;
	return {
		celebrating,
		newYear,
		remaining: new Date(newYear, 0, 1).getTime() - now.getTime(),
	};
}

function drawCrystalBall(
	ctx: CanvasRenderingContext2D,
	r: number,
	rot: number,
	t: number,
	color: string | undefined,
	flash: number,
) {
	ctx.fillStyle = "#0b0d12";
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, Math.PI * 2);
	ctx.fill();

	const rows = 9;
	const light = DISCO_LIGHTS[0].dir;
	const project = (lat: number, lon: number): [number, number] => [
		r * Math.cos(lat) * Math.sin(lon),
		-r * Math.sin(lat),
	];
	const glints: [number, number, number][] = [];
	for (let row = 0; row < rows; row++) {
		const lat0 = -Math.PI / 2 + (Math.PI * row) / rows;
		const lat1 = lat0 + Math.PI / rows;
		const cols = Math.max(
			5,
			Math.round(rows * 2 * Math.cos((lat0 + lat1) / 2)),
		);
		for (let col = 0; col < cols; col++) {
			const lon0 =
				(Math.PI * 2 * col) / cols + rot + ((row % 2) * Math.PI) / cols;
			const lon1 = lon0 + (Math.PI * 2) / cols;
			const triangles: [number, number][][] = [
				[
					[lat0, lon0],
					[lat0, lon1],
					[lat1, lon0],
				],
				[
					[lat0, lon1],
					[lat1, lon1],
					[lat1, lon0],
				],
			];
			triangles.forEach((triangle, k) => {
				const latC = (triangle[0][0] + triangle[1][0] + triangle[2][0]) / 3;
				const lonC = (triangle[0][1] + triangle[1][1] + triangle[2][1]) / 3;
				const nz = Math.cos(latC) * Math.cos(lonC);
				if (nz <= 0.02) return;
				const nx = Math.cos(latC) * Math.sin(lonC);
				const ny = Math.sin(latC);
				const hash = discoTileHash(row * 2 + k, col);
				const diffuse = Math.max(
					0,
					nx * light[0] + ny * light[1] + nz * light[2],
				);
				const reflect = Math.max(
					0,
					2 * nz * nx * light[0] +
						2 * nz * ny * light[1] +
						(2 * nz * nz - 1) * light[2],
				);
				const sparkle =
					reflect ** 30 * (0.5 + 0.5 * Math.sin(t * 7 + hash * 60));
				const lightness = Math.min(
					95,
					36 + diffuse * 26 + hash * 10 + sparkle * 40 + flash * 20,
				);
				const hue =
					(((t * 30 + latC * 70 + Math.sin(lonC - rot) * 45) % 360) + 360) %
					360;
				ctx.fillStyle = color
					? shadeHex(color, (lightness - 50) / 60)
					: `hsl(${hue.toFixed(0)},${(70 - sparkle * 50).toFixed(0)}%,${lightness.toFixed(0)}%)`;
				const [cx, cy] = project(latC, lonC);
				ctx.beginPath();
				triangle.forEach(([lat, lon], j) => {
					const [x, y] = project(lat, lon);
					const ix = x + (cx - x) * 0.1;
					const iy = y + (cy - y) * 0.1;
					if (j === 0) ctx.moveTo(ix, iy);
					else ctx.lineTo(ix, iy);
				});
				ctx.closePath();
				ctx.fill();
				if (sparkle > 0.5) glints.push([cx, cy, sparkle]);
			});
		}
	}
	drawSphereFinish(ctx, r);
	drawGlints(ctx, glints, r, t);
}

type BallDropConfetti = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	rotation: number;
	spin: number;
	flipSpeed: number;
	phase: number;
	color: string;
	life: number;
	maxLife: number;
};

type ScreenBurst = { fx: number; fy: number; start: number; hue: number };

function countdownClock(ms: number) {
	const total = Math.max(0, Math.ceil(ms / 1000));
	const pad = (n: number) => String(n).padStart(2, "0");
	return {
		days: Math.floor(total / 86400),
		clock: `${pad(Math.floor((total % 86400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`,
	};
}

function drawCityBlock(
	ctx: CanvasRenderingContext2D,
	x: number,
	top: number,
	w: number,
	groundY: number,
	u: number,
	seed: number,
) {
	const body = ctx.createLinearGradient(x, 0, x + w, 0);
	body.addColorStop(0, "#1e2330");
	body.addColorStop(1, "#10131a");
	ctx.fillStyle = body;
	ctx.fillRect(x, top, w, groundY - top);
	ctx.fillStyle = "rgba(255,255,255,0.08)";
	ctx.fillRect(x, top, w, Math.max(1, u));
	drawWindowGrid(ctx, x, top + 6 * u, w, groundY, u, seed);
}

function drawWindowGrid(
	ctx: CanvasRenderingContext2D,
	x: number,
	top: number,
	w: number,
	bottom: number,
	u: number,
	seed: number,
) {
	const stepX = 6.5 * u;
	const stepY = 8.5 * u;
	const cols = Math.max(1, Math.floor((w - 4 * u) / stepX));
	const rows = Math.max(0, Math.floor((bottom - top) / stepY));
	const startX = x + (w - (cols * stepX - 3 * u)) / 2;
	for (let row = 0; row < rows; row++)
		for (let col = 0; col < cols; col++) {
			const hash = discoTileHash(seed * 31 + row, col * 7 + seed);
			ctx.fillStyle =
				hash > 0.55
					? `rgba(255,211,138,${(0.3 + (hash - 0.55) * 0.9).toFixed(2)})`
					: "rgba(255,255,255,0.035)";
			ctx.fillRect(startX + col * stepX, top + row * stepY, 3.5 * u, 5 * u);
		}
}

function drawSearchlight(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	angle: number,
	length: number,
	color: string,
) {
	const spread = 0.06;
	const beam = ctx.createLinearGradient(
		x,
		y,
		x + Math.cos(angle) * length,
		y + Math.sin(angle) * length,
	);
	beam.addColorStop(0, hexToRgba(color, 0.16));
	beam.addColorStop(1, hexToRgba(color, 0));
	ctx.fillStyle = beam;
	ctx.beginPath();
	ctx.moveTo(x - 1.5, y);
	ctx.lineTo(
		x + Math.cos(angle - spread) * length,
		y + Math.sin(angle - spread) * length,
	);
	ctx.lineTo(
		x + Math.cos(angle + spread) * length,
		y + Math.sin(angle + spread) * length,
	);
	ctx.lineTo(x + 1.5, y);
	ctx.closePath();
	ctx.fill();
}

function drawBillboard(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	u: number,
	glow: string,
	paint: () => void,
) {
	ctx.save();
	ctx.shadowColor = glow;
	ctx.shadowBlur = 16 * u;
	ctx.fillStyle = "#06070a";
	ctx.fillRect(x - 1.5 * u, y - 1.5 * u, w + 3 * u, h + 3 * u);
	ctx.restore();
	ctx.save();
	ctx.beginPath();
	ctx.rect(x, y, w, h);
	ctx.clip();
	paint();
	ctx.fillStyle = "rgba(0,0,0,0.2)";
	for (let line = y; line < y + h; line += 2) ctx.fillRect(x, line, w, 1);
	const sheen = ctx.createLinearGradient(0, y, 0, y + h * 0.5);
	sheen.addColorStop(0, "rgba(255,255,255,0.1)");
	sheen.addColorStop(1, "rgba(255,255,255,0)");
	ctx.fillStyle = sheen;
	ctx.fillRect(x, y, w, h);
	ctx.restore();
}

function createBallDrop(
	density: number,
	customColor: string | undefined,
	side: "left" | "right",
) {
	const baseScale = 0.8 + density * 0.15;
	const confetti: BallDropConfetti[] = [];
	const bursts: ScreenBurst[] = [];
	let nextBurst = 0;
	let wasCelebrating: boolean | null = null;
	let lastDrip = 0;

	const sprinkle = (x: number, y: number, count: number, power: number) => {
		for (let k = 0; k < count && confetti.length < 400; k++)
			confetti.push({
				x,
				y,
				vx: (Math.random() - 0.5) * power * 2,
				vy: -Math.random() * power - 1,
				size: 4 + Math.random() * 3,
				rotation: Math.random() * Math.PI * 2,
				spin: (Math.random() - 0.5) * 0.3,
				flipSpeed: 0.1 + Math.random() * 0.2,
				phase: Math.random() * Math.PI * 2,
				color:
					NEW_YEARS_CONFETTI_COLORS[
						Math.floor(Math.random() * NEW_YEARS_CONFETTI_COLORS.length)
					],
				life: 0,
				maxLife: 160 + Math.random() * 80,
			});
	};

	return (
		ctx: CanvasRenderingContext2D,
		width: number,
		height: number,
		top: number,
		t: number,
	) => {
		const { celebrating, remaining, newYear } = newYearCountdown();
		const since = -remaining;
		const { days, clock } = countdownClock(remaining);
		const finalMinute = !celebrating && remaining <= 60000;
		const u = Math.min(baseScale, Math.max(0.55, (height - top - 16) / 420));
		const towerW = 74 * u;
		const cluster = towerW * 2.3;
		const baseX = side === "left" ? cluster / 2 + 8 : width - cluster / 2 - 8;
		const towerX = baseX - towerW / 2;
		const groundY = height + 2;
		const roofY = groundY - 220 * u;
		const crownY = roofY - 14 * u;
		const digits = String(newYear).split("").map(Number);
		const spacing = 4.4 * u;
		const signSpan = (digits.length * 4 - 2) * spacing;
		const signBottom = crownY - 4 * u;
		const signTop = signBottom - 4 * spacing;
		const poleTop = signTop - 100 * u;
		const radius = 15 * u;
		const ballStart = poleTop + radius * 0.6;
		const ballEnd = signTop - 6 * u - radius;
		const progress = celebrating ? 1 : finalMinute ? 1 - remaining / 60000 : 0;
		const ballY = ballStart + progress * (ballEnd - ballStart);
		const flash = celebrating ? Math.max(0, 1 - since / 4000) : 0;
		const accent = customColor ?? "#5aa9ff";

		if (wasCelebrating === false && celebrating) sprinkle(baseX, ballY, 160, 6);
		wasCelebrating = celebrating;
		if (celebrating && since < 3600000 && t - lastDrip > 0.12) {
			lastDrip = t;
			sprinkle(baseX + (Math.random() - 0.5) * radius * 2, ballY, 1, 1.5);
		}

		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		for (let k = 0; k < 3; k++)
			drawSearchlight(
				ctx,
				baseX + (k - 1) * towerW * 0.32,
				crownY,
				-Math.PI / 2 + (k - 1) * 0.3 + Math.sin(t * 0.35 + k * 2.1) * 0.5,
				340 * u,
				k === 1 ? "#ffffff" : "#bcd7ff",
			);
		ctx.globalCompositeOperation = "source-over";

		drawCityBlock(
			ctx,
			towerX - 50 * u,
			groundY - 150 * u,
			58 * u,
			groundY,
			u,
			3,
		);
		drawCityBlock(
			ctx,
			towerX + towerW - 8 * u,
			groundY - 116 * u,
			52 * u,
			groundY,
			u,
			7,
		);

		const body = ctx.createLinearGradient(towerX, 0, towerX + towerW, 0);
		body.addColorStop(0, "#2a3040");
		body.addColorStop(0.5, "#1a1e29");
		body.addColorStop(1, "#0f1218");
		ctx.fillStyle = body;
		ctx.fillRect(towerX, roofY, towerW, groundY - roofY);
		ctx.fillStyle = "#151922";
		ctx.fillRect(baseX - 27 * u, crownY, 54 * u, roofY - crownY);
		ctx.fillStyle = "rgba(255,255,255,0.1)";
		ctx.fillRect(towerX, roofY, towerW, Math.max(1, u));
		ctx.fillRect(baseX - 27 * u, crownY, 54 * u, Math.max(1, u));

		const signLeft = baseX - signSpan / 2;
		ctx.strokeStyle = "rgba(170,178,192,0.4)";
		ctx.lineWidth = Math.max(0.6, 0.8 * u);
		ctx.beginPath();
		ctx.rect(
			signLeft - 4 * u,
			signTop - 4 * u,
			signSpan + 8 * u,
			signBottom - signTop + 8 * u,
		);
		for (let d = 0; d <= digits.length; d++) {
			const x = signLeft - 4 * u + ((signSpan + 8 * u) * d) / digits.length;
			ctx.moveTo(x, signTop - 4 * u);
			ctx.lineTo(x, crownY);
		}
		ctx.stroke();

		const bulbColor = customColor ?? "#ffe6a8";
		const litLevel = celebrating ? 1 : 0.35 + 0.65 * progress;
		let bulb = 0;
		ctx.globalCompositeOperation = "lighter";
		digits.forEach((digit, d) => {
			const pattern = BULB_DIGITS[digit] ?? BULB_DIGITS[0];
			for (let k = 0; k < 15; k++) {
				if (pattern[k] !== "1") continue;
				const bx = signLeft + (d * 4 + (k % 3)) * spacing;
				const by = signTop + Math.floor(k / 3) * spacing;
				const chase = celebrating
					? 0.65 + 0.35 * Math.sin(t * 8 - bulb * 0.55)
					: 0.85 + 0.15 * Math.sin(t * 2 + bulb);
				const intensity = litLevel * chase;
				bulb++;
				const glow = ctx.createRadialGradient(bx, by, 0, bx, by, spacing * 1.3);
				glow.addColorStop(0, hexToRgba(bulbColor, 0.5 * intensity));
				glow.addColorStop(1, hexToRgba(bulbColor, 0));
				ctx.fillStyle = glow;
				ctx.beginPath();
				ctx.arc(bx, by, spacing * 1.3, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = hexToRgba(bulbColor, 0.3 + 0.7 * intensity);
				ctx.beginPath();
				ctx.arc(bx, by, 1.5 * u, 0, Math.PI * 2);
				ctx.fill();
			}
		});
		ctx.globalCompositeOperation = "source-over";

		const pole = ctx.createLinearGradient(baseX - 2 * u, 0, baseX + 2 * u, 0);
		pole.addColorStop(0, "#e3e7ee");
		pole.addColorStop(1, "#6b717c");
		ctx.strokeStyle = pole;
		ctx.lineWidth = 2.6 * u;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(baseX, poleTop);
		ctx.lineTo(baseX, signTop - 4 * u);
		ctx.stroke();
		const beacon = t % 1.6 < 0.25 ? 1 : 0.25;
		ctx.fillStyle = `rgba(255,70,70,${beacon})`;
		ctx.shadowColor = "#ff4646";
		ctx.shadowBlur = 8 * u * beacon;
		ctx.beginPath();
		ctx.arc(baseX, poleTop - 2 * u, 2 * u, 0, Math.PI * 2);
		ctx.fill();
		ctx.shadowBlur = 0;

		const haloRadius = radius * (2.4 + flash * 2);
		const halo = ctx.createRadialGradient(
			baseX,
			ballY,
			radius * 0.8,
			baseX,
			ballY,
			haloRadius,
		);
		halo.addColorStop(
			0,
			customColor
				? hexToRgba(customColor, 0.3 + flash * 0.4)
				: `hsla(${((t * 30) % 360).toFixed(0)},90%,65%,${0.3 + flash * 0.4})`,
		);
		halo.addColorStop(1, "rgba(0,0,0,0)");
		ctx.globalCompositeOperation = "lighter";
		ctx.fillStyle = halo;
		ctx.beginPath();
		ctx.arc(baseX, ballY, haloRadius, 0, Math.PI * 2);
		ctx.fill();
		ctx.globalCompositeOperation = "source-over";
		ctx.save();
		ctx.translate(baseX, ballY);
		drawCrystalBall(ctx, radius, t * 0.35, t, customColor, flash);
		ctx.restore();

		const screenX = towerX + 5 * u;
		const screenW = towerW - 10 * u;
		let y = roofY + 8 * u;

		const mainH = 38 * u;
		drawBillboard(ctx, screenX, y, screenW, mainH, u, accent, () => {
			const bg = ctx.createLinearGradient(0, y, 0, y + mainH);
			if (celebrating) {
				bg.addColorStop(0, `hsl(${((t * 60) % 360).toFixed(0)},70%,30%)`);
				bg.addColorStop(1, `hsl(${((t * 60 + 80) % 360).toFixed(0)},70%,18%)`);
			} else {
				bg.addColorStop(0, finalMinute ? "#3a0b14" : "#0b1a3a");
				bg.addColorStop(1, finalMinute ? "#1a0508" : "#14093a");
			}
			ctx.fillStyle = bg;
			ctx.fillRect(screenX, y, screenW, mainH);
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.font = `800 ${(5.4 * u).toFixed(1)}px system-ui, sans-serif`;
			ctx.fillStyle = finalMinute ? "#ffb3b3" : "#9fd8ff";
			ctx.fillText(
				celebrating
					? "WELCOME"
					: finalMinute
						? "FINAL MINUTE"
						: days
							? `${days} DAYS TO ${newYear}`
							: `COUNTDOWN TO ${newYear}`,
				screenX + screenW / 2,
				y + 9 * u,
			);
			ctx.font = `800 ${(celebrating ? 15 : 12.5) * u}px system-ui, sans-serif`;
			ctx.shadowColor = finalMinute ? "#ff4d4d" : accent;
			ctx.shadowBlur = 8 * u;
			ctx.fillStyle = "#ffffff";
			ctx.fillText(
				celebrating ? String(newYear) : clock,
				screenX + screenW / 2,
				y + 24 * u,
			);
			ctx.shadowBlur = 0;
		});
		y += mainH + 6 * u;

		const zipperH = 10 * u;
		const zipperX = towerX - 2 * u;
		const zipperW = towerW + 4 * u;
		ctx.save();
		ctx.fillStyle = "#0a0705";
		ctx.fillRect(zipperX, y, zipperW, zipperH);
		ctx.beginPath();
		ctx.rect(zipperX, y, zipperW, zipperH);
		ctx.clip();
		const tickerText = celebrating
			? `  \u2605  HAPPY NEW YEAR ${newYear}  \u2605  WELCOME ${newYear}`
			: `  \u2605  ${days ? `${days} DAYS ${clock}` : clock} UNTIL ${newYear}  \u2605  NEW YEAR'S EVE IN TIMES SQUARE`;
		ctx.font = `700 ${(6.6 * u).toFixed(1)}px system-ui, sans-serif`;
		ctx.textAlign = "left";
		ctx.textBaseline = "middle";
		const tickerW = Math.max(1, ctx.measureText(tickerText).width);
		const offset = (t * 26 * u) % tickerW;
		ctx.fillStyle = "#ffb347";
		ctx.shadowColor = "#ff8a00";
		ctx.shadowBlur = 4 * u;
		for (let x = zipperX - offset; x < zipperX + zipperW; x += tickerW)
			ctx.fillText(tickerText, x, y + zipperH / 2 + 0.5);
		ctx.shadowBlur = 0;
		ctx.fillStyle = "rgba(10,7,5,0.55)";
		for (let x = zipperX; x < zipperX + zipperW; x += 2)
			ctx.fillRect(x, y, 0.8, zipperH);
		ctx.restore();
		y += zipperH + 6 * u;

		const burstH = 44 * u;
		if (t >= nextBurst) {
			nextBurst = t + 0.55 + Math.random() * 0.5;
			bursts.push({
				fx: 0.15 + Math.random() * 0.7,
				fy: 0.2 + Math.random() * 0.45,
				start: t,
				hue: Math.random() * 360,
			});
			if (bursts.length > 6) bursts.shift();
		}
		const burstY = y;
		drawBillboard(ctx, screenX, burstY, screenW, burstH, u, "#9b5cff", () => {
			const sky = ctx.createLinearGradient(0, burstY, 0, burstY + burstH);
			sky.addColorStop(0, "#05060f");
			sky.addColorStop(1, "#1a1036");
			ctx.fillStyle = sky;
			ctx.fillRect(screenX, burstY, screenW, burstH);
			ctx.globalCompositeOperation = "lighter";
			for (const burst of bursts) {
				const age = t - burst.start;
				if (age > 1.6) continue;
				const cx = screenX + burst.fx * screenW;
				const cy = burstY + burst.fy * burstH + age * age * 5 * u;
				const spread = Math.min(1, age * 1.8) * 13 * u;
				ctx.fillStyle = customColor
					? hexToRgba(customColor, 1 - age / 1.6)
					: `hsla(${burst.hue.toFixed(0)},95%,65%,${(1 - age / 1.6).toFixed(2)})`;
				for (let k = 0; k < 14; k++) {
					const a = (Math.PI * 2 * k) / 14;
					ctx.beginPath();
					ctx.arc(
						cx + Math.cos(a) * spread,
						cy + Math.sin(a) * spread,
						Math.max(0.6, 1.1 * u),
						0,
						Math.PI * 2,
					);
					ctx.fill();
				}
			}
			ctx.globalCompositeOperation = "source-over";
			ctx.fillStyle = "rgba(0,0,0,0.6)";
			ctx.beginPath();
			ctx.moveTo(screenX, burstY + burstH);
			for (let k = 0; k <= 8; k++) {
				const bx = screenX + (screenW * k) / 8;
				ctx.lineTo(bx, burstY + burstH - (4 + discoTileHash(k, 5) * 9) * u);
				ctx.lineTo(
					bx + screenW / 8,
					burstY + burstH - (4 + discoTileHash(k, 5) * 9) * u,
				);
			}
			ctx.lineTo(screenX + screenW, burstY + burstH);
			ctx.closePath();
			ctx.fill();
		});
		y += burstH + 6 * u;

		const smallH = 26 * u;
		const smallW = (screenW - 4 * u) / 2;
		const smallY = y;
		drawBillboard(ctx, screenX, smallY, smallW, smallH, u, "#ff5c8a", () => {
			const bg = ctx.createLinearGradient(
				screenX,
				smallY,
				screenX + smallW,
				smallY + smallH,
			);
			bg.addColorStop(0, `hsl(${((t * 40) % 360).toFixed(0)},80%,45%)`);
			bg.addColorStop(1, `hsl(${((t * 40 + 70) % 360).toFixed(0)},80%,30%)`);
			ctx.fillStyle = bg;
			ctx.fillRect(screenX, smallY, smallW, smallH);
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillStyle = "#ffffff";
			ctx.font = `900 ${(9 * u).toFixed(1)}px system-ui, sans-serif`;
			ctx.fillText("NYE", screenX + smallW / 2, smallY + smallH / 2 + 0.5);
		});
		const goldX = screenX + smallW + 4 * u;
		drawBillboard(ctx, goldX, smallY, smallW, smallH, u, "#f5c542", () => {
			const bg = ctx.createLinearGradient(0, smallY, 0, smallY + smallH);
			bg.addColorStop(0, "#6b4a0c");
			bg.addColorStop(1, "#2a1d05");
			ctx.fillStyle = bg;
			ctx.fillRect(goldX, smallY, smallW, smallH);
			ctx.strokeStyle = "rgba(255,230,160,0.85)";
			ctx.lineWidth = Math.max(0.5, 0.6 * u);
			for (let k = 0; k < 9; k++) {
				const bx =
					goldX +
					(0.1 + discoTileHash(k, 11) * 0.8) * smallW +
					Math.sin(t * 3 + k) * u;
				const by = smallY + smallH - ((t * 10 * u + k * 9 * u) % smallH);
				ctx.beginPath();
				ctx.arc(bx, by, (0.8 + discoTileHash(k, 13)) * u, 0, Math.PI * 2);
				ctx.stroke();
			}
		});
		y += smallH + 8 * u;

		drawWindowGrid(ctx, towerX, y, towerW, groundY, u, 11);

		if (!celebrating && remaining > 0 && remaining <= 10000) {
			const left = (remaining % 1000) / 1000;
			ctx.save();
			ctx.translate(width / 2, height / 2);
			ctx.scale(1 + (1 - left) * 0.25, 1 + (1 - left) * 0.25);
			ctx.globalAlpha = 0.15 + 0.45 * left;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.font = `800 ${Math.round(150 * u)}px system-ui, sans-serif`;
			ctx.shadowColor = customColor ?? "#ffd166";
			ctx.shadowBlur = 30;
			ctx.fillStyle = "#ffffff";
			ctx.fillText(String(Math.ceil(remaining / 1000)), 0, 0);
			ctx.restore();
		}
		if (celebrating && since < 6000) {
			ctx.save();
			ctx.translate(width / 2, height / 2);
			ctx.globalAlpha = Math.min(1, (6000 - since) / 1500) * 0.8;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.shadowBlur = 30;
			ctx.shadowColor = `hsl(${((t * 120) % 360).toFixed(0)},90%,60%)`;
			ctx.fillStyle = "#ffffff";
			ctx.font = `800 ${Math.round(36 * u)}px system-ui, sans-serif`;
			ctx.fillText("HAPPY NEW YEAR", 0, -70 * u);
			ctx.font = `800 ${Math.round(130 * u)}px system-ui, sans-serif`;
			ctx.fillText(String(newYear), 0, 20 * u);
			ctx.restore();
		}

		for (let i = confetti.length - 1; i >= 0; i--) {
			const c = confetti[i];
			c.life++;
			c.vx *= 0.985;
			c.vy = Math.min(c.vy * 0.985 + 0.06, 1.6);
			c.x += c.vx + Math.sin(c.life * 0.05 + c.phase) * 0.5;
			c.y += c.vy;
			c.rotation += c.spin;
			if (c.life >= c.maxLife || c.y > height + 20) {
				confetti.splice(i, 1);
				continue;
			}
			ctx.save();
			ctx.translate(c.x, c.y);
			ctx.rotate(c.rotation);
			ctx.globalAlpha = Math.min(1, (c.maxLife - c.life) / 30);
			drawConfettiPiece(
				ctx,
				c.size,
				Math.cos(c.life * c.flipSpeed + c.phase),
				c.color,
				false,
			);
			ctx.restore();
		}
		ctx.restore();
	};
}

function hexToRgba(hex: string, a: number) {
	const [r, g, b] = hexToRgb(hex);
	return `rgba(${r},${g},${b},${a})`;
}

const MAPLE_HALF: [number, number][] = [
	[0, -1],
	[0.13, -0.62],
	[0.3, -0.76],
	[0.27, -0.36],
	[0.62, -0.52],
	[0.5, -0.2],
	[0.95, -0.1],
	[0.6, 0.14],
	[0.74, 0.42],
	[0.3, 0.32],
	[0.05, 0.6],
];

const MAPLE_VEINS: [number, number][] = [
	[0, -0.88],
	[0.5, -0.55],
	[0.82, -0.1],
	[0.6, 0.35],
];

function drawLeaf(ctx: CanvasRenderingContext2D, s: number) {
	ctx.beginPath();
	ctx.moveTo(0, -s);
	for (const [x, y] of MAPLE_HALF.slice(1)) ctx.lineTo(x * s, y * s);
	for (const [x, y] of MAPLE_HALF.slice(1).reverse()) ctx.lineTo(-x * s, y * s);
	ctx.closePath();
	ctx.lineJoin = "round";
	ctx.fill();
	ctx.strokeStyle = "rgba(50,20,0,0.45)";
	ctx.lineWidth = Math.max(0.7, s * 0.07);
	ctx.beginPath();
	ctx.moveTo(0, s * 1.15);
	ctx.lineTo(0, s * 0.45);
	for (const [x, y] of MAPLE_VEINS)
		for (const side of [-1, 1]) {
			if (x === 0 && side === 1) continue;
			ctx.moveTo(0, s * 0.45);
			ctx.lineTo(side * x * s, y * s);
		}
	ctx.stroke();
}

function drawFeather(ctx: CanvasRenderingContext2D, s: number) {
	const curve = (y: number) => s * 0.18 * (1 - (y / s) * (y / s));
	ctx.beginPath();
	ctx.moveTo(curve(-s), -s);
	ctx.bezierCurveTo(s * 0.7, -s * 0.7, s * 0.6, s * 0.35, s * 0.1, s * 0.75);
	ctx.lineTo(0, s * 0.75);
	ctx.bezierCurveTo(-s * 0.1, s * 0.3, -s * 0.5, -s * 0.5, curve(-s), -s);
	ctx.closePath();
	ctx.fill();

	ctx.strokeStyle = "rgba(50,25,5,0.4)";
	ctx.lineWidth = Math.max(0.5, s * 0.05);
	ctx.beginPath();
	for (let i = 0; i < 9; i++) {
		const y = -s * 0.8 + i * s * 0.17;
		const x = curve(y);
		ctx.moveTo(x, y);
		ctx.lineTo(x + s * 0.4 * (1 - i / 14), y - s * 0.22);
		ctx.moveTo(x, y);
		ctx.lineTo(x - s * 0.3 * (1 - i / 14), y - s * 0.2);
	}
	ctx.stroke();

	ctx.strokeStyle = "rgba(50,25,5,0.75)";
	ctx.lineWidth = Math.max(0.8, s * 0.09);
	ctx.beginPath();
	ctx.moveTo(curve(-s), -s);
	ctx.quadraticCurveTo(s * 0.12, 0, 0, s * 1.35);
	ctx.stroke();
}

function drawAcorn(ctx: CanvasRenderingContext2D, s: number) {
	const body = ctx.fillStyle;
	ctx.fillStyle = "#c28a45";
	ctx.beginPath();
	ctx.ellipse(0, s * 0.3, s * 0.55, s * 0.75, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = body;
	ctx.beginPath();
	ctx.arc(0, -s * 0.1, s * 0.7, Math.PI, 0);
	ctx.closePath();
	ctx.fill();
	ctx.fillRect(-s * 0.07, -s * 0.95, s * 0.14, s * 0.3);
}

const pointerKeys = new Map<string, string>();
const pointerTeardowns = new Map<string, () => void>();
const pointerApplyTokens = new Map<string, number>();

export function applyPointerEffects(
	id: string,
	effects: PointerEffects | undefined,
) {
	const active = !!effects && (!!effects.click || !!effects.trail);
	const key = active ? JSON.stringify(effects) : "";
	if (key === pointerKeys.get(id)) return;
	pointerTeardowns.get(id)?.();
	pointerTeardowns.delete(id);
	pointerKeys.delete(id);
	pointerApplyTokens.set(id, (pointerApplyTokens.get(id) ?? 0) + 1);
	if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		return;
	const token = pointerApplyTokens.get(id)!;

	whenBodyReady(() => startPointerEffects(id, key, effects, token));
}

function startPointerEffects(
	id: string,
	key: string,
	effects: PointerEffects,
	token: number,
) {
	if (pointerApplyTokens.get(id) !== token) return;

	const canvas = document.createElement("canvas");
	canvas.id = id;
	Object.assign(canvas.style, {
		position: "fixed",
		inset: "0",
		width: "100vw",
		height: "100vh",
		pointerEvents: "none",
		zIndex: "99990",
	});
	document.body.appendChild(canvas);
	pointerKeys.set(id, key);
	const ctx = canvas.getContext("2d")!;

	const resize = () => {
		const dpr = window.devicePixelRatio || 1;
		canvas.width = window.innerWidth * dpr;
		canvas.height = window.innerHeight * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	};
	resize();

	const color = () =>
		effects!.color ??
		(getComputedStyle(document.documentElement)
			.getPropertyValue("--bs-primary")
			.trim() ||
			"#ffffff");
	const confettiColor = () =>
		effects!.color ?? `hsl(${Math.floor(Math.random() * 360)}, 90%, 62%)`;

	const sparks: Spark[] = [];
	const spark = (partial: Partial<Spark> & Pick<Spark, "kind" | "x" | "y">) =>
		sparks.push({
			vx: 0,
			vy: 0,
			gravity: 0,
			drag: 1,
			size: 6,
			grow: 0,
			life: 0,
			maxLife: 40,
			rotation: 0,
			spin: 0,
			color: color(),
			...partial,
		});

	let frame = 0;
	const tick = () => {
		ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
		for (let i = sparks.length - 1; i >= 0; i--) {
			const p = sparks[i];
			p.life++;
			if (p.life >= p.maxLife) {
				sparks.splice(i, 1);
				continue;
			}
			p.vx *= p.drag;
			p.vy *= p.drag;
			p.vy += p.gravity;
			p.x += p.vx;
			p.y += p.vy;
			p.size = Math.max(0, p.size + p.grow);
			p.rotation += p.spin;

			ctx.save();
			ctx.globalAlpha = 1 - p.life / p.maxLife;
			ctx.translate(p.x, p.y);
			ctx.rotate(p.rotation);
			ctx.fillStyle = p.color;
			ctx.strokeStyle = p.color;
			switch (p.kind) {
				case "star":
					drawStar(ctx, p.size);
					break;
				case "heart":
					drawHeart(ctx, p.size);
					break;
				case "ring":
					ctx.lineWidth = 2;
					ctx.beginPath();
					ctx.arc(0, 0, p.size, 0, Math.PI * 2);
					ctx.stroke();
					break;
				case "rect":
					ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
					break;
				case "dot":
					ctx.beginPath();
					ctx.arc(0, 0, p.size, 0, Math.PI * 2);
					ctx.fill();
					break;
				case "glow": {
					const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
					g.addColorStop(0, p.color);
					g.addColorStop(1, "transparent");
					ctx.fillStyle = g;
					ctx.beginPath();
					ctx.arc(0, 0, p.size, 0, Math.PI * 2);
					ctx.fill();
					break;
				}
				case "pumpkin":
					drawPumpkin(ctx, p.size);
					break;
				case "bat":
					drawBat(ctx, p.size, Math.sin(p.life * 0.9));
					break;
				case "ghost":
					drawGhost(ctx, p.size, p.life * 0.3);
					break;
				case "leaf":
					drawLeaf(ctx, p.size);
					break;
				case "acorn":
					drawAcorn(ctx, p.size);
					break;
				case "snowflake":
					drawSnowflake(ctx, p.size);
					break;
				case "gift":
					drawGift(
						ctx,
						p.size,
						p.color,
						CHRISTMAS_GIFT_RIBBONS[p.color] ??
							(luminance(p.color) < 0.45 ? "#f2d36b" : "#c8202f"),
					);
					break;
				case "bell":
					drawBell(ctx, p.size, Math.sin(p.life * 0.5), p.color);
					break;
				case "bulb":
					drawBulb(ctx, p.size, p.color, 1 - p.life / p.maxLife);
					break;
				case "davidstar":
					drawStarOfDavid(ctx, p.size);
					break;
				case "dreidel":
					ctx.rotate(Math.sin(p.life * 0.25 + p.vx) * 0.2);
					drawDreidel(ctx, p.size, p.life * 0.45 + p.vx * 3, p.color);
					break;
				case "gelt":
					drawGelt(ctx, p.size, p.life * 0.3 + p.vx * 3, p.color);
					break;
				case "flame":
					drawFlame(ctx, p.size, Math.sin(p.life * 0.9 + p.vx * 7), p.color);
					break;
				case "ember":
					drawEmber(ctx, p.size, p.vx, p.vy, p.color);
					break;
				case "cork":
					drawCork(ctx, p.size);
					break;
				case "bubble":
					ctx.translate(Math.sin(p.life * 0.3 + p.maxLife) * 1.4, 0);
					drawBubble(ctx, p.size, p.color);
					break;
				case "streamer":
					drawStreamer(ctx, p.size, p.life * 0.35, p.color);
					break;
				case "popper":
					drawPopper(ctx, p.size, p.color);
					break;
			}
			ctx.restore();
		}
		frame = sparks.length ? requestAnimationFrame(tick) : 0;
	};
	const kick = () => {
		if (!frame) frame = requestAnimationFrame(tick);
	};

	const ignored = (target: EventTarget | null) =>
		target instanceof Element &&
		!!target.closest(`[${NO_POINTER_EFFECTS_ATTR}]`);

	const onDown = (e: PointerEvent) => {
		if (e.button !== 0 || ignored(e.target)) return;
		const { clientX: x, clientY: y } = e;
		const rand = (min: number, max: number) =>
			min + Math.random() * (max - min);
		switch (effects!.click) {
			case "sparkles":
				for (let i = 0; i < 10; i++) {
					const a = (Math.PI * 2 * i) / 10 + rand(-0.2, 0.2);
					const v = rand(1.5, 3.5);
					spark({
						kind: "star",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						size: rand(3, 6),
						maxLife: 34,
						spin: 0.15,
					});
				}
				break;
			case "hearts":
				for (let i = 0; i < 6; i++)
					spark({
						kind: "heart",
						x,
						y,
						vx: rand(-1.6, 1.6),
						vy: rand(-3, -1.5),
						size: rand(10, 16),
						maxLife: 48,
					});
				break;
			case "ripples":
				spark({ kind: "ring", x, y, size: 4, grow: 1.4, maxLife: 32 });
				spark({ kind: "ring", x, y, size: 1, grow: 0.9, maxLife: 40 });
				break;
			case "confetti":
				for (let i = 0; i < 18; i++)
					spark({
						kind: "rect",
						x,
						y,
						vx: rand(-4, 4),
						vy: rand(-6, -2),
						gravity: 0.25,
						size: rand(6, 10),
						maxLife: 60,
						spin: rand(-0.3, 0.3),
						color: confettiColor(),
					});
				break;
			case "pumpkins":
				for (let i = 0; i < 5; i++)
					spark({
						kind: "pumpkin",
						x,
						y,
						vx: rand(-2.5, 2.5),
						vy: rand(-5, -2.5),
						gravity: 0.22,
						size: rand(7, 11),
						maxLife: 56,
						spin: rand(-0.12, 0.12),
					});
				break;
			case "leaves":
				for (let i = 0; i < 5; i++)
					spark({
						kind: "leaf",
						x,
						y,
						vx: rand(-1.8, 1.8),
						vy: rand(-3, -1),
						gravity: 0.07,
						size: rand(7, 10),
						maxLife: 55,
						spin: rand(-0.08, 0.08),
						color:
							effects!.color ??
							THANKSGIVING_LEAF_COLORS[
								Math.floor(Math.random() * THANKSGIVING_LEAF_COLORS.length)
							],
					});
				break;
			case "acorns":
				for (let i = 0; i < 3; i++)
					spark({
						kind: "acorn",
						x,
						y,
						vx: rand(-2, 2),
						vy: rand(-4, -2),
						gravity: 0.2,
						size: rand(4, 6),
						maxLife: 50,
						spin: rand(-0.06, 0.06),
						color: effects!.color ?? "#7a4a1e",
					});
				break;
			case "gifts":
				for (let i = 0; i < 4; i++)
					spark({
						kind: "gift",
						x,
						y,
						vx: rand(-2.4, 2.4),
						vy: rand(-5.5, -3),
						gravity: 0.24,
						size: rand(7, 10),
						maxLife: 58,
						spin: rand(-0.1, 0.1),
						color:
							effects!.color ??
							CHRISTMAS_COLORS[
								Math.floor(Math.random() * CHRISTMAS_COLORS.length)
							],
					});
				break;
			case "bells":
				for (let i = 0; i < 3; i++)
					spark({
						kind: "bell",
						x,
						y,
						vx: rand(-1.8, 1.8),
						vy: rand(-4.5, -2.5),
						gravity: 0.14,
						size: rand(7, 10),
						maxLife: 60,
						spin: rand(-0.04, 0.04),
						color: effects!.color ?? "#f2c14e",
					});
				for (let i = 0; i < 8; i++) {
					const a = (Math.PI * 2 * i) / 8;
					spark({
						kind: "star",
						x,
						y,
						vx: Math.cos(a) * 2.2,
						vy: Math.sin(a) * 2.2,
						size: rand(2, 3.5),
						maxLife: 24,
						spin: 0.2,
						color: "#ffe9a0",
					});
				}
				break;
			case "snowflakes":
				for (let i = 0; i < 8; i++) {
					const a = (Math.PI * 2 * i) / 8 + rand(-0.15, 0.15);
					const v = rand(1.6, 3.2);
					spark({
						kind: "snowflake",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.03,
						size: rand(5, 9),
						maxLife: 52,
						spin: rand(-0.1, 0.1),
						color: effects!.color ?? "#e8f4ff",
					});
				}
				spark({
					kind: "ring",
					x,
					y,
					size: 3,
					grow: 1.1,
					maxLife: 26,
					color: effects!.color ?? "#cfe8ff",
				});
				break;
			case "gelt":
				for (let i = 0; i < 6; i++)
					spark({
						kind: "gelt",
						x,
						y,
						vx: rand(-2.6, 2.6),
						vy: rand(-6, -3.5),
						gravity: 0.26,
						size: rand(5.5, 8),
						maxLife: 58,
						color:
							effects!.color ??
							GELT_COLORS[Math.floor(Math.random() * GELT_COLORS.length)],
					});
				for (let i = 0; i < 6; i++) {
					const a = (Math.PI * 2 * i) / 6 + rand(-0.2, 0.2);
					spark({
						kind: "star",
						x,
						y,
						vx: Math.cos(a) * 2,
						vy: Math.sin(a) * 2,
						size: rand(2, 3.5),
						maxLife: 22,
						spin: 0.2,
						color: "#ffe9a0",
					});
				}
				break;
			case "dreidels":
				for (let i = 0; i < 3; i++)
					spark({
						kind: "dreidel",
						x,
						y,
						vx: rand(-2, 2),
						vy: rand(-4.8, -2.8),
						gravity: 0.16,
						size: rand(7, 10),
						maxLife: 60,
						color:
							effects!.color ??
							HANUKKAH_DREIDEL_COLORS[
								Math.floor(Math.random() * HANUKKAH_DREIDEL_COLORS.length)
							],
					});
				spark({
					kind: "ring",
					x,
					y,
					size: 3,
					grow: 1,
					maxLife: 24,
					color: effects!.color ?? "#9cc2ff",
				});
				break;
			case "starsofdavid":
				for (let i = 0; i < 6; i++) {
					const a = (Math.PI / 3) * i - Math.PI / 2;
					spark({
						kind: "davidstar",
						x,
						y,
						vx: Math.cos(a) * 2.6,
						vy: Math.sin(a) * 2.6,
						gravity: 0.02,
						size: rand(5, 8),
						maxLife: 50,
						spin: rand(-0.06, 0.06),
						color:
							effects!.color ??
							HANUKKAH_STAR_COLORS[i % HANUKKAH_STAR_COLORS.length],
					});
					spark({
						kind: "star",
						x,
						y,
						vx: Math.cos(a + Math.PI / 6) * 1.4,
						vy: Math.sin(a + Math.PI / 6) * 1.4,
						size: rand(1.8, 3),
						maxLife: 26,
						spin: 0.2,
						color: "#e8eef8",
					});
				}
				spark({
					kind: "davidstar",
					x,
					y,
					size: 4,
					grow: 0.35,
					maxLife: 28,
					spin: 0.03,
					color: effects!.color ?? "#9cc2ff",
				});
				break;
			case "fireworks": {
				const pick = () =>
					FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
				const main = effects!.color ?? pick();
				const accent = effects!.color ?? (Math.random() < 0.4 ? pick() : main);
				spark({
					kind: "glow",
					x,
					y,
					size: 30,
					grow: -1.2,
					maxLife: 14,
					color: "#fff6d8",
				});
				for (let i = 0; i < 32; i++) {
					const a = (Math.PI * 2 * i) / 32 + rand(-0.08, 0.08);
					const v = rand(3.4, 4.6);
					spark({
						kind: "ember",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.06,
						drag: 0.94,
						size: rand(1.6, 2.4),
						maxLife: rand(38, 52),
						color: i % 2 ? accent : main,
					});
				}
				for (let i = 0; i < 12; i++) {
					const a = rand(0, Math.PI * 2);
					const v = rand(1, 2);
					spark({
						kind: "ember",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.04,
						drag: 0.94,
						size: 1.2,
						maxLife: rand(22, 32),
						color: "#fff3c4",
					});
				}
				break;
			}
			case "champagne": {
				const bubbleColor = effects!.color ?? "#f7d774";
				spark({
					kind: "cork",
					x,
					y,
					vx: rand(-1.5, 1.5),
					vy: rand(-7, -5.5),
					gravity: 0.28,
					size: 8,
					maxLife: 50,
					spin: rand(-0.35, 0.35),
				});
				spark({
					kind: "ring",
					x,
					y,
					size: 2,
					grow: 1.3,
					maxLife: 14,
					color: "#fff6d8",
				});
				for (let i = 0; i < 14; i++) {
					const a = -Math.PI / 2 + rand(-0.6, 0.6);
					const v = rand(2, 5);
					spark({
						kind: "bubble",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.08,
						drag: 0.97,
						size: rand(2, 4.5),
						maxLife: rand(30, 50),
						color: bubbleColor,
					});
				}
				for (let i = 0; i < 8; i++) {
					const a = -Math.PI / 2 + rand(-0.8, 0.8);
					const v = rand(2.5, 5.5);
					spark({
						kind: "dot",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.18,
						size: rand(1.2, 2),
						maxLife: rand(26, 40),
						color: "#fff0b3",
					});
				}
				break;
			}
			case "poppers": {
				const aim = -Math.PI / 2 + (Math.random() < 0.5 ? -0.5 : 0.5);
				const mouthX = x + Math.cos(aim) * 7;
				const mouthY = y + Math.sin(aim) * 7;
				spark({
					kind: "popper",
					x,
					y,
					size: 12,
					rotation: aim + Math.PI / 2,
					maxLife: 34,
					color: effects!.color ?? "#ff5c8a",
				});
				for (let i = 0; i < 5; i++) {
					const a = aim + rand(-0.35, 0.35);
					const v = rand(4, 6.5);
					spark({
						kind: "streamer",
						x: mouthX,
						y: mouthY,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.12,
						drag: 0.95,
						size: rand(8, 12),
						maxLife: 60,
						rotation: rand(0, Math.PI),
						spin: rand(-0.15, 0.15),
						color:
							NEW_YEARS_CONFETTI_COLORS[
								Math.floor(Math.random() * NEW_YEARS_CONFETTI_COLORS.length)
							],
					});
				}
				for (let i = 0; i < 14; i++) {
					const a = aim + rand(-0.45, 0.45);
					const v = rand(3, 7);
					spark({
						kind: "rect",
						x: mouthX,
						y: mouthY,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.15,
						drag: 0.96,
						size: rand(4, 7),
						maxLife: rand(45, 60),
						spin: rand(-0.3, 0.3),
						color:
							NEW_YEARS_CONFETTI_COLORS[
								Math.floor(Math.random() * NEW_YEARS_CONFETTI_COLORS.length)
							],
					});
				}
				break;
			}
			case "bats":
				for (let i = 0; i < 6; i++) {
					const a = -Math.PI / 2 + rand(-1.1, 1.1);
					const v = rand(2, 4);
					spark({
						kind: "bat",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						size: rand(4, 7),
						maxLife: 50,
					});
				}
				break;
		}
		kick();
	};

	let bulbCount = 0;
	let starCount = 0;
	let lastX = -1000;
	let lastY = -1000;
	const onMove = (e: PointerEvent) => {
		if (!effects!.trail || ignored(e.target)) return;
		const { clientX: x, clientY: y } = e;
		if (Math.hypot(x - lastX, y - lastY) < 14) return;
		lastX = x;
		lastY = y;
		switch (effects!.trail) {
			case "sparkles":
				spark({
					kind: "star",
					x,
					y,
					vx: (Math.random() - 0.5) * 0.8,
					vy: 0.4,
					size: 6,
					maxLife: 28,
					spin: 0.1,
				});
				break;
			case "dots":
				spark({ kind: "dot", x, y, size: 3.5, grow: -0.12, maxLife: 26 });
				break;
			case "hearts":
				spark({ kind: "heart", x, y, vy: -0.6, size: 9, maxLife: 32 });
				break;
			case "glow":
				spark({ kind: "glow", x, y, size: 16, grow: -0.3, maxLife: 30 });
				break;
			case "leaves":
				spark({
					kind: "leaf",
					x,
					y,
					vx: (Math.random() - 0.5) * 0.6,
					vy: 0.4,
					size: 6,
					maxLife: 34,
					spin: (Math.random() - 0.5) * 0.1,
					color:
						effects!.color ??
						THANKSGIVING_LEAF_COLORS[
							Math.floor(Math.random() * THANKSGIVING_LEAF_COLORS.length)
						],
				});
				break;
			case "snowflakes":
				spark({
					kind: "snowflake",
					x,
					y,
					vx: (Math.random() - 0.5) * 0.7,
					vy: 0.5,
					size: 5 + Math.random() * 3,
					maxLife: 40,
					spin: (Math.random() - 0.5) * 0.12,
					color: effects!.color ?? "#e8f4ff",
				});
				break;
			case "lights":
				spark({
					kind: "bulb",
					x,
					y,
					vy: 0.3,
					size: 4.5,
					maxLife: 40,
					color: effects!.color ?? BULB_ORDER[bulbCount++ % BULB_ORDER.length],
				});
				break;
			case "starsofdavid":
				spark({
					kind: "davidstar",
					x,
					y,
					vx: (Math.random() - 0.5) * 0.6,
					vy: 0.45,
					size: 4.5 + Math.random() * 2,
					maxLife: 38,
					spin: (Math.random() - 0.5) * 0.12,
					color:
						effects!.color ??
						HANUKKAH_STAR_COLORS[starCount++ % HANUKKAH_STAR_COLORS.length],
				});
				break;
			case "flames":
				spark({
					kind: "flame",
					x,
					y,
					vx: (Math.random() - 0.5) * 0.4,
					vy: -0.7,
					size: 4.5,
					grow: -0.07,
					maxLife: 30,
					color: effects!.color ?? "#ffbe5a",
				});
				break;
			case "sparklers":
				spark({
					kind: "glow",
					x,
					y,
					size: 9,
					grow: -0.4,
					maxLife: 14,
					color: "#fff2c2",
				});
				for (let i = 0; i < 4; i++) {
					const a = Math.random() * Math.PI * 2;
					const v = 1.5 + Math.random() * 2;
					spark({
						kind: "ember",
						x,
						y,
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v,
						gravity: 0.05,
						drag: 0.9,
						size: 0.8 + Math.random() * 0.6,
						maxLife: 10 + Math.random() * 8,
						color:
							effects!.color ?? (Math.random() < 0.5 ? "#fff6d8" : "#ffc861"),
					});
				}
				break;
			case "champagne":
				spark({
					kind: "bubble",
					x: x + (Math.random() - 0.5) * 8,
					y,
					vy: -0.9,
					gravity: -0.02,
					size: 1.6 + Math.random() * 1.8,
					maxLife: 40,
					color: effects!.color ?? "#f7d774",
				});
				break;
			case "ghosts":
				spark({
					kind: "ghost",
					x,
					y,
					vx: (Math.random() - 0.5) * 0.5,
					vy: -0.7,
					size: 6,
					maxLife: 36,
				});
				break;
		}
		kick();
	};

	window.addEventListener("resize", resize);
	window.addEventListener("pointerdown", onDown, { passive: true });
	window.addEventListener("pointermove", onMove, { passive: true });
	pointerTeardowns.set(id, () => {
		cancelAnimationFrame(frame);
		window.removeEventListener("resize", resize);
		window.removeEventListener("pointerdown", onDown);
		window.removeEventListener("pointermove", onMove);
		canvas.remove();
	});
}
