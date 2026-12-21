"""Builds the MailPeek website pages (home, formats, FAQ, privacy, terms, contact, 404) from one template.
Run: python3 tools/build_site.py   (from the repo root)"""
import pathlib,html
ROOT=pathlib.Path(__file__).resolve().parent.parent
BASE='https://shahemtiaj.github.io/mailpeek/'
UPDATED='December 22, 2026'
NAV=[('formats.html','Formats'),('faq.html','FAQ'),('privacy.html','Privacy'),('https://github.com/shahemtiaj/mailpeek','GitHub')]
CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"

def page(fn,title,desc,body,cur=None):
    nav=''.join(f'<a href="{h}"{" aria-current=page" if h==cur else ""}{" rel=noopener" if h.startswith("http") else ""}>{t}</a>' for h,t in NAV)
    url=BASE+('' if fn=='index.html' else fn)
    doc=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}docs/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#111113" media="(prefers-color-scheme: dark)">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="logo" href="./"><img src="icons/icon-192.png" alt="" width="30" height="30">MailPeek</a>
  <nav class="nav" id="nav" aria-label="Main">{nav}</nav>
  <a class="btn sm" href="app.html">Open MailPeek</a>
  <button class="menu" id="menuB" aria-label="Menu" aria-expanded="false" aria-controls="nav"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
</div></header>
<main id="main">
{body}
</main>
<footer class="foot"><div class="wrap">
  <div class="fgrid">
    <div><a class="logo" href="./"><img src="icons/icon-192.png" alt="" width="30" height="30">MailPeek</a><p>Open any email file in a private mailbox, right in your browser. Free and open source.</p></div>
    <div><h4>Product</h4><a href="app.html">Open the app</a><a href="formats.html">Supported formats</a><a href="faq.html">FAQ</a><a href="https://github.com/shahemtiaj/mailpeek" rel="noopener">Source code</a></div>
    <div><h4>Legal</h4><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms of Use</a><a href="https://github.com/shahemtiaj/mailpeek/blob/main/LICENSE" rel="noopener">MIT License</a></div>
    <div><h4>Help</h4><a href="contact.html">Contact</a><a href="https://github.com/shahemtiaj/mailpeek/issues" rel="noopener">Report a problem</a><a href="https://shahemtiaj.com" rel="noopener">shahemtiaj.com</a></div>
  </div>
  <div class="copy"><span>© 2026 Shah Emtiaj</span><span>Your emails never leave your device.</span></div>
</div></footer>
<script>{{const b=document.getElementById('menuB'),n=document.getElementById('nav');b.onclick=()=>{{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)}}}}</script>
</body>
</html>
'''
    (ROOT/fn).write_text(doc)

ICON={
 'formats':'<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/><path d="M8 3h8"/>',
 'lock':'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 'bolt':'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
 'thread':'<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/>',
 'shield':'<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
 'offline':'<path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M5 19h14"/>'}
def feat(ic,t,d):return f'<div class="feat"><svg viewBox="0 0 24 24" aria-hidden="true">{ICON[ic]}</svg><h3>{t}</h3><p>{d}</p></div>'

EXTS=['.eml','.msg','.pst','.ost','.olm','.mbox','.emlx','Maildir','.mht','.mhtml','.mime','.rfc822','winmail.dat','.zip','.7z','.rar','.tar.gz','.tgz','.gz','.uue','.pdf','.html','.txt','.csv','.json','.xml','.mboxrd','.mboxcl2','.mbx','.mim','.mboxo','.mboxcl','.tar','.htm','.mdir']
KEY={'.eml','.msg','.pst','.ost','.olm','.mbox'}

home=f'''<section class="hero"><div class="wrap">
  <h1>Open any email file.<br><span>Right in your browser.</span></h1>
  <p class="lead">MailPeek turns .eml, .msg, .pst, .mbox and 30 more formats into a clean, searchable mailbox. Nothing is uploaded, ever.</p>
  <div class="cta"><a class="btn" href="app.html">Open MailPeek</a><a class="btn ghost" href="formats.html">See all formats</a></div>
  <ul class="facts"><li>Free</li><li>Open source</li><li>No sign-up</li><li>Works offline</li></ul>
  <div class="shot">
    <div class="win"><div class="bar"><i></i><i></i><i></i><span>shahemtiaj.github.io/mailpeek</span></div>
      <picture><source srcset="docs/hero-dark.webp" media="(prefers-color-scheme: dark)"><img src="docs/hero-light.webp" width="2880" height="1760" alt="MailPeek showing an inbox with conversations, date headers and an open email"></picture></div>
    <picture class="phone"><source srcset="docs/phone-dark.webp" media="(prefers-color-scheme: dark)"><img src="docs/phone-light.webp" width="780" height="1600" alt="MailPeek on a phone"></picture>
  </div>
