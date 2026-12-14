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

import { BULB_ORDER, drawBulb, drawSnowflake } from "@/utils/visualEffects";

export const SNOW_CAP_URL =
	"https://cdn.polytoria.com/static/snow-border-DXAq0fCs.webp";

const BULB_SIZE = 4.5;
const SWAG = 110;
const SAG = 7;
const BULBS_PER_SWAG = 4;

function drawStrand(
	ctx: CanvasRenderingContext2D,
	left: number,
	right: number,
	top: number,
	time: number,
) {
	const swags = Math.max(1, Math.round((right - left) / SWAG));
	const span = (right - left) / swags;
	let index = 0;
	for (let swag = 0; swag < swags; swag++) {
		const x0 = left + swag * span;
		const x2 = x0 + span;
		const cx = x0 + span / 2;
		const cy = top + SAG * 2;

		ctx.strokeStyle = "#14432a";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(x0, top);
		ctx.quadraticCurveTo(cx, cy, x2, top);
		ctx.stroke();

		for (let bulb = 0; bulb < BULBS_PER_SWAG; bulb++, index++) {
			const u = (bulb + 0.5) / BULBS_PER_SWAG;
			const point = (a: number, control: number, b: number) =>
				(1 - u) * (1 - u) * a + 2 * (1 - u) * u * control + u * u * b;
			ctx.save();
			ctx.translate(point(x0, cx, x2), point(top, cy, top));
			drawBulb(
				ctx,
				BULB_SIZE,
				BULB_ORDER[index % BULB_ORDER.length],
				0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.4 - index * 0.8)),
			);
			ctx.restore();
		}
	}
}

export function festoon(
	host: HTMLElement,
	{ bleed, flakes, lights }: { bleed: number; flakes: number; lights: boolean },
) {
	const canvas = document.createElement("canvas");
	canvas.setAttribute("aria-hidden", "true");
	canvas.style.cssText = `position: absolute; left: ${-bleed}px; top: ${-bleed}px; width: calc(100% + ${bleed * 2}px); height: calc(100% + ${bleed * 2}px); pointer-events: none; z-index: 3;`;
	host.appendChild(canvas);

	const ctx = canvas.getContext("2d")!;
	const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const snow = Array.from({ length: still ? 0 : flakes }, () => ({
		x: Math.random(),
		y: Math.random(),
		size: 2.5 + Math.random() * 4,
		speed: 0.02 + Math.random() * 0.05,
		phase: Math.random() * Math.PI * 2,
	}));
	let attached = false;

	const draw = (milliseconds: number) => {
		const width = canvas.clientWidth;
		const height = canvas.clientHeight;
		const scale = window.devicePixelRatio || 1;
		if (
			canvas.width !== Math.round(width * scale) ||
			canvas.height !== Math.round(height * scale)
		) {
			canvas.width = Math.round(width * scale);
			canvas.height = Math.round(height * scale);
		}
		ctx.setTransform(scale, 0, 0, scale, 0, 0);
		ctx.clearRect(0, 0, width, height);

		const time = milliseconds / 1000;
		ctx.globalAlpha = 0.75;
		ctx.strokeStyle = "#fff";
		ctx.fillStyle = "#fff";
		for (const flake of snow) {
			ctx.save();
			ctx.translate(
				bleed +
					flake.x * (width - bleed * 2) +
					Math.sin(time + flake.phase) * 8,
				bleed + ((flake.y + time * flake.speed) % 1) * (height - bleed * 2),
			);
			drawSnowflake(ctx, flake.size);
			ctx.restore();
		}
		ctx.globalAlpha = 1;

		if (lights) drawStrand(ctx, bleed, width - bleed, bleed, still ? 0 : time);
	};

	const tick = (milliseconds: number) => {
		if (canvas.isConnected) attached = true;
		else if (attached) return;
		draw(milliseconds);
		if (!still) requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
	if (still) new ResizeObserver(() => draw(0)).observe(host);
}
