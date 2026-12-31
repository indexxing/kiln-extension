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
import errorIcon from "@/assets/error.svg";
import sadFace from "@/assets/sad-face.webp";
import { escapeHtml, safeHttpUrl } from "@/utils/escapeHtml";
import { myFeedPosts, searchFeedPosts } from "@/utils/feedViews";
import { giftWidget } from "@/utils/gift";
import { JOLLYTORIA_PARAM, showJollytoriaPage } from "@/utils/jollytoria";
import { dressJollytoriaCard } from "@/utils/jollytoriaCard";
import {
	formatRecapPost,
	kilnStats,
	parseRecapYearParam,
	RECAP_NAME,
	type Recap,
	recapYearFor,
	reelSlideIds,
} from "@/utils/recap";
import { downloadRecapCard } from "@/utils/recapCard";
import { openRecapReel } from "@/utils/recapReel";
import {
	openRecapUnwrap,
	recapStyles,
	recapWidgetHtml,
} from "@/utils/recapView";
import { homeBrickPrices } from "@/utils/sitewideFeatures";
import fallbackConfig from "@/utils/static/fallbackConfig.json";
import {
	_bestFriends,
	_homepageSectionOrder,
	_showKilnDisclosures,
	isChrome,
	preferences,
} from "@/utils/storage";
import type { CurrencyCode, FeedPost, Result } from "@/utils/types";
import {
	applyKilnDisclosureTitle,
	createKilnDisclosureBadge,
	formatNotificationRelativeTime,
	getConfig,
	getFlag,
	getUserDetails,
	kilnDisclosureBadgeHtml,
	openVerificationModal,
} from "@/utils/utilities";
import { sendMessage } from "../utils/messaging";

export default defineContentScript({
	matches: [
		"https://polytoria.com/",
		"https://polytoria.com/?*",
		"https://polytoria.com/home",
		"https://polytoria.com/home?*",
	],
	main() {
		Promise.all([
			preferences.getPreferences(),
			_showKilnDisclosures.getValue(),
		]).then(([values, showDisclosures]) => {
			if (values.enabled.includes("favoritedPlaces"))
				favoritedPlaces(showDisclosures);
			if (values.enabled.includes("eventProgressTracker")) {
				eventProgressTracker(
					showDisclosures,
					values.config.eventProgressTracker.hideNativeEventCard,
				);
				jollytoria(showDisclosures);
			}
			if (values.enabled.includes("bestFriends")) bestFriends(showDisclosures);
			if (values.enabled.includes("irlBrickPrice"))
				homeBrickPrices(
					values.config.irlBrickPrice.currency as CurrencyCode,
					showDisclosures,
				);
			if (values.enabled.includes("homeFriendJoins"))
				homeJoinFriendsButton(showDisclosures);

			if (values.enabled.includes("quickCreatorLaunchBtns"))
				quickCreatorLaunchBtns(showDisclosures);

			if (values.enabled.includes("dailyChallengesRefreshing") && isChrome())
				dailyChallengesRefreshing(showDisclosures);

			if (
				values.enabled.includes("disableInfiniteScrolling") &&
				values.config.disableInfiniteScrolling.feed
			)
				disableInfiniteScrolling(showDisclosures);

			if (values.enabled.includes("myFeedPosts")) myFeedPosts();
			if (values.enabled.includes("searchFeedPosts")) searchFeedPosts();

			if (values.enabled.includes("recap")) recap(showDisclosures);

			giftWidget(showDisclosures);

			if (values.enabled.includes("reorderableHomepage"))
				reorderableHomepage(showDisclosures);
		});
	},
});