</div></section>

<section class="band center"><div class="wrap">
  <h2 class="h2">35+ formats. One mailbox.</h2>
  <p class="sub">Single emails, whole Outlook mailboxes, Gmail exports, Linux mail folders and archives. Drop them in together and they all appear side by side.</p>
  <div class="chips">{''.join(f'<span class="{"k" if e in KEY else ""}">{e}</span>' for e in EXTS)}</div>
  <p style="margin-top:28px"><a href="formats.html">Where each format comes from →</a></p>
</div></section>

<section class="band alt"><div class="wrap">
  <h2 class="h2">Three steps. No install.</h2>
  <p class="sub">Works on Mac, Windows, Linux, Chromebook and Android in any modern browser.</p>
  <div class="steps">
    <div class="step"><b>1</b><h3>Drop your files</h3><p>Single emails, a folder, a .pst, or a .zip of everything. Drag them anywhere on the page.</p></div>
    <div class="step"><b>2</b><h3>Read them in your browser</h3><p>MailPeek unpacks and reads them on your device. Even 10,000 emails take about two seconds.</p></div>
    <div class="step"><b>3</b><h3>Browse, search, save</h3><p>Conversations, folders, attachments and filters like <code>from:</code> or <code>has:attachment</code>. Save any email as .eml or .zip.</p></div>
  </div>
</div></section>

<section class="band"><div class="wrap">
  <h2 class="h2">A real mail app, not a file preview.</h2>
  <p class="sub">Everything you expect from Apple Mail or Gmail, pointed at your own files.</p>
  <div class="feats">
    {feat('formats','Every format','Outlook .pst, .ost, .olm and .msg, Apple Mail, Gmail Takeout, Maildir, archives, even printed PDFs and CSV exports.')}
    {feat('lock','Private by design','Files are read on your device and never sent anywhere. No accounts, no tracking, no cookies.')}
    {feat('bolt','Fast with huge mailboxes','A background reader and a smart list keep things smooth with tens of thousands of emails.')}
    {feat('thread','Conversations and search','Replies grouped into threads, folders, people, date headers and search filters with highlights.')}
    {feat('shield','Security checks','SPF, DKIM and DMARC results, the full delivery path, and warnings on links that lie about where they go.')}
    {feat('offline','Install it, use it offline','Add it to your dock or home screen. On Android, share an email from WhatsApp or Gmail straight in.')}
  </div>
</div></section>

<section class="band privacy"><div class="wrap">
  <h2 class="h2">Your emails never leave your device.</h2>
  <p class="sub">Most "online viewers" upload your files to their server. MailPeek can't: there is no server, just a page that runs in your browser.</p>
  <div class="pgrid">
    <div><b>0</b><p>files uploaded. Reading happens on your computer or phone.</p></div>
    <div><b>0</b><p>trackers, analytics or ads. No cookies, no third-party scripts or fonts.</p></div>
    <div><b>100%</b><p>open source. <a href="https://github.com/shahemtiaj/mailpeek">Read every line</a> on GitHub.</p></div>
  </div>
</div></section>

