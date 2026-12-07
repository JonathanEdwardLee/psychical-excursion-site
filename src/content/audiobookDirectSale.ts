/** Audiobook release constants (free download + optional tip via Hoopsnake Designs Stripe). */

export const AUDIOBOOK_TITLE = "Psychical Excursion — First Edition Audiobook";

export const AUDIOBOOK_RUNTIME_LABEL = "approximately 6½ hours";

export const AUDIOBOOK_CHAPTER_COUNT = 23;

export const AUDIOBOOK_PATH = "/audiobook/";

export const AUDIOBOOK_SAMPLE_MP3_PATH = "/audiobook/sample/chapter-01.mp3";

/** Public static download of the accepted listening-edition ZIP (uploaded at deploy; not in Git). */
export const AUDIOBOOK_DOWNLOAD_PATH =
  "/audiobook/download/Psychical-Excursion-Audiobook-v1.zip";

export const AUDIOBOOK_DOWNLOAD_FILENAME = "Psychical-Excursion-Audiobook-v1.zip";

/**
 * Hoopsnake Designs Stripe Payment Link (customer chooses one-time USD amount).
 * Public URL only — no secret keys. Set before enabling live tips.
 */
export const AUDIOBOOK_TIP_PAYMENT_LINK = "";

export const AUDIOBOOK_AI_NARRATION_LABEL =
  "First-edition audiobook narrated with AI — a note from Jonathan below.";

export const AUDIOBOOK_FOUNDER_NOTE_PARAGRAPHS: readonly string[] = [
  "Thank you for being here and considering my book.",
  "I wrote Psychical Excursion as an experiment for myself and for anyone else curious enough to try some of these researched techniques and see what happens.",
  "Personally, I love audiobooks, and I wanted to make this first edition available without waiting another year to record it myself. So I chose to use AI narration.",
  "I know AI narration isn’t for everyone. I actually like what it brings to this book. There’s something a little futuristic and surreal about hearing an artificial voice guide you through dreams, altered states, consciousness, and a subject that already sits somewhere between science and the strange.",
  "This is the first edition, and in a lot of ways I’m still testing the waters. If people enjoy it and the book finds an audience, I’d love to narrate a future edition myself.",
  "For now, listen to the free sample and decide whether this version feels right for you.",
  "I hope you enjoy the experiment.",
  "I’ll meet you in the dream realm.",
  "— Jonathan Lee",
];

export const AUDIOBOOK_THANK_YOU_LEAD = "Thanks for downloading";
export const AUDIOBOOK_THANK_YOU_TAIL =
  "If you’d like to support my work and help me make more audiobooks, you can leave an optional tip. Enjoy the listen!";

export const AUDIOBOOK_SUPPORT_LINES: readonly string[] = [
  "Free download: ZIP with 24 MP3 tracks (opening intro and Chapters 01–23).",
  "No payment, account or email is required.",
  "Optional tips support Jonathan’s work through Hoopsnake Designs (Stripe). Tips are not tax-deductible donations.",
  "If a downloaded file will not open, email support@psychicalexcursion.com with a short description of the problem.",
];

/** Legacy paid-checkout path — server returns HTTP 410. */
export const AUDIOBOOK_RETIRED_CHECKOUT_PATH = "/api/audiobook/checkout.php";

export const AUDIOBOOK_SAMPLE_OPERATOR_CONTRACT = {
  publicPath: AUDIOBOOK_SAMPLE_MP3_PATH,
  sourceTrackFile: "01-PEX-AUDIO-01-what-is-a-psychical-excursion.mp3",
  sourcePackage: "Founder-approved listening edition (24 tracks)",
} as const;