async function favoritedPlaces(showDisclosures: boolean) {
	const container = document.createElement("div");
	container.id = "home-pinnedWorlds";
	container.innerHTML = `
      <div class="row reqFadeAnim px-2 px-lg-0">
        <div class="col">
          <h6 class="dash-ctitle2">Jump right back into your favorite worlds</h6>
          <h5 class="dash-ctitle">Pinned Worlds${kilnDisclosureBadgeHtml(showDisclosures)}</h5>
        </div>
      </div>
      <div class="card card-dash mcard mb-3">
        <div class="card-body p-0 m-1 scrollFadeContainer">
          <div class="text-center p-5">
            <div class="spinner-border text-muted" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>
        </div>
      </div>
      `;

	const card: HTMLElement = container.getElementsByClassName(
		"scrollFadeContainer",
	)[0] as HTMLElement;
	const column = document.getElementsByClassName("col-lg-8")[0];

	const jollyCalendar = Array.from(column.children).find(
		(child) =>
			child.matches(".jolly26-container") ||
			child.querySelector(".jolly26-container"),
	);

	if (jollyCalendar) {
		jollyCalendar.after(container);
	} else if (
		document.getElementsByClassName("home-event-container")[0] === undefined
	) {
		column.insertBefore(container, column.children[0]);
	} else {
		column.insertBefore(container, column.children[1]);
	}

	const userDetails = await getUserDetails();
	if (!userDetails) {
		card.innerHTML = `
        <div class="text-center p-2">
          <img src="${errorIcon}" width="100" height="100">
          <p class="text-muted mb-0">Could not determine your user session. Try refreshing the page.</p>
        </div>
        `;
		return;
	}

	const favResult = await sendMessage("getFavoritedPlaces", userDetails.userId);
	const placeData: Array<Polytoria.PlaceApi> | "unavailable" = favResult.ok
		? favResult.data
		: "unavailable";
	const fetchError = !favResult.ok
		? favResult.code === "NO_SESSION"
			? "no_session"
			: "unavailable"
		: null;

	if (placeData == "unavailable") {
		if (fetchError === "no_session") {
			card.innerHTML = `
			<div class="text-center p-2">
				<img src="${errorIcon}" width="100" height="100">
				<p class="text-muted mb-2">Verify your account with Kiln to take advantage of Pinned Worlds!</p>
				<button class="btn btn-dark" id="kiln-pinned-verify-btn">Verify Account</button>
			</div>
        `;
			document
				.getElementById("kiln-pinned-verify-btn")
				?.addEventListener("click", () => {
					openVerificationModal();
				});
		} else {
			console.log(favResult);
			card.innerHTML = `
        <div class="text-center p-2">
          <img src="${errorIcon}" width="100" height="100">
          <p class="text-muted mb-0">Sorry! This feature is currently unavailable. Please check back later!</p>
        </div>
        `;
		}
		return;
	}

	if (placeData.length == 0) {
		card.innerHTML = `
        <div class="text-center p-2">
          <img class="m-2" src="${sadFace}" width="75" height="75" style="filter: grayscale(1)">
          <p class="text-muted mb-0">Looks like you don't have any pinned worlds yet! Go pin some!</p>
        </div>
        `;
		return;
	}

	const cardElements: Array<{
		scrollCard: HTMLAnchorElement;
		details: Polytoria.PlaceApi;
	}> = [];

	for (const details of placeData) {
		const scrollCard = document.createElement("a");
		scrollCard.classList.value = "d-none";
		scrollCard.href = `/places/${details.id}`;
		scrollCard.innerHTML = `
        <div class="scrollFade card me-2 place-card force-desktop text-center mb-2" style="opacity: 1;">
          <div class="card-body">
            <div class="ratings-header" style="position: relative;">
              <img src="${escapeHtml(safeHttpUrl(details.thumbnail) || errorIcon)}" class="place-card-image" style="position: relative;">
              <div class="p+pinned_games_playing" style="position: absolute;background: linear-gradient(to bottom, #000000f7, transparent, transparent, transparent);width: 100%;height: 100%;top: 0;left: 0;border-radius: 11px;padding-top: 12px;color: gray;font-size: 0.8rem;">
                <i class="fa-duotone fa-users"></i>
                <span>
                  ${details.playing}
                  Playing
                </span>
              </div>
            </div>
            <div>
              <div class="mt-2 mb-1 place-card-title">
                ${escapeHtml(details.name)}
              </div>
            </div>
          </div>
        </div>
        `;

		if (!details.isActive) {
			const PlayerCountText = scrollCard.getElementsByClassName(
				"p+pinned_games_playing",
			)[0];
			PlayerCountText.children[0].classList.value =
				"text-warning fa-duotone fa-lock";
			PlayerCountText.children[1].remove();
		}

		card.appendChild(scrollCard);
		cardElements.push({ scrollCard, details });
	}

	card.children[0].remove();
	card.classList.add("d-flex");
	Array.from(card.children).forEach((place) => {
		place.classList.remove("d-none");
	});

	await Promise.all(
		cardElements.map(async ({ scrollCard, details }) => {
			const creatorResult = await sendMessage("getUser", details.creator.id);
			if (creatorResult.ok) return;
			if (creatorResult.code !== "UNKNOWN") return;

			const ratingsHeader = scrollCard.querySelector(
				".ratings-header",
			) as HTMLElement | null;
			if (!ratingsHeader) return;

			const unfavoriteOverlay = document.createElement("div");
			unfavoriteOverlay.style.cssText = `
				position: absolute;
				inset: 0;
				border-radius: 11px;
				background: rgba(0, 0, 0, 0.72);
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				gap: 6px;
				z-index: 10;
				backdrop-filter: blur(2px);
			`;
			unfavoriteOverlay.innerHTML = `
				<i class="fa-duotone fa-circle-exclamation text-warning" style="font-size: 1.4rem;"></i>
				<p class="mb-1 text-white" style="font-size: 0.7rem; text-align: center; line-height: 1.3; padding: 0 8px;">World might be unavailable.</p>
				<button class="btn btn-sm btn-danger kiln-unpin-btn" style="font-size: 0.7rem; padding: 2px 10px;">Unpin</button>
			`;

			const unpinBtn = unfavoriteOverlay.querySelector(
				".kiln-unpin-btn",
			) as HTMLButtonElement;
			unpinBtn.addEventListener("click", async (e) => {
				e.preventDefault();
				e.stopPropagation();
				unpinBtn.disabled = true;
				unpinBtn.textContent = "Unpinning…";

				const result = await sendMessage("unfavoritePlace", {
					placeId: details.id,
					userId: userDetails.userId,
				});

				if (result.ok) {
					scrollCard.remove();

					if (card.querySelectorAll("a").length === 0) {
						card.classList.remove("d-flex");
						card.innerHTML = `
							<div class="text-center p-2">
								<img class="m-2" src="${sadFace}" width="75" height="75" style="filter: grayscale(1)">
								<p class="text-muted mb-0">Looks like you don't have any pinned worlds yet! Go pin some!</p>
							</div>
						`;
					}
				} else {
					unpinBtn.disabled = false;
					unpinBtn.textContent = "Unpin";
				}
			});

			ratingsHeader.appendChild(unfavoriteOverlay);
		}),
	);
}