<section class="band"><div class="wrap">
  <h2 class="h2">Made for the moment you're stuck.</h2>
  <p class="sub">Someone sent a file your phone can't open. Your old Outlook is gone. You need one email from a 10-year archive.</p>
  <div class="uses">
    <div class="use"><h3>"I can't open this attachment"</h3><p>An .eml, .msg or winmail.dat from a client or a forwarded message. Open it in seconds, attachments included.</p></div>
    <div class="use"><h3>Leaving Outlook</h3><p>Browse an old .pst, .ost or .olm without installing Outlook, and save the emails you need as standard .eml.</p></div>
    <div class="use"><h3>Digging through archives</h3><p>Search a Gmail Takeout .mbox or a server backup by sender, date, attachment or text.</p></div>
    <div class="use"><h3>Checking a suspicious email</h3><p>See who really sent it, whether it passed sender checks, and which links are hiding their destination.</p></div>
  </div>
</div></section>

<section class="band alt final"><div class="wrap">
  <h2 class="h2">Ready when you are.</h2>
  <p class="sub" style="margin-inline:auto">No sign-up, no download. It opens with sample emails so you can look around first.</p>
  <div class="cta"><a class="btn" href="app.html">Open MailPeek</a><a class="btn ghost" href="faq.html">Read the FAQ</a></div>
