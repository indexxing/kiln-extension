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

export function ambientDefaultColor(
	type: AmbientType | undefined,
): string | undefined {
	return [
		...AMBIENT_TYPES,
		...HALLOWEEN_AMBIENT_TYPES,
		...THANKSGIVING_AMBIENT_TYPES,
		...CHRISTMAS_AMBIENT_TYPES,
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
};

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
	};
	const count = Math.round(
		perDensity[type] * Math.min(3, Math.max(1, ambient.density)),
	);
	const spawn = (anywhere: boolean): Particle => {
		const phase = Math.random() * Math.PI * 2;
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
		if (type === "lights")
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
			(type === "lights" || type === "ornaments") &&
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
		| "bulb";
	x: number;
	y: number;
	vx: number;
	vy: number;
	gravity: number;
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

function drawSnowflake(ctx: CanvasRenderingContext2D, s: number) {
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

function drawBulb(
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

const BULB_ORDER = ["#ff3b3b", "#ffc63b", "#3bd16f", "#3b9bff", "#ff6bd6"];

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
