#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import catalog from "../src/content/guidebookCatalog.json" with { type: "json" };
import { FIELD_NOTES } from "../src/content/fieldNotes.mjs";

const origin = catalog.origin;
const pages = catalog.pages;
const contentDir = path.resolve(process.cwd(), "src", "content");
const LASTMOD = "2026-12-28";

export function sitemapXml() {
  const urls = [
    ...pages.map((page) => `  <url>\n    <loc>${origin}${page.path}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n  </url>`),
    `  <url>\n    <loc>${origin}/field-notes/</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`,
    ...FIELD_NOTES.map((note) => `  <url>\n    <loc>${origin}${note.path}</loc>\n    <lastmod>${note.published}</lastmod>\n    <changefreq>monthly</changefreq>\n  </url>`),
    `  <url>\n    <loc>${origin}/mysteries/</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n  </url>`,
    `  <url>\n    <loc>${origin}/privacy/</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>yearly</changefreq>\n  </url>`,
  ].join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt() {
  return `User-agent: *\nContent-Signal: ai-train=yes, search=yes, ai-input=yes\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
}

export function llmsTxt() {
  const chapterLines = pages
    .filter((p) => p.id === "home" || p.id.startsWith("chapter"))
    .map((p) => `- [${p.title}](${origin}${p.path}): ${p.description}`)
    .join("\n");
  const fieldNoteLines = FIELD_NOTES.map((n) => `- [${n.title}](${origin}${n.path}): ${n.description}`).join("\n");
  return [
    "# Psychical Excursion",
    "",
    "> A free, researched 23-chapter guidebook, investigative Field Notes journal, and local-first practice tool for dream recall, lucid dreaming, hypnagogia, meditation, and out-of-body experience research.",
    "",
    `- [Home](${origin}/)`,
    `- [Introduction (Chapter 1)](${origin}/psychical-excursion/)`,
    `- [Field Notes (Investigative Essays)](${origin}/field-notes/)`,
    `- [Psychical Noir Mysteries (Coming Soon)](${origin}/mysteries/)`,
    `- [Narrated Audiobook ($11.11 + Free Chapter 1 Sample)](${origin}/audiobook/)`,
    `- [About, Privacy & Contact](${origin}/privacy/)`,
    `- [Sitemap](${origin}/sitemap.xml)`,
    `- Built by: [Hoopsnake Designs](https://hoopsnakedesigns.com/)`,
    "",
    "## Field Notes",
    fieldNoteLines,
    "",
    "## Chapters",
    chapterLines,
    "",
  ].join("\n");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function markdownToSemanticHtml(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let para = [];
  let listItems = [];

  const flushPara = () => {
    if (!para.length) return;
    const text = escapeHtml(para.join(" ").trim()).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
    if (text) blocks.push(`<p>${text}</p>`);
    para = [];
  };
  const flushList = () => {
    if (!listItems.length) return;
    blocks.push(`<ul>${listItems.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`);
    listItems = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line === "---") {
      flushPara();
      flushList();
      continue;
    }
    if (line.startsWith("# ")) {
      flushPara();
      flushList();
      blocks.push(`<h1>${escapeHtml(line.slice(2).trim())}</h1>`);
    } else if (line.startsWith("## ")) {
      flushPara();
      flushList();
      blocks.push(`<h2>${escapeHtml(line.slice(3).trim())}</h2>`);
    } else if (line.startsWith("### ")) {
      flushPara();
      flushList();
      blocks.push(`<h3>${escapeHtml(line.slice(4).trim())}</h3>`);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      flushPara();
      listItems.push(line.slice(2).trim());
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return blocks.join("\n");
}

function sourceMarkdownForPage(page) {
  if (page.id === "home") {
    const p = path.join(contentDir, "guidebookManuscript.source.md");
    return existsSync(p) ? readFileSync(p, "utf8") : "";
  }
  const m = /^chapter(\d{2})$/.exec(page.id);
  if (m) {
    const p = path.join(contentDir, `guidebookChapter${m[1]}.source.md`);
    return existsSync(p) ? readFileSync(p, "utf8") : "";
  }
  return "";
}

function buildStaticBody(page, index) {
  const chapterPages = pages.filter((p) => p.id === "home" || p.id.startsWith("chapter"));
  if (page.id === "landing") {
    const toc = chapterPages
      .map((p) => `<li><a href="${p.path}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.description)}</li>`)
      .join("\n");
    const noteLinks = FIELD_NOTES.map(
      (n) => `<li><a href="${n.path}">${escapeHtml(n.shortTitle)}</a> — ${escapeHtml(n.description)}</li>`,
    ).join("\n");
    return `<main class="pex-static-prerender"><header><h1>Psychical Excursion</h1><p>${escapeHtml(page.description)}</p></header><p><a href="/audiobook/">Hear the free Chapter 1 audiobook sample</a> · <a href="/field-notes/">Read investigative Field Notes</a></p><section aria-label="Field Notes"><h2>Investigative Field Notes</h2><ul>${noteLinks}</ul></section><nav aria-label="Guidebook chapters"><h2>Complete 23-Chapter Guidebook</h2><ol>${toc}</ol></nav><footer><p><a href="/privacy/#about">About</a> · <a href="/privacy/">Privacy</a> · <a href="/privacy/#contact">Contact</a> · Website design &amp; engineering by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a>.</p></footer></main>`;
  }
  if (page.id === "audiobook") {
    return `<main class="pex-static-prerender"><article><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p><p>Listen to the free Chapter 1 audio sample or read the complete 23-chapter written guidebook free online.</p><p><a href="/psychical-excursion/">Start reading Chapter 1</a></p></article><footer><p><a href="/privacy/">About, Privacy &amp; Contact</a> · Website design &amp; engineering by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a>.</p></footer></main>`;
  }
  const md = sourceMarkdownForPage(page);
  const bodyHtml = md ? markdownToSemanticHtml(md) : `<h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p>`;
  const prev = index > 0 && chapterPages.includes(pages[index - 1]) ? pages[index - 1] : null;
  const next = index + 1 < pages.length ? pages[index + 1] : null;
  const navLinks = [
    `<a href="/">All chapters</a>`,
    `<a href="/audiobook/">Free audio sample</a>`,
    prev ? `<a href="${prev.path}">Previous: ${escapeHtml(prev.title)}</a>` : "",
    next ? `<a href="${next.path}">Next: ${escapeHtml(next.title)}</a>` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return `<main class="pex-static-prerender"><article>${bodyHtml}</article><nav aria-label="Chapter navigation">${navLinks}</nav><footer><p><a href="/privacy/">About, Privacy &amp; Contact</a> · Website design &amp; engineering by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a>.</p></footer></main>`;
}

function buildJsonLd(page) {
  const canonical = `${origin}${page.path}`;
  if (page.id === "landing") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          name: "Psychical Excursion",
          url: canonical,
          description: page.description,
          address: {
            "@type": "PostalAddress",
            addressLocality: "Mountain Home",
            addressRegion: "AR",
            addressCountry: "US",
          },
          sameAs: [
            "https://hoopsnakedesigns.com/",
            "https://github.com/JonathanEdwardLee",
            "https://www.linkedin.com/in/thewordjonlee",
          ],
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: "projects@hoopsnakedesigns.com",
          },
        },
        {
          "@type": "Book",
          name: "Psychical Excursion",
          url: canonical,
          description: page.description,
          inLanguage: "en",
          isAccessibleForFree: true,
          publisher: { "@type": "Organization", name: "Hoopsnake Designs", url: "https://hoopsnakedesigns.com/" },
        },
        {
          "@type": "WebSite",
          name: "Psychical Excursion",
          url: canonical,
          description: page.description,
        },
        {
          "@type": "Blog",
          name: "Psychical Excursion Field Notes",
          url: `${origin}/field-notes/`,
          description: "Investigative, skeptical-but-open essays on consciousness research, lucid dreaming, the Gateway Process, and remote viewing.",
        },
      ],
    };
  }
  if (page.id === "audiobook") {
    return {
      "@context": "https://schema.org",
      "@type": "Audiobook",
      name: page.title,
      url: canonical,
      description: page.description,
      inLanguage: "en",
    };
  }
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.title,
    description: page.description,
    mainEntityOfPage: canonical,
    isPartOf: { "@type": "Book", name: "Psychical Excursion", url: `${origin}/` },
    inLanguage: "en",
  };
}

