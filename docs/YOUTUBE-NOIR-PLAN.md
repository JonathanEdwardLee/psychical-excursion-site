# Psychical Noir — YouTube & Animated Mysteries Master Plan (AI Handoff Ready)

**Created:** 2026-12-28  
**Owner:** Jonathan Edward Lee (`Psychical Excursion` / `Hoopsnake Designs`)  
**Website Hub:** `https://psychicalexcursion.com/mysteries/` · `https://psychicalexcursion.com/field-notes/`  
**Audiobook Funnel ($11.11 / $10.55 net):** `https://psychical-excursion-shop.fourthwall.com/products/psychical-excursion-first-edition-audiobook` *(switch `/audiobook/` buy button to this URL as soon as Fourthwall store is flipped from `Coming soon` → Live)*  
**Reference Production Engine:** `C:\Projects\TheEveningDrama` (`canon/PRODUCTION_PLAYBOOK_v2.md`, `DECISIONS.md`, `STATUS.md`, `pipeline/`, `.venv-ep003/`, `tools/anime4k/`)

> **Instructions for the Next AI Session:** Read this file first before generating any script, storyboard, or video asset. Everything below synthesizes the real production data and hard-won lessons from `C:\Projects\TheEveningDrama` (EP000–EP013) so you can start producing `PEX-YT-001` immediately with `$0` extra cash and zero repeated mistakes.

---

## 1. Channel Concept & Editorial Identity

- **Working Series Identity:** **Psychical Noir** (Psychical Excursion YouTube) — *Sin City crime-noir animation meets real investigative science.*
- **Audience:** Curious, skeptical-but-open adults (**18+, strictly NO kids**).
- **Editorial Stance:** Refuse both blind woo-woo belief and lazy dismissal. Every episode investigates a real psychic claim, astral/OBE report, documented human "superpower," or small-town anomaly like a noir detective examining a cold case—bringing **real primary documents, peer-reviewed neuroscience/physics data, and a fair experiment viewers can test themselves**.
- **Visual Brand Separation (Distinct from `@TheEveningDrama`):**
  - `@TheEveningDrama` uses amber (`#D79B46`) CyberNoir soap drama.
  - **Psychical Noir** uses **Sin City Monochrome + Single Crimson Accent**:
    - `#0A0A0B` (pitch ink)
    - `#1E2024` (storm charcoal)
    - `#F4F2EC` (bone paper)
    - `#C81E2B` (single crimson anomaly/clue highlight)
  - Bold ink outlines, smooth shading, zero photorealism, zero 3D, zero AI-generated text, **zero speech bubbles** (clean cinematic subtitles only).

---

## 2. Five High-Intent Content Pillars (What Gets Views + Educates)

Real data from `@TheEveningDrama` (`STATUS.md`, Dec 23 2026) proved that **YouTube Search drove 55%–67% of top Shorts views** (with `172% APV` and `43%–54% stayed-to-watch` on top performers), while cryptic, unsearchable titles stalled at `0–4` views. Therefore, every Psychical Noir episode targets **searchable, trending, high-curiosity mysteries**:

1. **Declassified & Lab-Tested Psychic Claims** — CIA Gateway Process (1983 McDonnell memo), Project Stargate Controlled Remote Viewing (1995 AIR review: Jessica Utts vs. Ray Hyman), Ganzfeld telepathy meta-analyses, Princeton PEAR lab.
2. **Astral Worlds & Out-of-Body Anomalies** — Veridical NDE/OBE hospital reports (AWARE / Parnia studies), Olaf Blanke's temporoparietal junction OBE induction lab work, sleep paralysis vibrations & the "Lucid Gateway."
3. **Documented Human "Superpower" Abilities** — Real-time two-way communication inside REM lucid dreams (Northwestern / Konkoly et al., *Current Biology* 2021), Wim Hof autonomic immune-response study (Radboud University), human echolocation visual-cortex rewiring, Savant/eidetic perception.
4. **Small-Town Anomalies & Cold-Case Mysteries** — Regional/Ozarks & global physical anomalies (Hessdalen Valley lights, Marfa lights, Hornet Spooklight, acoustic/geomagnetic hotspots, unexplained disappearances) investigated with actual atmospheric, geological, and historical data.
5. **Fair Self-Test Protocols** — Every long-form episode ends with one grounded, non-self-deceiving experiment viewers can run tonight, funneling them into `psychicalexcursion.com/field-notes/`, the free 23-chapter book, and the `$11.11` Fourthwall audiobook.

---

## 3. Non-Negotiable Writing & Directing Rules (Proven in `TheEveningDrama`)

Imported directly from `C:\Projects\TheEveningDrama\canon\PRODUCTION_PLAYBOOK_v2.md` & `DECISIONS.md`:

