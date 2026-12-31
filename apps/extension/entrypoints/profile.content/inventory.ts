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

import type { Polytoria } from "@kiln/schemas";
import { escapeHtml } from "@/utils/escapeHtml";
import { getUserDetails, kilnDisclosureBadgeHtml } from "@/utils/utilities";

const ITEMS_PER_PAGE = 28;

type CollectibleItem = Polytoria.InventoryApi["inventory"][number];
export function collectiblesTab(userId: number, showDisclosures: boolean) {
	const nav = document.getElementsByClassName("nav-pills")[0];
	const parts = window.location.pathname.split("/");
	const collectiblesPath = `/${parts[1]}/${parts[2]}/inventory/collectibles/`;
	const isCollectiblesPath = () =>
		window.location.pathname.split("/")[4] === "collectibles";

	const tab = document.createElement("li");
	tab.classList.add("nav-item");
	tab.innerHTML = `
	<a href="${collectiblesPath}" class="nav-link">
		<i class="fa-regular fa-sparkles me-1"></i>
		<span class="pilltitle">Collectibles</span>${kilnDisclosureBadgeHtml(showDisclosures)}
	</a>
	`;
	nav.appendChild(tab);

	const link = tab.querySelector("a")!;
	let nativeActive: Element | null = null;
	let view: ReturnType<typeof createCollectiblesView> | null = null;

	const setActive = (active: boolean) => {
		if (active) {
			const current = nav.querySelector(".nav-link.active");
			if (current && current !== link) {
				nativeActive = current;
				current.classList.remove("active");
			}
		} else {
			nativeActive?.classList.add("active");
		}
		link.classList.toggle("active", active);
	};

	const show = () => {
		setActive(true);
		view ??= createCollectiblesView(userId);
		view.toggle(true);
	};

	link.addEventListener("click", (e) => {
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
			return;
		}
		e.preventDefault();
		if (isCollectiblesPath()) return;
		history.pushState(null, "", collectiblesPath);
		show();
	});

	window.addEventListener("popstate", () => {
		if (isCollectiblesPath()) {
			show();
		} else if (view) {
			setActive(false);
			view.toggle(false);
		}
	});

	if (isCollectiblesPath()) show();
}