function eventProgressTracker(
	showDisclosures: boolean,
	hideNativeEventCard: boolean,
) {
	const container = document.createElement("div");
	container.id = "home-eventProgress";
	container.innerHTML = `
		<div class="card card-dash mcard mb-3" data-kiln="event-card" style="overflow: hidden;">
			<div class="card-body pb-0">
				<div class="row w-100 g-0 align-items-center">
					<div class="col">
						<h3 class="text-uppercase mb-2"><span data-kiln="event-name"></span>${kilnDisclosureBadgeHtml(showDisclosures)}</h3>
						<p class="mb-0" data-kiln="event-description"></p>
					</div>
					<div class="col-md-2 text-center">
						<small class="text-muted text-uppercase">Event Progress</small>
						<h2 class="mb-0" data-kiln="event-progress">-%</h2>
					</div>
					<div class="col-md-2 text-center">
						<small class="text-muted text-uppercase" data-kiln="event-items-label">Items Collected</small>
						<h2 class="mb-0" data-kiln="event-collected">-/-</h2>
					</div>
					<div class="col-auto ms-auto">
						<button type="button" class="btn btn-secondary btn-sm" data-kiln="event-refresh" title="Refresh event progress">
							<i class="fas fa-rotate-right"></i>
						</button>
					</div>
				</div>
				<div data-kiln="event-details" hidden>
				<div class="progress my-3" role="progressbar" aria-label="Event progress" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
					<div class="progress-bar progress-bar-striped progress-bar-animated text-bg-success" data-kiln="event-progress-bar" style="width: 0%;">0%</div>
				</div>
				<hr>
				<div class="card-body p-0 m-1 mb-0 d-flex" data-kiln="event-items" style="overflow-x: auto; gap: 8px; padding-bottom: 8px;"></div>
				</div>
				<div class="mt-4" data-kiln="event-actions" style="display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px;">
					<a class="btn btn-primary btn-sm" style="justify-self: start;" data-kiln="event-play">Play the Event</a>
					<small class="text-muted text-center">Feature of Kiln</small>
					<a href="/my/avatar/" class="btn btn-success btn-sm" style="justify-self: end;" data-kiln="event-avatar">Customize your Avatar!</a>
				</div>
			</div>
		</div>
	`;

	const column = document.querySelector<HTMLElement>(".col-lg-8");
	if (!column) return;

	column.prepend(container);

	if (hideNativeEventCard) {
		document.querySelector(".home-event-container")?.remove();
	}

	void getConfig().then((config) => {
		const event = config.currentEvent ?? fallbackConfig.currentEvent;
		const gradient =
			event.backgroundGradient ??
			fallbackConfig.currentEvent.backgroundGradient;
		container.querySelector<HTMLElement>(
			'[data-kiln="event-card"]',
		)!.style.cssText +=
			`background: ${gradient}, url('${event.backgroundUrl}') center / cover !important;`;
		container.querySelector('[data-kiln="event-name"]')!.textContent =
			event.name;
		const playEl = container.querySelector<HTMLAnchorElement>(
			'[data-kiln="event-play"]',
		)!;
		playEl.href = event.link;
		playEl.textContent = event.link.startsWith("/places/")
			? "Play the Event"
			: "View the Event";
		void (async () => {
			const guide = await sendMessage("getJollytoria");
			if (!guide.ok || guide.data.slug !== event.slug) {
				container.querySelector<HTMLElement>(
					'[data-kiln="event-details"]',
				)!.hidden = false;
				return;
			}
			dressJollytoriaCard(container, () => {
				void showJollytoriaPage(showDisclosures);
			});
		})();
		const descriptionEl = container.querySelector<HTMLElement>(
			'[data-kiln="event-description"]',
		)!;
		descriptionEl.textContent = event.description ?? "";
		if (event.entityLabel) {
			container.querySelector('[data-kiln="event-items-label"]')!.textContent =
				event.entityLabel;
		}
	});

	const itemsContainer = container.querySelector<HTMLElement>(
		'[data-kiln="event-items"]',
	)!;
	const progressEl = container.querySelector<HTMLElement>(
		'[data-kiln="event-progress"]',
	)!;
	const collectedEl = container.querySelector<HTMLElement>(
		'[data-kiln="event-collected"]',
	)!;
	const progressBarEl = container.querySelector<HTMLElement>(
		'[data-kiln="event-progress-bar"]',
	)!;
	const refreshBtn = container.querySelector<HTMLButtonElement>(
		'[data-kiln="event-refresh"]',
	)!;

	const setProgressBar = (percent: number) => {
		progressBarEl.style.width = `${percent}%`;
		progressBarEl.textContent = `${percent}%`;
		progressBarEl.parentElement?.setAttribute("aria-valuenow", String(percent));
	};

	const renderError = (message: string) => {
		progressEl.textContent = "-%";
		collectedEl.textContent = "-/-";
		setProgressBar(0);
		itemsContainer.innerHTML = `
			<div class="text-center p-3 w-100">
				<img src="${errorIcon}" width="80" height="80" alt="">
				<p class="text-muted mb-0">${escapeHtml(message)}</p>
			</div>
		`;
	};

	const renderItems = (items: Polytoria.EventItemsApi) => {
		const ownedCount = items.filter((item) => item.isOwned).length;
		const percent =
			items.length > 0 ? Math.round((ownedCount / items.length) * 100) : 0;

		progressEl.textContent = `${percent}%`;
		collectedEl.textContent = `${ownedCount}/${items.length}`;
		setProgressBar(percent);

		itemsContainer.innerHTML = "";

		for (const item of items) {
			const link = document.createElement("a");
			link.href = `/store/${item.assetID}`;
			link.target = "_blank";
			link.rel = "noopener noreferrer";
			link.style.cssText = "flex: 0 0 auto; text-decoration: none;";
			link.title = item.asset.description || item.asset.name;
			link.innerHTML = `
				<div class="scrollFade card place-card force-desktop text-center mb-2" style="background: transparent; width: 132px; height: auto; ${item.isOwned ? "" : "opacity: 0.65; filter: grayscale(1);"}">
					<div class="card-body p-2">
						<img src="${escapeHtml(safeHttpUrl(item.asset.thumbnailUrl) || errorIcon)}" class="img-fluid place-card-image" alt="${escapeHtml(item.asset.name)}" style="width: 112px; height: 112px; object-fit: contain;">
						<div class="place-card-title text-center p-1" style="font-size: 0.8rem; text-align: center; height: auto; max-height: none;">${escapeHtml(item.asset.name)}</div>
					</div>
					${
						item.isOwned
							? `<span class="badge bg-success position-absolute top-0 start-0 m-1" style="z-index: 2; font-size: 0.7rem;" title="Owned" aria-label="Owned"><i class="fas fa-check"></i></span>`
							: ""
					}
				</div>
			`;
			itemsContainer.appendChild(link);
		}
	};

	let loading = false;
	const load = async () => {
		if (loading) return;
		loading = true;
		refreshBtn.disabled = true;
		refreshBtn.querySelector("i")?.classList.add("fa-spin");
		progressEl.textContent = "-%";
		collectedEl.textContent = "-/-";
		setProgressBar(0);
		itemsContainer.innerHTML = `
			<div class="text-center p-4 w-100">
				<div class="spinner-border text-muted" role="status">
					<span class="visually-hidden">Loading...</span>
				</div>
			</div>
		`;

		try {
			const user = await getUserDetails();
			if (!user) {
				renderError(
					"Could not determine your user session. Try refreshing the page.",
				);
				return;
			}

			const result = await sendMessage("getEventProgress", user.userId);
			if (!result.ok) {
				renderError(
					result.code === "API_DISABLED"
						? "Event progress tracking is currently unavailable. Please check back later!"
						: result.message,
				);
				return;
			}

			if (result.data.length === 0) {
				progressEl.textContent = "0%";
				collectedEl.textContent = "0/0";
				setProgressBar(0);
				itemsContainer.innerHTML = `
					<div class="text-center p-3 w-100">
						<p class="text-muted mb-0">No items were found for the current event.</p>
					</div>
				`;
				return;
			}

			renderItems(result.data);
		} catch (err) {
			console.error("[Kiln] Failed to load event progress", err);
			renderError("Sorry! Event progress could not be loaded right now.");
		} finally {
			loading = false;
			refreshBtn.disabled = false;
			refreshBtn.querySelector("i")?.classList.remove("fa-spin");
		}
	};

	refreshBtn.addEventListener("click", () => void load());
	void load();
}