function applyHeadAndBody(html, page, index) {
  const title = `${page.title} | Psychical Excursion`;
  const canonical = `${origin}${page.path}`;
  const ogType = page.id === "landing" ? "website" : "article";
  const jsonLd = JSON.stringify(buildJsonLd(page)).replaceAll("</", "<\\/");
  const seoTags = [
    `    <link rel="canonical" href="${canonical}" />`,
    `    <meta name="robots" content="index,follow" />`,
    `    <meta property="og:type" content="${ogType}" />`,
    `    <meta property="og:site_name" content="Psychical Excursion" />`,
    `    <meta property="og:title" content="${escapeHtml(title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(page.description)}" />`,
    `    <meta property="og:url" content="${canonical}" />`,
    `    <meta name="twitter:card" content="summary" />`,
    `    <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(page.description)}" />`,
    `    <script type="application/ld+json">${jsonLd}</script>`,
  ].join("\n");

  let next = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  next = next.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
  );
  if (!next.includes('rel="canonical"')) {
    next = next.replace("</title>", `</title>\n${seoTags}`);
  } else {
    next = next.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`);
  }
  const staticBody = buildStaticBody(page, index);
  next = next.replace('<div id="app"></div>', `<div id="app">${staticBody}</div>`);
  return next;
}

export function writeGuidebookSeoFiles(outDir) {
  const template = readFileSync(path.join(outDir, "index.html"), "utf8");
  for (let i = 0; i < pages.length; i += 1) {
    const page = pages[i];
    const dir = path.join(outDir, page.path.replace(/^\/|\/$/g, ""));
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "index.html"), applyHeadAndBody(template, page, i));
  }
  const themeInitScript = `<script>(function(){try{var t=localStorage.getItem("pex-theme");if(t==="bedtime"||t==="light"){document.documentElement.dataset.theme=t;}}catch(_){}})();</script>`;

  const sharedHeaderHtml = `
    <header class="app-header">
      <a href="/" class="brand-link" aria-label="Psychical Excursion home">
        <img class="brand-logo brand-logo-light" src="/brand/pex-logo-primary.svg" alt="Psychical Excursion" width="220" height="52" decoding="async" />
        <img class="brand-logo brand-logo-reverse" src="/brand/pex-logo-primary-reverse.svg" alt="Psychical Excursion" width="220" height="52" decoding="async" />
      </a>
      <div class="header-tools">
        <button type="button" id="theme-light-dark" class="theme-switch" role="switch" dir="ltr" aria-checked="false" aria-label="Dark appearance">
          <span class="theme-switch-track" aria-hidden="true" dir="ltr"><span class="theme-switch-thumb"></span></span>
        </button>
        <div class="site-menu-wrap">
          <button type="button" id="site-menu-toggle" class="site-menu-btn" aria-label="Site navigation" aria-expanded="false" aria-controls="site-menu-drawer">
            <span class="site-menu-bars" aria-hidden="true"><span></span><span></span><span></span></span>
          </button>
          <nav id="site-menu-drawer" class="site-menu-drawer" aria-label="Site menu" hidden>
            <a href="/psychical-excursion/" class="site-menu-link"><strong>The Guidebook</strong><small>Read all 23 chapters free</small></a>
            <a href="/field-notes/" class="site-menu-link"><strong>Field Notes</strong><small>Investigative essays &amp; self-tests</small></a>
            <a href="/mysteries/" class="site-menu-link site-menu-noir"><strong>Psychical Noir Mysteries</strong><small>Animated crime-noir case files · Coming soon</small></a>
            <a href="/audiobook/" class="site-menu-link"><strong>Audiobook ($11.11)</strong><small>Free 14-min Chapter 1 sample</small></a>
            <a href="/privacy/" class="site-menu-link"><strong>About, Privacy &amp; Contact</strong><small>Local-first journal &amp; studio notes</small></a>
          </nav>
        </div>
      </div>
    </header>`;

  const sharedHeaderScript = `<script>
    (function () {
      var KEY = "pex-theme";
      var root = document.documentElement;
      var btn = document.getElementById("theme-light-dark");
      function syncTheme(mode) {
        var next = mode === "bedtime" ? "bedtime" : "light";
        root.dataset.theme = next;
        if (btn) btn.setAttribute("aria-checked", next === "bedtime" ? "true" : "false");
        try { localStorage.setItem(KEY, next); } catch (_) {}
      }
      var initial = "light";
      try { if (localStorage.getItem(KEY) === "bedtime") initial = "bedtime"; } catch (_) {}
      syncTheme(initial);
      if (btn) {
        btn.addEventListener("click", function () {
          syncTheme(root.dataset.theme === "bedtime" ? "light" : "bedtime");
        });
      }
      var menuBtn = document.getElementById("site-menu-toggle");
      var drawer = document.getElementById("site-menu-drawer");
      var wrap = menuBtn ? menuBtn.closest(".site-menu-wrap") : null;
      function setOpen(open) {
        if (!menuBtn || !drawer) return;
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) drawer.removeAttribute("hidden");
        else drawer.setAttribute("hidden", "hidden");
      }
      if (menuBtn && drawer) {
        menuBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          setOpen(menuBtn.getAttribute("aria-expanded") !== "true");
        });
        document.addEventListener("click", function (ev) {
          if (wrap && !wrap.contains(ev.target)) setOpen(false);
        });
        document.addEventListener("keydown", function (ev) {
          if (ev.key === "Escape") setOpen(false);
        });
      }
    })();
  </script>`;

  const editorialCss = `
      :root { color-scheme: light; --paper: #f7f5ef; --bg-2: #efece3; --card: #ffffff; --ink: #11110f; --muted: #5e5c56; --accent: #24533c; --accent-soft: #e9f0ec; --accent-border: #c3d5cb; --rule: #c9c6bc; --noir: #b8222e; --tap: 2.75rem; }
      :root[data-theme="bedtime"] { color-scheme: dark; --paper: #0c0c0b; --bg-2: #161614; --card: #161614; --ink: #f7f5ef; --muted: #a8a59c; --accent: #8fc7a9; --accent-soft: #15211a; --accent-border: #2a4235; --rule: #2c2c28; --noir: #f05663; }
      * { box-sizing: border-box; }
      html { overflow-x: clip; background: var(--paper); color: var(--ink); }
      body { margin: 0; font-family: Georgia, "Times New Roman", serif; line-height: 1.72; color: var(--ink); background: var(--paper); min-height: 100dvh; }
      a { color: var(--accent); text-underline-offset: 3px; }
      a:hover { opacity: 0.85; }
      h1, h2, h3, .eyebrow, .meta, .cta-btn, .site-menu-link strong { font-family: "Avenir Next", "Helvetica Neue", "Segoe UI", system-ui, sans-serif; }
      .app-header { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.85rem 1.4rem; border-bottom: 1px solid var(--rule); position: sticky; top: 0; background: var(--paper); z-index: 20; }
      .brand-link { display: inline-flex; align-items: center; min-height: var(--tap); max-width: min(17rem, calc(100vw - 8.5rem)); text-decoration: none; }
      .brand-logo { display: block; height: 2.05rem; width: auto; max-width: 100%; }
      .brand-logo-reverse { display: none; }
      :root[data-theme="bedtime"] .brand-logo-light { display: none; }
      :root[data-theme="bedtime"] .brand-logo-reverse { display: block; }
      .header-tools { display: flex; align-items: center; gap: 0.5rem; }
      .theme-switch { appearance: none; -webkit-appearance: none; border: 0; background: transparent; color: inherit; min-height: var(--tap); min-width: var(--tap); padding: 0.55rem 0.28rem; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
      .theme-switch-track { width: 2.3rem; height: 1.22rem; border: 1px solid var(--ink); border-radius: 999px; display: flex; align-items: center; justify-content: flex-end; padding: 0.12rem; }
      .theme-switch-thumb { width: 0.9rem; height: 0.9rem; border-radius: 50%; background: var(--ink); }
      :root[data-theme="bedtime"] .theme-switch-track { justify-content: flex-start; }
      .site-menu-wrap { position: relative; display: inline-flex; align-items: center; }
      .site-menu-btn { appearance: none; border: 1px solid var(--rule); border-radius: 6px; background: transparent; color: var(--ink); min-height: var(--tap); min-width: var(--tap); padding: 0.45rem; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
      .site-menu-btn:hover { border-color: var(--ink); background: var(--bg-2); }
      .site-menu-bars { display: grid; gap: 4px; width: 18px; }
      .site-menu-bars span { display: block; height: 2px; width: 100%; background: var(--ink); border-radius: 1px; }
      .site-menu-drawer { position: absolute; top: calc(100% + 0.5rem); right: 0; width: min(19rem, calc(100vw - 1.5rem)); background: var(--paper); border: 1px solid var(--rule); border-radius: 10px; box-shadow: 0 14px 36px rgba(0,0,0,0.32); padding: 0.45rem; display: grid; gap: 0.25rem; z-index: 30; }
      .site-menu-drawer[hidden] { display: none; }
      .site-menu-link { display: grid; gap: 0.12rem; padding: 0.65rem 0.75rem; border-radius: 6px; text-decoration: none; color: var(--ink); }
      .site-menu-link:hover { background: var(--bg-2); }
      .site-menu-link strong { font-size: 0.92rem; font-weight: 600; }
      .site-menu-link small { font-size: 0.78rem; color: var(--muted); }
      .site-menu-noir strong { color: var(--noir); }
      .page-shell { max-width: 780px; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
      h1 { font-size: clamp(1.85rem, 4.5vw, 2.55rem); line-height: 1.18; letter-spacing: -0.02em; margin: 0.4rem 0 0.75rem; }
      h2 { font-size: clamp(1.25rem, 3vw, 1.55rem); line-height: 1.28; margin: 2.1rem 0 0.65rem; }
      .eyebrow { text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.76rem; font-weight: 700; color: var(--accent); margin: 0; }
      .meta { color: var(--muted); font-size: 0.88rem; margin: 0 0 1.4rem; }
      .lead { font-size: 1.12rem; color: var(--ink); opacity: 0.92; border-left: 3px solid var(--accent); padding-left: 1rem; margin: 1.25rem 0 1.75rem; }
      .card-list { display: grid; gap: 1.25rem; margin: 1.5rem 0 2.25rem; }
      .note-card { background: var(--card); border: 1px solid var(--rule); border-radius: 10px; padding: 1.35rem 1.4rem; }
      .note-card h2 { margin: 0.35rem 0 0.5rem; font-size: 1.32rem; }
      .note-card h2 a { text-decoration: none; color: var(--ink); }
      .note-card h2 a:hover { color: var(--accent); }
      .callout { background: var(--accent-soft); border: 1px solid var(--accent-border); border-radius: 10px; padding: 1.35rem 1.4rem; margin: 2.25rem 0; }
      .callout h2 { margin-top: 0; font-size: 1.2rem; }
      .cta-row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1rem; }
      .cta-btn { display: inline-block; padding: 0.68rem 1.15rem; border-radius: 6px; background: var(--accent); color: var(--paper); text-decoration: none; font-size: 0.92rem; font-weight: 600; }
      .cta-btn.secondary { background: transparent; color: var(--accent); border: 1px solid var(--accent); }
      .faq-item { border-top: 1px solid var(--rule); padding: 1rem 0; }
      .faq-item h3 { margin: 0 0 0.35rem; font-size: 1.05rem; }
      .related-list { padding-left: 1.2rem; }
      .related-list li { margin: 0.45rem 0; }
      .noir-hero { background: #0a0a0b; color: #f4f2ec; border: 1px solid #2b2b2e; border-radius: 12px; padding: 2rem 1.6rem; margin-bottom: 2rem; position: relative; overflow: hidden; }
      .noir-hero .eyebrow { color: #f05663; }
      .noir-hero h1 { color: #ffffff; margin-top: 0.5rem; }
      .noir-hero p { color: #d0cdc5; }
      .noir-card { background: var(--card); border: 1px solid var(--rule); border-left: 4px solid var(--noir); border-radius: 8px; padding: 1.25rem 1.35rem; }
      .noir-card .eyebrow { color: var(--noir); }
      footer { border-top: 1px solid var(--rule); margin-top: 3rem; padding-top: 1.2rem; font-size: 0.9rem; color: var(--muted); }
  `;

  const ga4Snippet = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-297PE2TV2R"></script>
    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","G-297PE2TV2R");</script>`;

  const adsenseSnippet = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1233152868270743" crossorigin="anonymous"></script>`;

  const privacyHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>About, Privacy &amp; Contact | Psychical Excursion</title>
    <meta name="description" content="About Psychical Excursion, local-first journal privacy guarantees, Google Analytics and AdSense cookie disclosures, and contact information." />
    <link rel="canonical" href="${origin}/privacy/" />
    <meta name="robots" content="index,follow" />
    ${themeInitScript}
    ${ga4Snippet}
    ${adsenseSnippet}
    <style>${editorialCss}</style>
  </head>
  <body>
    ${sharedHeaderHtml}
    <div class="page-shell">
      <p class="eyebrow">ABOUT &amp; PRIVACY</p>
      <h1>About, Privacy &amp; Contact</h1>
    <main>
      <h2 id="about">About Psychical Excursion</h2>
      <p>Psychical Excursion is a free, researched 23-chapter written guidebook, investigative Field Notes journal, and local-first practice tool covering dream recall, hypnagogia, lucid dreaming, meditation, and out-of-body experience research. The complete written guidebook is free to read online, with an optional full-length digital audiobook available for direct purchase.</p>

      <h2>Local-First Journal Privacy</h2>
      <p>Personal practice notes and dream journal entries created inside the Psychical Excursion web app are stored locally on your own device. Journal entries are never uploaded to our servers and are never shared with analytics or advertising providers.</p>

      <h2>Google Analytics</h2>
      <p>Public guidebook pages use Google Analytics to measure aggregate reading volume and improve the site. Learn how Google uses partner-site data at <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">Google's partner-sites privacy page</a>.</p>

      <h2>Google AdSense &amp; Advertising Cookies</h2>
      <p>Public reading pages on Psychical Excursion may display manual Google AdSense banners to support hosting and publishing costs. Third-party vendors, including Google, use cookies to serve ads based on a visitor's prior visits to this site or other websites. You can opt out of personalized advertising at any time via <a href="https://adssettings.google.com/" rel="noopener noreferrer">Google Ads Settings</a>.</p>
      <p>Advertising is strictly restricted to public reading pages and never appears inside private journal tools or the audiobook checkout flow.</p>

      <h2 id="contact">Contact</h2>
      <p>For reader questions, audiobook support, or privacy inquiries, email <a href="mailto:projects@hoopsnakedesigns.com">projects@hoopsnakedesigns.com</a>. Psychical Excursion is published and maintained by <a href="https://hoopsnakedesigns.com/" rel="noopener noreferrer">Hoopsnake Designs</a>.</p>
      <p><em>Last updated: December 28, 2026.</em></p>
    </main>
    <footer>
      <p><a href="/">Home</a> · <a href="/field-notes/">Field Notes</a> · <a href="/mysteries/">Noir Mysteries</a> · <a href="/psychical-excursion/">Guidebook</a> · <a href="/audiobook/">Audiobook</a> · Website by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a></p>
    </footer>
    </div>
    ${sharedHeaderScript}
  </body>
</html>
`;
  const privacyDir = path.join(outDir, "privacy");
  mkdirSync(privacyDir, { recursive: true });
  writeFileSync(path.join(privacyDir, "index.html"), privacyHtml);

  const fieldNotesIndexLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        name: "Psychical Excursion Field Notes",
        url: `${origin}/field-notes/`,
        description: "Investigative, skeptical-but-open essays on the Gateway Process, lucid dreaming vibrations, out-of-body experiences, and remote viewing protocols.",
        publisher: { "@type": "Organization", name: "Hoopsnake Designs", url: "https://hoopsnakedesigns.com/" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Psychical Excursion", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Field Notes", item: `${origin}/field-notes/` },
        ],
      },
    ],
  }).replaceAll("</", "<\\/");

  const fieldNotesIndexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Field Notes — Investigative Consciousness &amp; Dream Research | Psychical Excursion</title>
    <meta name="description" content="Skeptical, fact-finding, open-minded essays examining the CIA Gateway Process, lucid dreaming vibrations, out-of-body reports, and blind remote viewing protocols." />
    <link rel="canonical" href="${origin}/field-notes/" />
    <meta name="robots" content="index,follow" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Psychical Excursion" />
    <meta property="og:title" content="Field Notes | Psychical Excursion" />
    <meta property="og:description" content="Questioning, fact-finding, open-minded essays on the Gateway Process, lucid dreaming, OBEs, and perception experiments." />
    <meta property="og:url" content="${origin}/field-notes/" />
    <script type="application/ld+json">${fieldNotesIndexLd}</script>
    ${themeInitScript}
    ${ga4Snippet}
    ${adsenseSnippet}
    <style>${editorialCss}</style>
  </head>
  <body>
    ${sharedHeaderHtml}
    <div class="page-shell">
      <p class="eyebrow">FIELD NOTES // QUESTIONING &amp; FACT-FINDING</p>
      <h1>Investigative Field Notes</h1>
      <p class="lead">Open-minded inquiry without the hype. Each note separates primary documents and sleep/neuroscience evidence from internet folklore—and gives you a fair, grounded experiment you can test yourself.</p>
    <main>
      <section class="card-list" aria-label="Published Field Notes">
        ${FIELD_NOTES.map(
          (note) => `<article class="note-card">
          <p class="eyebrow">${escapeHtml(note.category)}</p>
          <h2><a href="${note.path}">${escapeHtml(note.title)}</a></h2>
          <p class="meta">${escapeHtml(note.published)} · ${escapeHtml(note.readingTime)}</p>
          <p>${escapeHtml(note.description)}</p>
          <p><a href="${note.path}">Read full Field Note →</a></p>
        </article>`,
        ).join("\n")}
      </section>
      <section class="callout">
        <h2>Go deeper with the complete 23-chapter guidebook</h2>
        <p>Read all 23 chapters free online, or listen to the free Chapter 1 narrated sample of the First Edition Audiobook ($11.11).</p>
        <div class="cta-row">
          <a class="cta-btn" href="/audiobook/">Listen to Chapter 1 sample</a>
          <a class="cta-btn secondary" href="/psychical-excursion/">Start reading Chapter 1 free</a>
        </div>
      </section>
    </main>
    <footer>
      <p><a href="/">Home</a> · <a href="/psychical-excursion/">Guidebook</a> · <a href="/mysteries/">Noir Mysteries</a> · <a href="/audiobook/">Audiobook</a> · <a href="/privacy/">About, Privacy &amp; Contact</a> · Website by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a></p>
    </footer>
    </div>
    ${sharedHeaderScript}
  </body>
</html>
`;

  const fieldNotesDir = path.join(outDir, "field-notes");
  mkdirSync(fieldNotesDir, { recursive: true });
  writeFileSync(path.join(fieldNotesDir, "index.html"), fieldNotesIndexHtml);

  for (const note of FIELD_NOTES) {
    const noteUrl = `${origin}${note.path}`;
    const noteLd = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Article",
          headline: note.title,
          description: note.description,
          datePublished: note.published,
          dateModified: note.published,
          mainEntityOfPage: noteUrl,
          author: { "@type": "Person", name: "Jonathan Edward Lee" },
          publisher: { "@type": "Organization", name: "Hoopsnake Designs", url: "https://hoopsnakedesigns.com/" },
          isPartOf: { "@type": "Blog", name: "Psychical Excursion Field Notes", url: `${origin}/field-notes/` },
          inLanguage: "en",
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Psychical Excursion", item: `${origin}/` },
            { "@type": "ListItem", position: 2, name: "Field Notes", item: `${origin}/field-notes/` },
            { "@type": "ListItem", position: 3, name: note.shortTitle, item: noteUrl },
          ],
        },
        {
          "@type": "FAQPage",
          mainEntity: note.faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        },
      ],
    }).replaceAll("</", "<\\/");

    const noteHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(note.shortTitle)} | Psychical Excursion Field Notes</title>
    <meta name="description" content="${escapeHtml(note.description)}" />
    <link rel="canonical" href="${noteUrl}" />
    <meta name="robots" content="index,follow" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Psychical Excursion" />
    <meta property="og:title" content="${escapeHtml(note.title)}" />
    <meta property="og:description" content="${escapeHtml(note.description)}" />
    <meta property="og:url" content="${noteUrl}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(note.title)}" />
    <meta name="twitter:description" content="${escapeHtml(note.description)}" />
    <script type="application/ld+json">${noteLd}</script>
    ${themeInitScript}
    ${ga4Snippet}
    ${adsenseSnippet}
    <style>${editorialCss}</style>
  </head>
  <body>
    ${sharedHeaderHtml}
    <div class="page-shell">
      <p class="eyebrow">${escapeHtml(note.category)}</p>
      <h1>${escapeHtml(note.title)}</h1>
      <p class="meta">Published ${escapeHtml(note.published)} · ${escapeHtml(note.readingTime)} · <a href="/field-notes/">All Field Notes</a></p>
      <p class="lead">${escapeHtml(note.lead)}</p>
    <main>
      <article>
        ${note.sections
          .map(
            (sec) => `<h2>${escapeHtml(sec.heading)}</h2>\n${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n")}`,
          )
          .join("\n")}
        <section aria-label="Frequently Asked Questions">
          <h2>Quick Questions &amp; Straight Answers</h2>
          ${note.faq
            .map((item) => `<div class="faq-item"><h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p></div>`)
            .join("\n")}
        </section>
      </article>
      <section aria-label="Related Guidebook Chapters">
        <h2>Related Free Chapters in Psychical Excursion</h2>
        <ul class="related-list">
          ${note.relatedChapters.map((ch) => `<li><a href="${ch.href}">${escapeHtml(ch.label)}</a></li>`).join("\n")}
        </ul>
      </section>
      <section class="callout">
        <h2>Prefer to listen? Hear Chapter 1 free.</h2>
        <p>Psychical Excursion is a complete 23-chapter researched guide to dream recall, lucid dreaming, hypnagogia, and out-of-body practice—free to read online, or available as a narrated First Edition Audiobook ($11.11).</p>
        <div class="cta-row">
          <a class="cta-btn" href="/audiobook/">Play free Chapter 1 audio sample</a>
          <a class="cta-btn secondary" href="/field-notes/">Browse all Field Notes</a>
        </div>
      </section>
    </main>
    <footer>
      <p><a href="/">Home</a> · <a href="/field-notes/">Field Notes</a> · <a href="/mysteries/">Noir Mysteries</a> · <a href="/psychical-excursion/">Guidebook</a> · <a href="/audiobook/">Audiobook</a> · <a href="/privacy/">About, Privacy &amp; Contact</a> · Website by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a></p>
    </footer>
    </div>
    ${sharedHeaderScript}
  </body>
</html>
`;
    const noteDir = path.join(fieldNotesDir, note.slug);
    mkdirSync(noteDir, { recursive: true });
    writeFileSync(path.join(noteDir, "index.html"), noteHtml);
  }

  const mysteriesHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Psychical Noir — Animated Psychic Mysteries | Psychical Excursion</title>
    <meta name="description" content="Coming soon: stark crime-noir animated psychic mysteries in high-contrast ink and crimson, investigating out-of-body alibis, hidden frequencies, and blind remote-viewing case files." />
    <link rel="canonical" href="${origin}/mysteries/" />
    <meta name="robots" content="index,follow" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Psychical Excursion" />
    <meta property="og:title" content="Psychical Noir — Animated Psychic Mysteries" />
    <meta property="og:description" content="Crime noir meets consciousness research: dramatic, high-contrast animated psychic mysteries presented like cold case files." />
    <meta property="og:url" content="${origin}/mysteries/" />
    ${themeInitScript}
    ${ga4Snippet}
    ${adsenseSnippet}
    <style>${editorialCss}</style>
  </head>
  <body>
    ${sharedHeaderHtml}
    <div class="page-shell">
      <main>
        <section class="noir-hero">
          <svg viewBox="0 0 640 110" width="100%" height="92" aria-hidden="true" style="display:block;margin-bottom:1rem;opacity:0.9;">
            <rect width="640" height="110" fill="#050506" />
            <g stroke="#2a2a2e" stroke-width="1">
              <line x1="40" y1="0" x2="10" y2="110" /><line x1="120" y1="0" x2="90" y2="110" />
              <line x1="220" y1="0" x2="190" y2="110" /><line x1="340" y1="0" x2="310" y2="110" />
              <line x1="460" y1="0" x2="430" y2="110" /><line x1="560" y1="0" x2="530" y2="110" />
            </g>
            <rect x="44" y="34" width="68" height="76" fill="#141418" />
            <rect x="132" y="18" width="96" height="92" fill="#101013" />
            <rect x="260" y="42" width="110" height="68" fill="#16161b" />
            <rect x="410" y="22" width="84" height="88" fill="#121216" />
            <rect x="524" y="38" width="72" height="72" fill="#17171d" />
            <rect x="166" y="40" width="14" height="18" fill="#c81e2b" />
            <circle cx="515" cy="24" r="10" fill="#f4f2ec" opacity="0.85" />
          </svg>
          <p class="eyebrow">IN DEVELOPMENT // CRIME NOIR ANIMATED SERIES</p>
          <h1>Psychical Noir: Animated Psychic Mysteries</h1>
          <p>Stark monochrome shadows, rain-slicked streets, a single slash of crimson—and a detective who refuses to accept either blind belief or lazy dismissal. Dramatic animated shorts investigating real-world consciousness anomalies like cold case files.</p>
        </section>

        <section class="card-list" aria-label="Upcoming Case Files">
          <article class="noir-card">
            <p class="eyebrow">CASE FILE 01 // OUT-OF-BODY ALIBI</p>
            <h2>The Seventh-Floor Witness</h2>
            <p>A hospital patient in cardiac arrest describes a neon sign and a silver lighter dropped three blocks away. Coincidence, reconstructed memory, or an impossible vantage point? We lay out every timeline anomaly frame by frame.</p>
          </article>
          <article class="noir-card">
            <p class="eyebrow">CASE FILE 02 // BINAURAL TAPE ARCHIVE</p>
            <h2>Frequency 4.5</h2>
            <p>A reel-to-reel audio experiment from a forgotten 1983 basement study leaves behind six contradictory transcripts. What happens when you strip away the Cold War myth and test the raw audio protocol at 2:00 a.m.?</p>
          </article>
          <article class="noir-card">
            <p class="eyebrow">CASE FILE 03 // BLIND TARGET PROTOCOL</p>
            <h2>Envelope 404</h2>
            <p>Six sealed coordinates, one missing courier, and a sketch that matches the wrong side of the river—until the tide drops. Built around real Controlled Remote Viewing blinding rules and analytical overlay traps.</p>
          </article>
        </section>

        <section class="callout">
          <h2>Explore the research behind the mysteries</h2>
          <p>While the animated case files are in production, read the investigative Field Notes or start the free 23-chapter Psychical Excursion guidebook.</p>
          <div class="cta-row">
            <a class="cta-btn" href="/field-notes/">Read Field Notes</a>
            <a class="cta-btn secondary" href="/psychical-excursion/">Start the 23-Chapter Guidebook</a>
          </div>
        </section>
      </main>
      <footer>
        <p><a href="/">Home</a> · <a href="/field-notes/">Field Notes</a> · <a href="/psychical-excursion/">Guidebook</a> · <a href="/audiobook/">Audiobook</a> · <a href="/privacy/">About, Privacy &amp; Contact</a> · Website by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a></p>
      </footer>
    </div>
    ${sharedHeaderScript}
  </body>
</html>
`;
  const mysteriesDir = path.join(outDir, "mysteries");
  mkdirSync(mysteriesDir, { recursive: true });
  writeFileSync(path.join(mysteriesDir, "index.html"), mysteriesHtml);

  writeFileSync(path.join(outDir, "sitemap.xml"), sitemapXml());
  writeFileSync(path.join(outDir, "robots.txt"), robotsTxt());
  writeFileSync(path.join(outDir, "llms.txt"), llmsTxt());
}

const direct = process.argv[1] && path.basename(process.argv[1]) === "generate-guidebook-seo.mjs";
if (direct && process.argv[2]) {
  writeGuidebookSeoFiles(process.argv[2]);
}
