import { catalogPageByPublicPage, documentTitleForCatalog, LANDING_PATH } from "../content/guidebookCatalog.ts";
import { applyTheme, readTheme, toggleTheme } from "../theme.ts";
import { el, text } from "./dom.ts";
import { renderAmbientLayer, type AmbientMode } from "./guidebookAmbient.ts";
import type { GuidebookPublicPage } from "./guidebookRoute.ts";
import { bindInPageCitations } from "./guidebookRichText.ts";
import { renderSkyWidget } from "./skyWidget.ts";
import { renderGuidebookChapterMenu } from "./guidebookChapterMenu.ts";

function ambientFor(page: GuidebookPublicPage): AmbientMode {
  if (page === "chapter01") return "memory";
  if (page === "chapter02") return "notice";
  if (page === "chapter03") return "recognize";
  if (page === "chapter04") return "body";
  return "orbit";
}

function documentTitleFor(page: GuidebookPublicPage): string {
  const catalog = catalogPageByPublicPage(page);
  if (!catalog) return "Psychical Excursion";
  return documentTitleForCatalog(catalog.title);
}

export function renderGuidebookChrome(
  root: HTMLElement,
  page: GuidebookPublicPage,
): { main: HTMLElement } {
  applyTheme();
  document.title = documentTitleFor(page);
  root.replaceChildren();
  const skip = el("a", { class: "skip-link", href: "#main" }, ["Skip to content"]);
  const ambientMode = ambientFor(page);
  const ambient = renderAmbientLayer(ambientMode);
  const themeBtn = themeSwitch();
  const header = el("header", { class: "app-header guidebook-header" }, [
    el("a", { href: LANDING_PATH, class: "brand-link", "aria-label": "Psychical Excursion home" }, [
      el("img", {
        class: "brand-logo brand-logo-light",
        src: "/brand/pex-logo-primary.svg",
        alt: "",
        width: "220",
        height: "52",
        decoding: "async",
      }),
      el("img", {
        class: "brand-logo brand-logo-reverse",
        src: "/brand/pex-logo-primary-reverse.svg",
        alt: "",
        width: "220",
        height: "52",
        decoding: "async",
      }),
    ]),
    el("div", { class: "header-tools guidebook-tools" }, [
      renderSkyWidget(),
      el("span", { class: "guidebook-tools-rule", "aria-hidden": "true" }),
      themeBtn,
      siteHamburgerMenu(),
    ]),
  ]);
  const live = el("div", { id: "live-status", class: "visually-hidden", "aria-live": "polite" });
  const main = el("main", {
    id: "main",
    class: "main-stage guidebook-main",
    tabindex: "-1",
    "data-guidebook-page": page,
  });
  const footer = el("footer", { class: "site-footer guidebook-footer" }, [
    el("p", { class: "attribution" }, [
      el("a", { href: "/field-notes/" }, ["Field Notes"]),
      text(" · "),
      el("a", { href: "/audiobook/" }, ["Audiobook"]),
      text(" · "),
      el("a", { href: "/privacy/" }, ["About, Privacy & Contact"]),
      text(" · Website by "),
      el("a", { href: "https://hoopsnakedesigns.com/", rel: "noreferrer" }, ["Hoopsnake Designs"]),
    ]),
  ]);
  const frame = el("div", {
    class: "app-frame guidebook-frame",
    "data-ambient": ambientMode satisfies AmbientMode,
  }, page === "landing" || page === "audiobook"
    ? [header, live, main, footer]
    : [header, live, main, footer, renderGuidebookChapterMenu(page)]);
  root.append(skip, ambient, frame);
  return { main };
}

export function finalizeGuidebookPage(root: HTMLElement): void {
  bindInPageCitations(root);
}

function themeSwitch(): HTMLButtonElement {
  const dark = readTheme() === "bedtime";
  const button = el("button", {
    type: "button",
    id: "theme-light-dark",
    class: "theme-switch",
    role: "switch",
    dir: "ltr",
    "aria-checked": dark ? "true" : "false",
    "aria-label": "Dark appearance",
  }, [el("span", { class: "theme-switch-track", "aria-hidden": "true", dir: "ltr" }, [
    el("span", { class: "theme-switch-thumb" }),
  ])]);
  button.addEventListener("click", () => {
    const mode = toggleTheme();
    const nowDark = mode === "bedtime";
    button.setAttribute("aria-checked", nowDark ? "true" : "false");
  });
  return button;
}

function siteHamburgerMenu(): HTMLElement {
  const wrap = el("div", { class: "site-menu-wrap" });
  const btn = el("button", {
    type: "button",
    id: "site-menu-toggle",
    class: "site-menu-btn",
    "aria-label": "Site navigation",
    "aria-expanded": "false",
    "aria-controls": "site-menu-drawer",
  }, [
    el("span", { class: "site-menu-bars", "aria-hidden": "true" }, [
      el("span"),
      el("span"),
      el("span"),
    ]),
  ]);

  const drawer = el("nav", {
    id: "site-menu-drawer",
    class: "site-menu-drawer",
    "aria-label": "Site menu",
    hidden: "hidden",
  }, [
    el("a", { href: "/psychical-excursion/", class: "site-menu-link" }, [
      el("strong", {}, ["The Guidebook"]),
      el("small", {}, ["Read all 23 chapters free"]),
    ]),
    el("a", { href: "/field-notes/", class: "site-menu-link" }, [
      el("strong", {}, ["Field Notes"]),
      el("small", {}, ["Investigative essays & self-tests"]),
    ]),
    el("a", { href: "/mysteries/", class: "site-menu-link site-menu-noir" }, [
      el("strong", {}, ["Psychical Noir Mysteries"]),
      el("small", {}, ["Animated crime-noir case files · Coming soon"]),
    ]),
    el("a", { href: "/audiobook/", class: "site-menu-link" }, [
      el("strong", {}, ["Audiobook ($11.11)"]),
      el("small", {}, ["Free 14-min Chapter 1 sample"]),
    ]),
    el("a", { href: "/privacy/", class: "site-menu-link" }, [
      el("strong", {}, ["About, Privacy & Contact"]),
      el("small", {}, ["Local-first journal & studio notes"]),
    ]),
  ]);

  const setOpen = (open: boolean) => {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      drawer.removeAttribute("hidden");
    } else {
      drawer.setAttribute("hidden", "hidden");
    }
  };

  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    setOpen(btn.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("click", (ev) => {
    if (!wrap.contains(ev.target as Node)) setOpen(false);
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") setOpen(false);
  });

  wrap.append(btn, drawer);
  return wrap;
}
