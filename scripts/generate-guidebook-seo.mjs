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
  const privacyHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>About, Privacy &amp; Contact | Psychical Excursion</title>
    <meta name="description" content="About Psychical Excursion, local-first journal privacy guarantees, Google Analytics and AdSense cookie disclosures, and contact information." />
    <link rel="canonical" href="${origin}/privacy/" />
    <meta name="robots" content="index,follow" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1233152868270743" crossorigin="anonymous"></script>
    <style>
      body { font-family: Georgia, "Times New Roman", serif; line-height: 1.7; max-width: 720px; margin: 2.5rem auto; padding: 0 1.25rem; color: #1f2421; background: #f7f5ef; }
      a { color: #24533c; }
      h1, h2 { font-family: system-ui, -apple-system, sans-serif; line-height: 1.3; }
      header, footer { border-color: #d8d3c5; }
      header { border-bottom: 1px solid #d8d3c5; padding-bottom: 1rem; margin-bottom: 1.5rem; }
      footer { border-top: 1px solid #d8d3c5; margin-top: 2.5rem; padding-top: 1rem; font-size: 0.9rem; }
    </style>
  </head>
  <body>
    <header>
      <p><a href="/">← Back to Psychical Excursion</a> · <a href="/psychical-excursion/">Read Chapter 1</a> · <a href="/audiobook/">Audiobook</a></p>
      <h1>About, Privacy &amp; Contact</h1>
    </header>
    <main>
      <h2>About Psychical Excursion</h2>
      <p>Psychical Excursion is a free, researched 23-chapter written guidebook and local-first practice tool covering dream recall, hypnagogia, lucid dreaming, meditation, and out-of-body experience research. The complete written guidebook is free to read online, with an optional full-length digital audiobook available for direct purchase.</p>

      <h2>Local-First Journal Privacy</h2>
      <p>Personal practice notes and dream journal entries created inside the Psychical Excursion web app are stored locally on your own device. Journal entries are never uploaded to our servers and are never shared with analytics or advertising providers.</p>

      <h2>Google Analytics</h2>
      <p>Public guidebook pages use Google Analytics to measure aggregate reading volume and improve the site. Learn how Google uses partner-site data at <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">Google's partner-sites privacy page</a>.</p>

      <h2>Google AdSense &amp; Advertising Cookies</h2>
      <p>Public reading pages on Psychical Excursion may display manual Google AdSense banners to support hosting and publishing costs. Third-party vendors, including Google, use cookies to serve ads based on a visitor's prior visits to this site or other websites. You can opt out of personalized advertising at any time via <a href="https://adssettings.google.com/" rel="noopener noreferrer">Google Ads Settings</a>.</p>
      <p>Advertising is strictly restricted to public reading pages and never appears inside private journal tools or the audiobook checkout flow.</p>

      <h2>Contact</h2>
      <p>For reader questions, audiobook support, or privacy inquiries, email <a href="mailto:projects@hoopsnakedesigns.com">projects@hoopsnakedesigns.com</a>. Psychical Excursion is published and maintained by <a href="https://hoopsnakedesigns.com/" rel="noopener noreferrer">Hoopsnake Designs</a>.</p>
      <p><em>Last updated: December 21, 2026.</em></p>
    </main>
    <footer>
      <p><a href="/">Home</a> · <a href="/psychical-excursion/">Guidebook</a> · <a href="/audiobook/">Audiobook</a> · Website by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a></p>
    </footer>
  </body>
</html>
`;
  const privacyDir = path.join(outDir, "privacy");
  mkdirSync(privacyDir, { recursive: true });
  writeFileSync(path.join(privacyDir, "index.html"), privacyHtml);

  const editorialCss = `
      :root { --paper: #f7f5ef; --card: #ffffff; --ink: #1f2421; --muted: #4b5550; --accent: #24533c; --accent-soft: #e9f0ec; --rule: #d8d3c5; }
      * { box-sizing: border-box; }
      body { font-family: Georgia, "Times New Roman", serif; line-height: 1.72; max-width: 780px; margin: 0 auto; padding: 1.75rem 1.25rem 4rem; color: var(--ink); background: var(--paper); }
      a { color: var(--accent); text-underline-offset: 3px; }
      a:hover { color: #163626; }
      h1, h2, h3, .eyebrow, .meta, .nav-bar, .cta-btn { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
      h1 { font-size: clamp(1.85rem, 4.5vw, 2.55rem); line-height: 1.18; letter-spacing: -0.02em; margin: 0.4rem 0 0.75rem; }
      h2 { font-size: clamp(1.25rem, 3vw, 1.55rem); line-height: 1.28; margin: 2.1rem 0 0.65rem; }
      .nav-bar { display: flex; flex-wrap: wrap; gap: 0.9rem; font-size: 0.9rem; padding-bottom: 1rem; border-bottom: 1px solid var(--rule); margin-bottom: 2rem; }
      .nav-bar a { text-decoration: none; font-weight: 600; }
      .eyebrow { text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.76rem; font-weight: 700; color: var(--accent); margin: 0; }
      .meta { color: var(--muted); font-size: 0.88rem; margin: 0 0 1.4rem; }
      .lead { font-size: 1.14rem; color: #2b332f; border-left: 3px solid var(--accent); padding-left: 1rem; margin: 1.25rem 0 1.75rem; }
      .card-list { display: grid; gap: 1.25rem; margin: 1.5rem 0 2.25rem; }
      .note-card { background: var(--card); border: 1px solid var(--rule); border-radius: 10px; padding: 1.35rem 1.4rem; }
      .note-card h2 { margin: 0.35rem 0 0.5rem; font-size: 1.32rem; }
      .note-card h2 a { text-decoration: none; color: var(--ink); }
      .note-card h2 a:hover { color: var(--accent); }
      .callout { background: var(--accent-soft); border: 1px solid #c3d5cb; border-radius: 10px; padding: 1.35rem 1.4rem; margin: 2.25rem 0; }
      .callout h2 { margin-top: 0; font-size: 1.2rem; }
      .cta-row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1rem; }
      .cta-btn { display: inline-block; padding: 0.68rem 1.15rem; border-radius: 6px; background: var(--accent); color: #fff; text-decoration: none; font-size: 0.92rem; font-weight: 600; }
      .cta-btn:hover { background: #193c2b; color: #fff; }
      .cta-btn.secondary { background: #fff; color: var(--accent); border: 1px solid var(--accent); }
      .faq-item { border-top: 1px solid var(--rule); padding: 1rem 0; }
      .faq-item h3 { margin: 0 0 0.35rem; font-size: 1.05rem; }
      .related-list { padding-left: 1.2rem; }
      .related-list li { margin: 0.45rem 0; }
      footer { border-top: 1px solid var(--rule); margin-top: 3rem; padding-top: 1.2rem; font-size: 0.9rem; color: var(--muted); }
  `;

  const ga4Snippet = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-297PE2TV2R"></script>
    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","G-297PE2TV2R");</script>`;

  const adsenseSnippet = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1233152868270743" crossorigin="anonymous"></script>`;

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
    ${ga4Snippet}
    ${adsenseSnippet}
    <style>${editorialCss}</style>
  </head>
  <body>
    <header>
      <nav class="nav-bar" aria-label="Primary">
        <a href="/">← Psychical Excursion</a>
        <a href="/psychical-excursion/">Read Free Guidebook</a>
        <a href="/audiobook/">Audiobook ($11.11)</a>
        <a href="/privacy/">About &amp; Privacy</a>
      </nav>
      <p class="eyebrow">FIELD NOTES // QUESTIONING &amp; FACT-FINDING</p>
      <h1>Investigative Field Notes</h1>
      <p class="lead">Open-minded inquiry without the hype. Each note separates primary documents and sleep/neuroscience evidence from internet folklore—and gives you a fair, grounded experiment you can test yourself.</p>
    </header>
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
      <p><a href="/">Home</a> · <a href="/psychical-excursion/">Guidebook</a> · <a href="/audiobook/">Audiobook</a> · <a href="/privacy/">About, Privacy &amp; Contact</a> · Website by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a></p>
    </footer>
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
    ${ga4Snippet}
    ${adsenseSnippet}
    <style>${editorialCss}</style>
  </head>
  <body>
    <header>
      <nav class="nav-bar" aria-label="Primary">
        <a href="/field-notes/">← All Field Notes</a>
        <a href="/">Home</a>
        <a href="/psychical-excursion/">Free 23-Chapter Guidebook</a>
        <a href="/audiobook/">Audiobook ($11.11)</a>
      </nav>
      <p class="eyebrow">${escapeHtml(note.category)}</p>
      <h1>${escapeHtml(note.title)}</h1>
      <p class="meta">Published ${escapeHtml(note.published)} · ${escapeHtml(note.readingTime)} · Psychical Excursion Field Notes</p>
      <p class="lead">${escapeHtml(note.lead)}</p>
    </header>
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
      <p><a href="/">Home</a> · <a href="/field-notes/">Field Notes</a> · <a href="/psychical-excursion/">Guidebook</a> · <a href="/audiobook/">Audiobook</a> · <a href="/privacy/">About, Privacy &amp; Contact</a> · Website by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a></p>
    </footer>
  </body>
</html>
`;
    const noteDir = path.join(fieldNotesDir, note.slug);
    mkdirSync(noteDir, { recursive: true });
    writeFileSync(path.join(noteDir, "index.html"), noteHtml);
  }

  writeFileSync(path.join(outDir, "sitemap.xml"), sitemapXml());
  writeFileSync(path.join(outDir, "robots.txt"), robotsTxt());
  writeFileSync(path.join(outDir, "llms.txt"), llmsTxt());
}

const direct = process.argv[1] && path.basename(process.argv[1]) === "generate-guidebook-seo.mjs";
if (direct && process.argv[2]) {
  writeGuidebookSeoFiles(process.argv[2]);
}