</div></section>'''
page('index.html','MailPeek: open any email file (.eml, .msg, .pst, .mbox) in your browser','Free, private email file viewer. Open .eml, .msg, .pst, .ost, .olm, .mbox, Maildir, winmail.dat, archives and more in a real mailbox, right in your browser. Nothing is uploaded.',home)

# ---------------- formats ----------------
F=[
 ('Single emails',[
  ('.eml','Standard email file','Gmail: open an email, ⋮ menu → <b>Download message</b>. Thunderbird: <b>File → Save As</b>. Outlook on the web: … → <b>Download</b>.'),
  ('.msg','Outlook message','Outlook for Windows: drag an email to your desktop, or <b>File → Save As</b>. MailPeek reads HTML, plain-text and RTF messages, attachments and attached emails.'),
  ('.emlx','Apple Mail message','Stored inside <b>~/Library/Mail</b> on a Mac. Drop single files or the whole folder.'),
  ('.mht .mhtml','Web archive','Saved web pages and exports from Word or old Internet Explorer. They use the same structure as an email.'),
  ('.mime .mim .rfc822','Other names for .eml','Some systems and mail servers use these extensions. They open exactly like .eml.'),
  ('winmail.dat','Outlook "mystery" attachment','Sent by Outlook when it uses its own rich-text format. MailPeek unpacks the real files inside. Also <code>.tnef</code>.'),
 ]),
 ('Whole mailboxes',[
  ('.mbox .mbx','Mailbox file','Gmail: <b>Google Takeout → Mail</b>. Apple Mail: <b>Mailbox → Export Mailbox</b> (drop the exported folder). Thunderbird: ImportExportTools add-on.'),
  ('.mboxrd .mboxo .mboxcl .mboxcl2','mbox variants','Used by Unix mail tools and servers. Each variant escapes "From" lines differently; MailPeek reads all four correctly, including Content-Length based files.'),
  ('Maildir (.maildir .mdir)','Linux mail folder','Used by Dovecot, Postfix and many servers. Drop the folder (with <code>cur</code>, <code>new</code> and subfolders) or a .zip of it. Read and flagged states are kept.'),
 ]),
 ('Outlook data files',[
  ('.pst','Outlook data file','Outlook for Windows: <b>File → Open &amp; Export → Import/Export → Export to a file → Outlook Data File</b>. The whole folder tree appears in MailPeek.'),
  ('.ost','Outlook offline file','The local copy Outlook keeps of an Exchange or Outlook.com account. Useful when the account is gone but the computer is not.'),
  ('.olm','Outlook for Mac archive','Outlook for Mac: <b>Tools → Export</b>. Folders and attachments are kept.'),
 ]),
 ('Archives',[
  ('.zip .7z .rar','Compressed archives','Any of the formats on this page, zipped up. Folders inside the archive become folders in MailPeek.'),
  ('.tar .tar.gz .tgz .gz','Unix archives','Typical for server backups, such as a gzipped .mbox or a tarred Maildir.'),
  ('.uue','uuencoded file','An older way to send files as text. MailPeek also decodes uuencoded attachments inside emails.'),
 ]),
 ('Saved and exported emails',[
  ('.pdf','Printed emails','"Print → Save as PDF" from any mail app. MailPeek reads the sender, date and subject from the page and shows the PDF.'),
  ('.html .htm','Saved as web page','Outlook: <b>File → Save As → HTML</b>. Header lines like From, Sent and Subject are picked up.'),
  ('.txt','Saved as text','Outlook <b>Save As → Text Only</b>, or a raw email saved as text.'),
  ('.csv','Spreadsheet export','Outlook <b>Export to a file → Comma Separated Values</b> and most other tools. Columns like Subject, From, To, Date and Body are recognised.'),
  ('.json','Data export','Gmail API, Microsoft Graph and generic JSON exports, including NDJSON (one email per line).'),
  ('.xml','XML export','Email exports from archiving and e-discovery tools, plus Outlook for Mac message files.'),
 ]),
]
anchors=''.join(f'<a href="#{t.split()[0].lower()}">{t}</a>' for t,_ in F)
import re
chip=lambda e:''.join(f'<code>{x}</code> ' for x in re.findall(r'winmail\.dat|Maildir|\.[a-z0-9]+(?:\.[a-z0-9]+)?',e))
secs=''.join(f'<h2 id="{t.split()[0].lower()}">{t}</h2><div class="fmt">'+''.join(f'<article><h3>{chip(e)}{n}</h3><p>{d}</p></article>' for e,n,d in items)+'</div>' for t,items in F)
fmt=f'''<div class="page"><div class="wide">
<h1 style="font-size:clamp(34px,5vw,48px);letter-spacing:-.025em;margin:0 0 10px">Supported formats</h1>
<p class="meta" style="color:var(--mute);font-size:19px;max-width:700px;margin:0 0 26px">MailPeek opens 35+ email formats. Anything that isn't a single email (a PST, a CSV, a PDF) is converted to standard .eml, so you can save it and open it in any mail app.</p>
<nav class="scroll" aria-label="Sections">{anchors}</nav>
{secs}
<h2>Not supported yet</h2>
<p>Password-protected archives and PST files, encrypted S/MIME or PGP messages, and Lotus Notes .nsf. <a href="contact.html">Ask for a format</a> and it goes on the list.</p>
<p><a class="btn" href="app.html">Open MailPeek</a></p>
</div></div>'''
page('formats.html','Supported formats: .eml, .msg, .pst, .ost, .olm, .mbox and more | MailPeek','Every email format MailPeek opens, where each one comes from, and how to export it from Gmail, Outlook, Apple Mail and Thunderbird.',fmt,'formats.html')

# ---------------- FAQ ----------------
Q=[
 ('Is MailPeek really private?','<p>Yes. MailPeek is a page that runs entirely in your browser. Your files are read on your own device and are never uploaded, because there is no server to upload them to. There are no accounts, analytics, cookies or ads.</p><p>Because it is open source, anyone can <a href="https://github.com/shahemtiaj/mailpeek">check the code</a>.</p>'),
 ('Is it free?','<p>Yes, completely, with no limits. It is open source under the MIT license.</p>'),
 ('Which files can I open?','<p>Single emails (.eml, .msg, .emlx, .mht), mailboxes (.mbox and its variants, Maildir), Outlook data files (.pst, .ost, .olm), winmail.dat, archives (.zip, .7z, .rar, .tar.gz) and exports (.pdf, .html, .txt, .csv, .json, .xml). See <a href="formats.html">all formats</a>.</p>'),
 ('How big can my files be?','<p>MailPeek has no limit of its own; it depends on your device\'s memory. Files of several hundred megabytes open fine on a normal laptop. Very large files (over 1–2 GB) may not open in some browsers. Splitting them, for example exporting one folder at a time, helps.</p>'),
 ('Where are my emails stored?','<p>In your browser\'s own storage (IndexedDB) on this device, so they are still there next time. Nobody else can see them. Use <b>Clear mailbox</b> in the sidebar to remove them, or clear this site\'s data in your browser settings.</p>'),
 ('Why are some pictures missing?','<p>Many emails load pictures from the sender\'s server. Those pictures can tell the sender you opened the email, so MailPeek blocks them until you click <b>Load pictures</b> or choose <b>Always from this sender</b>. Pictures included inside the email always show.</p>'),
 ('Can I convert .msg or .pst to .eml?','<p>Yes. Open the file, then use the <b>Save</b> button on any email. To save many at once, select them (⌘ or Ctrl-click, or <b>Select messages</b> in the ⋯ menu) and choose <b>.zip</b>.</p>'),
 ('Can I reply to an email?','<p>Reply and Forward open your own mail app with the message quoted. MailPeek itself never sends email.</p>'),
 ('Does it work offline and on my phone?','<p>Yes. After your first visit it works offline. You can install it from your browser menu (Install app or Add to Home Screen). On Android, an installed MailPeek appears in the share sheet, so you can share an email file from WhatsApp, Gmail or Files straight into it.</p>'),
 ('My file won\'t open. What can I do?','<p>Password-protected archives and PST files, and encrypted messages, aren\'t supported yet. For anything else, please <a href="contact.html">report it</a> and say which program created the file. Please don\'t attach private emails to a public report.</p>'),
 ('Who made MailPeek?','<p>MailPeek is made by <a href="https://shahemtiaj.com">Shah Emtiaj</a>, an independent developer.</p>'),
]
faq='<div class="page"><div class="doc"><h1>Frequently asked questions</h1><p class="meta">Can\'t find your answer? <a href="contact.html">Get in touch</a>.</p>'+''.join(f'<details class="q"><summary>{q}</summary><div>{a}</div></details>' for q,a in Q)+'</div></div>'
page('faq.html','FAQ | MailPeek','Answers about MailPeek: privacy, supported formats, file sizes, storage, converting .msg and .pst to .eml, offline use and more.',faq,'faq.html')

# ---------------- privacy ----------------
priv=f'''<div class="page"><article class="doc">
<h1>Privacy Policy</h1>
<p class="meta">Last updated {UPDATED}</p>
<div class="tldr"><p><b>In short:</b> MailPeek doesn't collect, upload or share your emails or any personal data. Everything happens on your own device.</p></div>