async function jollytoria(showDisclosures: boolean) {
	if (!new URLSearchParams(window.location.search).has(JOLLYTORIA_PARAM))
		return;

	await showJollytoriaPage(showDisclosures);
}

function bestFriends(showDisclosures: boolean) {
	const friendsRow = document.querySelector(
		".card:has(.friendsPopup) .d-flex",
	)!;

	const createHeadshot = async (id: string) => {
		const r = await sendMessage("getUser", +id);
		if (!r.ok) {
			throw new Error(
				"[Kiln] API is disabled, cancelling best friends loading..",
			);
		}
		const user = r.data;

		const headshot = document.createElement("div");

		headshot.classList.add("friend-circle");
		Object.assign(headshot.dataset, {
			userId: id,
			username: user.username,
			isOnline: "false",
			location: "offline",
		});

		headshot.innerHTML = `
    <img width="90" height="auto" src="${escapeHtml(safeHttpUrl(user.thumbnail.icon) || errorIcon)}" alt="${escapeHtml(user.username)}" class="img-fluid rounded-circle border border-2 ">
    <div class="friend-name text-truncate mt-1">
      <div style="font-size: 0.5rem; line-height: 0.5rem; display: inline-block;">
        <span class="text-muted">
          <i class="fas fa-dot-circle"></i>
        </span>
      </div>
      ${escapeHtml(user.username)}
    </div>
    `;

		if (showDisclosures) {
			headshot.style.position = "relative";
			const badge = createKilnDisclosureBadge();
			Object.assign(badge.style, {
				position: "absolute",
				top: "0",
				right: "0",
				fontSize: "0.45rem",
				padding: "1px 3px",
				zIndex: "10",
			});
			headshot.appendChild(badge);
		}

		friendsRow.prepend(headshot);
		return headshot;
	};

	_bestFriends.getValue().then(async (friends) => {
		if (friends.length == 0) return;

		for (const id of friends) {
			let headshot = document.getElementById(`friend-${id}`);
			if (!headshot) headshot = await createHeadshot(id).catch(() => null);
			if (headshot) friendsRow.prepend(headshot, friendsRow.children[0]);
		}
	});
}

