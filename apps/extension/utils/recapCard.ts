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

import { safeHttpUrl } from "@/utils/escapeHtml";
import { formatDuration, RECAP_NAME, type Recap } from "@/utils/recap";
import { RECAP_BACKGROUNDS } from "@/utils/recapBackgrounds";

const WIDTH = 1080;
const HEIGHT = 1350;
const PAD = 80;

function loadImage(url: string): Promise<HTMLImageElement | null> {
	return new Promise((resolve) => {
		const image = new Image();
		image.crossOrigin = "anonymous";
		image.onload = () => resolve(image);
		image.onerror = () => resolve(null);
		image.src = url;
	});
}

function fitText(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
): string {
	if (ctx.measureText(text).width <= maxWidth) return text;
	let cut = text;
	while (cut.length > 1 && ctx.measureText(`${cut}...`).width > maxWidth)
		cut = cut.slice(0, -1);
	return `${cut.trimEnd()}...`;
}

function wrapText(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	maxLines: number,
): string[] {
	const lines: string[] = [];
	let line = "";
	for (const word of text.split(/\s+/)) {
		const next = line ? `${line} ${word}` : word;
		if (ctx.measureText(next).width <= maxWidth || !line) line = next;
		else {
			lines.push(line);
			line = word;
		}
	}
	if (line) lines.push(line);
	if (lines.length <= maxLines) return lines;
	const kept = lines.slice(0, maxLines);
	kept[maxLines - 1] = fitText(ctx, `${kept[maxLines - 1]} ...`, maxWidth);
	return kept;
}

function roundRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
) {
	ctx.beginPath();
	ctx.roundRect(x, y, width, height, radius);
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
	const scale = Math.max(
		WIDTH / image.naturalWidth,
		HEIGHT / image.naturalHeight,
	);
	const width = image.naturalWidth * scale;
	const height = image.naturalHeight * scale;
	ctx.drawImage(
		image,
		(WIDTH - width) / 2,
		(HEIGHT - height) / 2,
		width,
		height,
	);
	const shade = ctx.createLinearGradient(0, 0, 0, HEIGHT);
	shade.addColorStop(0, "rgba(18, 10, 7, 0.55)");
	shade.addColorStop(0.45, "rgba(18, 10, 7, 0.72)");
	shade.addColorStop(1, "rgba(18, 10, 7, 0.92)");
	ctx.fillStyle = shade;
	ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function draw(
	summary: Recap,
	avatar: HTMLImageElement | null,
	backdrop: HTMLImageElement | null,
	font: string,
): HTMLCanvasElement {
	const canvas = document.createElement("canvas");
	canvas.width = WIDTH;
	canvas.height = HEIGHT;
	const ctx = canvas.getContext("2d")!;

	const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
	background.addColorStop(0, "#120a07");
	background.addColorStop(0.55, "#7c2d12");
	background.addColorStop(1, "#ea580c");
	ctx.fillStyle = background;
	ctx.fillRect(0, 0, WIDTH, HEIGHT);
	if (backdrop) drawCover(ctx, backdrop);

	ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
	for (const [x, y, size, angle] of [
		[-120, -100, 420, 0.3],
		[820, 980, 460, -0.4],
		[860, 120, 220, 0.6],
	]) {
		ctx.save();
		ctx.translate(x + size / 2, y + size / 2);
		ctx.rotate(angle);
		roundRect(ctx, -size / 2, -size / 2, size, size, 56);
		ctx.fill();
		ctx.restore();
	}

	ctx.fillStyle = "#fff";
	ctx.textBaseline = "alphabetic";
	ctx.font = `800 34px ${font}`;
	ctx.globalAlpha = 0.8;
	ctx.fillText(`${RECAP_NAME.toUpperCase()} ${summary.year}`, PAD, 120);
	ctx.globalAlpha = 1;

	let nameX = PAD;
	if (avatar) {
		ctx.save();
		ctx.beginPath();
		ctx.arc(PAD + 60, 220, 60, 0, Math.PI * 2);
		ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
		ctx.fill();
		ctx.clip();
		ctx.drawImage(avatar, PAD, 160, 120, 120);
		ctx.restore();
		nameX = PAD + 150;
	}
	ctx.font = `900 64px ${font}`;
	ctx.fillText(fitText(ctx, summary.username, WIDTH - nameX - PAD), nameX, 244);

	ctx.font = `700 36px ${font}`;
	ctx.globalAlpha = 0.75;
	ctx.fillText("This year I was", PAD, 390);
	ctx.globalAlpha = 1;
	ctx.font = `900 92px ${font}`;
	ctx.fillText(fitText(ctx, summary.persona.title, WIDTH - PAD * 2), PAD, 490);
	ctx.font = `500 34px ${font}`;
	wrapText(ctx, summary.persona.blurb, WIDTH - PAD * 2, 2).forEach(
		(line, i) => {
			ctx.fillText(line, PAD, 550 + i * 46);
		},
	);

	const stats = [
		summary.worlds.playtimeMs > 0
			? ["Time played", formatDuration(summary.worlds.playtimeMs)]
			: null,
		summary.presence.days > 0
			? ["Days active", summary.presence.days.toLocaleString("en-US")]
			: null,
		summary.totalPosts > 0
			? ["Posts", summary.totalPosts.toLocaleString("en-US")]
			: null,
		summary.worlds.worldsPlayed > 0
			? ["Worlds", summary.worlds.worldsPlayed.toLocaleString("en-US")]
			: null,
	]
		.filter((stat) => stat !== null)
		.slice(0, 4);
	const cardWidth = (WIDTH - PAD * 2 - 24) / 2;
	stats.forEach(([label, value], i) => {
		const x = PAD + (i % 2) * (cardWidth + 24);
		const y = 680 + Math.floor(i / 2) * 150;
		ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
		roundRect(ctx, x, y, cardWidth, 126, 24);
		ctx.fill();
		ctx.fillStyle = "#fff";
		ctx.globalAlpha = 0.7;
		ctx.font = `700 26px ${font}`;
		ctx.fillText(label.toUpperCase(), x + 28, y + 46);
		ctx.globalAlpha = 1;
		ctx.font = `900 50px ${font}`;
		ctx.fillText(fitText(ctx, value, cardWidth - 56), x + 28, y + 102);
	});

	const listTop = 680 + Math.ceil(stats.length / 2) * 150 + 30;
	const top = summary.worlds.top.slice(0, 3);
	if (top.length > 0 && listTop + 60 + top.length * 60 < HEIGHT - 90) {
		ctx.globalAlpha = 0.7;
		ctx.font = `700 26px ${font}`;
		ctx.fillText("TOP WORLDS", PAD, listTop + 20);
		ctx.globalAlpha = 1;
		top.forEach((world, i) => {
			const y = listTop + 76 + i * 60;
			ctx.font = `900 40px ${font}`;
			ctx.fillText(`${i + 1}`, PAD, y);
			const duration = formatDuration(world.playtimeMs);
			ctx.font = `700 30px ${font}`;
			const durationWidth = ctx.measureText(duration).width;
			ctx.fillText(duration, WIDTH - PAD - durationWidth, y);
			ctx.font = `800 38px ${font}`;
			ctx.fillText(
				fitText(ctx, world.name, WIDTH - PAD * 2 - 80 - durationWidth),
				PAD + 56,
				y,
			);
		});
	}

	ctx.globalAlpha = 0.7;
	ctx.font = `700 28px ${font}`;
	ctx.fillText(`Made with Kiln · kiln.indexx.dev`, PAD, HEIGHT - 70);
	ctx.globalAlpha = 1;
	return canvas;
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
	return new Promise((resolve, reject) => {
		try {
			canvas.toBlob(
				(blob) =>
					blob ? resolve(blob) : reject(new Error("Empty recap image")),
				"image/png",
			);
		} catch (err) {
			reject(err);
		}
	});
}

export async function renderRecapCard(summary: Recap): Promise<Blob> {
	const font =
		getComputedStyle(document.body).fontFamily ||
		"system-ui, -apple-system, Segoe UI, sans-serif";
	await document.fonts?.ready;
	const avatarUrl = safeHttpUrl(summary.avatarUrl);
	const [avatar, backdrop] = await Promise.all([
		avatarUrl ? loadImage(avatarUrl) : null,
		loadImage(RECAP_BACKGROUNDS.jollytoriaVillage),
	]);
	try {
		return await toBlob(draw(summary, avatar, backdrop, font));
	} catch {
		return toBlob(draw(summary, null, null, font));
	}
}

export async function downloadRecapCard(summary: Recap): Promise<void> {
	const blob = await renderRecapCard(summary);
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download =
		`${RECAP_NAME}-${summary.year}-${summary.username}.png`.replace(
			/[^\w.-]+/g,
			"-",
		);
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
