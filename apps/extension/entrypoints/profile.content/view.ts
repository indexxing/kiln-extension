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

import type { Extension, PolyTrack, Polytoria } from "@kiln/schemas";
import { Gifts } from "@kiln/schemas";
import {
	renderEntry,
	setLoadMoreState,
} from "@/entrypoints/forum.content/search";
import { fetchAllCreations, renderCreationsBrowser } from "@/utils/creations";
import { createDonationLink } from "@/utils/donationLink";
import { escapeHtml } from "@/utils/escapeHtml";
import {
	findEquippedOfficialTheme,
	getPreviewThemeId,
	OFFICIAL_PROFILE_THEMES,
} from "@/utils/officialProfileThemes";
import { openProfileThemeEditor } from "@/utils/profileThemeEditor";
import {
	applyProfileExtras,
	clearProfileExtras,
	extrasFromTheme,
	setProfileMediaLimits,
} from "@/utils/profileThemeExtras";
import {
	_glbExportAnimations,
	_savedThemes,
	_userAliases,
	_userNotes,
	preferences,
} from "@/utils/storage";
import {
	applyKilnTheme,
	simplifyThemeColors,
	THEME_PRESETS,
} from "@/utils/theme";
import {
	applyKilnDisclosureTitle,
	condenseTabBar,
	createModal,
	getApiSession,
	getConfig,
	getFlag,
	kilnDisclosureBadgeHtml,
	openVerificationModal,
} from "@/utils/utilities";

export async function pinnedAchievements(
	userId: number,
	showDisclosures: boolean,
) {
	const result = await sendMessage("getPinnedAchievements", userId);
	if (!result.ok || result.data.data.length === 0) return;

	const items = (
		await Promise.all(
			result.data.data.map(async (id) => {
				const r = await sendMessage("getItem", id);
				return r.ok ? r.data : null;
			}),
		)
	).filter(Boolean) as Polytoria.ItemApi[];

	if (items.length === 0) return;

	const existingTitle = document.querySelector<HTMLElement>(".section-title");
	const usernameMatch = existingTitle?.textContent?.trim().match(/^(.+?)'s\s/);
	const displayName = usernameMatch?.[1] ?? "";

	const section = document.createElement("div");
	section.innerHTML = `
		<h6 class="section-title px-3 px-lg-0 mt-3">
			<i class="fas fa-trophy me-1"></i>
		</h6>
		<div class="card mcard card-themed mt-2">
			<div class="card-body pb-1">
				<div class="row"></div>
			</div>
		</div>
	`;

	const titleEl = section.querySelector("h6")!;
	titleEl.append(
		document.createTextNode(
			displayName
				? `${displayName}'s Pinned Achievements`
				: "Pinned Achievements",
		),
	);
	titleEl.insertAdjacentHTML(
		"beforeend",
		kilnDisclosureBadgeHtml(showDisclosures),
	);

	const grid = section.querySelector<HTMLDivElement>(".row")!;
	for (const item of items) {
		const col = document.createElement("div");
		col.classList.add("col-6", "col-md-2", "mb-3");
		col.innerHTML = `
			<a href="/store/${item.id}" class="text-reset">
				<img src="" class="img-fluid rounded" alt="">
				<h6 class="text-truncate mb-0 mt-3"></h6>
			</a>
		`;
		col.querySelector("img")!.src = item.thumbnail;
		col.querySelector("img")!.alt = item.name;
		col.querySelector("h6")!.textContent = item.name;
		grid.appendChild(col);
	}

	const imagesCard = document.getElementById("user-about-bio-card");
	if (imagesCard) {
		imagesCard.insertAdjacentElement("afterend", section);
	} else {
		document.getElementsByClassName("user-right")[0]?.prepend(section);
	}
}

export async function giftBadge(userId: number, showDisclosures: boolean) {
	const { flags } = await getConfig();
	if (!getFlag(flags, "features.gifts.badge", false)) return;
	const result = await sendMessage("getGiftBadge", userId);
	if (!result.ok || !result.data) return;

	const section = document.createElement("div");
	section.innerHTML = `
		<h6 class="section-title px-3 px-lg-0 mt-3">
			<i class="fas fa-award me-1"></i> Kiln Badges${kilnDisclosureBadgeHtml(showDisclosures)}
		</h6>
		<div class="card mcard card-themed mt-2">
			<div class="card-body d-flex align-items-center gap-3">
				<img width="56" height="64" alt="">
				<div>
					<h6 class="mb-1">${Gifts.BADGE_NAME}</h6>
					<p class="small text-muted mb-0">Opened Kiln's holiday present in 2026.</p>
				</div>
			</div>
		</div>
	`;
	section.querySelector("img")!.src = browser.runtime.getURL(
		"/svgs/gift-2026.svg",
	);

	const about = document.getElementById("user-about-bio-card");
	if (about) about.insertAdjacentElement("afterend", section);
	else document.getElementsByClassName("user-right")[0]?.prepend(section);
}

export async function likeButton(
	selfUserId: number,
	targetUserId: number,
	showDisclosures: boolean,
) {
	const card = document.getElementById("user-stats-card");
	if (!card) return;

	const isOwnProfile = selfUserId === targetUserId;

	const [sessionResult, countResult, statusResult] = await Promise.all([
		isOwnProfile ? null : sendMessage("getApiSession", selfUserId),
		sendMessage("getLikeCount", targetUserId),
		isOwnProfile
			? null
			: sendMessage("getLikeStatus", { userId: selfUserId, targetUserId }),
	]);

	const canToggle = !isOwnProfile && sessionResult?.ok;
	let liked = !!(statusResult?.ok && statusResult.data.data.liked);
	let count = countResult.ok ? countResult.data.data.count : 0;

	const row = document.createElement("div");
	row.classList.add("mb-2");
	row.innerHTML = `
    <b>
        <i class="fad fa-heart text-center d-inline-block" style="width:1.3em"></i>
        Likes${kilnDisclosureBadgeHtml(showDisclosures)}
    </b>
    <span class="float-end">
        <a href="#" class="btn btn-sm btn-primary"><i class="fad fa-heart"></i> <span class="like-count"></span></a>
    </span>
    `;

	const countEl = row.querySelector<HTMLElement>(".like-count")!;
	const toggleBtn = row.getElementsByTagName("a")[0];
	const icon = toggleBtn.getElementsByTagName("i")[0];

	const render = () => {
		countEl.textContent = count.toLocaleString();
		toggleBtn.classList.remove("btn-primary", "btn-danger", "btn-secondary");
		if (liked) {
			toggleBtn.classList.add("btn-danger");
			icon.setAttribute("class", "fas fa-heart");
		} else {
			toggleBtn.classList.add("btn-primary");
			icon.setAttribute("class", "fad fa-heart");
		}
	};

	if (isOwnProfile) {
		toggleBtn.classList.add("btn-secondary", "disabled");
		toggleBtn.setAttribute("aria-disabled", "true");
		countEl.textContent = count.toLocaleString();
		toggleBtn.addEventListener("click", (e) => e.preventDefault());
	} else if (!canToggle) {
		toggleBtn.classList.add("btn-secondary");
		toggleBtn.href = "https://polytoria.com/my/settings/kiln?tab=sync";
		icon.setAttribute("class", "fad fa-lock");
		countEl.textContent = count.toLocaleString();
		applyKilnDisclosureTitle(toggleBtn, showDisclosures, "Verify to like");
	} else {
		render();
		let busy = false;
		toggleBtn.addEventListener("click", async (e) => {
			e.preventDefault();
			if (busy) return;

			busy = true;
			toggleBtn.classList.add("disabled");
			icon.setAttribute("class", "fad fa-spinner fa-spin");

			const result = liked
				? await sendMessage("unlikeUser", {
						userId: selfUserId,
						targetUserId,
					})
				: await sendMessage("likeUser", { userId: selfUserId, targetUserId });

			if (result.ok) {
				liked = !liked;
				const fresh = await sendMessage("getLikeCount", targetUserId);
				count = fresh.ok
					? fresh.data.data.count
					: Math.max(0, count + (liked ? 1 : -1));
			}
			render();
			toggleBtn.classList.remove("disabled");
			busy = false;
		});
	}

	const friendsRow = card.querySelector(".mb-1:has(.fa-users)");
	if (friendsRow) friendsRow.insertAdjacentElement("afterend", row);
	else card.children[0].appendChild(row);

	sendMessage("registerBootstrapElements");
}

export async function userLabels(
	userId: number,
	inactiveDays: number,
	ogYear: number,
	showDisclosures: boolean,
) {
	const card = document.getElementById("user-stats-card");
	if (!card) return;

	const result = await sendMessage("checkUserActivity", {
		userIds: [userId],
		days: inactiveDays,
	});
	if (!result.ok) return;

	const info = result.data[String(userId)];
	if (!info) return;

	const OG_CUTOFF = `${ogYear + 1}-01-01`;
	const isInactive = !info.active;
	const isOG = !!(
		info.registeredAt && info.registeredAt.slice(0, 10) < OG_CUTOFF
	);

	if (!isInactive && !isOG) return;

	const cardBody = card.children[0];
	if (isInactive)
		cardBody.insertAdjacentHTML(
			"beforeend",
			`<span class="badge bg-secondary ms-1" data-bs-toggle="tooltip" data-bs-title="Hasn't been seen online in the last ${inactiveDays} days">Inactive</span>${kilnDisclosureBadgeHtml(showDisclosures)}`,
		);
	if (isOG)
		cardBody.insertAdjacentHTML(
			"beforeend",
			`<span class="badge bg-warning text-dark ms-1" data-bs-toggle="tooltip" data-bs-title="Joined during ${ogYear} or earlier">OG</span>${kilnDisclosureBadgeHtml(showDisclosures)}`,
		);

	sendMessage("registerBootstrapElements");
}

export async function displayId(
	userId: number,
	blocked: boolean = false,
	showDisclosures: boolean = false,
) {
	const card = !blocked
		? document.getElementById("user-stats-card")
		: document.querySelector(".card-body:has(.fa-ban)");
	if (!card) return;

	const row = document.createElement("div");
	row.classList.add("mb-1");
	row.innerHTML = `
    <b>
        <i class="fa fa-hashtag text-center d-inline-block" style="width:1.3em"></i>
        Player ID${kilnDisclosureBadgeHtml(showDisclosures)}
    </b>
    <span class="float-end">
        ${userId}
        <a href="#">
            <i class="fad fa-copy" style="margin-left: 5px;"></i>
        </a>
    </span>
    `;

	const copyBtn = row.getElementsByTagName("a")[0];
	copyBtn.addEventListener("click", (e) => {
		e.preventDefault();

		navigator.clipboard
			.writeText(String(userId))
			.then(() => {
				const icon: HTMLElement = copyBtn.children[0] as HTMLElement;
				copyBtn.classList.add("text-success");
				icon.setAttribute("class", "fa-duotone fa-circle-check");
				icon.style.marginLeft = "3px";

				setTimeout(() => {
					copyBtn.classList.remove("text-success");
					icon.setAttribute("class", "fad fa-copy");
					icon.style.marginLeft = "5px";
				}, 1500);
			})
			.catch(() => {
				alert("Failure to copy user ID to clipboard.");
			});
	});

	if (!blocked) {
		card.children[0].insertBefore(
			row,
			card.querySelector(".mb-1:has(.fa-calendar)")!,
		);
	} else {
		card.appendChild(row);
	}
}

function formatKilnDuration(linkedAt: string): string {
	const start = new Date(linkedAt);
	const now = new Date();

	let months =
		(now.getFullYear() - start.getFullYear()) * 12 +
		(now.getMonth() - start.getMonth());
	if (now.getDate() < start.getDate()) months--;

	if (months < 1) {
		const days = Math.max(
			1,
			Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)),
		);
		return `${days} day${days === 1 ? "" : "s"}`;
	}

	const years = Math.floor(months / 12);
	const remainingMonths = months % 12;

	if (years === 0)
		return `${remainingMonths} month${remainingMonths === 1 ? "" : "s"}`;
	if (remainingMonths === 0) return `${years} year${years === 1 ? "" : "s"}`;
	return `${years} year${years === 1 ? "" : "s"}, ${remainingMonths} month${remainingMonths === 1 ? "" : "s"}`;
}