function homeJoinFriendsButton(showDisclosures: boolean) {
	const friendsPopup = document.getElementById("friend-name");
	if (!friendsPopup) {
		console.warn("[Kiln] #friend-name not found");
		return;
	}

	const observer = new MutationObserver((records) => {
		for (const record of records) {
			for (const node of record.addedNodes) {
				if (!(node instanceof HTMLAnchorElement)) continue;

				const target = node.parentElement?.parentElement;
				if (!target) continue;

				target.querySelector('[data-kiln="home-join-btn"]')?.remove();

				const joinButton = document.createElement("button");
				joinButton.className = "btn btn-success btn-sm";
				joinButton.dataset.kiln = "home-join-btn";
				Object.assign(joinButton.style, {
					position: "absolute",
					top: 0,
					right: 0,
					zIndex: 2000,
					margin: "3px",
				});
				joinButton.innerHTML = '<i class="fas fa-play"></i>';
				applyKilnDisclosureTitle(
					joinButton,
					showDisclosures,
					"Join friend's game",
				);
				target.appendChild(joinButton);

				joinButton.addEventListener("click", async () => {
					const profileLink = document.getElementById(
						"friendsProfileLink",
					) as HTMLAnchorElement | null;
					const userId = profileLink?.getAttribute("href")?.split("/")[2];

					if (!userId) {
						console.error(`[Kiln] Missing userId.`);
						return;
					}

					const userResult = await sendMessage("getUser", +userId);
					if (!userResult.ok) return;

					const playing = userResult.data.playing;
					if (!playing) return;

					window.location.href = `https://polytoria.com/places/${playing.placeID}?serverId=${playing.serverID}`;
				});
			}
		}
	});

	observer.observe(friendsPopup, { childList: true, subtree: true });
}

function quickCreatorLaunchBtns(showDisclosures: boolean) {
	const stickySection = document.querySelector(".dashboardAvatarShadow + *");

	const btnGroup = document.createElement("div");
	btnGroup.classList.add("btn-group", "w-100", "mb-3");

	const btn = document.createElement("button");
	btn.classList.add("btn", "btn-primary");
	btn.innerText = "Open 2.0 Creator";

	const btn2 = document.createElement("button");
	btn2.classList.add("btn", "btn-secondary");
	btn2.innerText = "Open 1.0 Creator";

	btnGroup.append(btn, btn2);

	if (showDisclosures) {
		const label = document.createElement("div");
		label.className = "small text-muted mb-1";
		label.innerHTML = `Quick Creator Launch${kilnDisclosureBadgeHtml(true)}`;
		stickySection?.prepend(label, btnGroup);
	} else {
		stickySection?.prepend(btnGroup);
	}

	btn.addEventListener("click", () => {
		console.log("aaa");
		sendMessage("openCreator", 2);
	});
	btn2.addEventListener("click", () => sendMessage("openCreator", 1));
}

function renderFeedPost(post: FeedPost): HTMLElement {
	const card = document.createElement("div");
	card.className = "card card-dash mcard mb-3";
	card.id = `feed-post-${post.id}`;
	card.innerHTML = `
		<div class="card-body">
			<div class="row small">
				<div class="col-auto">
					<a href="/users/${post.author.id}">
						<img width="52" height="52" class="img-fluid rounded-circle border border-2 border-secondary kiln-feed-avatar">
					</a>
				</div>
				<div class="col">
					<p class="mb-1">
						<a href="/users/${post.author.id}" class="text-reset kiln-feed-username"></a>
						<span class="text-muted ms-2">
							<i class="fad fa-clock me-1"></i>
							<span class="kiln-feed-time"></span>
							<span class="kiln-feed-place"></span>
						</span>
					</p>
					<p class="mb-1 feed-post-text">
						<a href="/feed/${post.id}" class="text-reset kiln-feed-content"></a>
					</p>
					<div class="kiln-feed-media"></div>
					<div class="row">
						<div class="col-auto">
							<a class="text-danger text-decoration-none" onclick="toggleLike(${post.id})"><i class="${post.isLiked ? "fas" : "far"} fa-heart btn-icon me-1"></i> <span>${post.likeCount}</span></a>
						</div>
						<div class="col-auto">
							<a class="text-muted text-decoration-none" href="/feed/${post.id}"><i class="far fa-comment btn-icon me-1"></i>${post.replyCount}</a>
						</div>
					</div>
				</div>
			</div>
		</div>
		`;

	const avatar = card.querySelector<HTMLImageElement>(".kiln-feed-avatar")!;
	avatar.src = post.author.avatarIconUrl;
	avatar.alt = post.author.username;

	card.querySelector(".kiln-feed-username")!.textContent = post.author.username;
	card.querySelector(".kiln-feed-time")!.textContent =
		formatNotificationRelativeTime(new Date(post.postedAt));
	card.querySelector(".kiln-feed-content")!.textContent = post.content;

	if (post.placeID !== null) {
		const place = card.querySelector(".kiln-feed-place")!;
		place.innerHTML = `<span class="text-muted mx-1">&middot;</span> `;
		const placeLink = document.createElement("a");
		placeLink.className = "text-muted";
		placeLink.href = `/places/${post.placeID}`;
		placeLink.textContent = post.placeName ?? "";
		place.appendChild(placeLink);
	}

	if (post.mediaUrl) {
		const mediaUrl = post.mediaUrl;
		const mediaContainer = card.querySelector(".kiln-feed-media")!;
		const link = document.createElement("a");
		link.href = "#!";
		const img = document.createElement("img");
		img.src = mediaUrl;
		img.alt = post.content;
		img.className = "img-fluid rounded-3 my-2";
		link.appendChild(img);
		link.addEventListener("click", (e) => {
			e.preventDefault();
			//@ts-expect-error: page-defined global
			window.showImageModal?.(mediaUrl);
		});
		mediaContainer.appendChild(link);
	}

	return card;
}

