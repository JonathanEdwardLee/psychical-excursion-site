import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AUDIOBOOK_DOWNLOAD_PATH,
  AUDIOBOOK_RETIRED_CHECKOUT_PATH,
  AUDIOBOOK_SUPPORT_LINES,
  AUDIOBOOK_TIP_PAYMENT_LINK,
} from "../content/audiobookDirectSale.ts";
import { AUDIOBOOK_GA4_EVENTS } from "../analytics/audiobookEvents.ts";

function readDeployPhp(name: string): string {
  return readFileSync(path.join(process.cwd(), "deploy", "api", "audiobook", name), "utf8");
}

describe("PEX free audiobook release guards", () => {
  it("serves a public static download path without purchase", () => {
    expect(AUDIOBOOK_DOWNLOAD_PATH).toBe(
      "/audiobook/download/Psychical-Excursion-Audiobook-v1.zip",
    );
    const blob = [
      readFileSync(path.join(process.cwd(), "src", "content", "audiobookDirectSale.ts"), "utf8"),
      readFileSync(path.join(process.cwd(), "src", "ui", "pages", "guidebookAudiobook.ts"), "utf8"),
    ].join("\n");
    expect(blob).not.toMatch(/\$11\.11/);
    expect(blob).not.toMatch(/Buy for/i);
    expect(blob).toMatch(/Download free audiobook/);
  });

  it("retires paid checkout with HTTP 410", () => {
    expect(AUDIOBOOK_RETIRED_CHECKOUT_PATH).toBe("/api/audiobook/checkout.php");
    for (const file of ["checkout.php", "success.php", "download.php"]) {
      const php = readDeployPhp(file);
      expect(php).toMatch(/410/);
      expect(php).not.toMatch(/stripe_price_id/);
      expect(php).not.toMatch(/sk_live_/);
    }
  });

  it("does not embed Stripe secrets in storefront sources", () => {
    const blob = readFileSync(
      path.join(process.cwd(), "src", "content", "audiobookDirectSale.ts"),
      "utf8",
    );
    expect(blob).not.toMatch(/sk_live_|sk_test_/);
    if (AUDIOBOOK_TIP_PAYMENT_LINK) {
      expect(AUDIOBOOK_TIP_PAYMENT_LINK).toMatch(/^https:\/\/(buy|donate)\.stripe\.com\//);
    }
  });

  it("starts download independently of the thank-you dialog", () => {
    const page = readFileSync(
      path.join(process.cwd(), "src", "ui", "pages", "guidebookAudiobook.ts"),
      "utf8",
    );
    expect(page).toMatch(/download:\s*AUDIOBOOK_DOWNLOAD_FILENAME/);
    expect(page).toMatch(/trackAudiobookFreeDownloadInitiated/);
    expect(page).toMatch(/openThankYouDialog/);
    const downloadBlock = page.slice(
      page.indexOf("function bindFreeDownload"),
      page.indexOf("function buildThankYouDialog"),
    );
    expect(downloadBlock).not.toMatch(/preventDefault/);
  });

  it("allows closing the thank-you dialog without blocking delivery", () => {
    const page = readFileSync(
      path.join(process.cwd(), "src", "ui", "pages", "guidebookAudiobook.ts"),
      "utf8",
    );
    expect(page).toMatch(/audiobook-thanks-close/);
    expect(page).toMatch(/dialog\.close/);
  });

  it("defines privacy-safe GA4 audiobook events without payment identifiers", () => {
    const names = [
      AUDIOBOOK_GA4_EVENTS.offerViewed,
      AUDIOBOOK_GA4_EVENTS.sampleStart,
      AUDIOBOOK_GA4_EVENTS.freeDownloadInitiated,
      AUDIOBOOK_GA4_EVENTS.tipClicked,
    ];
    expect(names).not.toContain("pex_audiobook_checkout_start");
    expect(names).not.toContain("pex_audiobook_purchase_confirmed");
    const eventsSource = readFileSync(
      path.join(process.cwd(), "src", "analytics", "audiobookEvents.ts"),
      "utf8",
    );
    expect(eventsSource).not.toMatch(/checkout_start|purchase_confirmed/);
    expect(eventsSource).not.toMatch(/cs_|price_|sk_|email|session_id/i);
  });

  it("omits mandatory purchase refund language from support copy", () => {
    const joined = AUDIOBOOK_SUPPORT_LINES.join(" ");
    expect(joined).not.toMatch(/Stripe payment receipt/);
    expect(joined).not.toMatch(/48 hours/);
    expect(joined).toMatch(/Free download/);
  });

  it("bypasses full ZIP and retired API paths in the service worker", () => {
    const viteConfig = readFileSync(path.join(process.cwd(), "vite.config.ts"), "utf8");
    expect(viteConfig).toMatch(/url\.pathname\.startsWith\("\/api\/audiobook\/"\)/);
    expect(viteConfig).toMatch(/url\.pathname\.startsWith\("\/audiobook\/download\/"\)/);
  });

  it("blocks direct web access to private storage paths in htaccess", () => {
    const htaccess = readFileSync(path.join(process.cwd(), "deploy", ".htaccess"), "utf8");
    expect(htaccess).toMatch(/private/);
    const apiHtaccess = readFileSync(
      path.join(process.cwd(), "deploy", "api", "audiobook", ".htaccess"),
      "utf8",
    );
    for (const endpoint of ["checkout.php", "success.php", "download.php"]) {
      expect(apiHtaccess).toMatch(new RegExp(`<Files "${endpoint}">`));
    }
  });
});