export async function kilnRegistrationDate(
	userId: number,
	showDisclosures: boolean,
) {
	const card = document.getElementById("user-stats-card");
	if (!card) return;

	const result = await sendMessage("getKilnUsage", userId);
	if (!result.ok || !result.data.data.linkedAt) return;

	const linkedAt = result.data.data.linkedAt;
	const exactTimestamp = new Date(linkedAt).toLocaleString("en-US", {
		dateStyle: "long",
		timeStyle: "short",
	});

	const row = document.createElement("div");
	row.classList.add("mb-1");
	row.dataset.kiln = "kiln-user-for";
	row.innerHTML = `
    <b>
        <i class="fas fa-fire text-center d-inline-block" style="width:1.3em"></i>
        Kiln User For${kilnDisclosureBadgeHtml(showDisclosures)}
    </b>
    <span class="float-end" data-bs-toggle="tooltip" data-bs-title="${exactTimestamp}">
        ${formatKilnDuration(linkedAt)}
    </span>
    `;

	const localTimeRow = card.querySelector('[data-kiln="local-time"]');
	const activityBadge = card.querySelector(
		".badge.bg-secondary:not(b *), .badge.bg-warning:not(b *)",
	);
	if (localTimeRow) localTimeRow.insertAdjacentElement("afterend", row);
	else if (activityBadge)
		activityBadge.insertAdjacentElement("beforebegin", row);
	else card.children[0].appendChild(row);

	sendMessage("registerBootstrapElements");
}

export async function publicTimezone(userId: number, showDisclosures: boolean) {
	const card = document.getElementById("user-stats-card");
	if (!card) return;

	const result = await sendMessage("getUserTimezone", userId);
	if (!result.ok || !result.data.data.timezone) return;

	const timezone = result.data.data.timezone;
	const formatLocalTime = () =>
		new Date().toLocaleTimeString([], {
			hour: "numeric",
			minute: "2-digit",
			timeZone: timezone,
			timeZoneName: "short",
		});

	let initialTime: string;
	try {
		initialTime = formatLocalTime();
	} catch {
		return;
	}

	const row = document.createElement("div");
	row.classList.add("mb-1");
	row.dataset.kiln = "local-time";
	row.innerHTML = `
    <b>
        <i class="fas fa-clock text-center d-inline-block" style="width:1.3em"></i>
        Local Time${kilnDisclosureBadgeHtml(showDisclosures)}
    </b>
    <span class="float-end" data-bs-toggle="tooltip"></span>
    `;

	const timeEl = row.querySelector<HTMLElement>(".float-end")!;
	timeEl.setAttribute("data-bs-title", timezone.replaceAll("_", " "));
	timeEl.textContent = initialTime;

	const kilnUserRow = card.querySelector('[data-kiln="kiln-user-for"]');
	const activityBadge = card.querySelector(
		".badge.bg-secondary:not(b *), .badge.bg-warning:not(b *)",
	);
	if (kilnUserRow) kilnUserRow.insertAdjacentElement("beforebegin", row);
	else if (activityBadge)
		activityBadge.insertAdjacentElement("beforebegin", row);
	else card.children[0].appendChild(row);

	const scheduleTick = () => {
		setTimeout(
			() => {
				if (!row.isConnected) return;
				timeEl.textContent = formatLocalTime();
				scheduleTick();
			},
			60_000 - (Date.now() % 60_000),
		);
	};
	scheduleTick();

	sendMessage("registerBootstrapElements");
}

export async function editingStatus(userId: number, showDisclosures: boolean) {
	const result = await sendMessage("getUserEditingStatus", userId);
	if (!result.ok || !result.data.data.editing) return;

	const header = document.querySelector<HTMLElement>(".user-right > .mb-2");
	if (!header || header.querySelector('[data-kiln="editing-status"]')) return;

	const status = document.createElement("p");
	status.classList.add("mb-0", "text-warning");
	status.dataset.kiln = "editing-status";
	status.innerHTML = `
		<i class="fad fa-hammer me-1"></i>
		Editing a world${kilnDisclosureBadgeHtml(showDisclosures)}
	`;

	const playing = header.querySelector(":scope > p");
	if (playing) playing.insertAdjacentElement("afterend", status);
	else header.appendChild(status);
}

export async function donationLink(
	selfUserId: number | null,
	userId: number,
	showDisclosures: boolean,
) {
	const card = document.getElementById("user-stats-card");
	if (!card) return;

	const result = await sendMessage("getUserDonation", userId);
	const url = result.ok ? result.data.data.url : null;
	if (!url && selfUserId !== userId) return;

	const row = document.createElement("div");
	row.classList.add("mb-1");
	row.dataset.kiln = "donation";
	row.innerHTML = `
    <b>
        <i class="fas fa-hand-holding-heart text-center d-inline-block" style="width:1.3em"></i>
        Donations${kilnDisclosureBadgeHtml(showDisclosures)}
    </b>
    <span class="float-end"></span>
    `;

	row
		.querySelector(".float-end")!
		.replaceChildren(createDonationLink(selfUserId, userId, url));

	const kilnUserRow = card.querySelector('[data-kiln="kiln-user-for"]');
	const localTimeRow = card.querySelector('[data-kiln="local-time"]');
	const activityBadge = card.querySelector(
		".badge.bg-secondary:not(b *), .badge.bg-warning:not(b *)",
	);
	if (kilnUserRow) kilnUserRow.insertAdjacentElement("afterend", row);
	else if (localTimeRow) localTimeRow.insertAdjacentElement("afterend", row);
	else if (activityBadge)
		activityBadge.insertAdjacentElement("beforebegin", row);
	else card.children[0].appendChild(row);
}

function addHeaderPronouns(pronouns: string): boolean {
	const heading = document.querySelector<HTMLElement>("h4.text-themeglow");
	const column = heading?.parentElement;
	if (!heading || !column) return false;

	column.querySelector('[data-kiln="header-pronouns"]')?.remove();

	const el = document.createElement("div");
	el.dataset.kiln = "header-pronouns";
	el.className = "text-muted user-select-none text-truncate";
	el.style.cssText =
		"position:absolute;right:0;bottom:calc(100% + .1em);font-size:.7em;line-height:1;pointer-events:none";
	el.textContent = pronouns;

	if (getComputedStyle(column).position === "static")
		column.style.position = "relative";
	column.appendChild(el);

	const align = () => {
		const name = heading.querySelector<HTMLElement>('[class^="userlink-"]');
		if (!name) return;
		const offset =
			name.getBoundingClientRect().left - column.getBoundingClientRect().left;
		el.style.left = `${offset}px`;
	};
	align();
	new ResizeObserver(align).observe(heading);
	return true;
}

export async function pronouns(
	selfUserId: number | null,
	userId: number,
	showDisclosures: boolean,
) {
	const card = document.getElementById("user-stats-card");
	if (!card) return;

	const result = await sendMessage("getUserPronouns", userId);
	let pronouns = result.ok ? result.data.data.pronouns : null;

	const isOwnProfile = selfUserId !== null && selfUserId === userId;
	if (!pronouns && !isOwnProfile) return;

	const headerFits = pronouns ? addHeaderPronouns(pronouns) : false;
	if (headerFits && !isOwnProfile) return;

	const row = document.createElement("div");
	row.classList.add("mb-1");
	row.dataset.kiln = "pronouns";
	row.innerHTML = `
    <b>
        <i class="fad fa-comment-dots text-center d-inline-block" style="width:1.3em"></i>
        Pronouns${kilnDisclosureBadgeHtml(showDisclosures)}
    </b>
    <span class="float-end"></span>
    `;

	const valueEl = row.querySelector<HTMLElement>(".float-end")!;
	const link = document.createElement("a");
	link.href = "#";

	const render = () => {
		if (pronouns) {
			link.textContent = pronouns;
			link.title = isOwnProfile ? "Click to change your pronouns" : "";
		} else {
			link.textContent = "[set pronouns]";
			link.title = "";
		}
	};

	if (isOwnProfile) {
		valueEl.appendChild(link);
		render();

		link.addEventListener("click", async (e) => {
			e.preventDefault();

			const session = await getApiSession(userId);
			if (session?.state !== "verified") {
				openVerificationModal();
				return;
			}

			const prompt = await sendMessage("showPronounsPrompt", {
				currentPronouns: pronouns,
			});
			if (!prompt.ok || prompt.data === null) return;

			const saved =
				prompt.data === ""
					? await sendMessage("clearUserPronouns", userId)
					: await sendMessage("setUserPronouns", {
							userId,
							pronouns: prompt.data,
						});
			if (!saved.ok) return;

			pronouns = prompt.data === "" ? null : prompt.data;
			render();
			document.querySelector('[data-kiln="header-pronouns"]')?.remove();
			if (pronouns) addHeaderPronouns(pronouns);
		});
	} else {
		valueEl.textContent = pronouns;
	}

	const kilnUserRow = card.querySelector('[data-kiln="kiln-user-for"]');
	const localTimeRow = card.querySelector('[data-kiln="local-time"]');
	const donationRow = card.querySelector('[data-kiln="donation"]');
	const activityBadge = card.querySelector(
		".badge.bg-secondary:not(b *), .badge.bg-warning:not(b *)",
	);
	if (donationRow) donationRow.insertAdjacentElement("afterend", row);
	else if (localTimeRow) localTimeRow.insertAdjacentElement("afterend", row);
	else if (kilnUserRow) kilnUserRow.insertAdjacentElement("afterend", row);
	else if (activityBadge)
		activityBadge.insertAdjacentElement("beforebegin", row);
	else card.children[0].appendChild(row);

	sendMessage("registerBootstrapElements");
}

