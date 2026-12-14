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

import { festoon, SNOW_CAP_URL } from "@/utils/jollytoriaDecor";

const STYLES = `
.kiln-jollytoria-frame { position: relative; margin-top: 10px; transition: transform 0.2s; }
.kiln-jollytoria-frame:hover, .kiln-jollytoria-frame:has(:focus-visible) { transform: translateY(-3px); }
.kiln-jollytoria-frame::after { content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 0; box-sizing: border-box; pointer-events: none; z-index: 2; border-style: solid; border-color: transparent; border-width: 26px 32px 0; border-image: url(${SNOW_CAP_URL}) 50 50 0 50 / 26px 32px 0 32px round; border-image-outset: 9px 3px 0; }
#home-eventProgress .kiln-jollytoria-card { cursor: pointer; border: 2px solid #d9ae4e; }
#home-eventProgress .kiln-jollytoria-card:hover, #home-eventProgress .kiln-jollytoria-card:focus-visible { animation: kiln-jollytoria-glow 2.4s linear infinite; }
#home-eventProgress .kiln-jollytoria-card h3 { color: #ffe9ad; text-shadow: 0 2px 0 #7a0f1a, 0 3px 8px rgb(0 0 0 / 80%); }
#home-eventProgress .kiln-jollytoria-card [data-kiln="event-actions"] > small { position: absolute; right: 14px; bottom: 10px; font-size: 0.55rem; }
@keyframes kiln-jollytoria-glow {
	0%, 100% { border-color: #ff3b47; box-shadow: 0 0 8px #ff3b47, 0 0 22px rgb(255 59 71 / 70%); }
	33% { border-color: #2fd66a; box-shadow: 0 0 8px #2fd66a, 0 0 22px rgb(47 214 106 / 70%); }
	66% { border-color: #ffd451; box-shadow: 0 0 8px #ffd451, 0 0 22px rgb(255 212 81 / 70%); }
}
@media (prefers-reduced-motion: reduce) {
	.kiln-jollytoria-frame { transition: none; }
	#home-eventProgress .kiln-jollytoria-card:hover, #home-eventProgress .kiln-jollytoria-card:focus-visible { animation: none; box-shadow: 0 0 18px rgb(255 215 102 / 60%); }
}
`;

export function dressJollytoriaCard(
	container: HTMLElement,
	onOpen: () => void,
) {
	const find = (name: string) =>
		container.querySelector<HTMLElement>(`[data-kiln="event-${name}"]`)!;
	const card = find("card");
	const actions = find("actions");

	find("play").remove();
	find("avatar").remove();
	actions.style.display = "block";
	actions.classList.add("text-center", "pb-3");
	actions.insertAdjacentHTML(
		"afterbegin",
		`<span class="btn btn-warning btn-sm"><i class="fas fa-gift me-1"></i>Click to open your advent calendar</span>`,
	);

	const style = document.createElement("style");
	style.textContent = STYLES;
	const frame = document.createElement("div");
	frame.className = "kiln-jollytoria-frame mb-3";
	card.before(frame);
	frame.appendChild(card);
	card.classList.remove("mb-3");
	container.appendChild(style);
	festoon(frame, { bleed: 16, flakes: 18, lights: true });

	card.classList.add("kiln-jollytoria-card");
	card.tabIndex = 0;
	card.setAttribute("aria-label", "Open the Jollytoria advent calendar");
	card.addEventListener("click", (e) => {
		if (!(e.target as Element).closest("a, button")) onOpen();
	});
	card.addEventListener("keydown", (e) => {
		if (e.target !== card || (e.key !== "Enter" && e.key !== " ")) return;
		e.preventDefault();
		onOpen();
	});
}
