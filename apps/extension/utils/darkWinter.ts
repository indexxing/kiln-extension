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

const W = "html[data-theme=winter]";

const VARS = `
  color-scheme: dark;
  --pt-body-bg: #0e1a2a;
  --pt-surface: #172b40;
  --pt-surface-alt: #122338;
  --pt-surface-raised: #1d3550;
  --pt-surface-hover: #254562;
  --pt-inset: #0f2033;
  --pt-overlay: rgba(10, 22, 36, .85);
  --pt-border: #2c4d6b;
  --pt-border-subtle: rgba(160, 205, 240, .14);
  --pt-border-strong: #4a7ba3;
  --pt-text: #e3f0fb;
  --pt-text-emphasis: #ffffff;
  --pt-text-muted: #a9c4db;
  --pt-text-subtle: #7b9bb5;
  --pt-link: #6cc0f5;
  --pt-link-hover: #9bd6fa;
  --pt-input-bg: #0f2033;
  --pt-input-border: #2c4d6b;
  --pt-input-disabled-bg: #1a3047;
  --pt-check-bg: #2c4d6b;
  --pt-track-bg: #1f3a54;
  --pt-nav-bg: #172e47;
  --pt-nav-secondary-bg: #112438;
  --pt-nav-border: #2c4d6b;
  --pt-nav-search-bg: #0f2033;
  --pt-nav-mobile-bg: rgba(23, 46, 71, .96);
  --pt-shadow-sm: 0 1px 2px rgba(0, 0, 0, .4);
  --pt-shadow: 0 2px 6px rgba(0, 0, 0, .45);
  --pt-shadow-lg: 0 10px 28px rgba(0, 0, 0, .55);
  --pt-card-shadow: 0 2px 10px rgba(0, 0, 0, .4);
  --pt-btn-neutral-bg: #1f3a54;
  --pt-btn-neutral-hover-bg: #2a4b6b;
  --pt-btn-neutral-color: #e3f0fb;
  --pt-btn-outline-color: #e3f0fb;
  --pt-primary: #3aa3e8;
  --pt-secondary: #7f9db9;
  --pt-tooltip-bg: #e3f0fb;
  --pt-tooltip-color: #0e1a2a;
  --pt-scrollbar-thumb: #2f5779;
  --pt-scrollbar-thumb-hover: #3f7098;
  --pt-code-color: #f08ec0;
  --pt-img-invert-filter: none;
  --pt-btn-close-filter: invert(1) grayscale(100%) brightness(200%);
  --pt-plus-text: #4cc8ee;
  --pt-plusdx-text: #c37cf5;
  --pt-studs-text: #e8955a;
  --pt-streak-text: #ff8a3d;
  --bs-body-bg: #0e1a2a;
  --bs-body-bg-rgb: 14, 26, 42;
  --bs-body-color: #e3f0fb;
  --bs-body-color-rgb: 227, 240, 251;
  --bs-emphasis-color: #ffffff;
  --bs-emphasis-color-rgb: 255, 255, 255;
  --bs-secondary-color: #a9c4db;
  --bs-secondary-color-rgb: 169, 196, 219;
  --bs-tertiary-color: #7b9bb5;
  --bs-tertiary-color-rgb: 123, 155, 181;
  --bs-secondary-bg: #254562;
  --bs-secondary-bg-rgb: 37, 69, 98;
  --bs-tertiary-bg: #122338;
  --bs-tertiary-bg-rgb: 18, 35, 56;
  --bs-link-color: #6cc0f5;
  --bs-link-color-rgb: 108, 192, 245;
  --bs-link-hover-color: #9bd6fa;
  --bs-link-hover-color-rgb: 155, 214, 250;
  --bs-code-color: #f08ec0;
  --bs-border-color: #2c4d6b;
  --bs-border-color-translucent: rgba(160, 205, 240, .14);
  --bs-box-shadow-sm: 0 1px 2px rgba(0, 0, 0, .4);
  --bs-box-shadow: 0 2px 6px rgba(0, 0, 0, .45);
  --bs-box-shadow-lg: 0 10px 28px rgba(0, 0, 0, .55);
  --bs-btn-close-filter: invert(1) grayscale(100%) brightness(200%);
  --bs-focus-ring-color: rgba(58, 163, 232, .35);
  --bs-primary: #3aa3e8;
  --bs-primary-rgb: 58, 163, 232;
  --bs-primary-text-emphasis: #8fcdf5;
  --bs-primary-bg-subtle: #0f2c42;
  --bs-primary-border-subtle: #1c5a85;
  --bs-secondary: #7f9db9;
  --bs-secondary-rgb: 127, 157, 185;
  --bs-secondary-text-emphasis: #b3c7d9;
  --bs-secondary-bg-subtle: #1a2a3a;
  --bs-secondary-border-subtle: #3b5369;
  --bs-success-text-emphasis: #7fdca3;
  --bs-success-bg-subtle: #0d2d1d;
  --bs-success-border-subtle: #15693a;
  --bs-danger-text-emphasis: #f29a95;
  --bs-danger-bg-subtle: #381513;
  --bs-danger-border-subtle: #8a2a25;
  --bs-warning-text-emphasis: #f0cb70;
  --bs-warning-bg-subtle: #35280a;
  --bs-warning-border-subtle: #7f5c00;
  --bs-info-text-emphasis: #9bb9f2;
  --bs-info-bg-subtle: #121f3b;
  --bs-info-border-subtle: #274a94;
`;