function createCollectiblesView(userId: number) {
	const pageCache = new Map<number, CollectibleItem[]>();
	let totalPages = 0;
	let requestId = 0;

	const nativeGrid = document.getElementsByClassName("itemgrid")[0];
	const nativePagination = document
		.querySelector(".pagination")
		?.closest("nav");

	const container = document.createElement("div");
	const grid = document.createElement("div");
	grid.className = nativeGrid.className;
	container.appendChild(grid);
	nativeGrid.parentElement!.appendChild(container);

	const showMessage = (message: string) => {
		grid.innerHTML = `<p class="text-muted text-center w-100 mt-4">${message}</p>`;
	};

	const showSpinner = () => {
		grid.innerHTML = `
		<div class="text-center w-100 p-4">
			<div class="spinner-border text-muted" role="status">
				<span class="visually-hidden">Loading...</span>
			</div>
		</div>
		`;
	};

	const loadOwnTradeInventory = async () => {
		const result = await sendMessage("getOwnTradeInventory", userId);
		if (!result.ok) return false;

		const items = result.data.map((item) => ({
			id: item.id,
			serial: item.serial,
			purchasedAt: "",
			asset: {
				id: item.asset.id,
				type: "",
				name: item.asset.name,
				thumbnail: item.asset.thumbnailUrl,
				isLimited: true,
			},
		}));

		totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
		for (let page = 1; page <= Math.max(totalPages, 1); page++) {
			pageCache.set(
				page,
				items.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE),
			);
		}
		return true;
	};

	const fetchPage = async (page: number): Promise<CollectibleItem[] | null> => {
		if (pageCache.has(page)) return pageCache.get(page)!;
		const result = await sendMessage("getUserInventory", {
			userId,
			limit: ITEMS_PER_PAGE,
			page,
			collectiblesOnly: true,
		});
		if (!result.ok) {
			if (!result.message.includes("403")) {
				showMessage("Couldn't load collectibles.");
				return null;
			}
			const self = await getUserDetails();
			if (Number(self?.userId) === userId && (await loadOwnTradeInventory())) {
				return pageCache.get(page) ?? pageCache.get(1)!;
			}
			showMessage("This user's inventory is private.");
			return null;
		}
		if (totalPages === 0) totalPages = result.data.pages;
		pageCache.set(page, result.data.inventory);
		return result.data.inventory;
	};

	const renderPagination = (currentPage: number) => {
		const existing = document.getElementById("p+collectibles_pagination");
		if (existing) existing.remove();
		if (totalPages <= 1) return;

		const baseUrl = window.location.pathname;
		const pageUrl = (p: number) => `${baseUrl}?page=${p}`;

		const items: string[] = [];

		items.push(
			currentPage === 1
				? `<li class="page-item disabled"><a class="page-link" href="${pageUrl(1)}">«</a></li>`
				: `<li class="page-item"><a class="page-link" data-page="1" href="${pageUrl(1)}">«</a></li>`,
		);
		items.push(
			currentPage === 1
				? `<li class="page-item disabled"><a class="page-link" href="${pageUrl(1)}">‹</a></li>`
				: `<li class="page-item"><a class="page-link" data-page="${currentPage - 1}" href="${pageUrl(currentPage - 1)}">‹</a></li>`,
		);

		const windowSize = 2;
		const start = Math.max(1, currentPage - windowSize);
		const end = Math.min(totalPages, currentPage + windowSize);

		if (start > 1) {
			items.push(
				`<li class="page-item"><a class="page-link" data-page="1" href="${pageUrl(1)}">1</a></li>`,
			);
			if (start > 2) {
				items.push(
					`<li class="page-item disabled"><a class="page-link">…</a></li>`,
				);
			}
		}
		for (let p = start; p <= end; p++) {
			items.push(
				p === currentPage
					? `<li class="page-item active"><a class="page-link" data-page="${p}" href="${pageUrl(p)}">${p}</a></li>`
					: `<li class="page-item"><a class="page-link" data-page="${p}" href="${pageUrl(p)}">${p}</a></li>`,
			);
		}
		if (end < totalPages) {
			if (end < totalPages - 1) {
				items.push(
					`<li class="page-item disabled"><a class="page-link">…</a></li>`,
				);
			}
			items.push(
				`<li class="page-item"><a class="page-link" data-page="${totalPages}" href="${pageUrl(totalPages)}">${totalPages}</a></li>`,
			);
		}

		items.push(
			currentPage === totalPages
				? `<li class="page-item disabled"><a class="page-link" href="${pageUrl(totalPages)}">›</a></li>`
				: `<li class="page-item"><a class="page-link" data-page="${currentPage + 1}" href="${pageUrl(currentPage + 1)}">›</a></li>`,
		);
		items.push(
			currentPage === totalPages
				? `<li class="page-item disabled"><a class="page-link" href="${pageUrl(totalPages)}">»</a></li>`
				: `<li class="page-item"><a class="page-link" data-page="${totalPages}" href="${pageUrl(totalPages)}">»</a></li>`,
		);

		const nav = document.createElement("div");
		nav.id = "p+collectibles_pagination";
		nav.classList.add("d-flex", "justify-content-center", "mt-3");
		nav.innerHTML = `<nav><ul class="pagination">${items.join("")}</ul></nav>`;

		nav.addEventListener("click", (e) => {
			const target = (e.target as HTMLElement).closest("a[data-page]");
			if (!target) return;
			e.preventDefault();
			const nextPage = Number(target.getAttribute("data-page"));
			if (Number.isNaN(nextPage) || nextPage === currentPage) return;
			goToPage(nextPage);
		});

		grid.insertAdjacentElement("afterend", nav);
	};

	const renderItems = (items: CollectibleItem[]) => {
		grid.innerHTML = "";
		if (items.length === 0) {
			showMessage("No collectibles.");
			return;
		}

		const order = new Map<number, number>();
		const sorted = items.slice().sort((a, b) => {
			if (!order.has(a.asset.id)) order.set(a.asset.id, order.size);
			if (!order.has(b.asset.id)) order.set(b.asset.id, order.size);
			const groupDiff = order.get(a.asset.id)! - order.get(b.asset.id)!;
			if (groupDiff !== 0) return groupDiff;
			return (a.serial ?? 0) - (b.serial ?? 0);
		});

		for (const item of sorted) {
			const col = document.createElement("div");
			col.classList = "px-0";
			col.innerHTML = `
			<a href="/store/${item.asset.id}" class="text-reset">
				<div class="card mb-2">
					<div class="ribbon ribbon-limited ribbon-top-right"><span>Limited</span></div>
					<div class="card-body">
						<img src="${escapeHtml(item.asset.thumbnail)}" class="img-fluid rounded">
						<span class="badge bg-dark" style="
							font-weight: lighter;
							position: absolute;
							bottom: 0;
							left: 0;
							margin: 5px;
						">#${item.serial}</span>
					</div>
				</div>
				<h6 class="text-truncate mb-0">
					${escapeHtml(item.asset.name)}
				</h6>
			</a>
			<small class="text-muted d-block mb-1">
				by <a href="/u/Polytoria" class="text-muted">Polytoria</a>
			</small>
			`;
			grid.appendChild(col);
		}
	};

	const goToPage = async (page: number) => {
		const id = ++requestId;
		if (!pageCache.has(page)) showSpinner();
		const items = await fetchPage(page);
		if (id !== requestId) return false;
		if (!items) return false;

		if (!container.classList.contains("d-none")) {
			history.replaceState(
				null,
				"",
				`${window.location.pathname}?page=${page}`,
			);
		}
		renderItems(items);
		renderPagination(page);
		sendMessage("registerBootstrapElements");
		window.scrollTo({ top: 0, behavior: "smooth" });
		return true;
	};

	let loading: Promise<void> | null = null;

	const load = async () => {
		const urlPage =
			Number(new URLSearchParams(window.location.search).get("page")) || 1;
		if (!(await goToPage(urlPage))) loading = null;
	};

	return {
		toggle(visible: boolean) {
			nativeGrid.classList.toggle("d-none", visible);
			nativePagination?.classList.toggle("d-none", visible);
			container.classList.toggle("d-none", !visible);

			const shown = visible ? container : nativeGrid;
			shown.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: 200,
				easing: "ease-out",
			});

			if (visible && !loading) loading = load();
		},
	};
}
