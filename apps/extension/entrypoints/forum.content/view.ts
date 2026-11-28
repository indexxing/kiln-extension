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

import type { PolyTrack } from "@kiln/schemas";
import { endpoints } from "@/utils/endpoints";
import { escapeHtml } from "@/utils/escapeHtml";
import { sendMessage } from "@/utils/messaging";
import config from "@/utils/static/fallbackConfig.json";
import {
	_bookmarkedReplies,
	_bookmarkedThreads,
	_dismissedSideProjectPromos,
	_forumImages,
	type BookmarkedReply,
	type BookmarkedThread,
	setForumImageStarred,
} from "@/utils/storage";
import type { Result } from "@/utils/types";
import {
	applyKilnDisclosureTitle,
	formatNotificationRelativeTime,
	getConfig,
	kilnDisclosureBadgeHtml,
	onBrokenImage,
} from "@/utils/utilities";
import { CATEGORIES, getOrCreateForumToolbar, renderEntry } from "./search";

export function forumMentions(showDisclosures: boolean) {
	const textBlocks = document.querySelectorAll("p:not(.text-muted):not(.mb-0)");
	const regex = /(?<!\w)@([\w.]*\w)/g;

	textBlocks.forEach((block) => {
		const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
			acceptNode: (node) =>
				node.parentElement?.closest("a, code, pre")
					? NodeFilter.FILTER_REJECT
					: NodeFilter.FILTER_ACCEPT,
		});
		const nodes = [];

		let currentNode = walker.nextNode();
		while (currentNode) {
			nodes.push(currentNode);
			currentNode = walker.nextNode();
		}

		nodes.forEach((node) => {
			const text = node.nodeValue || "";
			if (!text.includes("@")) return;

			const fragment = document.createDocumentFragment();
			let lastIndex = 0;

			for (const match of text.matchAll(regex)) {
				const [fullMatch, username] = match;

				fragment.appendChild(
					document.createTextNode(text.slice(lastIndex, match.index)),
				);

				const link = document.createElement("a");
				link.href = `/u/${username}`;
				link.className = "kiln-extension-mention";
				link.textContent = fullMatch;
				applyKilnDisclosureTitle(link, showDisclosures);
				fragment.appendChild(link);

				lastIndex = match.index + fullMatch.length;
			}

			fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
			node.parentNode?.replaceChild(fragment, node);
		});
	});
}

export async function forumUserLabels(
	inactiveDays: number,
	ogYear: number,
	showDisclosures: boolean,
) {
	const OG_CUTOFF = `${ogYear + 1}-01-01`;

	const batch: { userId: number; nameLink: Element }[] = [];
	document.querySelectorAll(".card").forEach((card) => {
		const nameLink = card.querySelector(
			".forum-user-container .text-truncate a.text-reset",
		);
		if (!nameLink) return;

		const userId = parseInt(
			nameLink.getAttribute("href")?.split("/").pop() ?? "",
			10,
		);
		if (!userId || Number.isNaN(userId)) return;

		batch.push({ userId, nameLink });
	});

	for (let i = 0; i < batch.length; i += 5) {
		const chunk = batch.slice(i, i + 5);
		const result = await sendMessage("checkUserActivity", {
			userIds: chunk.map((c) => c.userId),
			days: inactiveDays,
		});
		if (!result.ok) continue;

		for (const { userId, nameLink } of chunk) {
			const info = result.data[String(userId)];
			if (!info) continue;

			let html = "";

			if (!info.active) {
				html += `<span class="badge bg-secondary me-1" style="font-size:0.65rem;vertical-align:middle;" data-bs-toggle="tooltip" data-bs-title="Hasn't been seen online in the last ${inactiveDays} days">Inactive</span>${kilnDisclosureBadgeHtml(showDisclosures)}`;
			}

			if (info.registeredAt && info.registeredAt.slice(0, 10) < OG_CUTOFF) {
				html += `<span class="badge bg-warning text-dark me-1" style="font-size:0.65rem;vertical-align:middle;" data-bs-toggle="tooltip" data-bs-title="Joined during ${ogYear} or earlier">OG</span>${kilnDisclosureBadgeHtml(showDisclosures)}`;
			}

			if (!html) continue;

			const container = nameLink.closest(".forum-user-container");
			if (!container) continue;

			const labels = document.createElement("div");
			labels.className = "mt-1 text-center";
			labels.innerHTML = html;
			container.appendChild(labels);
		}

		sendMessage("registerBootstrapElements");
	}
}

