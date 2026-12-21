# MailPeek

**Open any email file in a clean, realistic mailbox, right in your browser.**
`.eml` · `.msg` · `.emlx` · `.mbox` · `.mht` · `winmail.dat`, with more formats on the way.
Nothing is uploaded: every file is read and kept on your own device.

**Website:** https://shahemtiaj.github.io/mailpeek/ · **Open the app:** https://shahemtiaj.github.io/mailpeek/app.html

![MailPeek on desktop](docs/screenshot.png)

## Opens every email format

| Kind | Formats |
| --- | --- |
| Single emails | `.eml` `.emlx` (Apple Mail) `.msg` (Outlook) `.mime` `.mim` `.rfc822` `.mht` `.mhtml` |
| Mailboxes | `.mbox` `.mbx` `.mboxrd` `.mboxo` `.mboxcl` `.mboxcl2`, **Maildir** folders (`.maildir`, `.mdir`, `cur/` `new/`, with read/flag state and subfolders) |
| Outlook | `.pst` and `.ost` data files (whole folder tree), `.olm` (Outlook for Mac), `.msg`, `winmail.dat` (TNEF) |
| Archives | `.zip` `.tar` `.tar.gz` `.tgz` `.gz` `.7z` `.rar` `.uue` (folders inside become mailbox folders) |
| Exports & saves | `.pdf` (printed emails become real messages), `.html` `.htm` `.txt` (Outlook "Save as"), `.csv` (Outlook/Gmail exports), `.json` (Gmail API, Microsoft Graph, generic), `.xml` |

Anything that isn't one email (a PST, a CSV export, a PDF) is converted into standard `.eml`, so **Save** gives you a real `.eml` file: MailPeek doubles as a converter.
An archive with no emails inside opens as a "file bundle" so you can still browse its files.

## Features

- **Three-pane mailbox** like Apple Mail: mailboxes, folders, people, message list and reading pane. Works on phones too.
- **Fast with huge mailboxes:** files are read by a background worker, and the list only draws what's on screen (10,000 emails import in ~2 seconds and scroll smoothly).
- **Date headers, multi-select and bulk actions:** select with ⌘/Ctrl-click, Shift-click or *Select*, then mark read, star, remove or export as `.zip` / `.csv`.
- **Delivery path:** every server hop from the `Received` headers, with delays and encryption, plus one-click *Unsubscribe* for newsletters.
- **Conversations:** replies are grouped into threads with stacked message cards (can be turned off).
- **Real email rendering:** HTML emails, inline images, any charset and encoded headers (Bangla, Arabic, Chinese, accents…).
- **Attachments:** preview images, PDFs, text, CSV, audio and video, save any file, or **save all as .zip**. Attached emails open as their own messages.
- **Smart search:** `from:` `to:` `subject:` `has:attachment` `has:image` `has:pdf` `has:invite` `is:unread` `is:starred` `filename:` `after:` `before:` `larger:` `smaller:`, and `-` to exclude. Matches are highlighted.
- **Security:** SPF / DKIM / DMARC results, "signed by" and "mailed by" in *Details*, an *Unverified sender* badge, and warnings on deceptive links.
- **Privacy first:** pictures from the web (and tracking pixels) are blocked until you allow them. Emails can't run scripts or submit forms. Nothing is uploaded.
- **Settings:** light / dark / system, conversations on/off, compact list, preview lines, web pictures.
- **Actions:** reply / forward (opens your mail app), print or save as PDF, save the original file, view the source.
- **Installable app (PWA):** works offline. On Android, share an email file from WhatsApp, Gmail or Files straight into it. On desktop Chrome/Edge, open email files with it.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `↑` `↓` or `J` `K` | Previous / next message |
| `R` / `F` | Reply / forward |
| `S` | Star |
| `U` | Mark read / unread |
| `P` | Print |
| `Delete` | Remove from mailbox |
| `/` | Search |
| `,` | Settings |
| `?` | All shortcuts and search filters |

## Run it locally

No build step. It's plain HTML, CSS and JavaScript; the three libraries in `vendor/` are prebuilt and load only when a file needs them.

```bash
git clone https://github.com/shahemtiaj/mailpeek.git
cd mailpeek
python3 -m http.server 8000   # then open http://localhost:8000
```

Opening `app.html` directly also works, but install/offline needs `http(s)://`.

## Deploy on GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / root. The `.nojekyll` file is already included.

## Files

```
index.html             home page
app.html               the app
formats.html faq.html privacy.html terms.html contact.html 404.html   website pages
site.css fonts.css     website styles + self-hosted Inter font
tools/build_site.py    regenerates the website pages from one template
parser.js              the email engine (all formats), shared by page and worker
parser-worker.js       background reader
vendor/                pst.js (.pst/.ost), libarchive (.7z/.rar), pdf.js (.pdf), loaded only when needed
sw.js                  offline cache + Android share target
manifest.webmanifest   install info, file handler, share target
icons/                 app icons
docs/                  screenshots
WEB-PLAN.md            roadmap for the web app
ANDROID-PLAN.md        roadmap for the Android app
```

## Roadmap

See [WEB-PLAN.md](WEB-PLAN.md) for the web roadmap (Web Worker parsing, virtual list, Bangla UI, `.pst`, S/MIME) and [ANDROID-PLAN.md](ANDROID-PLAN.md) for the Android app.

## License

MIT © [Shah Emtiaj](https://shahemtiaj.com). Bundled libraries keep their own licenses, see [vendor/NOTICE.md](vendor/NOTICE.md).
