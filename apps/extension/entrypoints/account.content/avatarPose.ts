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

import type { AvatarPoses } from "@kiln/schemas";
import { kilnDisclosureBadgeHtml } from "@/utils/utilities";

const POLL_DELAY = 2000;
const SLOW_POLL_DELAY = 10000;
const FAST_POLLS = 30;
const MAX_POLLS = 80;

export async function avatarPosePicker(
	userId: number,
	showDisclosures: boolean,
) {
	const anchor = document.getElementById("cont-move")?.parentElement;
	if (!anchor) return;

	const card = document.createElement("div");
	card.className = "mt-3 text-start";
	card.innerHTML = `
		<label class="form-label small mb-1" for="kiln-pose-select">
			Profile pose${kilnDisclosureBadgeHtml(showDisclosures)}
		</label>
		<select class="form-select form-select-sm" id="kiln-pose-select" disabled></select>
		<div class="small text-muted mt-1" role="status"></div>
	`;
	anchor.appendChild(card);
	const select = card.querySelector("select")!;
	const status = card.querySelector<HTMLElement>("[role=status]")!;
	let generation = 0;

	function show(state: AvatarPoses.MyPoses["data"]) {
		select.replaceChildren(
			new Option("None", ""),
			...state.poses.map((pose) => new Option(pose.name, pose.id)),
		);
		select.value = state.selected ?? "";
		select.disabled = false;
		status.textContent = {
			none: "Shown on your profile to other Kiln users.",
			pending: "Rendering your pose…",
			ready: "Your pose is live for Kiln users.",
			failed:
				"Your pose could not be rendered. Choose another or try again later.",
		}[state.status];
	}

	async function poll(current: number) {
		for (let attempt = 0; attempt < MAX_POLLS; attempt++) {
			const delay = attempt < FAST_POLLS ? POLL_DELAY : SLOW_POLL_DELAY;
			await new Promise((resolve) => setTimeout(resolve, delay));
			if (current !== generation) return;
			const result = await sendMessage("getMyAvatarPoses", userId);
			if (current !== generation) return;
			if (!result.ok) continue;
			show(result.data.data);
			if (result.data.data.status !== "pending") return;
		}
		status.textContent = "Still rendering. Refresh the page to check again.";
	}

	select.addEventListener("change", async () => {
		const current = ++generation;
		const previous = select.value;
		select.disabled = true;
		status.textContent = "Saving…";
		const result = await sendMessage("setAvatarPose", {
			userId,
			poseId: previous || null,
		});
		if (!result.ok) {
			select.disabled = false;
			status.textContent = `Could not save your pose: ${result.message}`;
			return;
		}
		show(result.data.data);
		if (result.data.data.status === "pending") poll(current);
	});

	const result = await sendMessage("getMyAvatarPoses", userId);
	if (!result.ok) {
		status.textContent =
			result.code === "NO_SESSION"
				? "Sign in to Kiln in your settings to use poses."
				: "Poses are unavailable right now.";
		return;
	}
	show(result.data.data);
	if (result.data.data.status === "pending") poll(++generation);
}