1. **0:00–0:05 Open-Loop Hook:** Start *inside* the contradiction, declassified page, lab anomaly, or witness testimony—never *"In 1983, a man named..."*
2. **Mandatory Personal Human Stake (`Rule #7`):** Anchor every scientific/psychic mystery in a **specific human investigator, test subject, or witness** with real stakes (credibility, a missing person, a hospital flatline, a locked-room bet). Never deliver a dry Wikipedia summary.
3. **5th–6th Grade Plain English (`DEC-030`):** Keep spoken lines **≤ 10 words** on Shorts and punchy on long-form. Zero jargon without instant visual translation. Must make complete sense scrolling at 11 PM (even on mute with captions).
4. **100% Literal Visual-to-Line Match:** What the viewer hears MUST literally match what is on screen in that exact cut.
5. **Reversal Cadence:** Flip what the viewer thinks is true every **10–15 seconds** (Shorts) or **90 seconds** (Long-Form): *Strange Claim → Skeptical Debunk → Surprising Lab Data → Unresolved Anomaly*.
6. **Location Reference Lock + Reaction-Bridge Rule (`DEC-031`):** Pass both a locked Character Reference Sheet and a locked Location Reference Image (`canon/locations/`) into every Google Flow prompt so rooms/backgrounds never teleport. Never cut directly from Character A+B to A+C without a 1.5s reaction shot.
7. **YouTube Green-Icon Safe & Fact-Checked:** Cite every study, date, and quote in `sources.md`. Never fabricate quotes, never make medical claims, zero gore/explicit content, 100% adult cast.

---

## 4. Proven `$0`-Extra-Cash Technical Stack (Ready on This Machine)

Hardware verified (`DEC-005`): Windows 11 · AMD Ryzen 5 5500U · 15.3 GB RAM · AMD Radeon iGPU (512 MB VRAM, no CUDA). **Do not run local video diffusion weights or Blender character rigging.**