export async function outfitCost(
	userId: number,
	includeIRLRevenue: boolean,
	irlCurrency: CurrencyCode,
	showDisclosures: boolean,
) {
	const calculateBtn = document.createElement("small");
	calculateBtn.classList.add("fw-normal");
	calculateBtn.style.letterSpacing = "0px";
	applyKilnDisclosureTitle(
		calculateBtn,
		showDisclosures,
		"Avatar cost calculator",
	);

	const calculate = async () => {
		const outfit = {
			cost: 0,
			collectibles: 0,
			offsale: 0,
			timed: 0,
		};

		// TODO: Look into making a cache function that can check to see if the current state on the page is identical to what the cached version is, to reduce on wasted requests
		const avatarResult = await sendMessage("getUserAvatar", userId);
		if (!avatarResult.ok) {
			calculateBtn.innerHTML =
				'<span class="text-secondary">Outfit cost unavailable, please try again later</span>';
			throw new Error(
				"[Kiln] API is disabled, cancelling avatar cost loading..",
			);
		}
		const avatar = avatarResult.data;

		if (avatar.isDefault) {
			calculateBtn.innerHTML =
				'<span class="text-secondary">Default character</span>';
			console.warn(
				"[Kiln] User has default avatar, cancelling avatar cost loading..",
			);
			return;
		}

		for (const asset of avatar.assets.filter(
			(asset) => asset.type != "profileTheme",
		)) {
			const itemResult = await sendMessage("getItem", asset.id);
			if (!itemResult.ok) continue;
			const item: Polytoria.ItemApi = itemResult.data;

			if (item.isLimited) {
				outfit.collectibles++;
				outfit.cost += item.averagePrice!;
			} else if (!item.price) {
				outfit.offsale++;
			} else if (item.onSaleUntil != null) {
				outfit.timed++;
			} else {
				outfit.cost += item.price!;
			}
		}

		// TODO: Look into why some items are being counted as offsale instead of timed, for now just temporarily group them together
		outfit.offsale += outfit.timed;
		outfit.timed = 0;

		calculateBtn.innerHTML = `<span class="text-success"><i class="pi pi-brick me-2"></i> ${outfit.collectibles > 0 ? "approx. " : ""}${outfit.cost.toLocaleString()} brick(s) ${includeIRLRevenue && outfit.cost > 0 ? `<span class="text-muted">OR ${await bricksToCurrency(outfit.cost, irlCurrency)}</span>` : ""}</span> <i class="fa-solid fa-circle-info" data-bs-toggle="tooltip" data-bs-title="${[outfit.collectibles ? `${outfit.collectibles} collectibles` : "", outfit.offsale ? `${outfit.offsale} offsale items` : ""].filter(Boolean).join(", ")}; profile themes excluded"></i>`;
		sendMessage("registerBootstrapElements");
	};

	const config = await getConfig();
	if (config.apiAvailability.public) {
		calculateBtn.innerHTML =
			'<a class="text-decoration-underline text-success" style="text-decoration-color: rgb(15, 132, 79) !important;">$ calculate avatar cost</a>';
		calculateBtn.children[0].addEventListener("click", () => {
			calculateBtn.innerHTML =
				'<span class="text-secondary"><i class="fas fa-spinner fa-spin me-2"></i>Calculating...</span>';
			calculate().catch((error) => {
				calculateBtn.innerHTML =
					'<span class="text-secondary">Outfit cost unavailable, please try again later</span>';
				console.error(error);
			});
		});
	} else {
		calculateBtn.innerHTML =
			'<span class="text-secondary">Outfit cost unavailable, please try again later</span>';
		console.error(
			"[Kiln] API is disabled, outfit cost calculation is unavailable.",
		);
	}
	document
		.querySelector(".section-title:has(.fa-user-crown)")
		?.appendChild(calculateBtn);
}

// TODO: Make this just replace Historical Records section
export async function greatDivideStats(
	userId: number,
	showDisclosures: boolean,
) {
	const section = document.createElement("div");
	section.innerHTML = `
	<div class="d-grid mt-2 mb-4"></div>
	<h6 class="text-center section-title px-3 px-lg-0 fw-bold" style="background-clip:text;-webkit-background-clip:text;color:transparent;background-image: linear-gradient(90deg, #1ad05b, #68f);-webkit-text-fill-color: transparent;">
		<i class="fas fa-swords me-1 float-start"></i>
		THE DIVIDE
		<i class="fas fa-swords me-1 float-end"></i>
	</h6>
	<div class="card mcard mb-4" style="min-height: 226px; background-image: linear-gradient(rgba(0.7, 0.7, 0.7, 0.7), rgba(0.7, 0.7, 0.7, 0.7)), url('https://blog.polytoria.com/content/images/2024/06/TheGreatDivide.png'); background-size: cover; background-position: center; border-color: #000 !important;">
		<div class="card-body">
			<button class="btn btn-primary btn-sm w-100">Load Statistics</button>
		</div>
	</div>
	`;
	applyKilnDisclosureTitle(
		section.querySelector("h6")!,
		showDisclosures,
		"THE DIVIDE",
	);

	const card = section.getElementsByClassName("card")[0]! as HTMLDivElement;
	const cardBody = card.children[0] as HTMLDivElement;
	cardBody.innerHTML = `
	<small class="d-block text-center text-muted" style="font-size: 0.8rem;">
		Loading...
	</small>
	<lottie-player id="avatar-loading" src="https://cdn.polytoria.com/static/images/lottie/poly-brick-loading.2b51aa85.json" background="transparent" speed="1" style="width: 20%;height: auto;margin: -16px auto 50px;margin-top: 0px;" loop="" autoplay=""></lottie-player>
	`;

	const statsResult = await sendMessage("getGreatDivideStats", userId);
	const stats = statsResult.ok
		? (statsResult.data as Extension.GreatDivideStatsApi)
		: null;

	if (!stats || "error" in stats) {
		card.classList.add("text-center", "py-5");
		card.innerHTML = `
		<h1 class="display-3"><i class="fa-solid fa-face-thinking"></i></h1>
		<h5> Not Drafted </h5>
		<p class="mb-0">This user didn't participate in The Great Divide.</p>
		`;

		throw new Error(
			"[Kiln] Could not retrieve user's Great Divide event statistics..",
		);
	}

	const kdrRaw = stats.kills / stats.deaths;
	const KDR = Number.isNaN(kdrRaw) ? "N/A" : kdrRaw.toFixed(2);
	const kdrClass =
		!Number.isNaN(kdrRaw) && kdrRaw > 1
			? "text-success"
			: !Number.isNaN(kdrRaw) && kdrRaw !== 0
				? "text-danger"
				: "";

	if (stats.team === "phantoms") {
		card.style.backgroundImage =
			'linear-gradient(rgba(0.7, 0.7, 0.7, 0.7), rgba(0.7, 0.7, 0.7, 0.7)), url("https://cdn.polytoria.com/assets/N3DH4x5a6iW7raaQ-3lwHpRHHpWShdXc.png")';
		card.style.border = "1.25px solid blue !important";
	} else {
		card.style.backgroundImage =
			'linear-gradient(rgba(0.7, 0.7, 0.7, 0.7), rgba(0.7, 0.7, 0.7, 0.7)), url("https://cdn.polytoria.com/assets/1HXpaoDLHJo2rrvwwxqJEDWvDZ6BgvSE.png")';
		card.style.border = "1.25px solid green !important";
	}

	const textClass = stats.team == "phantoms" ? "text-primary" : "text-success";

	cardBody.innerHTML = `
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-duotone fa-eye text-center d-inline-block" style="width:1.2em"></i>
			Last Round Seen
		</b>
		<span class="float-end">
			#${stats.lastRoundSeen.toLocaleString()} / 2,578
		</span>
	</div>
	<hr class="mb-3 mt-2">
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-duotone fa-swords text-center d-inline-block" style="width:1.2em"></i>
			Kills
		</b>
		<span class="float-end">
			${stats.kills.toLocaleString()}
		</span>
	</div>
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-duotone fa-skull text-center d-inline-block" style="width:1.2em"></i>
			Deaths
		</b>
		<span class="float-end">
			${stats.deaths.toLocaleString()}
		</span>
	</div>
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-solid fa-percent text-center d-inline-block" style="width:1.2em"></i>
			Kill Death Ratio
		</b>
		<span class="float-end ${kdrClass}">
			${KDR} <i class="fa-solid fa-circle-info" data-bs-toggle="tooltip" data-bs-title="KDR is a user's kills divided by the amount of times they have died. If their KDR is above 1, they are making a positive contribution. If their KDR is less than 1, that means they die more than they kill."></i>
		</span>
	</div>
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-duotone fa-hundred-points text-center d-inline-block" style="width:1.2em"></i>
			Points Scored
		</b>
		<span class="float-end">
			${stats.pointsScored.toLocaleString()}
		</span>
	</div>
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-solid fa-money-bill-wave text-center d-inline-block" style="width:1.2em"></i>
			Cash Earned
		</b>
		<span class="float-end">
			${stats.cashEarned.toLocaleString()}
		</span>
	</div>
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-duotone fa-flag text-center d-inline-block" style="width:1.2em"></i>
			Flags Captured
		</b>
		<span class="float-end">
			${stats.flagsCaptured.toLocaleString()} (${stats.flagsReturned.toLocaleString()} returned)
		</span>
	</div>
	<div>
		<b class="${textClass}">
			<i class="fa-solid fa-box-open text-center d-inline-block" style="width:1.2em"></i>
			Airdrops Collected
		</b>
		<span class="float-end">
			${stats.airdropsCollected.toLocaleString()}
		</span>
	</div>
	<hr class="mb-3 mt-2">
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-solid fa-chart-pyramid text-center d-inline-block" style="width:1.2em"></i>
			Monoliths Destroyed
		</b>
		<span class="float-end">
			${stats.obelisksDestroyed.toLocaleString()}
		</span>
	</div>
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-duotone fa-block-question text-center d-inline-block" style="width:1.2em"></i>
			Blocks Placed
		</b>
		<span class="float-end">
			${stats.blocksPlaced.toLocaleString()} (${stats.blocksDestroyed.toLocaleString()} destroyed)
		</span>
	</div>
	<div class="mb-1">
		<b class="${textClass}">
			<i class="fa-duotone fa-head-side-brain text-center d-inline-block" style="width:1.2em"></i>
			Headshots
		</b>
		<span class="float-end">
			${stats.headshots.toLocaleString()}
		</span>
	</div>
	`;

	document.getElementsByClassName("user-right")[0].appendChild(section);
	sendMessage("registerBootstrapElements");
}

export async function basicBlockedInfo(
	userId: number,
	showDisclosures: boolean,
) {
	const formatDate = (dateStr: string) => {
		const d = new Date(dateStr);
		return `${
			[
				"January",
				"February",
				"March",
				"April",
				"May",
				"June",
				"July",
				"August",
				"September",
				"October",
				"November",
				"December",
			][d.getMonth()]
		} ${d.getDate()}, ${d.getFullYear()}`;
	};

	const card = document.querySelector(".card-body:has(.fa-ban)")!;
	const userResult = await sendMessage("getUser", userId);
	if (!userResult.ok) return;
	const { registeredAt } = userResult.data;

	const creationDateRow = document.createElement("div");
	creationDateRow.classList.add("mb-1", "text-start");
	creationDateRow.innerHTML = `
	<b><i class="fad fa-calendar text-center d-inline-block" style="width:1.2em"></i> Join date${kilnDisclosureBadgeHtml(showDisclosures)}</b>
	<span class="float-end">
		${formatDate(registeredAt)}
	</span>
	`;

	card.appendChild(creationDateRow);
}