const NOT =
	":not(.bg-transparent):not(.border-0):not(.shadow-none):not([class*=border-])";
const CARD = `.card${NOT}`;

export const DARK_WINTER_CSS = `@media (prefers-color-scheme: dark) {
${W} {${VARS}}
${W} body {
  background-image: radial-gradient(ellipse 70% 420px at 50% 0, rgba(120, 190, 240, .2), rgba(120, 190, 240, 0)), linear-gradient(180deg, #123456 0, #0f2640 320px, #0c1d31 720px, #0a1624);
}
${W} ::selection { color: #fff; background-color: #3aa3e8; }
${W} .card { box-shadow: inset 0 0 0 1px rgba(160, 205, 240, .08), inset 0 44px 40px -36px rgba(80, 150, 210, .25), var(--pt-card-shadow); }
${W} .card.bg-transparent,
${W} .card.border-0,
${W} .card.shadow-none { box-shadow: none; }
${W} .card-header {
  background-image: linear-gradient(180deg, #1d3550 0, #122338);
  border-bottom-color: #2c4d6b;
}
${W} ${CARD},
${W} .modal-content {
  box-shadow: inset 0 0 0 1px #2c4d6b, inset 0 0 0 2px rgba(160, 205, 240, .1), inset 0 44px 40px -36px rgba(80, 150, 210, .25), var(--pt-card-shadow);
}
${W} ${CARD}:has(>.card-header:first-child) { border-color: #2c4d6b; }
${W} ${CARD}>.card-header:first-child { box-shadow: inset 0 -1px #2c4d6b; }
${W} .card .card${NOT},
${W} a .card${NOT} { box-shadow: inset 0 0 0 1px rgba(160, 205, 240, .08), var(--pt-card-shadow); }
${W} .nav-topbar .bg-inset,
${W} .nav-topbar .nav-link .badge:not(.bg-danger),
${W} .nav-topbar .nav-link .text-streak,
${W} .nav-topbar .nav-link.text-streak {
  background-color: #0f2033 !important;
  box-shadow: inset 0 0 0 1px #2c4d6b, inset 0 1px 2px rgba(0, 0, 0, .35);
}
${W} .nav-topbar .bg-inset,
${W} .nav-topbar .nav-link .badge:not(.bg-danger) { color: #e3f0fb; }
${W} .nav-topbar .text-success { color: #8aeab0 !important; }
${W} .nav-topbar .border-success { border-color: rgba(138, 234, 176, .55) !important; }
${W} .nav-topbar .text-streak { color: #ffb872 !important; }
${W} .nav-topbar {
  background-color: #172e47;
  background-image: linear-gradient(180deg, #1f3d5c 0, #172e47);
  border-bottom-color: #2c4d6b;
  box-shadow: inset 0 1px rgba(160, 205, 240, .14), 0 1px 4px rgba(0, 0, 0, .5);
}
${W} {
  --kiln-sidebar-top: #1f3d5c;
  --kiln-sidebar-bottom: #112438;
  --kiln-sidebar-edge: #2c4d6b;
  --kiln-sidebar-shadow: rgba(0, 0, 0, .5);
  --kiln-sidebar-button: #1f3a54;
  --kiln-sidebar-button-border: #2c4d6b;
  --kiln-sidebar-button-hover: #2a4b6b;
  --kiln-sidebar-button-border-hover: #4a7ba3;
}
${W} .mobile-nav-bottom {
  background-image: linear-gradient(180deg, rgba(31, 61, 92, .97) 0, rgba(23, 46, 71, .97));
  border-top-color: #2c4d6b;
  box-shadow: inset 0 1px rgba(160, 205, 240, .14), 0 -3px 8px rgba(0, 0, 0, .5);
}
${W} .nav-secondary {
  background-image: linear-gradient(180deg, #132a42 0, #0f2236);
  box-shadow: 0 1px #234563, 0 2px 6px rgba(0, 0, 0, .35);
}
${W} .btn:not(.btn-link):not(.btn-close):not(.bg-transparent):not(.border-0) {
  background-origin: border-box;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .14), rgba(255, 255, 255, 0));
  border-color: rgba(0, 0, 0, .35);
  box-shadow: inset 0 1px rgba(255, 255, 255, .18), 0 1px 2px rgba(0, 0, 0, .35);
}
${W} .badge,
${W} .nav-pills .nav-link.active,
${W} .nav-pills .show>.nav-link {
  background-origin: border-box;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .14), rgba(255, 255, 255, 0));
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .3), inset 0 1px rgba(255, 255, 255, .18), 0 1px 2px rgba(0, 0, 0, .35);
}
${W} .nav-pills .nav-link:not(.active):hover {
  background-color: rgba(160, 205, 240, .12);
  box-shadow: inset 0 0 0 1px rgba(160, 205, 240, .12);
}
${W} .nav-tabs .nav-link.active { background-image: linear-gradient(180deg, rgba(160, 205, 240, .12) 0, rgba(160, 205, 240, 0)); box-shadow: inset 0 1px rgba(160, 205, 240, .2); }
${W} .pagination .page-link { background-origin: border-box; background-image: linear-gradient(180deg, rgba(160, 205, 240, .1), rgba(160, 205, 240, .02)); box-shadow: inset 0 1px rgba(160, 205, 240, .15), 0 1px 2px rgba(0, 0, 0, .3); }
${W} .pagination .page-item.active .page-link,
${W} .pagination .page-link.active {
  background-origin: border-box;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .14), rgba(255, 255, 255, 0));
  border-color: rgba(0, 0, 0, .35);
  box-shadow: inset 0 1px rgba(255, 255, 255, .18), 0 1px 2px rgba(0, 0, 0, .35);
}
${W} .btn:not(.btn-link):not(.btn-close):active { box-shadow: inset 0 2px 4px rgba(0, 0, 0, .45); }
${W} .form-control,
${W} .form-select { box-shadow: inset 0 1px 2px rgba(0, 0, 0, .35); }
${W} :is(.form-control, .form-select).bg-dark { background-color: var(--pt-input-bg) !important; border-color: var(--pt-input-border); }
${W} .form-select { --bs-form-select-bg-img: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23a9c4db' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3E%3C/svg%3E"); }
${W} .form-control:focus,
${W} .form-select:focus { border-color: #3aa3e8; box-shadow: inset 0 1px 2px rgba(0, 0, 0, .35), 0 0 0 3px rgba(58, 163, 232, .35); }
${W} .border-secondary { border-color: #2c4d6b !important; }
${W} .dropdown-menu {
  border-color: #2c4d6b;
  box-shadow: inset 0 0 0 1px rgba(160, 205, 240, .1), inset 0 40px 36px -32px rgba(80, 150, 210, .22), var(--pt-shadow-lg);
}
${W} .card-store {
  position: relative;
  background-color: #172b40;
  background-image: linear-gradient(to right, #123456 35%, rgba(18, 52, 86, .35)), url(https://cdn.polytoria.com/static/store-bg-DbYLmiES.png);
}
${W} .card-store::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 0;
  box-sizing: border-box;
  pointer-events: none;
  z-index: 5;
  border-style: solid;
  border-color: transparent;
  border-width: 28px 34px 0 34px;
  border-image: url(https://cdn.polytoria.com/static/snow-border-DXAq0fCs.webp) 50 50 0 50 / 28px 34px 0 34px round;
  border-image-outset: 8px 3px 0 3px;
}
${W} .card-store .card-store-text { color: #cfe6f8; }
${W} .card-store .card-store-button { color: #fff; background-color: #2b8fd6; }
${W} .card-store .card-store-button:hover,
${W} .card-store .card-store-button:focus-visible { color: #fff; background-color: #3aa3e8; }
:where(${W}) .kiln-extension-modal,
:where(${W}) .kiln-palette,
:where(${W}) .kiln-banned-modal {
  --kiln-modal-bg: #172b40;
  --kiln-modal-card: #122338;
  --kiln-modal-border: #2c4d6b;
  --kiln-modal-inset: #0f2033;
  --kiln-modal-text: #e3f0fb;
  --kiln-modal-muted: #a9c4db;
  --kiln-modal-line: rgba(160, 205, 240, .14);
  --kiln-modal-hover: #254562;
  --kiln-modal-glow: rgba(80, 150, 210, .25);
  --kiln-modal-backdrop: rgba(10, 22, 36, .85);
  --kiln-modal-warn: #ffb347;
}
:where(${W}) .kiln-pm {
  --kiln-pm-bg: #172b40;
  --kiln-pm-header-bg: #122338;
  --kiln-pm-inset: #0f2033;
  --kiln-pm-inset-text: #e3f0fb;
  --kiln-pm-border: #2c4d6b;
  --kiln-pm-text: #e3f0fb;
}
}
`.trim();