| Layer | Tool / Source | Cost | Verified Settings |
|---|---|---|---|
| **Key Frames** | **Google Flow — `Nano Banana 3`** (via Google AI Pro) | `$0` (`0 credits`) | Locked 4-color Sin City palette + Character & Location refs; closed-mouth resting poses for stills. |
| **Animation** | **Google Flow — `Veo 3.1 - Lite`** (via Google AI Pro) | `$0` (`10 credits`/8s clip; ~1,000 credits/mo) | `Frames` mode (`720p`, `9:16` Shorts & `16:9` long-form), `Visible watermarking = OFF`, 2–6s animated cuts. |
| **Upscaling** | **`Anime4K v4.0.1`** (`C:\Projects\TheEveningDrama\tools\anime4k\`) | `$0` (MIT, AMD Vulkan) | FFmpeg `libplacebo`: `Anime4K_Restore_CNN_M.glsl` + `Anime4K_Upscale_CNN_x2_M.glsl` (~18.5 fps on this laptop) → `1080×1920` / `1920×1080`. |
| **Voice Cast** | **`Kokoro ONNX`** + **`Kyutai Pocket TTS`** (`.venv-ep003`) OR Jonathan's **Little AlterBoy (`Older Is Better`)** | `$0` (Offline CPU) | Kokoro (`af_heart`, `af_sarah`, `am_fenrir`) = MIT/Apache 2.0. Pocket TTS (`Butter.wav` CC0 donor ONLY) = include CC-BY-4.0 weight attribution in description. |
| **Music & SFX** | **Jonathan's fresh, unregistered REAPER Noir stems** | `$0` (0 Content ID) | **D minor, 112 / 56 BPM**, 48 kHz stereo WAV. Mix `-13` to `-15 dB` under voice with `-5 dB` voice-activated ducking; **true `0.0` digital silence** (1.5–2.5s) on peak twists; **NEVER** amplify `room_tone_quiet`. |
| **Mastering** | Python + FFmpeg (`assemble_episode.py` pattern) | `$0` | `24 fps`, `H.264`, `AAC 192k` 48 kHz stereo, **`-14 LUFS / -1.0 dBTP`**, clean ivory subtitles (burned on Shorts, `.srt` on long-form). |

---

## 5. Monetization & Growth Strategy (2026–2027 Reality)

- **Feb 1, 2027 YPP Thresholds (`DEC-034`):** Full ad revenue requires **1,000 subs + 8,000 long-form watch hours (365d)** OR **20M Shorts views (90d)** (Expanded fan funding: 500 subs + 3,000 watch hours / 3M Shorts).
- **Two-Stage Funnel:**
  1. **Shorts (`9:16`, 35–50s)** = Free search-driven discovery & topic validation lab (test 6 mysteries fast at `40–50` Flow credits each).
  2. **Long-Form (`16:9`, 8–12 min, strictly `< 15:00` while on Standard Features)** = Build full deep-dive episodes for the **top 2 winning Short topics** to accumulate watch hours & AdSense RPM.
- **Day-1 Revenue (Before YPP):** Every Short and Long-Form video funnels viewers via description + pinned comment to:
  - Matching Field Note essay (`https://psychicalexcursion.com/field-notes/<slug>/` — AdSense + SEO)
  - Free 23-chapter book (`https://psychicalexcursion.com/psychical-excursion/`)
  - **`$11.11` First Edition Audiobook** (`https://psychical-excursion-shop.fourthwall.com/products/psychical-excursion-first-edition-audiobook`, `$10.55` net/sale)

---

## 6. Six Ready-to-Produce Pilot Episode Concepts

| # | Format | Searchable Title Angle | Core Data / Science Twist | Matching Site Page |
|---|---|---|---|---|
| **EP01** | Short (42s) → 10m Long | *Scientists Talked to a Sleeping Dreamer in Real Time* | Northwestern 2021 (*Current Biology*) lab proved two-way math Q&A inside REM lucid dreams via eye-movement codes. | `/field-notes/lucid-dreaming-vs-astral-projection-vibrations/` |
| **EP02** | Short (45s) → 10m Long | *What the Declassified 1983 CIA Gateway Report Actually Found* | Separates Lt. Col. McDonnell's actual Hemi-Sync Focus 10 notes from internet hologram myths + 7-night test. | `/field-notes/gateway-process-cia-report-facts-vs-myth/` |
| **EP03** | Short (45s) → 10m Long | *Why the CIA Closed Project Stargate (The 1995 Split Verdict)* | Statistician Jessica Utts (statistically significant effect) vs. Ray Hyman (not operationally reliable) + Analytical Overlay trap. | `/field-notes/controlled-remote-viewing-blind-target-protocol/` |
| **EP04** | Short (45s) → 10m Long | *The Seventh-Floor Witness: Hospital Out-of-Body Tests* | AWARE cardiac-arrest ceiling-target study vs. Olaf Blanke's TPJ brain-stimulation OBE experiments. | `/mysteries/` + `/out-of-body-experience-body-ownership/` |
| **EP05** | Short (45s) → 10m Long | *The Ozarks Spooklight: 140 Years of Witnesses vs. Physics* | Small-town anomaly on the MO/OK border: Army Corps tests, atmospheric refraction vs. pre-automobile sightings. | `/mysteries/` (new Field Note) |
| **EP06** | Short (45s) → 10m Long | *The Man Who Consciously Controlled His Immune System in a Lab* | Radboud University endotoxin trial: voluntary breathing/cold exposure measurably altered autonomic adrenaline & cytokines. | `/mysteries/` (new Field Note) |

---

## 7. Next-AI Execution Checklist (When Jonathan Says "Start Psychical Noir YouTube")

1. **Check Prerequisites (2 min):**
   - Confirm whether Jonathan flipped Fourthwall (`psychical-excursion-shop.fourthwall.com`) from `Coming soon` → Live; if live, update `AUDIOBOOK_CHECKOUT_PATH` in `src/content/audiobookDirectSale.ts` to the Fourthwall product URL.
   - Check remaining Google Flow credits and `C:` drive free space.
2. **Lock Series Canon (15 min):**
   - Create `youtube/canon/detective_ref.png` (recurring noir investigator silhouette) + 2–3 locked `youtube/canon/locations/` anchors (rainy office, 1980s lab, sleep clinic).
3. **Produce `EP01` Short First (45s, `9:16`, `$0` cash, ~40 Flow credits):**
   - Write `script.md` (≤ 10 words/line, 0–5s hook, Rule #7 human stake) + `sources.md` (peer-reviewed citations).
   - Synthesize voice via `C:\Projects\TheEveningDrama\.venv-ep003` (`Kokoro ONNX` / `Pocket TTS` CC0) + mix Jonathan's REAPER Noir stems (`-14 LUFS`).
   - Generate `Nano Banana 3` frames → animate 4–5 key shots in `Veo 3.1 - Lite` → upscale via `Anime4K v4.0.1` → burn clean ivory subtitles.
4. **Token-Saving Upload Workflow (`DEC-033`):**
   - Jonathan uploads the finished MP4 directly to YouTube Studio (avoiding AI upload-wait tokens).
   - AI populates SEO title, green-icon-safe description (with citations, Field Note + `$11.11` Audiobook links, and CC-BY-4.0 Pocket TTS attribution if used), tags, `Not made for kids`, `AI disclosure: Enabled`, and saves `PRIVATE` for Jonathan to review and publish.
5. **Measure Day-7 Metrics Before Scaling:**
   - Log views, YouTube Search %, stayed-to-watch %, APV, and clicks to `psychicalexcursion.com` / Fourthwall. Graduate the highest-performing Short topics into 8–12 min `16:9` long-form episodes.