export async function avatarVersions(userId: number, showDisclosures: boolean) {
	const profileVersions = await sendMessage("getProfileVersions", userId);
	if (!profileVersions.ok) return;

	const seen = new Set<string>();
	const avatars = profileVersions.data.profileStates.filter((state) => {
		if (
			state.avatarUrl == "https://images.polytrack.top/Broken.webp" ||
			new URL(state.avatarUrl).host == "cdn.polytoria.com" ||
			seen.has(state.avatarUrl)
		)
			return false;
		seen.add(state.avatarUrl);
		return true;
	});

	const dropdown = document.createElement("div");
	dropdown.classList.add("dropdown");

	const toggle = document.createElement("button");
	toggle.type = "button";
	toggle.classList.add("btn", "btn-primary", "btn-sm", "dropdown-toggle");
	toggle.setAttribute("data-bs-toggle", "dropdown");
	toggle.setAttribute("aria-expanded", "false");
	Object.assign(toggle.style, {
		position: "absolute",
		top: "-37px",
		width: "80%",
	});
	toggle.textContent = "Avatar Versions";
	applyKilnDisclosureTitle(toggle, showDisclosures, "Avatar Versions");

	const menu = document.createElement("ul");
	menu.classList.add("dropdown-menu");
	Object.assign(menu.style, {
		maxHeight: "250px",
		overflowY: "auto",
	});

	const render = document.getElementById("avatar2dImg")! as HTMLImageElement;
	const originalSrc = render.src;
	const toggleBtn = document.getElementById(
		"avatarToggleBtn",
	) as HTMLButtonElement | null;

	const set3dEnabled = (enabled: boolean) => {
		if (!toggleBtn) return;
		toggleBtn.disabled = !enabled;
		toggleBtn.classList.toggle("disabled", !enabled);
		toggleBtn.setAttribute("aria-disabled", String(!enabled));
	};

	const show2d = () => {
		if (render.style.display == "none" && toggleBtn) {
			toggleBtn.disabled = false;
			toggleBtn.click();
		}
	};

	const currentLi = document.createElement("li");
	const currentBtn = document.createElement("button");
	currentBtn.type = "button";
	currentBtn.classList.add("dropdown-item");
	currentBtn.innerHTML = `<span class="badge bg-secondary">current</span> Current`;
	currentBtn.addEventListener("click", () => {
		set3dEnabled(true);
		show2d();
		render.src = originalSrc;
	});
	currentLi.appendChild(currentBtn);
	menu.appendChild(currentLi);

	for (const avatar of avatars) {
		const date = new Date(avatar.createdAt);

		const li = document.createElement("li");

		const btn = document.createElement("button");
		btn.type = "button";
		btn.classList.add("dropdown-item");
		btn.textContent = date.toLocaleString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
			hour: "numeric",
			minute: "2-digit",
		});
		btn.addEventListener("click", () => {
			show2d();
			render.src = avatar.avatarUrl;
			set3dEnabled(false);
		});

		if (date < new Date("2026-02-13")) {
			btn.innerHTML = `<span class="badge bg-danger">v1</span> ${btn.innerHTML}`;
		} else if (date < new Date("2026-03-09")) {
			btn.innerHTML = `<span class="badge bg-warning">v1.5</span> ${btn.innerHTML}`;
		} else {
			btn.innerHTML = `<span class="badge bg-primary">v2</span> ${btn.innerHTML}`;
		}

		li.appendChild(btn);
		menu.appendChild(li);
	}

	dropdown.appendChild(toggle);
	dropdown.appendChild(menu);

	render.parentElement!.appendChild(dropdown);

	sendMessage("registerBootstrapElements");
}

const CREATIONS_QUERY_PARAM = "kiln-creations";
const FORUM_POSTS_QUERY_PARAM = "kiln-forum-posts";

function getProfileContainer(): HTMLElement | null {
	const anchor = document.getElementsByClassName("user-right")[0];
	return anchor?.closest<HTMLElement>(".container") ?? null;
}

function getProfileUsername(): string {
	const el = document.querySelector<HTMLElement>(
		'.text-themeglow [class^="userlink-"]',
	);
	return el?.innerText.trim() ?? "";
}

function getProfileThemeStyle(): HTMLStyleElement | null {
	let wrapper = document.querySelector<HTMLElement>(
		'div[style*="min-height: 60vh"]',
	);
	if (!wrapper) {
		wrapper =
			Array.from(document.getElementsByTagName("div")).find(
				(div) => div.style.minHeight === "60vh",
			) ?? null;
	}
	return wrapper?.querySelector("style") ?? null;
}

function getStickyNavbar(): HTMLElement | null {
	return document.querySelector<HTMLElement>(
		".navbar.navbar-expand-lg.navbar-light.bg-navbar.nav-topbar",
	);
}

function disableNavbarBlur(navbar: HTMLElement) {
	const state = {
		backgroundColor: navbar.style.backgroundColor,
		backdropFilter: navbar.style.backdropFilter,
		webkitBackdropFilter: navbar.style.getPropertyValue(
			"-webkit-backdrop-filter",
		),
	};

	navbar.style.backgroundColor = "";
	navbar.style.backdropFilter = "";
	navbar.style.removeProperty("-webkit-backdrop-filter");

	return () => {
		navbar.style.backgroundColor = state.backgroundColor;
		navbar.style.backdropFilter = state.backdropFilter;
		if (state.webkitBackdropFilter) {
			navbar.style.setProperty(
				"-webkit-backdrop-filter",
				state.webkitBackdropFilter,
			);
		}
	};
}

async function enableKilnTheme(): Promise<boolean> {
	const alreadyActive = !!document.getElementById("kiln-custom-theme");
	if (getPreviewThemeId() !== null) return alreadyActive;

	const values = await preferences.getPreferences();
	if (!values.enabled.includes("themeCreator")) return alreadyActive;

	const activeId = values.config.themeCreator.activeThemeId || "default";
	if (activeId === "default") return alreadyActive;

	if (activeId in THEME_PRESETS) {
		applyKilnTheme(THEME_PRESETS[activeId]);
	} else {
		const saved = await _savedThemes.getValue();
		const theme = saved.find((t) => t.id === activeId);
		applyKilnTheme(theme ?? null);
	}

	return alreadyActive;
}

async function showCreationsPage(userId: number) {
	const ITEMS_PER_PAGE = 28;

	const container = getProfileContainer();
	if (!container || container.querySelector(".kiln-creations-page")) return;

	creationsPageOpen = true;
	releaseProfileThemeHold();
	clearProfileExtras();
	if (activeProfileTheme) {
		applyKilnTheme(null);
		clearNavbarFrost();
	}

	const originalTitle = document.title;
	const basePath = window.location.pathname;
	const username = getProfileUsername();

	const existingChildren = Array.from(container.children) as HTMLElement[];
	for (const child of existingChildren) child.style.display = "none";

	const profileThemeStyle = getProfileThemeStyle();
	if (profileThemeStyle) profileThemeStyle.disabled = true;
	const hadKilnTheme = await enableKilnTheme();

	const navbar = getStickyNavbar();
	const restoreNavbarBlur = navbar ? disableNavbarBlur(navbar) : null;

	const kilnBadge = document.createElement("span");
	kilnBadge.classList.add("badge", "bg-warning", "mb-2");
	kilnBadge.textContent = "Kiln";
	container.prepend(kilnBadge);

	const page = document.createElement("div");
	page.className = "kiln-creations-page px-3 px-lg-0";
	page.innerHTML = `
		<nav aria-label="breadcrumb">
			<ol class="breadcrumb">
				<li class="breadcrumb-item"><a class="text-muted" href="/users">People</a></li>
				<li class="breadcrumb-item"><a class="text-muted" data-kiln="back-link"></a></li>
				<li class="breadcrumb-item active" aria-current="page"><span class="text-light">Creations</span></li>
			</ol>
		</nav>
		<div class="d-flex align-items-center justify-content-between">
			<h4 class="mb-0"></h4>
			<button type="button" class="btn btn-sm btn-outline-secondary" data-kiln="creations-back">
				<i class="fas fa-arrow-left me-1"></i>Back to Profile
			</button>
		</div>
	`;
	const backLink = page.querySelector<HTMLAnchorElement>(
		'[data-kiln="back-link"]',
	)!;
	backLink.href = basePath;
	backLink.textContent = username || "Profile";
	page.querySelector("h4")!.textContent = username
		? `${username}'s creations`
		: "Creations";
	kilnBadge.insertAdjacentElement("afterend", page);

	const hr = document.createElement("hr");
	hr.classList.add("mb-4");
	page.insertAdjacentElement("afterend", hr);

	const row = document.createElement("div");
	row.className = "row";
	row.innerHTML = `<div class="col-12 text-center py-4"><i class="fas fa-spinner fa-spin"></i></div>`;
	hr.insertAdjacentElement("afterend", row);

	const restore = () => {
		creationsPageOpen = false;
		window.history.pushState(null, "", basePath);
		document.title = originalTitle;
		kilnBadge.remove();
		page.remove();
		hr.remove();
		row.remove();
		for (const child of existingChildren) child.style.display = "";
		if (profileThemeStyle) profileThemeStyle.disabled = nativeThemeSuppressed;
		if (!profileThemeEditorOpen && activeProfileTheme)
			holdProfileTheme(activeProfileTheme);
		else if (!profileThemeEditorOpen && !hadKilnTheme) applyKilnTheme(null);
		restoreNavbarBlur?.();
		activeAudio.current?.pause();
	};

	backLink.addEventListener("click", (e) => {
		e.preventDefault();
		restore();
	});
	page
		.querySelector<HTMLButtonElement>('[data-kiln="creations-back"]')!
		.addEventListener("click", restore);

	document.title = username ? `${username}'s Creations` : "Creations";

	const activeAudio: { current: HTMLAudioElement | null } = { current: null };

	const assets = await fetchAllCreations((page) =>
		sendMessage("getUserCreations", { userId, page, limit: 100 }),
	);
	if (!assets) {
		row.innerHTML = `<p class="text-muted text-center py-3">Failed to load creations.</p>`;
		return;
	}

	if (assets.length === 0) {
		row.innerHTML = `<p class="text-muted text-center py-3">No creations found.</p>`;
		return;
	}

	renderCreationsBrowser(row, assets, activeAudio, ITEMS_PER_PAGE);
}

export async function creationsTab(userId: number, condensedTabBar: boolean) {
	const tabList = document.getElementById("user-info-tabs");
	if (!tabList) return;

	const navItem = document.createElement("li");
	navItem.classList.add("nav-item");
	navItem.setAttribute("role", "presentation");
	navItem.innerHTML = `
		<a class="nav-link" href="#!">
			<i class="fad fa-paint-brush me-1"></i> Creations
		</a>
	`;
	tabList.appendChild(navItem);
	if (condensedTabBar) condenseTabBar(tabList);

	navItem.querySelector("a")!.addEventListener("click", (e) => {
		e.preventDefault();
		window.history.pushState(
			null,
			"",
			`${window.location.pathname}?${CREATIONS_QUERY_PARAM}`,
		);
		showCreationsPage(userId);
	});

	if (new URLSearchParams(window.location.search).has(CREATIONS_QUERY_PARAM)) {
		await showCreationsPage(userId);
	}
}

