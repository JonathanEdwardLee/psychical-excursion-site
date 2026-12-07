# Psychical Excursion — free audiobook release (operator)

## Storefront

- **URL:** `https://psychicalexcursion.com/audiobook/`
- **Download:** `https://psychicalexcursion.com/audiobook/download/Psychical-Excursion-Audiobook-v1.zip`
- No payment, account, email, or Stripe check is required for download.

## Accepted ZIP (do not re-encode)

| Field | Value |
| --- | --- |
| Filename | `Psychical-Excursion-Audiobook-v1.zip` |
| Bytes | 533,240,805 |
| SHA-256 | `e3d262d1ced05ad58c68f630f991500d93e4edac21e6837c088c465398faab8c` |

Upload to Hostinger `public_html/audiobook/download/` (hPanel File Manager or SFTP). Do not commit the ZIP to Git.

## Optional tip (Hoopsnake Designs Stripe only)

Tips must **not** use Junkfeathers Tech or other project Stripe accounts.

1. Sign in to the **Hoopsnake Designs** Stripe account (confirm legal name / dashboard account with Jonathan before going live).
2. **Product catalog → Add product**
   - Name: **Support Psychical Excursion**
   - One-time, USD; enable **customer chooses amount** if available on the account.
3. **Payment links → Create payment link** for that product (no subscription, no mandatory price).
4. Copy the public URL (`https://buy.stripe.com/...` or `https://donate.stripe.com/...`).
5. Set `AUDIOBOOK_TIP_PAYMENT_LINK` in `src/content/audiobookDirectSale.ts`, rebuild, and deploy.

No Stripe secret keys belong in the website repo or public assets.

## Retired paid PHP flow

These endpoints remain deployed but return **HTTP 410** so old checkout links cannot charge:

- `/api/audiobook/checkout.php`
- `/api/audiobook/success.php`
- `/api/audiobook/download.php`

Private `pex-audiobook-config.php` on the server is unused for free delivery; keep for rollback records only—do not expose via web.

## Analytics (GA4, aggregate only)

- `pex_audiobook_offer_viewed`
- `pex_audiobook_sample_start`
- `pex_audiobook_free_download_initiated` (initiation only—not completion)
- `pex_audiobook_tip_clicked` (click only—not revenue)

## Verification after deploy

1. Download URL returns **533,240,805** bytes and matching SHA-256.
2. `Content-Disposition` / filename is `Psychical-Excursion-Audiobook-v1.zip`.
3. Thank-you dialog appears on download click; **Close** does not cancel the download.
4. Service worker does not cache `/audiobook/download/` or `/api/audiobook/`.
5. Legacy checkout URL returns 410 and links to `/audiobook/`.