function disableInfiniteScrolling(showDisclosures: boolean) {
	sendMessage("disableFeedAutoScroll");

	const feedPosts = document.getElementById("feed-posts");
	if (!feedPosts) return;

	let page = 1;
	let loading = false;
	let finished = false;

	const button = document.createElement("button");
	button.type = "button";
	button.className = "btn btn-outline-secondary w-100 mb-3";
	button.innerHTML = `Load More${kilnDisclosureBadgeHtml(showDisclosures)}`;
	feedPosts.insertAdjacentElement("afterend", button);

	const setButtonState = (state: "idle" | "loading" | "error") => {
		button.disabled = state !== "idle";
		button.innerHTML =
			state === "loading"
				? `<span class="spinner-border spinner-border-sm"></span> Loading...`
				: state === "error"
					? "Failed to load more, click to retry"
					: `Load More${kilnDisclosureBadgeHtml(showDisclosures)}`;
	};

	button.addEventListener("click", async () => {
		if (loading || finished) return;
		loading = true;
		setButtonState("loading");

		const result = await sendMessage("getFeed", page + 1);
		loading = false;

		if (!result.ok) {
			setButtonState("error");
			return;
		}

		page = result.data.meta.currentPage;
		for (const post of result.data.data) {
			feedPosts.appendChild(renderFeedPost(post));
		}

		if (result.data.meta.nextPageURL === null) {
			finished = true;
			button.remove();
		} else {
			setButtonState("idle");
		}
	});
}

function dailyChallengesRefreshing(showDisclosures: boolean) {
	const card = document.querySelector(".daily-challenge-card");
	if (!card) return;

	const header = card.querySelector<HTMLElement>(".card-body > .d-flex");
	const challengesList = card.querySelector<HTMLElement>(".overflow-y-auto");
	if (!header || !challengesList) return;

	const refreshBtn = document.createElement("button");
	refreshBtn.type = "button";
	refreshBtn.className =
		"btn btn-sm btn-outline-secondary kiln-challenges-refresh-btn";
	applyKilnDisclosureTitle(refreshBtn, showDisclosures, "Refresh challenges");
	refreshBtn.innerHTML = `<i class="fas fa-sync-alt"></i>`;
	header.appendChild(refreshBtn);

	refreshBtn.addEventListener("click", async () => {
		refreshBtn.disabled = true;
		refreshBtn.innerHTML = `<i class="fas fa-sync-alt fa-spin"></i>`;

		try {
			const response = await fetch(window.location.href);
			const html = await response.text();
			const dom = new DOMParser().parseFromString(html, "text/html");

			const freshCard = dom.querySelector(".daily-challenge-card");
			if (!freshCard) return;

			const freshStreakBadge = freshCard.querySelector(
				".challenge-streak-badge",
			);
			const streakBadge = header.querySelector(".challenge-streak-badge");
			if (freshStreakBadge && streakBadge) {
				streakBadge.outerHTML = freshStreakBadge.outerHTML;
			} else if (streakBadge) {
				streakBadge.remove();
			} else if (freshStreakBadge) {
				header.appendChild(freshStreakBadge.cloneNode(true) as Element);
			}

			const freshList = freshCard.querySelector(".overflow-y-auto");
			if (freshList) {
				challengesList.innerHTML = freshList.innerHTML;
			}

			sendMessage("registerBootstrapElements");
		} finally {
			refreshBtn.disabled = false;
			refreshBtn.innerHTML = `<i class="fas fa-sync-alt"></i>`;
		}
	});
}

