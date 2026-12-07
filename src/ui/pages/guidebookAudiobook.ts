import {
  AUDIOBOOK_AI_NARRATION_LABEL,
  AUDIOBOOK_CHAPTER_COUNT,
  AUDIOBOOK_DOWNLOAD_FILENAME,
  AUDIOBOOK_DOWNLOAD_PATH,
  AUDIOBOOK_FOUNDER_NOTE_PARAGRAPHS,
  AUDIOBOOK_RUNTIME_LABEL,
  AUDIOBOOK_SAMPLE_MP3_PATH,
  AUDIOBOOK_SUPPORT_LINES,
  AUDIOBOOK_THANK_YOU_LEAD,
  AUDIOBOOK_THANK_YOU_TAIL,
  AUDIOBOOK_TIP_PAYMENT_LINK,
  AUDIOBOOK_TITLE,
} from "../../content/audiobookDirectSale.ts";
import { INTRODUCTION_PATH, LANDING_PATH } from "../../content/guidebookCatalog.ts";
import {
  trackAudiobookFreeDownloadInitiated,
  trackAudiobookOfferViewed,
  trackAudiobookSampleStart,
  trackAudiobookTipClicked,
} from "../../analytics/audiobookEvents.ts";
import { el } from "../dom.ts";

function bindSamplePlayer(audio: HTMLAudioElement): void {
  let started = false;
  audio.addEventListener("play", () => {
    if (started) return;
    started = true;
    trackAudiobookSampleStart();
  });
}

function openThankYouDialog(dialog: HTMLDialogElement): void {
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
    return;
  }
  dialog.setAttribute("open", "");
}

function bindFreeDownload(link: HTMLAnchorElement, dialog: HTMLDialogElement): void {
  link.addEventListener("click", () => {
    trackAudiobookFreeDownloadInitiated();
    openThankYouDialog(dialog);
  });
}

function buildThankYouDialog(): HTMLDialogElement {
  const dialog = el("dialog", {
    class: "audiobook-thanks-dialog",
    "aria-labelledby": "audiobook-thanks-title",
    "aria-describedby": "audiobook-thanks-body",
  }) as HTMLDialogElement;

  const closeBtn = el("button", {
    type: "button",
    class: "audiobook-thanks-close",
    autofocus: "",
  }, ["Close"]);

  const tipBtn = el("button", {
    type: "button",
    class: "audiobook-thanks-tip guidebook-next-link",
  }, ["Leave a tip"]);

  const actions = el("div", { class: "audiobook-thanks-actions" }, [tipBtn, closeBtn]);

  dialog.append(
    el("h2", { id: "audiobook-thanks-title", class: "audiobook-thanks-title" }, ["Thank you"]),
    el("p", { id: "audiobook-thanks-body", class: "audiobook-thanks-body" }, [
      `${AUDIOBOOK_THANK_YOU_LEAD} `,
      el("em", {}, ["Psychical Excursion"]),
      `. ${AUDIOBOOK_THANK_YOU_TAIL}`,
    ]),
    actions,
  );

  closeBtn.addEventListener("click", () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });

  if (AUDIOBOOK_TIP_PAYMENT_LINK) {
    tipBtn.addEventListener("click", () => {
      trackAudiobookTipClicked();
      window.open(AUDIOBOOK_TIP_PAYMENT_LINK, "_blank", "noopener,noreferrer");
    });
  } else {
    tipBtn.disabled = true;
    tipBtn.setAttribute("aria-disabled", "true");
    tipBtn.title = "Tip link will be enabled after Hoopsnake Designs Stripe setup.";
  }

  return dialog;
}

export function renderGuidebookAudiobook(main: HTMLElement): void {
  trackAudiobookOfferViewed("audiobook");

  const audio = el("audio", {
    class: "audiobook-sample-player",
    controls: "",
    preload: "metadata",
    "aria-label": "Chapter 1 sample — What Is a Psychical Excursion?",
  }) as HTMLAudioElement;
  audio.src = AUDIOBOOK_SAMPLE_MP3_PATH;
  bindSamplePlayer(audio);

  const thanksDialog = buildThankYouDialog();
  document.body.append(thanksDialog);

  const download = el("a", {
    href: AUDIOBOOK_DOWNLOAD_PATH,
    download: AUDIOBOOK_DOWNLOAD_FILENAME,
    class: "audiobook-download-button guidebook-next-link",
    id: "audiobook-free-download",
  }, [
    "Download free audiobook",
    el("span", { class: "guidebook-next-arrow", "aria-hidden": "true" }, [" →"]),
  ]) as HTMLAnchorElement;
  bindFreeDownload(download, thanksDialog);

  const founderNote = el("div", { class: "audiobook-founder-note" }, [
    el("p", { class: "audiobook-ai-label" }, [AUDIOBOOK_AI_NARRATION_LABEL]),
    ...AUDIOBOOK_FOUNDER_NOTE_PARAGRAPHS.map((paragraph) =>
      el("p", {}, [paragraph]),
    ),
  ]);

  const support = el("ul", { class: "audiobook-support-list" }, [
    ...AUDIOBOOK_SUPPORT_LINES.map((line) => el("li", {}, [line])),
  ]);

  const article = el("article", { class: "guidebook-article audiobook-sale" }, [
    el("p", { class: "guidebook-kicker" }, [
      el("a", { href: LANDING_PATH, class: "guidebook-inline-link" }, ["Home"]),
      " · Audiobook",
    ]),
    el("h1", {}, [AUDIOBOOK_TITLE]),
    el("p", { class: "audiobook-lede" }, [
      `Free download · ${AUDIOBOOK_RUNTIME_LABEL} · ${AUDIOBOOK_CHAPTER_COUNT} chapters · optional tip welcome`,
    ]),
    el("section", { class: "audiobook-sample", "aria-labelledby": "audiobook-sample-heading" }, [
      el("h2", { id: "audiobook-sample-heading" }, ["Free Chapter 1 sample"]),
      el("p", { class: "meta" }, ["Listen before you download the full audiobook. No autoplay."]),
      audio,
    ]),
    el("section", { class: "audiobook-download", "aria-labelledby": "audiobook-download-heading" }, [
      el("h2", { id: "audiobook-download-heading" }, ["Full audiobook"]),
      el("p", {}, ["Complete listening edition (ZIP). No payment required."]),
      download,
    ]),
    el("section", { class: "audiobook-disclosure", "aria-labelledby": "audiobook-disclosure-heading" }, [
      el("h2", { id: "audiobook-disclosure-heading", class: "visually-hidden" }, ["AI narration note"]),
      founderNote,
    ]),
    el("section", { class: "audiobook-support", "aria-labelledby": "audiobook-support-heading" }, [
      el("h2", { id: "audiobook-support-heading" }, ["Download & support"]),
      support,
    ]),
    el("p", { class: "audiobook-free-book" }, [
      "The written guide remains free. ",
      el("a", { href: INTRODUCTION_PATH, class: "guidebook-inline-link" }, ["Read Psychical Excursion"]),
      ".",
    ]),
  ]);

  main.append(article);
}