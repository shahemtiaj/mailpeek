# MailPeek

**Open any email file in a clean, realistic mailbox, right in your browser.**
`.eml` · `.msg` · `.emlx` · `.mbox` · `.mht` · `winmail.dat`, with more formats on the way.
Nothing is uploaded: every file is read and kept on your own device.

**Live:** https://shahemtiaj.github.io/mailpeek/

![MailPeek on desktop](docs/screenshot.png)

## Opens

| File | From |
| --- | --- |
| `.eml` | Gmail, Thunderbird, most mail apps |
| `.msg` | Microsoft Outlook (HTML, plain-text and RTF messages, attachments, attached messages) |
| `.emlx` | Apple Mail |
| `.mbox` | Gmail Takeout, Thunderbird, Apple Mail exports |
| `.mht` / `.mhtml` | Saved web pages and Word/IE exports |
| `winmail.dat` | Outlook's "mystery attachment" (TNEF), unpacked into the real files |
| `.ics` / `.vcf` inside emails | Shown as invite and contact cards |

## Features

- **Three-pane mailbox** like Apple Mail: mailboxes, message list, reading pane. Works on phones too.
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

No build step and no dependencies. It's plain HTML, CSS and JavaScript.

```bash
git clone https://github.com/shahemtiaj/mailpeek.git
cd mailpeek
python3 -m http.server 8000   # then open http://localhost:8000
```

Opening `index.html` directly also works, but install/offline needs `http(s)://`.

## Deploy on GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / root. The `.nojekyll` file is already included.

## Files

```
index.html             the whole app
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

MIT © [Shah Emtiaj](https://shahemtiaj.com)
