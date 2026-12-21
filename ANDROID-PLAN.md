# MailPeek for Android: plan

**The one job:** someone gets an `.eml` file on their phone (Gmail attachment, WhatsApp, Telegram, Files, a download) and Android says *"No app can open this file"*. We are the app that opens it, instantly, beautifully, privately.

That moment, tapping a file and choosing **Open with → MailPeek**, is the whole growth engine. Everything below serves it.

---

## Phase 0: PWA (done, free, live now)

The web app on GitHub Pages is already installable on Android (Chrome → ⋮ → *Install app*).

- ✅ Works offline
- ✅ Appears in the Android **share sheet**: share an `.eml` from WhatsApp/Gmail → it opens
- ❌ Doesn't appear in **"Open with"** from file managers (Android doesn't support that for PWAs)
- ❌ Not in the Play Store, so nobody finds it by searching

**Use it to:** test real-world `.eml` files from friends and clients, and collect bugs before building native.

## Phase 1: Play Store fast-track (optional, 1–2 days)

Wrap the PWA as a **Trusted Web Activity** with [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) or PWABuilder, then publish with the existing *Shah Emtiaj* Play Console account.

- Needs Digital Asset Links at `/.well-known/assetlinks.json` on the **domain root**. With GitHub Pages that means the `shahemtiaj.github.io` repo, or (better) a custom domain such as `mail.shahemtiaj.com`.
- Gets a store presence and early reviews, but still no *Open with*. Treat it as a placeholder, not the product.

Skip this phase if Phase 2 can start soon.

## Phase 2: native app (the real product)

### Stack: Flutter (recommended)

| | Flutter | Kotlin + Compose |
| --- | --- | --- |
| Fits existing tooling (dart-flutter plugin) | ✅ | |
| iOS / desktop later from the same code | ✅ | ❌ |
| MIME parsing | `enough_mail` | Apache `mime4j` |
| Smallest APK, deepest Android control | | ✅ |

Flutter wins on reuse. The Android-specific parts (intent filters, file access) are small and well-covered by plugins.

**Packages:** `enough_mail` (parsing), `webview_flutter` (HTML body, JavaScript **off**), `receive_sharing_intent` (share sheet), a small platform channel for `ACTION_VIEW` content URIs, `drift` (local storage), `share_plus`, `printing` (PDF export), `file_picker`.

**Design:** Apple-inspired Material 3, matching the web app (same blue, three-pane on tablets, list → reader on phones).

### Android plumbing that makes it work

- Intent filters for `ACTION_VIEW` and `ACTION_SEND`:
  - MIME `message/rfc822`, `application/mbox`
  - `application/octet-stream` plus `*/*` with `pathPattern` `.*\\.eml`, because many apps send `.eml` with a generic type
- Read files through `ContentResolver` streams (works with Gmail, WhatsApp and Drive content URIs; no storage permission needed)
- **No INTERNET permission by default**, so the Play *Data safety* form says "No data collected" (a big trust signal). Remote pictures would need the permission, so leave them off in v1 and reconsider later.

### MVP (v1.0): 3–4 weeks part-time

1. Open `.eml` from *Open with*, share sheet and file picker
2. Reader: HTML / plain text, inline images, headers, dates, Bangla and any charset
3. Attachments: preview images and PDFs, share or save to Downloads, open attached `.eml`
4. Recent files list (history), star, delete
5. Light / dark mode, tablet two-pane layout
6. English + Bangla UI (natural everyday Bangla)

### v1.1

- `.mbox` import with progress, search across messages
- Export to PDF / print
- Home-screen shortcut to "Recent emails"

### Pro (one-time unlock, no ads in the reader)

- Outlook `.msg` support (big demand; it's an OLE/CFB format, so it needs its own parser)
- `winmail.dat` (TNEF) attachment extraction
- Batch export: many emails → one PDF, or attachments → ZIP
- Folders / tags

Ads inside a privacy-focused email reader would hurt reviews. A one-time unlock (around $2.99, priced lower for Bangladesh and India) fits better.

---

## Play Store listing

- **Title:** `EML Viewer: Open .eml & .mbox` (keyword first; brand in the developer name)
- **Short description:** "Open .eml email files from Gmail, WhatsApp & Files. Private, offline."
- **Keywords to cover in the description:** eml viewer, eml reader, open eml file, eml to pdf, mbox viewer, email file viewer, msg viewer (once Pro ships)
- **Screenshots:** (1) "Can't open .eml? Now you can" with the Open-with sheet, (2) a beautiful HTML email, (3) attachments, (4) privacy ("no internet, no tracking"), (5) dark mode
- Localised Bangla listing

## Milestones

| When | Milestone |
| --- | --- |
| Now | PWA live on GitHub Pages, gather test files |
| Week 1 | Flutter project, intent filters, open `.eml` from WhatsApp/Gmail |
| Week 2 | Reader UI + attachments |
| Week 3 | History, Bangla UI, polish, Data safety form |
| Week 4 | Closed testing (12 testers × 14 days for new personal accounts), then production |
| Month 2+ | `.mbox`, PDF export, Pro with `.msg` |

## Risks

- **Weird real-world emails** (broken MIME, odd charsets, huge mbox files): keep a folder of test emails and add every bug file to it.
- **`.msg` expectations:** many users will try Outlook files first. Show a friendly "coming in Pro" screen, not an error.
- **Content-URI quirks per app** (WhatsApp vs Gmail vs Telegram): test each source early, in week 1.