export const NORTHERN_LIGHTS_CSS = `@media (prefers-color-scheme: dark) {
${W}::before,
${W}::after {
  content: "";
  position: fixed;
  left: -15%;
  right: -15%;
  top: -6vh;
  height: 82vh;
  z-index: -1;
  pointer-events: none;
  mix-blend-mode: screen;
  will-change: transform, opacity;
  -webkit-mask-image: linear-gradient(180deg, #000 0, #000 35%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0, #000 35%, transparent 100%);
}
${W}::before {
  background:
    radial-gradient(ellipse 30% 21% at 22% 34%, rgba(64, 255, 140, .49), rgba(64, 255, 140, .38) 25%, rgba(64, 255, 140, .18) 50%, rgba(64, 255, 140, .04) 75%, transparent),
    radial-gradient(ellipse 35% 18% at 58% 24%, rgba(40, 230, 180, .37), rgba(40, 230, 180, .28) 25%, rgba(40, 230, 180, .13) 50%, rgba(40, 230, 180, .03) 75%, transparent),
    radial-gradient(ellipse 24% 20% at 86% 40%, rgba(120, 255, 170, .32), rgba(120, 255, 170, .25) 25%, rgba(120, 255, 170, .11) 50%, rgba(120, 255, 170, .02) 75%, transparent),
    radial-gradient(ellipse 22% 17% at 42% 50%, rgba(150, 90, 255, .24), rgba(150, 90, 255, .18) 25%, rgba(150, 90, 255, .08) 50%, rgba(150, 90, 255, .02) 75%, transparent);
  opacity: .7;
  animation: kiln-aurora-a 24s steps(96) infinite alternate;
}
${W}::after {
  background:
    repeating-linear-gradient(90deg, rgba(120, 255, 190, 0) 0, rgba(120, 255, 190, .15) 3%, rgba(120, 255, 190, 0) 7%, rgba(90, 220, 255, .09) 11%, rgba(90, 220, 255, 0) 15%),
    radial-gradient(ellipse 43% 19% at 50% 28%, rgba(80, 255, 170, .27), rgba(80, 255, 170, .21) 25%, rgba(80, 255, 170, .12) 50%, rgba(80, 255, 170, .03) 75%, transparent),
    radial-gradient(ellipse 19% 15% at 12% 46%, rgba(170, 110, 255, .26), rgba(170, 110, 255, .2) 25%, rgba(170, 110, 255, .1) 50%, rgba(170, 110, 255, .02) 75%, transparent);
  opacity: .5;
  animation: kiln-aurora-b 31s steps(124) infinite alternate;
}
@keyframes kiln-aurora-a {
  0% { transform: translateX(-6%) skewX(-6deg) scaleY(.92); opacity: .5; }
  50% { transform: translateX(3%) skewX(4deg) scaleY(1.08); opacity: .78; }
  100% { transform: translateX(7%) skewX(-3deg) scaleY(.98); opacity: .6; }
}
@keyframes kiln-aurora-b {
  0% { transform: translateX(6%) skewX(5deg) scaleY(1.05); opacity: .35; }
  50% { transform: translateX(-4%) skewX(-5deg) scaleY(.9); opacity: .6; }
  100% { transform: translateX(-7%) skewX(3deg) scaleY(1.1); opacity: .42; }
}
@media (prefers-reduced-motion: reduce) {
  ${W}::before,
  ${W}::after { animation: none; }
}
}
`.trim();
