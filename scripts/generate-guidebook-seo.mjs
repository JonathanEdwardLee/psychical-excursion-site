#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import catalog from "../src/content/guidebookCatalog.json" with { type: "json" };

const origin = catalog.origin;
const pages = catalog.pages;
const contentDir = path.resolve(process.cwd(), "src", "content");

export function sitemapXml() {
  const urls = [
    ...pages.map((page) => `  <url>\n    <loc>${origin}${page.path}</loc>\n    <changefreq>monthly</changefreq>\n  </url>`),
    `  <url>\n    <loc>${origin}/privacy/</loc>\n    <changefreq>yearly</changefreq>\n  </url>`,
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
  return [
    "# Psychical Excursion",
    "",
    "> A free, researched 23-chapter guidebook and local-first practice tool for dream recall, lucid dreaming, hypnagogia, meditation, and out-of-body experience research.",
    "",
    `- Home: ${origin}/`,
    `- Introduction: ${origin}/psychical-excursion/`,
    `- Audiobook: ${origin}/audiobook/`,
    `- Privacy & Contact: ${origin}/privacy/`,
    `- Sitemap: ${origin}/sitemap.xml`,
    `- Built by: Hoopsnake Designs (https://hoopsnakedesigns.com/)`,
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
    return `<main class="pex-static-prerender"><header><h1>Psychical Excursion</h1><p>${escapeHtml(page.description)}</p></header><p><a href="/audiobook/">Hear the free Chapter 1 audiobook sample</a></p><nav aria-label="Guidebook chapters"><h2>Complete 23-Chapter Guidebook</h2><ol>${toc}</ol></nav><footer><p><a href="/privacy/">About, Privacy &amp; Contact</a> · Website design &amp; engineering by <a href="https://hoopsnakedesigns.com/">Hoopsnake Designs</a>.</p></footer></main>`;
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
  writeFileSync(path.join(outDir, "sitemap.xml"), sitemapXml());
  writeFileSync(path.join(outDir, "robots.txt"), robotsTxt());
  writeFileSync(path.join(outDir, "llms.txt"), llmsTxt());
}

const direct = process.argv[1] && path.basename(process.argv[1]) === "generate-guidebook-seo.mjs";
if (direct && process.argv[2]) {
  writeGuidebookSeoFiles(process.argv[2]);
}
