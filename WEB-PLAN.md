# MailPeek web: improvement plan

Goal: the best free email-file viewer on the web, for every email format people actually get. It should open anything people actually get sent (not just clean `.eml`), look as good as Apple Mail, and stay 100% private (no server, no upload).

Legend: ✅ shipped in v2 · 🔜 next (v2.1) · 🗓 later (v3)

---

## 1. Formats: open everything people get sent

| Format | Where it comes from | Status |
| --- | --- | --- |
| `.eml` (RFC 822 / MIME) | Gmail "Download message", Thunderbird, most clients | ✅ v1 |
| `.mbox` | Gmail Takeout, Thunderbird, Apple Mail export | ✅ v1 |
| **Outlook `.msg`** | Outlook "Save as", drag from Outlook. The #1 request for viewers like this | ✅ v2 |
| **Apple Mail `.emlx`** | `~/Library/Mail` | ✅ v2 |
| **`.mht` / `.mhtml`** | Saved web pages, IE/Word exports (same MIME structure) | ✅ v2 |
| **`winmail.dat`** (TNEF) | Outlook attachments that arrive as one useless file | ✅ v2, unpacked into real attachments |
| **Calendar invites** (`text/calendar`, `.ics`) | Meeting invites | ✅ v2, shown as an invite card |
| **Contact cards** (`.vcf`) | Shared contacts | ✅ v2, shown as a contact card |
| Outlook RTF-only bodies | Older Outlook messages | ✅ v2, HTML pulled out of the RTF when present |
| `.zip` of emails | People zip folders before sending | 🔜 |
| Outlook `.pst` / `.ost` | Whole Outlook mailboxes (large, complex format) | 🗓 |
| S/MIME `.p7m` / PGP | Signed / encrypted mail: show "signed by" and unwrap signed-only messages | 🗓 |
| Export to PDF (one or many) | Legal, HR, archiving | ✅ via Print → Save as PDF; 🔜 batch PDF |

## 2. Design: feel like a real mail app

- ✅ **Conversations:** replies grouped into one thread (References / In-Reply-To / subject), stacked cards like Apple Mail, older messages collapsed
- ✅ **Settings panel:** appearance (System / Light / Dark), conversations on/off, list density, preview lines, web pictures
- ✅ **Invite and contact cards** with a calendar-tile date, time, place and organiser
- ✅ **Search highlighting** in the list
- 🔜 Bottom reading pane option (for wide screens), full-screen reader
- 🔜 Swipe actions on mobile (star / remove), pull-down search
- 🔜 Message list date headers (Today, Yesterday, Last week)
- 🗓 Bangla UI (natural everyday Bangla), then other languages
- 🗓 Custom accent colour

## 3. Power features

- ✅ **Search operators:** `from:` `to:` `subject:` `has:attachment` `has:image` `has:pdf` `has:invite` `is:unread` `is:starred` `filename:` `before:2026-12-01` `after:` `larger:1mb` `smaller:`, and `-` to exclude
- ✅ **Save all attachments as .zip**
- ✅ **Security details:** SPF / DKIM / DMARC pass/fail, "signed by" and "mailed by", plus a warning on **deceptive links** (link text says one site, goes to another)
- 🔜 Tags / custom folders, multi-select (shift-click) for bulk star / remove / export
- 🔜 Export the current list as CSV (from, to, subject, date, attachments) for audits and legal work
- 🔜 Compare two messages / show what changed in a reply chain
- 🗓 Header analyser: delivery path (Received hops with delays on a timeline)

## 4. Performance and reliability

- 🔜 **Parse in a Web Worker** so a 1 GB `.mbox` never freezes the page
- 🔜 **Virtual list:** draw only the visible rows, so 50,000 messages scroll smoothly
- 🔜 Full-text search index (built in the worker)
- 🔜 A folder of real-world "weird" test emails + automated tests in GitHub Actions on every commit
- 🗓 Storage quota warning and per-mailbox "workspaces"

## 5. Reach

- 🔜 Landing section for first-time visitors (what it does, privacy promise, "Try with sample emails")
- 🔜 SEO pages: "open .msg file online", "eml viewer", "winmail.dat opener", each a real working page
- 🔜 Custom domain (e.g. `mail.shahemtiaj.com`). This also unlocks the Android Play Store fast-track (see ANDROID-PLAN.md)
- 🗓 Chrome extension: "Open .eml attachments from Gmail in MailPeek"

---

## Order of work

1. **v2 (this release):** formats, conversations, search operators, security details, settings, zip ✅
2. **v2.1:** Web Worker + virtual list, list date headers, CSV export, landing section, test suite
3. **v3:** Bangla UI, `.pst`, S/MIME, header analyser. Then the Android app (ANDROID-PLAN.md)