async function showForumPostsPage(userId: number, showDisclosures: boolean) {
	const container = getProfileContainer();
	if (!container || container.querySelector(".kiln-forum-posts-page")) return;

	forumPostsPageOpen = true;
	releaseProfileThemeHold();
	clearProfileExtras();
	if (activeProfileTheme) {
		applyKilnTheme(null);
		clearNavbarFrost();
	}

	const originalTitle = document.title;
	const basePath = window.location.pathname;
	const username = getProfileUsername();

	const existingChildren = Array.from(container.children) as HTMLElement[];
	for (const child of existingChildren) child.style.display = "none";

	const profileThemeStyle = getProfileThemeStyle();
	if (profileThemeStyle) profileThemeStyle.disabled = true;
	const hadKilnTheme = await enableKilnTheme();

	const navbar = getStickyNavbar();
	const restoreNavbarBlur = navbar ? disableNavbarBlur(navbar) : null;

	const kilnBadge = document.createElement("span");
	kilnBadge.classList.add("badge", "bg-warning", "mb-2");
	kilnBadge.textContent = "Kiln";
	container.prepend(kilnBadge);

	const page = document.createElement("div");
	page.className = "kiln-forum-posts-page px-3 px-lg-0";
	page.innerHTML = `
		<nav aria-label="breadcrumb">
			<ol class="breadcrumb">
				<li class="breadcrumb-item"><a class="text-muted" href="/users">People</a></li>
				<li class="breadcrumb-item"><a class="text-muted" data-kiln="back-link"></a></li>
				<li class="breadcrumb-item active" aria-current="page"><span class="text-light">Forum Posts</span></li>
			</ol>
		</nav>
		<div class="d-flex align-items-center justify-content-between mb-3">
			<h4 class="mb-0"></h4>
			<div class="d-flex align-items-center gap-3">
				<div class="form-check mb-0">
					<input class="form-check-input" type="checkbox" id="kiln-forum-posts-replies" data-kiln="replies">
					<label class="form-check-label" for="kiln-forum-posts-replies">Include replies</label>
				</div>
				<select class="form-select form-select-sm w-auto" data-kiln="sort">
					<option value="newest">Newest to oldest</option>
					<option value="oldest">Oldest to newest</option>
				</select>
				<button type="button" class="btn btn-sm btn-outline-secondary" data-kiln="forum-posts-back">
					<i class="fas fa-arrow-left me-1"></i>Back to Profile
				</button>
			</div>
		</div>
		<div class="kiln-forum-results" data-kiln="results"></div>
		<button type="button" class="btn btn-outline-secondary w-75 mx-auto mt-3 mb-3 d-none" data-kiln="load-more">Load More</button>
	`;
	const backLink = page.querySelector<HTMLAnchorElement>(
		'[data-kiln="back-link"]',
	)!;
	backLink.href = basePath;
	backLink.textContent = username || "Profile";
	const title = page.querySelector("h4")!;
	title.textContent = username ? `${username}'s forum posts` : "Forum Posts";
	title.insertAdjacentHTML(
		"beforeend",
		kilnDisclosureBadgeHtml(showDisclosures),
	);
	kilnBadge.insertAdjacentElement("afterend", page);

	const hr = document.createElement("hr");
	hr.classList.add("mb-4");
	page.insertAdjacentElement("afterend", hr);

	const resultsContainer = page.querySelector<HTMLElement>(
		'[data-kiln="results"]',
	)!;
	const loadMoreButton = page.querySelector<HTMLButtonElement>(
		'[data-kiln="load-more"]',
	)!;
	const repliesCheckbox = page.querySelector<HTMLInputElement>(
		'[data-kiln="replies"]',
	)!;
	const sortSelect =
		page.querySelector<HTMLSelectElement>('[data-kiln="sort"]')!;

	const restore = () => {
		forumPostsPageOpen = false;
		window.history.pushState(null, "", basePath);
		document.title = originalTitle;
		kilnBadge.remove();
		page.remove();
		hr.remove();
		for (const child of existingChildren) child.style.display = "";
		if (profileThemeStyle) profileThemeStyle.disabled = nativeThemeSuppressed;
		if (!profileThemeEditorOpen && activeProfileTheme)
			holdProfileTheme(activeProfileTheme);
		else if (!profileThemeEditorOpen && !hadKilnTheme) applyKilnTheme(null);
		restoreNavbarBlur?.();
	};

	backLink.addEventListener("click", (e) => {
		e.preventDefault();
		restore();
	});
	page
		.querySelector<HTMLButtonElement>('[data-kiln="forum-posts-back"]')!
		.addEventListener("click", restore);

	document.title = username ? `${username}'s Forum Posts` : "Forum Posts";

	let nextPage: number | null = null;
	let requestId = 0;

	const loadPage = async (pageNumber: number) => {
		const id = ++requestId;
		const result = await sendMessage("getForumSearch", {
			page: pageNumber,
			search: "",
			sort: sortSelect.value,
			type: repliesCheckbox.checked ? "both" : "thread",
			authorIds: [userId],
			categoryIds: [],
			postedAfter: "",
			postedBefore: "",
		});
		if (id !== requestId) return;

		if (!result.ok) {
			if (pageNumber === 1) {
				resultsContainer.innerHTML = `<div class="alert alert-danger">Failed to load forum posts: ${escapeHtml(result.message)}</div>`;
			} else {
				setLoadMoreState(loadMoreButton, "error");
			}
			return;
		}

		if (pageNumber === 1) {
			resultsContainer.innerHTML =
				result.data.entries.length === 0
					? `<div class="text-center text-muted border border-secondary rounded p-2">This user hasn't posted anything yet.</div>`
					: "";
		}

		for (const entry of result.data.entries) {
			resultsContainer.appendChild(renderEntry(entry));
		}

		nextPage = result.data.nextPage;
		setLoadMoreState(loadMoreButton, nextPage === null ? "done" : "idle");
	};

	const runSearch = async () => {
		resultsContainer.innerHTML = `<div class="text-center text-muted p-4"><span class="spinner-border spinner-border-sm"></span> Loading forum posts...</div>`;
		setLoadMoreState(loadMoreButton, "hidden");
		await loadPage(1);
	};

	repliesCheckbox.addEventListener("change", runSearch);
	sortSelect.addEventListener("change", runSearch);

	loadMoreButton.addEventListener("click", async () => {
		if (nextPage === null) return;
		setLoadMoreState(loadMoreButton, "loading");
		await loadPage(nextPage);
	});

	await runSearch();
}

export async function userForumPosts(
	userId: number,
	showDisclosures: boolean,
	condensedTabBar: boolean,
) {
	const tabList = document.getElementById("user-info-tabs");
	if (!tabList) return;

	const navItem = document.createElement("li");
	navItem.classList.add("nav-item");
	navItem.setAttribute("role", "presentation");
	navItem.innerHTML = `
		<a class="nav-link" href="#!">
			<i class="fad fa-messages me-1"></i> Forum Posts
		</a>
	`;
	applyKilnDisclosureTitle(
		navItem.querySelector("a")!,
		showDisclosures,
		condensedTabBar ? "Forum Posts" : "Forum posts by this user",
	);
	tabList.appendChild(navItem);
	if (condensedTabBar) condenseTabBar(tabList);

	navItem.querySelector("a")!.addEventListener("click", (e) => {
		e.preventDefault();
		window.history.pushState(
			null,
			"",
			`${window.location.pathname}?${FORUM_POSTS_QUERY_PARAM}`,
		);
		showForumPostsPage(userId, showDisclosures);
	});

	if (
		new URLSearchParams(window.location.search).has(FORUM_POSTS_QUERY_PARAM)
	) {
		await showForumPostsPage(userId, showDisclosures);
	}
}

export async function userAliases(
	userId: number,
	aliases: Record<number, string>,
	showDisclosures: boolean,
) {
	const dropdown = document.getElementsByClassName(
		"dropdown-menu dropdown-menu-right",
	)[0];

	if (dropdown) {
		const setAliasItem = document.createElement("a");
		setAliasItem.classList = "dropdown-item text-primary";
		setAliasItem.href = "#";
		setAliasItem.innerHTML = `
    <i class="fa-duotone fa-book"></i>
	(Kiln) Set Alias
    `;
		dropdown.appendChild(setAliasItem);

		setAliasItem.addEventListener("click", async () => {
			sendMessage("changeUserAlias", {
				userId,
				currentAlias: aliases[userId],
			});
		});

		if (aliases[userId]) {
			const removeAliasItem = document.createElement("a");
			removeAliasItem.classList = "dropdown-item text-danger";
			removeAliasItem.href = "#";
			removeAliasItem.innerHTML = `
    <i class="fa-duotone fa-trash"></i>
	(Kiln) Remove Alias
    `;
			dropdown.appendChild(removeAliasItem);

			removeAliasItem.addEventListener("click", async (e) => {
				e.preventDefault();
				const stored = await _userAliases.getValue();
				delete stored[userId];
				await _userAliases.setValue(stored);
				window.location.reload();
			});
		}
	}

	if (aliases[userId]) {
		const username = document.querySelector(
			'.text-themeglow [class^="userlink-"]',
		) as HTMLSpanElement | null;
		if (!username) return;

		const usernameLower = username.innerText.trim().toLowerCase();

		const sectionTitles = document.getElementsByClassName("section-title");
		for (const title of sectionTitles) {
			for (const node of title.childNodes) {
				if (node.nodeType !== Node.TEXT_NODE) continue;

				const text = node.textContent ?? "";
				if (text.trim().toLowerCase().includes(usernameLower)) {
					node.textContent = text
						.toLowerCase()
						.replace(usernameLower, aliases[userId])
						.toUpperCase();
				}
			}
		}

		username.innerText = aliases[userId];
		applyKilnDisclosureTitle(
			username,
			showDisclosures,
			"Display name overridden by a Kiln alias",
		);
	}
}