<h2>Who we are</h2>
<p>MailPeek ("MailPeek", "we") is a free, open-source email file viewer made by Shah Emtiaj, an independent developer. It is available at <a href="./">shahemtiaj.github.io/mailpeek</a>. The source code is public on <a href="https://github.com/shahemtiaj/mailpeek">GitHub</a>.</p>

<h2>Your files stay on your device</h2>
<p>When you open a file, your browser reads it directly on your computer or phone. MailPeek has no server and no database of its own, so your files and their contents are never uploaded to, or stored by, us or anyone else.</p>
<p>To show your mailbox again next time, the files you open are kept in your browser's own storage (IndexedDB) on that device. You can remove them at any time with <b>Clear mailbox</b> in the app, or by clearing this site's data in your browser.</p>

<h2>What we don't do</h2>
<ul>
<li>No accounts or sign-up.</li>
<li>No analytics, tracking pixels, fingerprinting or advertising.</li>
<li>No cookies.</li>
<li>No third-party scripts or fonts. Every file the site needs, including its font and the libraries for .pst, .7z, .rar and .pdf files, is served from MailPeek itself.</li>
<li>We never sell or share data, because we don't have any.</li>
</ul>

<h2>Information stored on your device</h2>
<ul>
<li><b>Your opened emails</b>, as described above.</li>
<li><b>Your settings</b> (such as appearance, list density and senders whose pictures you trust), saved in your browser's local storage.</li>
<li><b>An offline copy of the app</b>, saved by a service worker so MailPeek works without internet.</li>
</ul>
<p>None of this is sent to us. It stays in your browser until you clear it.</p>

<h2>Pictures and links inside emails</h2>
<p>Many emails load pictures from the sender's server, which can tell the sender that you opened the email and share your IP address with them. MailPeek blocks these pictures by default. If you choose <b>Load pictures</b> or <b>Always from this sender</b>, your browser contacts those servers directly, and their own privacy policies apply. The same applies to any link in an email that you choose to open.</p>