async function recap(showDisclosures: boolean) {
	const now = new Date();
	const requestedYear = parseRecapYearParam(
		new URLSearchParams(window.location.search).get("recap"),
		now,
	);
	const widgetYear = recapYearFor(now);
	if (widgetYear === null && requestedYear === null) return;

	const config = await getConfig();
	if (!getFlag(config.flags, "features.recap123126.enabled")) return;

	const column = document.querySelector<HTMLElement>(".col-lg-8");
	if (!column) return;

	const hiddenSlides = Object.entries({
		"event:halloween26": "trickOToria",
		"event:christmas26": "jollytoria",
		kiln: "kiln",
	}).flatMap(([slide, flag]) =>
		getFlag(config.flags, `features.recap123126.slides.${flag}.enabled`, true)
			? []
			: [slide],
	);

	const imageUrl = browser.runtime.getURL("/images/recap.webp");
	if (!document.getElementById("kiln-recap-styles")) {
		const style = document.createElement("style");
		style.id = "kiln-recap-styles";
		style.textContent = recapStyles();
		document.head.appendChild(style);
	}

	const sharePost = (summary: Recap) => {
		const post = formatRecapPost(summary);
		window.open(
			`/forum/new/5#kiln-share=${encodeURIComponent(JSON.stringify(post))}`,
			"_blank",
			"noopener",
		);
	};

	const saveImage = async (summary: Recap, button: HTMLButtonElement) => {
		const label = button.innerHTML;
		button.disabled = true;
		button.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Saving...`;
		try {
			await downloadRecapCard(summary);
			button.innerHTML = `<i class="fas fa-check me-1"></i>Saved!`;
		} catch (err) {
			console.warn("[Kiln] Recap: couldn't save the image", err);
			button.innerHTML = `<i class="fas fa-xmark me-1"></i>Couldn't save`;
		}
		setTimeout(() => {
			button.disabled = false;
			button.innerHTML = label;
		}, 2000);
	};

	const playReel = (summary: Recap) => {
		if (import.meta.env.MODE === "development")
			console.info("[Kiln] Recap debug: opening slideshow", {
				generatedAt: summary.generatedAt,
				events: summary.events.map((event) => ({
					slug: event.slug,
					sessions: event.sessions,
					items: event.items?.length ?? null,
					owned: event.items?.filter((item) => item.owned).length ?? null,
				})),
				slides: reelSlideIds(summary),
			});
		const post = formatRecapPost(summary);
		const shown =
			import.meta.env.MODE === "development" && kilnStats(summary).length === 0
				? {
						...summary,
						kiln: {
							year: summary.year,
							memberSince: `${summary.year}-03-14T00:00:00.000Z`,
							likesReceived: 58,
							reviewsWritten: 12,
							reviewReplies: 7,
							messagesSent: 1284,
							worldsFavorited: 43,
							outfitsSaved: 19,
							themesCreated: 3,
							achievementsPinned: 5,
						},
					}
				: summary;
		openRecapReel(shown, {
			imageUrl,
			assetUrl: (path) => browser.runtime.getURL(path),
			onShare: () => sharePost(summary),
			onSaveImage: (button) => saveImage(summary, button),
			copyText: `${post.title}\n\n${post.content}`,
			hiddenSlides,
		});
	};

	const loads = new Map<number, Promise<Result<Recap>>>();
	const load = (year: number, forceRefresh = false) => {
		const cached = loads.get(year);
		if (cached && !forceRefresh) return cached;
		const promise = (async (): Promise<Result<Recap>> => {
			const user = await getUserDetails();
			if (!user)
				return {
					ok: false,
					code: "UNKNOWN",
					message:
						"Could not determine your user session. Try refreshing the page.",
				};
			const placeIds = [
				...new Set(
					Array.from(
						document.querySelectorAll<HTMLAnchorElement>(
							'#home-recentlyPlayed a[href^="/places/"], #home-pinnedWorlds a[href^="/places/"], #home-following a[href^="/places/"]',
						),
					)
						.map((link) => Number(link.getAttribute("href")?.split("/")[2]))
						.filter((id) => Number.isInteger(id) && id > 0),
				),
			];
			return await sendMessage("getRecap", {
				userId: user.userId,
				username: user.username,
				year,
				placeIds,
				forceRefresh,
			});
		})();
		loads.set(year, promise);
		return promise;
	};

	const open = async (year: number, button?: HTMLButtonElement) => {
		const label = button?.innerHTML;
		if (button) {
			button.disabled = true;
			button.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Loading your ${year}...`;
		}
		const unwrap = openRecapUnwrap(year, imageUrl);
		const result = await load(year).catch(
			(): Result<Recap> => ({
				ok: false,
				code: "UNKNOWN",
				message: "Couldn't load your recap. Try refreshing the page.",
			}),
		);
		if (button && label !== undefined) {
			button.disabled = false;
			button.innerHTML = label;
		}
		if (!result.ok) {
			unwrap?.dismiss();
			const error = column.querySelector<HTMLElement>(
				'[data-kiln="recap-error"]',
			);
			if (error) {
				error.textContent = result.message;
				error.classList.remove("d-none");
			}
			loads.delete(year);
			return;
		}
		column.querySelector('[data-kiln="recap-error"]')?.classList.add("d-none");
		if (unwrap?.isCancelled()) return;
		await unwrap?.burst();
		if (unwrap?.isCancelled()) return;
		playReel(result.data);
		unwrap?.dismiss();
	};

	if (widgetYear !== null) {
		const widget = document.createElement("div");
		widget.id = "home-recap";
		widget.innerHTML = recapWidgetHtml(
			widgetYear,
			imageUrl,
			kilnDisclosureBadgeHtml(showDisclosures),
		);
		column.prepend(widget);

		const button = widget.querySelector<HTMLButtonElement>(
			'[data-kiln="recap-open"]',
		)!;
		button.addEventListener("click", () => open(widgetYear, button));
	}

	if (requestedYear !== null) {
		window.history.replaceState(null, "", window.location.pathname);
		await open(requestedYear);
	}
}

const REORDERABLE_SECTION_LABELS: Record<string, string> = {
	"home-recap": RECAP_NAME,
	"home-gift-win": "Kiln Gift Prize",
	"home-gift": "Kiln Gift",
	"home-eventProgress": "Event Progress",
	"home-pinnedWorlds": "Pinned Worlds",
	"home-friendsOnline": "Friends",
	"home-news": "News",
	"home-following": "Following",
	"home-liveNow": "Live Now",
	"home-recommendedPlaces": "Recommended Worlds",
	"home-newAndRising": "New & Rising",
	"home-recentlyPlayed": "Continue Playing",
};

async function reorderableHomepage(showDisclosures: boolean) {
	const column = document.querySelector<HTMLElement>(".col-lg-8");
	if (!column) return;

	const playTab = document.getElementById("home-play");

	const following = playTab?.querySelector<HTMLElement>(
		'section[aria-labelledby="home-following-title"]',
	);
	if (following && !following.id) following.id = "home-following";

	const groups: Array<{ label: string; container: HTMLElement }> = [
		{ label: "Homepage", container: column },
	];
	if (playTab) groups.push({ label: "Play Tab", container: playTab });

	const getSections = (container: HTMLElement): HTMLElement[] =>
		Array.from(container.children).filter(
			(el): el is HTMLElement =>
				el instanceof HTMLElement &&
				REORDERABLE_SECTION_LABELS[el.id] !== undefined,
		);

	const defaultOrder = groups.flatMap((g) =>
		getSections(g.container).map((s) => s.id),
	);

	let observer: MutationObserver | null = null;

	const observeContainers = () => {
		for (const { container } of groups)
			observer?.observe(container, { childList: true });
	};

	const orderSections = (order: string[]) => {
		const rank = (section: HTMLElement) => {
			const index = order.indexOf(section.id);
			return index === -1 ? order.length : index;
		};

		for (const { container } of groups) {
			const sections = getSections(container);
			if (sections.length === 0) continue;

			const desired = [...sections].sort((a, b) => rank(a) - rank(b));
			if (desired.every((s, i) => sections[i] === s)) continue;

			const anchor = sections[sections.length - 1].nextSibling;

			observer?.disconnect();
			for (const section of desired) container.insertBefore(section, anchor);
			observeContainers();
		}
	};

	const withUnlisted = (stored: string[]) => {
		const order = [...stored];
		for (const { container } of groups) {
			let previous = -1;
			for (const { id } of getSections(container)) {
				if (!order.includes(id)) order.splice(previous + 1, 0, id);
				previous = order.indexOf(id);
			}
		}
		return order;
	};

	const applyOrder = async () => {
		const storedOrder = await _homepageSectionOrder.getValue();
		if (storedOrder.length === 0) return;

		const order = [...storedOrder];
		for (const id of defaultOrder) {
			if (order.includes(id)) continue;
			const index = defaultOrder.indexOf(id);
			order.splice(Math.min(index, order.length), 0, id);
		}

		orderSections(withUnlisted(order));
	};

	await applyOrder();

	observer = new MutationObserver(() => applyOrder());
	observeContainers();

	const stickySection = document.querySelector<HTMLElement>(
		".dashboardAvatarShadow + *",
	);
	if (!stickySection) return;

	const reorderBtn = document.createElement("button");
	reorderBtn.type = "button";
	reorderBtn.className =
		"btn btn-secondary mb-3 rounded-pill d-none d-md-block";
	reorderBtn.innerHTML = `<i class="fas fa-arrows-up-down me-1"></i>Reorder Homepage${kilnDisclosureBadgeHtml(showDisclosures)}`;

	const placeReorderBtn = (): boolean => {
		if (reorderBtn.isConnected) return true;

		const customizeBtn = stickySection.querySelector<HTMLElement>(
			".customizeHomepageBtn",
		);
		if (!customizeBtn) return false;

		customizeBtn.insertAdjacentElement("afterend", reorderBtn);
		return true;
	};

	if (!placeReorderBtn()) {
		const btnObserver = new MutationObserver(() => {
			if (placeReorderBtn()) btnObserver.disconnect();
		});
		btnObserver.observe(stickySection, { childList: true, subtree: true });
	}

	reorderBtn.addEventListener("click", async () => {
		const sections = groups.flatMap(({ label, container }) =>
			getSections(container).map((section) => ({
				id: section.id,
				label: REORDERABLE_SECTION_LABELS[section.id],
				group: label,
			})),
		);
		if (sections.length < 2) return;

		const result = await sendMessage("showHomepageReorderModal", {
			sections,
		});
		if (!result.ok || !result.data) return;

		if (result.data.length === 0) {
			await _homepageSectionOrder.setValue([]);
			orderSections(defaultOrder);
			return;
		}

		await _homepageSectionOrder.setValue(result.data);
		await applyOrder();
	});
}