export async function userNotes(userId: number, showDisclosures: boolean) {
	const tabList = document.getElementById("user-info-tabs");
	const tabContent = document.querySelector(
		"#user-menu-tabs-card .tab-content",
	);
	if (!tabList || !tabContent) return;

	const navItem = document.createElement("li");
	navItem.classList.add("nav-item");
	navItem.setAttribute("role", "presentation");
	navItem.innerHTML = `
		<a class="nav-link" href="#!" data-bs-toggle="tab" role="tab"
		   data-bs-target="#user-notes" aria-controls="user-notes" aria-selected="false" tabindex="-1">
			<i class="fad fa-sticky-note me-1"></i> Notes
		</a>
	`;
	applyKilnDisclosureTitle(
		navItem.querySelector("a")!,
		showDisclosures,
		"Private notes (only visible to you)",
	);
	tabList.appendChild(navItem);

	const pane = document.createElement("div");
	pane.id = "user-notes";
	pane.classList.add("tab-pane", "fade");
	pane.setAttribute("role", "tabpanel");

	const notes = await _userNotes.getValue();
	const savedNote = notes[userId] ?? "";

	pane.innerHTML = `<textarea class="form-control bg-dark mb-3" rows="8" placeholder="Write anything..."></textarea><small class="save-status text-muted"></small>`;
	tabContent.appendChild(pane);

	const textarea = pane.querySelector<HTMLTextAreaElement>("textarea")!;
	textarea.value = savedNote;
	const status = pane.querySelector<HTMLElement>(".save-status")!;
	let debounce: ReturnType<typeof setTimeout>;

	textarea.addEventListener("input", () => {
		clearTimeout(debounce);
		status.textContent = "Saving...";
		debounce = setTimeout(async () => {
			const current = await _userNotes.getValue();
			if (textarea.value) {
				current[userId] = textarea.value;
			} else {
				delete current[userId];
			}
			await _userNotes.setValue(current);
			status.textContent = "Saved";
			setTimeout(() => {
				status.textContent = "";
			}, 2000);
		}, 500);
	});
}

const OUTFITS_PER_PAGE = 8;

export async function publicAvatarOutfits(
	userId: number,
	showDisclosures: boolean,
	condensedTabBar: boolean,
) {
	const tabList = document.getElementById("user-info-tabs");
	const tabContent = document.querySelector(
		"#user-menu-tabs-card .tab-content",
	);
	if (!tabList || !tabContent) return;

	const navItem = document.createElement("li");
	navItem.classList.add("nav-item");
	navItem.setAttribute("role", "presentation");
	navItem.innerHTML = `
		<a class="nav-link" href="#!" data-bs-toggle="tab" role="tab"
		   data-bs-target="#user-outfits" aria-controls="user-outfits" aria-selected="false" tabindex="-1"
		   ${condensedTabBar ? 'aria-label="Outfits"' : ""}>
			<i class="fad fa-shirt${condensedTabBar ? "" : " me-1"}"></i>${condensedTabBar ? "" : " Outfits"}
		</a>
	`;
	applyKilnDisclosureTitle(
		navItem.querySelector("a")!,
		showDisclosures,
		condensedTabBar ? "Outfits" : "Outfits shared by this Kiln user",
	);
	tabList.appendChild(navItem);

	const pane = document.createElement("div");
	pane.id = "user-outfits";
	pane.classList.add("tab-pane", "fade");
	pane.setAttribute("role", "tabpanel");
	pane.innerHTML = `
		<div class="text-center text-muted p-4">
			<span class="spinner-border spinner-border-sm" role="status"></span> Loading outfits...
		</div>
	`;
	tabContent.appendChild(pane);

	const result = await sendMessage("getPublicOutfits", userId);
	if (!result.ok || result.data.data.length === 0) {
		pane.innerHTML = `<div class="text-center text-muted p-4">${
			result.ok
				? "This user hasn't shared their outfits with Kiln."
				: "Outfits are unavailable, please try again later."
		}</div>`;
		return;
	}

	const outfits = result.data.data;
	const totalPages = Math.ceil(outfits.length / OUTFITS_PER_PAGE);
	let page = 1;

	const grid = document.createElement("div");
	grid.classList.add("row", "g-3");

	const pager = document.createElement("div");
	pager.classList.add(
		"d-flex",
		"justify-content-center",
		"align-items-center",
		"gap-3",
		"mt-3",
	);
	const prevBtn = document.createElement("button");
	prevBtn.type = "button";
	prevBtn.classList.add("btn", "btn-sm", "btn-secondary");
	prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
	prevBtn.setAttribute("aria-label", "Previous page");
	const pageLabel = document.createElement("span");
	pageLabel.classList.add("text-muted", "small");
	const nextBtn = document.createElement("button");
	nextBtn.type = "button";
	nextBtn.classList.add("btn", "btn-sm", "btn-secondary");
	nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
	nextBtn.setAttribute("aria-label", "Next page");
	pager.append(prevBtn, pageLabel, nextBtn);

	const renderPage = () => {
		const start = (page - 1) * OUTFITS_PER_PAGE;
		grid.replaceChildren(
			...outfits.slice(start, start + OUTFITS_PER_PAGE).map((outfit) => {
				const col = document.createElement("div");
				col.classList.add("col-6", "col-md-3");

				const card = document.createElement("div");
				card.classList.add("card", "bg-dark", "h-100", "text-center");

				const img = document.createElement("img");
				img.classList.add("card-img-top");
				img.loading = "lazy";
				img.alt = outfit.name;
				img.src = outfit.thumbnail;

				const body = document.createElement("div");
				body.classList.add("card-body", "p-2");
				const name = document.createElement("div");
				name.classList.add("text-truncate", "fw-bold");
				name.textContent = outfit.name;
				name.title = outfit.name;
				body.appendChild(name);

				card.append(img, body);
				col.appendChild(card);
				return col;
			}),
		);

		pageLabel.textContent = `Page ${page} of ${totalPages}`;
		prevBtn.disabled = page <= 1;
		nextBtn.disabled = page >= totalPages;
	};

	prevBtn.addEventListener("click", () => {
		page--;
		renderPage();
	});
	nextBtn.addEventListener("click", () => {
		page++;
		renderPage();
	});

	renderPage();
	pane.replaceChildren(grid);
	if (totalPages > 1) pane.appendChild(pager);
}

export async function avatarPose(userId: number) {
	const result = await sendMessage("getAvatarPose", userId);
	if (!result.ok || !result.data.data) return;

	const image = document.getElementById("avatar2dImg");
	if (!(image instanceof HTMLImageElement)) return;
	const officialSrc = image.src;
	const posed = new Image();
	posed.onload = () => {
		if (image.src !== officialSrc) return;
		image.src = posed.src;
		if (image.style.display === "none")
			document.getElementById("avatarToggleBtn")?.click();
	};
	posed.src = result.data.data.url;
}

export async function avatarMeshDownloader(userId: number) {
	const { AvatarRenderer } = await import("@kiln/avatar");

	const dropdown = document.getElementsByClassName(
		"dropdown-menu dropdown-menu-right",
	)[0];
	if (!dropdown) return;

	const downloadAvatarMesh = async () => {
		const avatarResult = await sendMessage("getUserAvatar", userId);
		if (!avatarResult.ok) return;
		const { colors, assets } = avatarResult.data;

		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 1;
		const renderer = new AvatarRenderer(canvas);

		await renderer.load({
			useCharacter: false,
			headColor: `#${colors.head}`,
			torsoColor: `#${colors.torso}`,
			leftArmColor: `#${colors.leftArm}`,
			rightArmColor: `#${colors.rightArm}`,
			leftLegColor: `#${colors.leftLeg}`,
			rightLegColor: `#${colors.rightLeg}`,
			face: assets.find((a) => a.type === "face")?.path,
			clothing: assets
				.filter((a) => a.type === "clothing" && a.path.endsWith(".png"))
				.map((a) => a.path)
				.reverse(),
			body: assets.find((a) => a.type === "body")?.path,
			tool: assets.find((a) => a.type === "tool")?.path,
			items: assets.filter((a) => a.type === "hat").map((a) => a.path),
		});

		const glb = await renderer.exportGLB(await _glbExportAnimations.getValue());
		renderer.dispose();

		const a = Object.assign(document.createElement("a"), {
			href: URL.createObjectURL(new Blob([glb], { type: "model/gltf-binary" })),
			download: `polytoria-avatar-${userId}.glb`,
		});
		a.click();
		URL.revokeObjectURL(a.href);
	};

	const downloadItem = document.createElement("a");
	downloadItem.classList.add("dropdown-item", "text-primary");
	downloadItem.href = "#";
	downloadItem.innerHTML = `
    <i class="fa-duotone fa-cube"></i>
	(Kiln) Download Avatar Mesh
    `;
	dropdown.appendChild(downloadItem);

	downloadItem.addEventListener("click", async (e) => {
		e.preventDefault();
		downloadItem.classList.remove("text-primary");
		downloadItem.innerHTML = `
        <i class="fa-duotone fa-spinner fa-spin"></i>
		(Kiln) Downloading...
        `;
		await downloadAvatarMesh();
		downloadItem.innerHTML = `
        <i class="fa-duotone fa-cube"></i>
		(Kiln) Download Avatar Mesh
        `;
		downloadItem.classList.add("text-primary");
	});
}

export async function rankingPositions(
	userId: number,
	showDisclosures: boolean,
) {
	const chartResults = await sendMessage("getUserCharts", userId);
	const charts = chartResults.ok
		? (chartResults.data as PolyTrack.UserChartsApi)
		: null;

	if (!charts) return;

	const rows: [string, string, string | undefined][] = [
		[
			"fa-duotone fa-coin",
			"Networth",
			charts.data.networth?.filter((x) => x._field == "rank").at(-1)?._value,
		],
		[
			"fa-duotone fa-eye",
			"Profile Views",
			charts.data.profileviews?.filter((x) => x._field == "rank").at(-1)
				?._value,
		],
		[
			"fa-duotone fa-flag-checkered",
			"Visits",
			charts.data.visits?.filter((x) => x._field == "rank").at(-1)?._value,
		],
		[
			"fa-duotone fa-messages",
			"Forum Posts",
			charts.data.forumposts?.filter((x) => x._field == "rank").at(-1)?._value,
		],
		[
			"fa-duotone fa-tag",
			"Sales",
			charts.data.sales?.filter((x) => x._field == "rank").at(-1)?._value,
		],
		[
			"fa-duotone fa-star",
			"XP",
			charts.data.xp?.filter((x) => x._field == "rank").at(-1)?._value,
		],
	];

	const hasData = rows.some(([, , value]) => value != null);
	if (!hasData) return;

	const section = document.createElement("div");
	section.innerHTML = `
	<h6 class="section-title px-3 px-lg-0 mt-4">
		<i class="fas fa-ranking-star me-1"></i> Ranking Positions${kilnDisclosureBadgeHtml(showDisclosures)}
	</h6>
	<div class="card mcard card-themed mb-4">
		<div class="card-body">
			${rows
				.filter(([, , value]) => value != null)
				.map(
					([icon, label, value]) => `
				<div class="mb-1">
					<b><i class="${icon}" class="me-1" style="width:1em;text-align:center"></i> ${label}</b>
					<span class="float-end">#${value}</span>
				</div>`,
				)
				.join("")}
		</div>
	</div>
	`;

	document.getElementsByClassName("user-right")[0].appendChild(section);
	sendMessage("registerBootstrapElements");
}

const PROFILE_THEME_QUERY_PARAM = "kiln-profile-theme";

type PublicProfileTheme = NonNullable<Extension.ProfileThemeApi["data"]>;

export type ProfileThemePreferences = {
	viewOthers?: boolean;
	hideInaccessible?: boolean;
	simpleMode?: boolean;
	audio?: boolean;
	customCss?: boolean;
	effects?: boolean;
	animated?: boolean;
	ambient?: boolean;
	pointer?: boolean;
	layout?: boolean;
	banner?: boolean;
	stickers?: boolean;
	notes?: boolean;
	videos?: boolean;
	music?: boolean;
	cards?: boolean;
	backdrop?: boolean;
};