<h2>Reply, forward and sharing</h2>
<p><b>Reply</b> and <b>Forward</b> open your own email app with the message filled in; MailPeek never sends email. If you install MailPeek on Android and share a file into it, the file goes from the sharing app straight to MailPeek on your phone.</p>

<h2>Hosting</h2>
<p>MailPeek is hosted on GitHub Pages. Like most web hosts, GitHub may process technical information such as your IP address to deliver the site and keep it secure. We don't receive or use this information. See the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a>.</p>

<h2>Contacting us</h2>
<p>If you report a problem on GitHub, your report and GitHub username are public. Please don't include private emails or personal information in a report.</p>

<h2>Children</h2>
<p>MailPeek is a general-purpose tool and doesn't knowingly collect any information from anyone, including children.</p>

<h2>Changes to this policy</h2>
<p>If this policy changes, the new version will be posted on this page with a new date. Every change is also visible in the project's public history on GitHub.</p>

<h2>Contact</h2>
<p>Questions about privacy? See the <a href="contact.html">Contact page</a>.</p>
</article></div>'''
page('privacy.html','Privacy Policy | MailPeek','MailPeek does not collect, upload or share your emails or personal data. Files are read on your device. No accounts, analytics, cookies or third-party scripts.',priv,'privacy.html')

# ---------------- terms ----------------
terms=f'''<div class="page"><article class="doc">
<h1>Terms of Use</h1>
<p class="meta">Last updated {UPDATED}</p>
<div class="tldr"><p><b>In short:</b> MailPeek is free, open-source software provided as is. Only open files you're allowed to open, and use it at your own risk.</p></div>

<h2>1. Agreement</h2>
<p>By using MailPeek (the website at shahemtiaj.github.io/mailpeek and the app), you agree to these terms. If you don't agree, please don't use MailPeek.</p>

<h2>2. What MailPeek is</h2>
<p>MailPeek is a free tool that opens email files and mailbox exports in your web browser. It runs on your device and has no accounts or paid features. It is made by Shah Emtiaj, an independent developer.</p>

<h2>3. Your files and your responsibility</h2>
<ul>
<li>Only open files that you own or have permission to access.</li>
<li>You are responsible for following the laws and agreements that apply to the emails you open, including privacy and confidentiality obligations.</li>
<li>Don't use MailPeek for anything illegal, or to access other people's information without their permission.</li>
</ul>

<h2>4. Content inside emails</h2>
<p>Emails can contain links, attachments and pictures from other people that may be unsafe. MailPeek blocks scripts and remote pictures by default and warns about some deceptive links, but it can't guarantee that every email or attachment is safe. Open links and attachments carefully.</p>

<h2>5. Open-source license</h2>
<p>MailPeek's source code is available under the <a href="https://github.com/shahemtiaj/mailpeek/blob/main/LICENSE">MIT License</a>. The bundled third-party libraries keep their own licenses, listed in the project's <a href="https://github.com/shahemtiaj/mailpeek/blob/main/vendor/NOTICE.md">notice file</a>. The license governs your use of the code; these terms govern your use of the website.</p>

<h2>6. No warranty</h2>
<p>MailPeek is provided "as is" and "as available", without warranties of any kind, express or implied, including fitness for a particular purpose and accuracy. Email formats vary widely, and some files may not open or may display incorrectly. Keep your original files: MailPeek never changes them, but you should not rely on it as your only copy or for backups.</p>

<h2>7. Limitation of liability</h2>
<p>To the fullest extent permitted by law, the developer is not liable for any indirect, incidental or consequential damages, or for any loss of data, arising from your use of MailPeek.</p>

<h2>8. Changes</h2>
<p>MailPeek and these terms may change over time. Updated terms will be posted on this page with a new date. Continuing to use MailPeek after a change means you accept the updated terms.</p>

<h2>9. Governing law</h2>
<p>These terms are governed by the laws of Bangladesh, without regard to conflict-of-law rules.</p>