export async function forumUserPronouns() {
	const containers = Array.from(
		document.querySelectorAll<HTMLElement>(".forum-user-container"),
	).filter(
		(container) => !container.querySelector('[data-kiln="forum-pronouns"]'),
	);
	if (containers.length === 0) return;

	const users = containers.flatMap((container) => {
		const userId = Number(
			container
				.querySelector('[href^="/users/"]')
				?.getAttribute("href")
				?.split("/")
				.pop(),
		);
		return Number.isInteger(userId) && userId > 0
			? [{ container, userId }]
			: [];
	});
	if (users.length === 0) return;

	const ids = Array.from(new Set(users.map((user) => user.userId))).slice(
		0,
		50,
	);
	const result = await sendMessage("getUsersPronouns", ids);
	if (!result.ok) throw new Error(result.message);

	for (const { container, userId } of users) {
		const pronouns = result.data[String(userId)];
		if (!pronouns) continue;

		const nameBlock = container.querySelector(
			".d-none.d-lg-block.text-truncate",
		);
		if (nameBlock) {
			const el = document.createElement("div");
			el.dataset.kiln = "forum-pronouns";
			el.className = "d-none d-lg-block text-muted mb-1";
			el.style.fontSize = "0.75em";
			el.style.lineHeight = "1.2";
			el.textContent = pronouns;
			nameBlock.insertAdjacentElement("afterend", el);
		}

		const mobileAvatar = container.querySelector(
			"img.d-block.d-lg-none.rounded-circle",
		);
		if (mobileAvatar) {
			const el = document.createElement("div");
			el.dataset.kiln = "forum-pronouns";
			el.className = "small text-muted d-block d-lg-none mt-1 text-truncate";
			el.textContent = pronouns;
			mobileAvatar.closest("a")?.insertAdjacentElement("afterend", el);
		}
	}
}

export function aiBotForumWarnings(showDisclosures: boolean) {
	const aiUserSet = new Set(config.users.generativeAI.map(String));
	const cards = document.querySelectorAll(".card");

	cards.forEach((card) => {
		const userLink = card.querySelector(
			'.forum-user-container [href^="/users/"]',
		);
		if (!userLink) return;

		const userId = userLink.getAttribute("href")?.split("/").pop();

		if (userId && aiUserSet.has(userId)) {
			const textBlock = card.querySelector(".user-forum-content");
			if (!textBlock) return;

			const tag = document.createElement("span");
			tag.className = "badge bg-secondary d-block mt-2";
			tag.innerHTML = `This content may have been generated using AI. This information may not be factual.${kilnDisclosureBadgeHtml(showDisclosures)}`;
			textBlock.appendChild(tag);
		}
	});
}

export async function forumImageStarring(showDisclosures: boolean) {
	const images = document.querySelectorAll<HTMLImageElement>(
		".user-forum-content img[src*='/markdown/image/']",
	);
	if (images.length === 0) return;

	const saved = await _forumImages.getValue();
	let starredCount = Object.keys(saved).length;
	const configPromise = getConfig();

	images.forEach((img) => {
		const match = img.getAttribute("src")?.match(/\/markdown\/image\/(\d+)/);
		if (!match) return;
		const imageId = Number(match[1]);

		const wrapper = document.createElement("span");
		wrapper.className = "kiln-image-star-wrapper";
		img.parentElement?.insertBefore(wrapper, img);
		wrapper.appendChild(img);

		const starBtn = document.createElement("button");
		starBtn.type = "button";
		starBtn.className = "btn btn-sm btn-dark kiln-image-star-btn";

		const render = (starred: boolean) => {
			starBtn.classList.toggle("kiln-image-starred", starred);
			starBtn.innerHTML = `<i class="fa${starred ? "s" : "-regular"} fa-star${starred ? " text-warning" : ""}"></i>`;
			applyKilnDisclosureTitle(starBtn, showDisclosures, "Star Image");
		};
		render(imageId in saved);

		starBtn.addEventListener("click", async (event) => {
			event.preventDefault();
			const current = await _forumImages.getValue();
			const next = !(imageId in current);

			if (next) {
				const { limits } = await configPromise;
				if (starredCount >= limits.maxStarredImages) {
					applyKilnDisclosureTitle(
						starBtn,
						showDisclosures,
						`You can only star up to ${limits.maxStarredImages} images.`,
					);
					return;
				}
			}

			await setForumImageStarred(imageId, next);
			starredCount += next ? 1 : -1;
			render(next);
		});

		wrapper.appendChild(starBtn);

		onBrokenImage(img, () => {
			starBtn.style.display = "none";
		});
	});
}