let nativeThemeSuppressed = false;
let activeProfileTheme: PublicProfileTheme | null = null;
let profileThemeEditorOpen = false;
let creationsPageOpen = false;
let messagingExpanded = false;
let officialThemeUserId: number | null = null;
let forumPostsPageOpen = false;

const NAVBAR_FROST_STYLE_ID = "kiln-profile-navbar-frost";
const NAVBAR_FROST_ALPHA_THRESHOLD = 0.85;
const NAVBAR_FROST_ALPHA = 0.92;
const NAVBAR_FROST_FALLBACK: [number, number, number] = [37, 37, 37];

function clearNavbarFrost() {
	document.getElementById(NAVBAR_FROST_STYLE_ID)?.remove();
}

function syncNavbarFrost() {
	clearNavbarFrost();

	const navbars = Array.from(
		document.querySelectorAll<HTMLElement>(
			".navbar.nav-topbar, .navbar.nav-secondary",
		),
	).filter((el) => el.style.position === "sticky");

	const rules: string[] = [];
	for (const el of navbars) {
		const match = getComputedStyle(el).backgroundColor.match(
			/rgba?\(\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\s*\)/,
		);
		if (!match) continue;

		const alpha = match[4] === undefined ? 1 : parseFloat(match[4]);
		if (alpha >= NAVBAR_FROST_ALPHA_THRESHOLD) continue;

		const [r, g, b] =
			alpha === 0 && match[1] === "0" && match[2] === "0" && match[3] === "0"
				? NAVBAR_FROST_FALLBACK
				: [match[1], match[2], match[3]];
		const selector = el.classList.contains("nav-topbar")
			? ".navbar.nav-topbar"
			: ".navbar.nav-secondary";
		rules.push(
			`${selector} { background-color: rgba(${r}, ${g}, ${b}, ${NAVBAR_FROST_ALPHA}) !important; backdrop-filter: blur(18px) !important; -webkit-backdrop-filter: blur(8px) !important; }`,
		);
	}

	if (rules.length === 0) return;
	const style = document.createElement("style");
	style.id = NAVBAR_FROST_STYLE_ID;
	style.textContent = rules.join("\n");
	document.head.appendChild(style);
}

function suppressNativeProfileTheme(suppress: boolean) {
	nativeThemeSuppressed = suppress;
	const style = getProfileThemeStyle();
	if (style) style.disabled = suppress;
}

function applyProfileTheme(theme: PublicProfileTheme) {
	suppressNativeProfileTheme(true);
	applyKilnTheme({
		accentColor: theme.accentColor,
		navbarColor: theme.navbarColor,
		fontFamily: theme.fontFamily ?? undefined,
		customCss: theme.customCss ?? undefined,
		backgroundImage: theme.backgroundImage ?? undefined,
		backgroundOverlayColor: theme.backgroundOverlayColor ?? undefined,
		backgroundOverlayOpacity: theme.backgroundOverlayOpacity ?? undefined,
		effects: theme.effects ?? undefined,
		navbarIconColor: theme.navbarIconColor ?? undefined,
		cursorUrl: theme.cursorUrl ?? undefined,
		colorTokens: theme.colorTokens ?? undefined,
	});
	document
		.getElementById("kiln-custom-theme")
		?.setAttribute("data-kiln-profile-theme", "1");
	applyProfileExtras(extrasFromTheme(theme));
	syncNavbarFrost();
}

let profileThemeHold: MutationObserver | null = null;

function releaseProfileThemeHold() {
	profileThemeHold?.disconnect();
	profileThemeHold = null;
}

const AUDIO_EFFECT_TYPES = new Set(["clicking-sound", "background-music"]);

function simplifyProfileTheme(theme: PublicProfileTheme): PublicProfileTheme {
	const colors = simplifyThemeColors(theme);
	return {
		...theme,
		...colors,
		customCss: undefined,
		effects: undefined,
		backgroundImage: undefined,
		backgroundOverlayColor: undefined,
		backgroundOverlayOpacity: undefined,
		cursorUrl: undefined,
		colorTokens: undefined,
		ambient: undefined,
		pointerEffects: undefined,
		cardStyle: undefined,
		layout: undefined,
		banner: undefined,
		stickers: undefined,
		notes: undefined,
		videos: undefined,
		music: undefined,
		avatarBackdrop: undefined,
		usernameStyle: theme.usernameStyle?.animated
			? { ...theme.usernameStyle, animated: false }
			: theme.usernameStyle,
	} as PublicProfileTheme;
}

function withThemePreferences(
	theme: PublicProfileTheme,
	prefs: ProfileThemePreferences,
): PublicProfileTheme {
	if (prefs.simpleMode) return simplifyProfileTheme(theme);
	return {
		...theme,
		customCss: prefs.customCss === false ? undefined : theme.customCss,
		effects:
			theme.effects?.filter((effect) =>
				AUDIO_EFFECT_TYPES.has(effect.type)
					? prefs.audio !== false
					: prefs.effects !== false,
			) ?? theme.effects,
		usernameStyle:
			prefs.animated === false && theme.usernameStyle?.animated
				? { ...theme.usernameStyle, animated: false }
				: theme.usernameStyle,
		ambient: prefs.ambient === false ? undefined : theme.ambient,
		pointerEffects: prefs.pointer === false ? undefined : theme.pointerEffects,
		layout: prefs.layout === false ? undefined : theme.layout,
		banner: prefs.banner === false ? undefined : theme.banner,
		stickers: prefs.stickers === false ? undefined : theme.stickers,
		notes: prefs.notes === false ? undefined : theme.notes,
		videos: prefs.videos === false ? undefined : theme.videos,
		music: prefs.music === false ? undefined : theme.music,
		cardStyle: prefs.cards === false ? undefined : theme.cardStyle,
		avatarBackdrop: prefs.backdrop === false ? undefined : theme.avatarBackdrop,
	};
}

function preferencesForTarget(
	prefs: ProfileThemePreferences,
	isOwnProfile: boolean,
): ProfileThemePreferences {
	return isOwnProfile ? { audio: prefs.audio } : prefs;
}

function holdProfileTheme(theme: PublicProfileTheme) {
	activeProfileTheme = theme;
	if (messagingExpanded) return;
	applyProfileTheme(theme);

	releaseProfileThemeHold();
	profileThemeHold = new MutationObserver(() => {
		if (profileThemeEditorOpen) return;
		const style = document.getElementById("kiln-custom-theme");
		if (style?.getAttribute("data-kiln-profile-theme") === "1") return;
		applyProfileTheme(theme);
	});
	profileThemeHold.observe(document.head, { childList: true });
}

async function fetchProfileTheme(
	userId: number,
): Promise<PublicProfileTheme | null> {
	const result = await sendMessage("getProfileTheme", userId).catch(() => null);
	return result?.ok ? (result.data.data ?? null) : null;
}

function showReportThemeModal(userId: number) {
	const modal = createModal();
	modal.innerHTML = `
		<div class="d-flex justify-content-between align-items-center mb-3">
			<h5 class="mb-0 fw-bold">Report Profile Theme</h5>
			<button class="btn-close" data-kiln="close" aria-label="Close"></button>
		</div>
		<p class="text-muted small">Tell us what's wrong with this profile's theme.</p>
		<textarea class="form-control mb-2" rows="4" maxlength="500" placeholder="Reason…"></textarea>
		<div class="small mb-2" data-kiln="status"></div>
		<div class="d-flex gap-2 justify-content-end">
			<button class="btn btn-sm btn-secondary" data-kiln="cancel">Cancel</button>
			<button class="btn btn-sm btn-danger" data-kiln="submit">
				<i class="fas fa-flag me-1"></i>Report
			</button>
		</div>
	`;

	const textarea = modal.querySelector("textarea")!;
	const status = modal.querySelector<HTMLElement>('[data-kiln="status"]')!;
	const submit = modal.querySelector<HTMLButtonElement>(
		'[data-kiln="submit"]',
	)!;

	for (const selector of ['[data-kiln="close"]', '[data-kiln="cancel"]']) {
		modal
			.querySelector(selector)!
			.addEventListener("click", () => modal.close());
	}

	submit.addEventListener("click", async () => {
		const reason = textarea.value.trim();
		if (!reason) {
			status.innerHTML =
				'<span class="text-danger">Please add a reason.</span>';
			return;
		}
		submit.disabled = true;
		const result = await sendMessage("reportProfileTheme", { userId, reason });
		submit.disabled = false;
		if (!result.ok) {
			status.innerHTML =
				'<span class="text-danger">Failed to send the report. Try again later.</span>';
			return;
		}
		status.innerHTML =
			'<span class="text-success">Your report has been submitted, thank you!</span>';
		setTimeout(() => modal.close(), 1200);
	});

	modal.showModal();
}

function addProfileThemeButton(
	openEditor: () => void,
	showDisclosures: boolean,
) {
	if (document.getElementById("kiln-profile-theme-btn")) return;

	const customizeBtn = document.querySelector(
		'a[href="/my/settings/theme"]',
	) as HTMLAnchorElement | null;
	const anchor =
		customizeBtn?.closest(".row") ??
		document.getElementById("user-avatar-card");
	if (!anchor) return;

	const wrapper = document.createElement("div");
	wrapper.className = "d-grid mt-2";
	wrapper.innerHTML = `
		<button type="button" class="btn btn-outline-primary btn-outline-themed" id="kiln-profile-theme-btn">
			<i class="fad fa-palette me-1"></i>
			Edit Profile Theme${kilnDisclosureBadgeHtml(showDisclosures)}
		</button>
	`;
	wrapper
		.querySelector("button")!
		.addEventListener("click", () => openEditor());
	anchor.insertAdjacentElement("afterend", wrapper);
}

export async function customProfileThemes(
	selfUserId: number | null,
	targetUserId: number,
	showDisclosures: boolean,
	prefs: ProfileThemePreferences,
) {
	const isOwnProfile = selfUserId !== null && selfUserId === targetUserId;
	const viewOthers = prefs.viewOthers !== false;
	const targetPrefs = preferencesForTarget(prefs, isOwnProfile);

	if (isOwnProfile && !import.meta.env.LITE) {
		const restore = async () => {
			profileThemeEditorOpen = false;
			const fresh = await fetchProfileTheme(targetUserId);
			if (fresh) {
				const preferredFresh = withThemePreferences(fresh, targetPrefs);
				if (creationsPageOpen || forumPostsPageOpen) {
					activeProfileTheme = preferredFresh;
				} else {
					holdProfileTheme(preferredFresh);
				}
				return;
			}
			activeProfileTheme = null;
			clearProfileExtras();
			suppressNativeProfileTheme(false);
			applyKilnTheme(null);
			await enableKilnTheme();
		};

		const openEditor = () => {
			profileThemeEditorOpen = true;
			removeOfficialProfileTheme();
			releaseProfileThemeHold();
			suppressNativeProfileTheme(true);
			window.history.replaceState(
				null,
				"",
				`${window.location.pathname}?${PROFILE_THEME_QUERY_PARAM}`,
			);
			openProfileThemeEditor({
				userId: selfUserId,
				onRestore: restore,
				onPreview: syncNavbarFrost,
			});
		};

		addProfileThemeButton(openEditor, showDisclosures);

		if (
			new URLSearchParams(window.location.search).has(PROFILE_THEME_QUERY_PARAM)
		) {
			openEditor();
		}
	}

	if (!isOwnProfile && !viewOthers) return;

	const theme = await fetchProfileTheme(targetUserId);
	if (!theme) return;
	if (!isOwnProfile && prefs.hideInaccessible !== false && theme.inaccessible)
		return;

	const config = await getConfig().catch(() => null);
	if (config) setProfileMediaLimits(config.limits);

	const preferredTheme = withThemePreferences(theme, targetPrefs);
	if (profileThemeEditorOpen || creationsPageOpen || forumPostsPageOpen) {
		activeProfileTheme = preferredTheme;
	} else {
		holdProfileTheme(preferredTheme);
	}
	if (!isOwnProfile) addReportThemeItem(targetUserId);

	if (!isOwnProfile) {
		if (getFlag(config?.flags, "features.customProfileThemes.useThisTheme"))
			addUseThisThemeItem(targetUserId, theme);
	}
}