<h2>10. Contact</h2>
<p>Questions about these terms? See the <a href="contact.html">Contact page</a>.</p>
</article></div>'''
page('terms.html','Terms of Use | MailPeek','The terms for using MailPeek, the free and open-source email file viewer.',terms,'terms.html')

# ---------------- contact ----------------
GH='https://github.com/shahemtiaj/mailpeek/issues/new'
contact=f'''<div class="page"><div class="doc">
<h1>Contact</h1>
<p class="meta">Questions, bugs and format requests are all welcome.</p>
<div class="cards">
  <a href="{GH}?title=Bug%3A%20&amp;body=What%20happened%3F%0A%0AWhich%20file%20type%20and%20program%20made%20it%3F%0A%0ABrowser%20and%20device%3A%0A" rel="noopener"><b>Report a bug</b><span>Something didn't open or looked wrong.</span></a>
  <a href="{GH}?title=Format%20request%3A%20&amp;body=Which%20format%20or%20extension%3F%0A%0AWhich%20program%20creates%20it%3F%0A" rel="noopener"><b>Request a format</b><span>A file type MailPeek doesn't open yet.</span></a>
  <a href="{GH}?title=Idea%3A%20" rel="noopener"><b>Suggest an idea</b><span>A feature that would make MailPeek better.</span></a>
  <a href="https://shahemtiaj.com" rel="noopener"><b>Contact the developer</b><span>Business, press or private questions, via shahemtiaj.com.</span></a>
</div>

<h2>Write a message</h2>
<p>Fill this in and it opens a ready-to-post issue on GitHub (you'll need a free GitHub account). <b>Issues are public</b>, so don't include private emails, files or personal details.</p>
<form class="cf" id="cf">
  <label>Topic<select id="ct"><option>Bug</option><option>Format request</option><option>Idea</option><option>Question</option></select></label>
  <label>Short title<input id="cs" required maxlength="120" placeholder="e.g. .msg from Outlook 2010 shows no body"></label>
  <label>Details<textarea id="cm" required placeholder="What happened, which file type, which browser and device"></textarea></label>
  <button class="btn" type="submit">Continue on GitHub</button>
  <p class="note">Nothing is sent from this page. It only opens GitHub with your text filled in.</p>
</form>

<h2>Security issues</h2>
<p>If you find a security problem, please report it privately through <a href="https://shahemtiaj.com">shahemtiaj.com</a> instead of a public issue.</p>
</div></div>
<script>{{const f=document.getElementById('cf');f.addEventListener('submit',e=>{{e.preventDefault();const t=document.getElementById('ct').value,s=document.getElementById('cs').value.trim(),m=document.getElementById('cm').value.trim();if(!s||!m)return;const u='{GH}?title='+encodeURIComponent(t+': '+s)+'&body='+encodeURIComponent(m+'\\n\\n---\\nSent from the MailPeek contact page');location.href=u}})}}</script>'''
page('contact.html','Contact | MailPeek','Report a bug, request an email format, suggest an idea or contact the developer of MailPeek.',contact,'contact.html')

# ---------------- 404 ----------------
nf='<div class="nf wrap"><b>404</b><h1 style="font-size:32px;margin:14px 0 8px">This page went missing</h1><p style="color:var(--mute);margin:0 0 26px">Like an email lost in the spam folder.</p><div class="cta"><a class="btn" href="/mailpeek/">Go home</a><a class="btn ghost" href="/mailpeek/app.html">Open MailPeek</a></div></div>'
page('404.html','Page not found | MailPeek','This page does not exist.',nf)
# 404 is served from any path, so make its links absolute
p=ROOT/'404.html';t=p.read_text()
for a in ['href="./"','href="app.html"','href="formats.html"','href="faq.html"','href="privacy.html"','href="terms.html"','href="contact.html"','href="manifest.webmanifest"','href="fonts.css"','href="site.css"','href="icons/','src="icons/']:
    t=t.replace(a,a.replace('"','"/mailpeek/',1).replace('/mailpeek/./','/mailpeek/'))
p.write_text(t)

(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{BASE}{u}</loc><lastmod>2026-12-22</lastmod></url>\n' for u in ['','app.html','formats.html','faq.html','privacy.html','terms.html','contact.html'])+'</urlset>\n')
(ROOT/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
print('built')