export function copyPostContents() {
	const cards = document.querySelectorAll(".card");

	cards.forEach((card) => {
		const contentEl = card.querySelector<HTMLElement>(".user-forum-content");
		const dropdown = card.querySelector(".dropdown-menu");
		if (!contentEl || !dropdown) return;

		const copyItem = document.createElement("a");
		copyItem.className = "dropdown-item text-primary";
		copyItem.href = "#!";
		copyItem.innerHTML = `<i class="fas fa-copy me-1"></i> (Kiln) Copy Markdown`;

		copyItem.addEventListener("click", (e) => {
			e.preventDefault();
			navigator.clipboard
				.writeText(htmlToMarkdown(contentEl))
				.catch(() => alert("Failure to copy post content to clipboard."));
		});

		dropdown.appendChild(copyItem);
	});
}

function htmlToMarkdown(root: HTMLElement): string {
	return childNodesToMarkdown(root)
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

function childNodesToMarkdown(el: Element): string {
	return Array.from(el.childNodes).map(nodeToMarkdown).join("");
}

function nodeToMarkdown(node: Node): string {
	if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? "";
	if (node.nodeType !== Node.ELEMENT_NODE) return "";

	const el = node as HTMLElement;
	switch (el.tagName.toLowerCase()) {
		case "br":
			return "\n";
		case "hr":
			return "\n---\n";
		case "strong":
		case "b":
			return `__${childNodesToMarkdown(el)}__`;
		case "em":
		case "i":
			return `_${childNodesToMarkdown(el)}_`;
		case "s":
		case "strike":
		case "del":
			return `~~${childNodesToMarkdown(el)}~~`;
		case "code":
			return el.closest("pre")
				? childNodesToMarkdown(el)
				: `\`${childNodesToMarkdown(el)}\``;
		case "pre": {
			const code = childNodesToMarkdown(el).replace(/\n+$/, "");
			return `\n\`\`\`\n${code}\n\`\`\`\n`;
		}
		case "img": {
			const imageId = el
				.getAttribute("src")
				?.match(/\/markdown\/image\/(\d+)/)?.[1];
			return imageId ? `[[image:${imageId}]]` : (el.getAttribute("alt") ?? "");
		}
		case "h1":
		case "h2":
		case "h3":
		case "h4":
		case "h5":
		case "h6":
			return `\n${"#".repeat(Number(el.tagName[1]))} ${childNodesToMarkdown(el)}\n`;
		case "a":
			return el.classList.contains("kiln-extension-mention")
				? (el.textContent ?? "")
				: el.getAttribute("href") || childNodesToMarkdown(el);
		case "ul":
		case "ol": {
			const items = Array.from(el.children).filter(
				(child) => child.tagName.toLowerCase() === "li",
			);
			const lines = items.map((item, index) => {
				const prefix =
					el.tagName.toLowerCase() === "ul" ? "- " : `${index + 1}. `;
				return prefix + childNodesToMarkdown(item).trim();
			});
			return `\n${lines.join("\n")}\n`;
		}
		case "p":
			return `\n${childNodesToMarkdown(el)}\n`;
		default:
			return childNodesToMarkdown(el);
	}
}

function getForumBasePath(): string {
	const path = window.location.pathname;
	return path === "/forum" ? "/forum/" : path;
}

export async function bookmarkedThreads(showDisclosures: boolean) {
	const [, , second, third] = window.location.pathname.split("/");

	if (second === "post") {
		const threadId = Number(third);
		if (!threadId) return;

		const firstCard = document.querySelector(".card");

		const getThreadTitle = (): string =>
			document
				.querySelector('nav[aria-label="breadcrumb"] li[aria-current="page"]')
				?.textContent?.trim() ??
			document.title.replace(" - Polytoria", "").trim();

		let categoryIdPromise: Promise<number | undefined> | undefined;
		const resolveCategoryId = (): Promise<number | undefined> => {
			if (!categoryIdPromise) {
				categoryIdPromise = (async () => {
					const authorId = Number(
						firstCard
							?.querySelector<HTMLAnchorElement>(
								'.userlink-default[href^="/users/"]',
							)
							?.getAttribute("href")
							?.split("/")
							.pop(),
					);
					if (!authorId) return undefined;

					const result = await sendMessage("getForumSearch", {
						page: 1,
						search: getThreadTitle(),
						sort: "newest",
						type: "thread",
						authorIds: [authorId],
						categoryIds: [],
						postedAfter: "",
						postedBefore: "",
					});
					if (!result.ok) return undefined;

					return result.data.entries.find((entry) => entry.id === threadId)
						?.categoryId;
				})().catch((err) => {
					categoryIdPromise = undefined;
					throw err;
				});
			}
			return categoryIdPromise;
		};

		const dislikeButton = firstCard?.querySelector<HTMLButtonElement>(
			'[id^="dislike-button-"]',
		);

		if (dislikeButton) {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "btn btn-sm btn-outline-secondary ms-2";
			button.setAttribute("aria-label", "Bookmark thread");
			applyKilnDisclosureTitle(button, showDisclosures);

			const render = (bookmarked: boolean) => {
				button.classList.toggle("text-warning", bookmarked);
				button.innerHTML = `<i class="fa${bookmarked ? "s" : "-regular"} fa-bookmark"></i>`;
			};

			render(threadId in (await _bookmarkedThreads.getValue()));

			button.addEventListener("click", async () => {
				const current = await _bookmarkedThreads.getValue();

				if (threadId in current) {
					const { [threadId]: _removed, ...rest } = current;
					await _bookmarkedThreads.setValue(rest);
					render(false);
				} else {
					const categoryId = await resolveCategoryId();
					const latest = await _bookmarkedThreads.getValue();
					await _bookmarkedThreads.setValue({
						...latest,
						[threadId]: {
							threadId,
							categoryId,
							title: getThreadTitle(),
							url: window.location.pathname,
							bookmarkedAt: new Date().toISOString(),
						},
					});
					render(true);
				}
			});

			dislikeButton.insertAdjacentElement("afterend", button);
		}

		const replyBookmarks = await _bookmarkedReplies.getValue();
		document
			.querySelectorAll<HTMLElement>('.card[id^="reply-"]')
			.forEach((card) => {
				const replyId = Number(card.id.replace("reply-", ""));
				const dropdown = card.querySelector(".dropdown-menu");
				const contentEl = card.querySelector<HTMLElement>(
					".user-forum-content",
				);
				if (!replyId || !dropdown || !contentEl) return;

				const author =
					card
						.querySelector(".forum-user-container .text-truncate a.text-reset")
						?.textContent?.trim() || "Unknown";

				const item = document.createElement("a");
				item.className = "dropdown-item text-primary";
				item.href = "#!";

				const render = (bookmarked: boolean) => {
					item.innerHTML = `<i class="fa${bookmarked ? "s" : "-regular"} fa-bookmark me-1"></i> (Kiln) ${bookmarked ? "Remove Bookmark" : "Bookmark Reply"}`;
				};

				render(replyId in replyBookmarks);

				item.addEventListener("click", async (event) => {
					event.preventDefault();
					const current = await _bookmarkedReplies.getValue();

					if (replyId in current) {
						const { [replyId]: _removed, ...rest } = current;
						await _bookmarkedReplies.setValue(rest);
						render(false);
					} else {
						const categoryId = await resolveCategoryId();
						const latest = await _bookmarkedReplies.getValue();
						await _bookmarkedReplies.setValue({
							...latest,
							[replyId]: {
								replyId,
								threadId,
								categoryId,
								title: getThreadTitle(),
								author,
								content: htmlToMarkdown(contentEl).slice(0, 280),
								bookmarkedAt: new Date().toISOString(),
							},
						});
						render(true);
					}
				});

				dropdown.appendChild(item);
			});

		return;
	}

	if (second && second !== "category") return;

	const searchForm = document.querySelector<HTMLFormElement>(
		'form[action="/forum/search"]',
	);
	if (!searchForm) return;

	const toolbar = getOrCreateForumToolbar(searchForm);

	const button = document.createElement("button");
	button.type = "button";
	button.className = "btn btn-outline-secondary flex-fill w-50";
	button.innerHTML = `Bookmarks${kilnDisclosureBadgeHtml(showDisclosures)}`;
	toolbar.appendChild(button);

	const renderBookmarkEntry = (
		bookmark: BookmarkedThread,
		onRemoved: () => void,
	): HTMLElement => {
		const category = CATEGORIES.find((c) => c.id === bookmark.categoryId);

		const entry = document.createElement("div");
		entry.className = "forum-entry";
		if (category) entry.style.borderColor = category.color;
		entry.innerHTML = `
			<div class="row align-items-center">
				<div class="col">
					<a href="${escapeHtml(bookmark.url)}" class="text-reset">
						<h6 class="mb-0">${escapeHtml(bookmark.title || "Untitled thread")}</h6>
					</a>
					<small class="text-muted">Bookmarked ${formatNotificationRelativeTime(new Date(bookmark.bookmarkedAt))}</small>
				</div>
				<div class="col-auto">
					<button type="button" class="btn btn-sm btn-outline-danger" data-kiln="remove-bookmark">
						<i class="fas fa-trash"></i>
					</button>
				</div>
			</div>
		`;

		entry
			.querySelector<HTMLButtonElement>('[data-kiln="remove-bookmark"]')!
			.addEventListener("click", async () => {
				const current = await _bookmarkedThreads.getValue();
				const { [bookmark.threadId]: _removed, ...rest } = current;
				await _bookmarkedThreads.setValue(rest);
				onRemoved();
			});

		return entry;
	};

	const openReplyBookmark = async (
		replyId: number,
		anchor: HTMLAnchorElement,
		openInNewTab: boolean,
	) => {
		if (anchor.dataset.kilnResolving === "1") return;
		anchor.dataset.kilnResolving = "1";
		anchor.style.opacity = "0.6";

		try {
			const result = await sendMessage("getForumReplyRedirect", replyId);
			if (!result.ok) return;

			const url = new URL(result.data, endpoints.polytrack).href;
			if (openInNewTab) window.open(url, "_blank", "noopener,noreferrer");
			else window.location.href = url;
		} finally {
			delete anchor.dataset.kilnResolving;
			anchor.style.opacity = "";
		}
	};

	const renderReplyBookmarkEntry = (
		bookmark: BookmarkedReply,
		onRemoved: () => void,
	): HTMLElement => {
		const category = CATEGORIES.find((c) => c.id === bookmark.categoryId);
		const preview = bookmark.content.replace(/\s+/g, " ").trim();
		const truncatedPreview =
			preview.length > 140 ? `${preview.slice(0, 137)}...` : preview;

		const entry = document.createElement("div");
		entry.className = "forum-entry";
		if (category) entry.style.borderColor = category.color;
		entry.innerHTML = `
			<div class="row align-items-center">
				<div class="col">
					<a href="#!" class="text-reset" data-kiln="open-reply">
						<h6 class="mb-0">
							<i class="fa-duotone fa-solid fa-reply-all me-1"></i>
							${escapeHtml(bookmark.title || "Untitled thread")}
						</h6>
					</a>
					<div class="text-muted small">By ${escapeHtml(bookmark.author)}${truncatedPreview ? ` &middot; ${escapeHtml(truncatedPreview)}` : ""}</div>
					<small class="text-muted">Bookmarked ${formatNotificationRelativeTime(new Date(bookmark.bookmarkedAt))}</small>
				</div>
				<div class="col-auto">
					<button type="button" class="btn btn-sm btn-outline-danger" data-kiln="remove-bookmark">
						<i class="fas fa-trash"></i>
					</button>
				</div>
			</div>
		`;

		const openLink = entry.querySelector<HTMLAnchorElement>(
			'[data-kiln="open-reply"]',
		)!;
		openLink.addEventListener("click", (event) => {
			event.preventDefault();
			const openInNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
			openReplyBookmark(bookmark.replyId, openLink, openInNewTab);
		});
		entry.addEventListener("auxclick", (event) => {
			if (event.button !== 1) return;
			event.preventDefault();
			openReplyBookmark(bookmark.replyId, openLink, true);
		});

		entry
			.querySelector<HTMLButtonElement>('[data-kiln="remove-bookmark"]')!
			.addEventListener("click", async () => {
				const current = await _bookmarkedReplies.getValue();
				const { [bookmark.replyId]: _removed, ...rest } = current;
				await _bookmarkedReplies.setValue(rest);
				onRemoved();
			});

		return entry;
	};

	const showBookmarks = async () => {
		const firstCategory = document.querySelector<HTMLElement>(
			".container.p-0.p-md-2.p-lg-3.p-xl-4",
		);
		const container = firstCategory?.closest<HTMLElement>(".container");
		if (!container) return;

		button.style.display = "none";

		const existingChildren = Array.from(container.children) as HTMLElement[];
		for (const child of existingChildren) child.style.display = "none";

		const kilnBadge = document.createElement("span");
		kilnBadge.classList.add("badge", "bg-warning", "mb-2");
		kilnBadge.innerText = "Kiln";

		const header = document.createElement("div");
		header.className = "d-flex align-items-center justify-content-between mb-3";
		header.innerHTML = `
			<h2 class="text-shadow mb-0">Bookmarks</h2>
			<button type="button" class="btn btn-sm btn-outline-secondary" data-kiln="bookmarks-back">
				<i class="fas fa-arrow-left me-1"></i>Back to Forum
			</button>
		`;
		container.prepend(header);
		container.prepend(kilnBadge);

		const resultsContainer = document.createElement("div");
		resultsContainer.className = "kiln-forum-results mt-3";
		header.insertAdjacentElement("afterend", resultsContainer);

		header
			.querySelector<HTMLButtonElement>('[data-kiln="bookmarks-back"]')!
			.addEventListener("click", () => {
				window.history.pushState(null, "", getForumBasePath());
				kilnBadge.remove();
				header.remove();
				resultsContainer.remove();
				button.style.display = "";
				for (const child of existingChildren) child.style.display = "";
			});

		const renderList = async () => {
			const [threadBookmarks, replyBookmarks] = await Promise.all([
				_bookmarkedThreads.getValue(),
				_bookmarkedReplies.getValue(),
			]);

			const entries = [
				...Object.values(threadBookmarks).map((bookmark) => ({
					kind: "thread" as const,
					bookmark,
				})),
				...Object.values(replyBookmarks).map((bookmark) => ({
					kind: "reply" as const,
					bookmark,
				})),
			].sort((a, b) =>
				b.bookmark.bookmarkedAt.localeCompare(a.bookmark.bookmarkedAt),
			);

			resultsContainer.innerHTML = "";

			if (entries.length === 0) {
				resultsContainer.innerHTML = `<div class="text-center text-muted border border-secondary rounded p-2">You haven't bookmarked any threads or replies yet.</div>`;
				return;
			}

			for (const entry of entries) {
				resultsContainer.appendChild(
					entry.kind === "thread"
						? renderBookmarkEntry(entry.bookmark, renderList)
						: renderReplyBookmarkEntry(entry.bookmark, renderList),
				);
			}
		};

		await renderList();
	};

	button.addEventListener("click", () => {
		window.history.pushState(
			null,
			"",
			`${getForumBasePath()}?bookmarked-threads`,
		);
		showBookmarks();
	});

	if (new URLSearchParams(window.location.search).has("bookmarked-threads")) {
		await showBookmarks();
	}
}

const KILN_UPDATES_USER_ID = 2782;
const KILN_UPDATES_QUERY_PARAM = "kiln-updates";
const KILN_UPDATE_TITLE_REGEX = /^Kiln v\d+\.\d+\.\d+ - .+/;

export async function kilnUpdatesCategory(showDisclosures: boolean) {
	const [, , second] = window.location.pathname.split("/");
	if (second && second !== "category") return;

	let view: { elements: HTMLElement[]; hidden: HTMLElement[] } | null = null;
	let openedViaPush = false;

	const closeKilnUpdates = () => {
		if (!view) return;
		for (const element of view.elements) element.remove();
		for (const child of view.hidden) child.style.display = "";
		view = null;
	};

	const showKilnUpdates = async () => {
		if (view) return;

		const firstCategory = document.querySelector<HTMLElement>(
			".container.p-0.p-md-2.p-lg-3.p-xl-4",
		);
		const container = firstCategory?.closest<HTMLElement>(".container");
		if (!container) return;

		const hidden = Array.from(container.children) as HTMLElement[];
		for (const child of hidden) child.style.display = "none";

		const categoryHeader = document.createElement("div");
		categoryHeader.className = "forum-category-container mb-3";
		categoryHeader.style.borderColor = "#FF9255";
		categoryHeader.innerHTML = `
			<h2 class="text-shadow">Kiln Updates${kilnDisclosureBadgeHtml(showDisclosures)}</h2>
			<h6 class="mb-0">The latest updates from Kiln.</h6>
			<span class="forum-category-decorator" style="background-color: #FF9255;opacity:0.5;"><i class="fas fa-fire me-2" style="font-size:.9em"></i></span>
		`;

		const backRow = document.createElement("div");
		backRow.className = "row px-3 mb-3";
		backRow.innerHTML = `
			<a style="width:130px" class="col-4 btn btn-outline-secondary" href="/forum" data-kiln="kiln-updates-back">
				<i class="fas fa-arrow-left me-1"></i>
				Back
			</a>
			<div class="col-auto flex-grow-1"></div>
		`;

		const resultsContainer = document.createElement("div");
		resultsContainer.className = "kiln-forum-results";

		const note = document.createElement("div");
		note.className = "text-muted small text-center mt-3";
		note.innerHTML = `<i class="fas fa-info-circle me-1"></i>Updates prior to v2.3.0 weren't posted as forum posts.`;

		container.prepend(backRow);
		container.prepend(categoryHeader);
		backRow.insertAdjacentElement("afterend", resultsContainer);
		resultsContainer.insertAdjacentElement("afterend", note);

		view = {
			elements: [categoryHeader, backRow, resultsContainer, note],
			hidden,
		};

		backRow
			.querySelector<HTMLAnchorElement>('[data-kiln="kiln-updates-back"]')!
			.addEventListener("click", (event) => {
				event.preventDefault();
				if (openedViaPush) {
					window.history.back();
				} else {
					closeKilnUpdates();
					window.history.pushState(null, "", getForumBasePath());
				}
			});

		let requestId = 0;

		const loadAllKilnUpdates = async () => {
			const currentRequest = ++requestId;
			const MAX_PAGES = 50;
			let page: number | null = 1;
			let loadedPages = 0;
			let matched = 0;

			resultsContainer.innerHTML = `<div class="text-center text-muted p-4"><span class="spinner-border spinner-border-sm"></span> Loading Kiln updates...</div>`;

			while (page !== null && loadedPages < MAX_PAGES) {
				const result: Result<PolyTrack.ForumSearchApi> = await sendMessage(
					"getForumSearch",
					{
						page,
						search: "",
						sort: "newest",
						type: "thread",
						authorIds: [KILN_UPDATES_USER_ID],
						categoryIds: [],
						postedAfter: "",
						postedBefore: "",
					},
				);
				if (currentRequest !== requestId || !view) return;

				if (!result.ok) {
					if (matched === 0) {
						resultsContainer.innerHTML = `<div class="alert alert-danger">Failed to load Kiln updates: ${escapeHtml(result.message)}</div>`;
					}
					return;
				}

				const entries = result.data.entries.filter((entry) =>
					KILN_UPDATE_TITLE_REGEX.test(entry.title),
				);

				if (entries.length > 0) {
					if (matched === 0) resultsContainer.innerHTML = "";
					for (const entry of entries) {
						resultsContainer.appendChild(renderEntry(entry));
					}
					matched += entries.length;
				}

				page = result.data.nextPage;
				loadedPages++;
			}

			if (matched === 0) {
				resultsContainer.innerHTML = `<div class="text-center text-muted border border-secondary rounded p-2">No Kiln updates have been posted yet.</div>`;
			}
		};

		await loadAllKilnUpdates();
	};

	const openKilnUpdates = () => {
		openedViaPush = true;
		window.history.pushState(
			null,
			"",
			`${getForumBasePath()}?${KILN_UPDATES_QUERY_PARAM}`,
		);
		showKilnUpdates();
	};

	const updatesEntry = Array.from(
		document.querySelectorAll<HTMLAnchorElement>('a[href="/forum/category/3"]'),
	)
		.map((anchor) => anchor.closest<HTMLElement>(".forum-entry"))
		.find((entry): entry is HTMLElement => entry !== null);

	if (updatesEntry) {
		const href = `${getForumBasePath()}?${KILN_UPDATES_QUERY_PARAM}`;
		const entry = document.createElement("div");
		entry.className = "forum-entry";
		entry.style.borderColor = "#FF9255";
		entry.innerHTML = `
			<div class="row">
				<div class="col-10 col-lg-8 d-flex gap-3">
					<div class="col-auto ms-1" style="display:flex;justify-content:center;align-items:center">
						<a href="${href}" data-kiln="kiln-updates-open">
							<i class="fas fa-fire" style="font-size:2em; color: #FF9255"></i>
						</a>
					</div>
					<div class="col">
						<h6 class="mb-1">
							<a href="${href}" class="text-reset" data-kiln="kiln-updates-open">
								Kiln Updates${kilnDisclosureBadgeHtml(showDisclosures)}
							</a>
						</h6>
						<small class="text-muted">
							<a href="${href}" class="text-reset" data-kiln="kiln-updates-open">
								The latest updates from Kiln.
							</a>
						</small>
					</div>
				</div>
			</div>
		`;
		entry.addEventListener("click", (event) => {
			if (
				!(event.target as HTMLElement).closest(
					'[data-kiln="kiln-updates-open"]',
				)
			)
				return;
			event.preventDefault();
			openKilnUpdates();
		});
		updatesEntry.insertAdjacentElement("afterend", entry);
	}

	window.addEventListener("popstate", () => {
		if (
			new URLSearchParams(window.location.search).has(KILN_UPDATES_QUERY_PARAM)
		) {
			showKilnUpdates();
		} else {
			closeKilnUpdates();
		}
	});

	if (
		new URLSearchParams(window.location.search).has(KILN_UPDATES_QUERY_PARAM)
	) {
		await showKilnUpdates();
	}
}

const SIDE_PROJECT_PROMOS = {
	cairn: {
		name: "Cairn",
		icon: "fa-compass",
		description:
			"Cairn is a team create addon made for Polytoria's 2.0 creator by Index (me! the same guy who made Kiln!)",
		bullets: [
			["fa-users", "Up to 64 other players"],
			["fa-lock", "End-to-end encrypted"],
			["fa-comments", "Chat with collaborators in the creator"],
			["fa-bolt", "Near realtime collaboration"],
		],
		url: "https://cairn.indexx.dev",
	},
	lumen: {
		name: "Lumen",
		icon: "fa-lightbulb",
		description:
			"Lumen is a documentation site for developing on Polytoria, made by Index (me! the same guy who made Kiln!)",
		bullets: [
			["fa-book", "One site for 1.0 and 2.0 scripting reference"],
			["fa-globe", "Public and internal web API docs"],
			["fa-check", "Complete, maintained 2.0 docs with detailed examples"],
			["fa-code", "Visual code editor for 1.0 and 2.0"],
			["fa-arrows-rotate", "1.0 to 2.0 place file converter"],
			[
				"fa-puzzle-piece",
				"2.0 creator addon to view Lumen docs in the creator",
			],
			[
				"fa-store",
				"Creator addon library to find and install 2.0 addons (Polytoria has no official one)",
			],
		],
		url: "https://lumen.indexx.dev",
	},
} as const;

export async function sideProjectPromoCard(
	showDisclosures: boolean,
	dismissible: boolean,
) {
	if (document.getElementById("kiln-side-project-promo")) return;
	const page = Number(new URLSearchParams(window.location.search).get("page"));
	if (page > 1) return;
	const post = document.querySelector<HTMLElement>('.card.mcard[id^="reply-"]');
	if (!post) return;

	const authorId = post
		.querySelector('.forum-user-container a[href^="/users/"]')
		?.getAttribute("href")
		?.split("/")
		.pop();
	if (authorId !== "2782") return;

	const title =
		document.querySelector(".forum-post-title-container h2")?.textContent ?? "";
	const content = post.querySelector(".user-forum-content")?.textContent ?? "";
	const haystack = `${title}\n${content}`.toLowerCase();

	const mentions = (["cairn", "lumen"] as const).filter((key) =>
		haystack.includes(key),
	);
	if (mentions.length === 0) return;
	const titleMatch = mentions.find((key) => title.toLowerCase().includes(key));
	const projectKey = titleMatch ?? mentions[0];
	const project = SIDE_PROJECT_PROMOS[projectKey];

	if (dismissible) {
		const dismissed = await _dismissedSideProjectPromos.getValue();
		if (dismissed.includes(projectKey)) return;
	}

	const card = document.createElement("div");
	card.id = "kiln-side-project-promo";
	card.className = "card mb-2";
	card.innerHTML = `
		<div class="card-body">
			${dismissible ? `<button type="button" class="btn-close float-end" aria-label="Dismiss" data-kiln="dismiss-side-project-promo"></button>` : ""}
			<h6 class="card-title"><i class="fad ${project.icon} me-1"></i> What is ${project.name}?</h6>
			<p class="card-text small text-muted mb-2">${project.description}</p>
			<ul class="list-unstyled small mb-3">
				${project.bullets
					.map(
						([icon, text]) =>
							`<li class="mb-1"><i class="fad ${icon} me-2 text-primary"></i>${text}</li>`,
					)
					.join("")}
			</ul>
			<a class="btn btn-sm btn-primary" href="${project.url}" target="_blank" rel="noopener noreferrer">Learn more</a>
		</div>
	`;
	card
		.querySelector('[data-kiln="dismiss-side-project-promo"]')
		?.addEventListener("click", async () => {
			const dismissed = await _dismissedSideProjectPromos.getValue();
			if (!dismissed.includes(projectKey)) {
				await _dismissedSideProjectPromos.setValue([
					...dismissed,
					projectKey,
				]);
			}
			card.remove();
		});
	applyKilnDisclosureTitle(card, showDisclosures, `${project.name} promotion`);
	post.before(card);
}