function suspendThemesForMessaging() {
	releaseProfileThemeHold();
	removeOfficialProfileTheme();
	clearProfileExtras();
	if (activeProfileTheme) {
		applyKilnTheme(null);
		clearNavbarFrost();
	}
	const nativeStyle = getProfileThemeStyle();
	if (nativeStyle) nativeStyle.disabled = true;
	void enableKilnTheme();
}

function resumeThemesAfterMessaging() {
	const nativeStyle = getProfileThemeStyle();
	if (nativeStyle) nativeStyle.disabled = nativeThemeSuppressed;
	if (profileThemeEditorOpen || creationsPageOpen || forumPostsPageOpen) return;
	if (activeProfileTheme) {
		holdProfileTheme(activeProfileTheme);
	} else if (officialThemeUserId !== null) {
		void improvedOfficialProfileThemes(officialThemeUserId);
	}
}

export function suspendThemesWhileMessagingExpanded() {
	const sync = () => {
		const expanded = document.documentElement.hasAttribute(
			"data-kiln-pm-expanded",
		);
		if (expanded === messagingExpanded) return;
		messagingExpanded = expanded;
		if (expanded) suspendThemesForMessaging();
		else resumeThemesAfterMessaging();
	};
	new MutationObserver(sync).observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["data-kiln-pm-expanded"],
	});
	sync();
}

function removeOfficialProfileTheme() {
	document.getElementById("kiln-official-profile-theme")?.remove();
}

export async function improvedOfficialProfileThemes(targetUserId: number) {
	officialThemeUserId = targetUserId;
	if (profileThemeEditorOpen || messagingExpanded) return;
	const previewId = getPreviewThemeId();
	let official: { id: number; css: string } | null;
	if (previewId !== null) {
		const css = OFFICIAL_PROFILE_THEMES[previewId];
		official = css ? { id: previewId, css } : null;
	} else {
		official = findEquippedOfficialTheme();
	}
	if (!official) return;

	if (previewId === null) {
		const values = await preferences.getPreferences();
		if (values.enabled.includes("customProfileThemes")) {
			const kilnTheme = await fetchProfileTheme(targetUserId);
			if (kilnTheme) return;
		}
	}

	if (profileThemeEditorOpen) return;

	const nativeStyle = getProfileThemeStyle();
	if (nativeStyle) nativeStyle.disabled = true;
	nativeThemeSuppressed = true;

	let style = document.getElementById(
		"kiln-official-profile-theme",
	) as HTMLStyleElement | null;
	if (!style) {
		style = document.createElement("style");
		style.id = "kiln-official-profile-theme";
		document.head.appendChild(style);
	}
	style.textContent = official.css;
	if (previewId !== null) collapsePreviewSpacer();
}

function collapsePreviewSpacer() {
	const run = () => {
		const banner = document
			.querySelector('form[action="/my/settings/theme/update"]')
			?.closest("div.d-flex");
		if (!banner) return;
		let el = banner.previousElementSibling;
		while (el) {
			if (
				el.tagName === "DIV" &&
				el.classList.contains("text-center") &&
				el.classList.contains("mt-4") &&
				(el as HTMLElement).offsetHeight === 0
			) {
				(el as HTMLElement).style.setProperty("display", "none", "important");
			}
			el = el.previousElementSibling;
		}
	};
	run();
	window.addEventListener("load", () => setTimeout(run, 1500), { once: true });
}

function addUseThisThemeItem(userId: number, theme: PublicProfileTheme) {
	const dropdown = document.getElementsByClassName(
		"dropdown-menu dropdown-menu-right",
	)[0];
	if (!dropdown || dropdown.querySelector(".kiln-use-profile-theme")) return;

	const item = document.createElement("a");
	item.classList.add("dropdown-item", "text-primary", "kiln-use-profile-theme");
	item.href = "#";
	item.innerHTML = `
    <i class="fas fa-palette me-1"></i>
	(Kiln) Use This Theme
    `;
	item.addEventListener("click", (e) => {
		e.preventDefault();
		showUseThisThemeModal(userId, theme);
	});

	const report = dropdown.querySelector(".kiln-report-profile-theme");
	if (report) report.insertAdjacentElement("beforebegin", item);
	else dropdown.appendChild(item);
}

function showUseThisThemeModal(userId: number, theme: PublicProfileTheme) {
	const username = getProfileUsername();
	const name = username ? `${username}'s Theme` : "Profile Theme";

	const modal = createModal();
	modal.innerHTML = `
		<div class="d-flex justify-content-between align-items-center mb-3">
			<h5 class="mb-0 fw-bold">Use This Theme</h5>
			<button class="btn-close" data-kiln="close" aria-label="Close"></button>
		</div>
		<div class="d-flex rounded overflow-hidden mb-3" style="height:48px;">
			<div class="flex-fill" data-kiln="swatch-navbar"></div>
			<div class="flex-fill" data-kiln="swatch-accent"></div>
		</div>
		<p class="small mb-1">Save <b data-kiln="name"></b> to your themes and use it across Polytoria.</p>
		<p class="small text-muted">Profile-only parts like stickers, the banner, and layout stay on their profile.</p>
		<div class="small mb-2" data-kiln="status"></div>
		<div class="d-flex gap-2 justify-content-end">
			<button class="btn btn-sm btn-secondary" data-kiln="save">Just Save</button>
			<button class="btn btn-sm btn-primary" data-kiln="apply">
				<i class="fas fa-check me-1"></i>Save &amp; Apply
			</button>
		</div>
	`;
	modal.querySelector<HTMLElement>('[data-kiln="name"]')!.textContent = name;
	modal.querySelector<HTMLElement>(
		'[data-kiln="swatch-navbar"]',
	)!.style.background = theme.navbarColor;
	modal.querySelector<HTMLElement>(
		'[data-kiln="swatch-accent"]',
	)!.style.background = theme.accentColor;
	const status = modal.querySelector<HTMLElement>('[data-kiln="status"]')!;

	modal
		.querySelector('[data-kiln="close"]')!
		.addEventListener("click", () => modal.close());

	const save = async (apply: boolean) => {
		const saved = await _savedThemes.getValue();
		const existing = saved.find((t) => t.importedFromProfile === userId);
		const id = existing?.id ?? crypto.randomUUID();
		const copy = {
			id,
			name: existing?.name ?? name,
			accentColor: theme.accentColor,
			navbarColor: theme.navbarColor,
			fontFamily: theme.fontFamily ?? undefined,
			customCss: theme.customCss ?? undefined,
			backgroundImage: theme.backgroundImage ?? undefined,
			backgroundOverlayColor: theme.backgroundOverlayColor ?? undefined,
			backgroundOverlayOpacity: theme.backgroundOverlayOpacity ?? undefined,
			effects: theme.effects ?? undefined,
			navbarIconColor: theme.navbarIconColor ?? undefined,
			cursorUrl: theme.cursorUrl ?? undefined,
			colorTokens: theme.colorTokens ?? undefined,
			ambient: theme.ambient ?? undefined,
			cardStyle: theme.cardStyle ?? undefined,
			pointerEffects: theme.pointerEffects ?? undefined,
			importedFromProfile: userId,
		};
		await _savedThemes.setValue(
			existing ? saved.map((t) => (t.id === id ? copy : t)) : [...saved, copy],
		);

		if (!apply) {
			status.innerHTML =
				'<span class="text-success">Saved to your themes.</span>';
			setTimeout(() => modal.close(), 1200);
			return;
		}

		const values = await preferences.getValue();
		(values.config as any).themeCreator = { activeThemeId: id };
		if (!values.enabled.includes("themeCreator")) {
			values.enabled.push("themeCreator");
			values.disabled = values.disabled.filter((x) => x !== "themeCreator");
		}
		await preferences.setValue(values);
		status.innerHTML =
			'<span class="text-success">Applied! You\'ll see it everywhere outside of profiles.</span>';
		setTimeout(() => modal.close(), 1600);
	};

	modal
		.querySelector('[data-kiln="save"]')!
		.addEventListener("click", () => save(false));
	modal
		.querySelector('[data-kiln="apply"]')!
		.addEventListener("click", () => save(true));

	modal.showModal();
}

function addReportThemeItem(userId: number) {
	const dropdown = document.getElementsByClassName(
		"dropdown-menu dropdown-menu-right",
	)[0];
	if (!dropdown || dropdown.querySelector(".kiln-report-profile-theme")) return;

	const item = document.createElement("a");
	item.classList.add(
		"dropdown-item",
		"text-danger",
		"kiln-report-profile-theme",
	);
	item.href = "#";
	item.innerHTML = `
    <i class="fas fa-paint-brush me-1"></i>
	(Kiln) Report Profile Theme
    `;
	item.addEventListener("click", (e) => {
		e.preventDefault();
		showReportThemeModal(userId);
	});

	const nativeReport = dropdown.querySelector('a[href^="/report/user/"]');
	if (nativeReport) nativeReport.insertAdjacentElement("afterend", item);
	else dropdown.appendChild(item);
}

export async function userListPronouns() {
	const entries = Array.from(
		document.querySelectorAll<HTMLElement>(".user-entry[data-user-id]"),
	);
	const ids = entries
		.map((entry) => Number(entry.dataset.userId))
		.filter((id) => Number.isInteger(id));
	if (ids.length === 0) return;

	const result = await sendMessage("getUsersPronouns", ids.slice(0, 50));
	if (!result.ok) throw new Error(result.message);

	for (const entry of entries) {
		const pronouns = result.data[entry.dataset.userId ?? ""];
		if (!pronouns) continue;
		const link = entry.querySelector<HTMLElement>("a.text-reset");
		if (!link || entry.querySelector('[data-kiln="list-pronouns"]')) continue;

		const el = document.createElement("span");
		el.dataset.kiln = "list-pronouns";
		el.className = "badge bg-secondary ms-1";
		el.style.fontSize = "0.65rem";
		el.style.verticalAlign = "middle";
		el.textContent = pronouns;
		link.after(el);
	}
}
