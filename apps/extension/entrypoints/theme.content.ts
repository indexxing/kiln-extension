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

import { importPublishedTheme } from "@/utils/themeEditorShared";
import { sendMessage } from "@/utils/messaging";

export default defineContentScript({
	matches: ["https://kiln.indexx.dev/theme", "https://kiln.indexx.dev/theme?*"],
	main() {
		document.documentElement.dataset.kilnExtension = "1";

		const btn = document.getElementById(
			"kiln-add-theme-btn",
		) as HTMLButtonElement | null;
		const status = document.getElementById("theme-status");
		if (!btn) return;

		const setStatus = (text: string, cls: string) => {
			if (!status) return;
			status.className = `small mt-2 ${cls}`;
			status.textContent = text;
		};

		btn.addEventListener("click", async () => {
			const id = btn.dataset.themeId;
			if (!id || btn.disabled) return;
			btn.disabled = true;
			setStatus("Adding theme…", "text-muted");
			const result = await sendMessage("getPublishedTheme", id);
			if (!result.ok) {
				setStatus("Couldn't fetch this theme. Please try again.", "text-danger");
				btn.disabled = false;
				return;
			}
			try {
				await importPublishedTheme(result.data.data);
			} catch {
				setStatus("Couldn't save this theme. Please try again.", "text-danger");
				btn.disabled = false;
				return;
			}
			setStatus("Theme added! Redirecting…", "text-success");
			window.location.href = "https://polytoria.com/home";
		});
	},
});
