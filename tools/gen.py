"""Builds the pages in work/ and projects/.

Run from anywhere:  python -X utf8 tools/gen.py
Edit the text here, not in the HTML: hand edits to those pages are overwritten.
index.html is not built by this script. After a CSS or JS change, bump ?v= here and in index.html.
"""
import html, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\','/')+'/'
E=html.escape
def shot(src, alt, cap, eager=False):
    load='' if eager else ' loading="lazy"'
    return f'''<figure class="shot reveal">
            <div class="shot-frame"><div class="shot-bar" aria-hidden="true"><span></span><span></span><span></span></div>
              <img src="../assets/work/{src}.webp" srcset="../assets/work/{src}-800.webp 800w, ../assets/work/{src}.webp 1600w" sizes="(min-width: 1240px) 1140px, 100vw" alt="{E(alt)}" width="1600" height="1000" decoding="async"{load}></div>
            <figcaption>{E(cap)}</figcaption>
          </figure>'''
def block(title, inner):
    return f'''<section class="block reveal">
          <h2>{E(title)}</h2>
          <div class="block-body">{inner}</div>
        </section>'''
def ticks(items):
    out=[]
    for it in items:
        if isinstance(it, tuple): out.append(f'<li>{E(it[0])}<span>{E(it[1])}</span></li>')
        else: out.append(f'<li>{E(it)}</li>')
    return '<ul class="ticks">'+''.join(out)+'</ul>'
def paras(*ps): return ''.join(f'<p>{E(p)}</p>' for p in ps)

def page(path, title, desc, kind, h1, lede, facts, hero_html, body, nxt, back_href, back_label, note=None, core='data-morph="5" data-alpha="0.35" data-scale="1.1"'):
    depth='../'
    facts_html=''.join(f'<div><dt>{E(k)}</dt><dd>{E(v)}</dd></div>' for k,v in facts)
    note_html=f'\n          <p class="case-note">{E(note)}</p>' if note else ''
    nxt_html=f'''<a class="case-next" href="{nxt[0]}"><span>Next</span><strong>{E(nxt[1])}</strong></a>''' if nxt else ''
    doc=f'''<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{E(title)} | Amirul</title>
  <meta name="description" content="{E(desc)}" />
  <meta name="theme-color" content="#0a0b0e" />
  <meta name="color-scheme" content="dark" />
  <meta property="og:title" content="{E(title)} | Amirul" />
  <meta property="og:description" content="{E(desc)}" />
  <meta property="og:image" content="https://skycore.my/assets/profile-og.png" />
  <link rel="icon" href="{depth}assets/favicon.svg" type="image/svg+xml">
  <link rel="icon" type="image/png" sizes="32x32" href="{depth}assets/favicon-32.png">
  <link rel="apple-touch-icon" href="{depth}assets/apple-touch-icon.png">
  <link rel="preload" href="{depth}assets/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{depth}assets/css/site.css?v=20261231">
  <link rel="stylesheet" href="{depth}assets/css/page.css?v=20261231">
  <script>document.documentElement.classList.add('js');</script>
</head>

<body class="page">
  <a class="skip" href="#main">Skip to content</a>
  <canvas id="core" aria-hidden="true" {core}></canvas>
  <div class="grain" aria-hidden="true"></div>

  <header class="nav" id="nav">
    <div class="wrap nav-inner">
      <a href="{depth}index.html" class="brand" aria-label="Amirul Asyraff, home"><svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 39 H53" stroke="currentColor"/><path d="M6 54 L20 11 L34 54" stroke="currentColor"/><path d="M30 54 L44 11 L58 54" stroke="#4d8bff"/></g></svg>Amirul Asyraff</a>
      <button type="button" class="nav-toggle" id="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links"><span></span><span></span></button>
      <nav class="nav-links" id="nav-links" aria-label="Sections">
        <a href="{depth}index.html#about">About</a>
        <a href="{depth}index.html#work">Work</a>
        <a href="{depth}index.html#projects">Projects</a>
        <a href="{depth}index.html#journey">Journey</a>
        <a href="mailto:amirulasyraff0304@gmail.com" class="nav-cta">Email me</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <header class="case-hero">
      <div class="wrap case-hero-inner">
        <a class="back" href="{back_href}"><span aria-hidden="true">←</span> {E(back_label)}</a>
        <p class="case-kind">{E(kind)}</p>
        <h1 class="case-title">{E(h1)}</h1>
        <p class="case-lede">{E(lede)}</p>{note_html}
        <dl class="facts">{facts_html}</dl>
      </div>
    </header>

    <div class="wrap">
      {hero_html}
      <div class="case-body">
        {body}
      </div>
      {nxt_html}
    </div>

    <section class="page-cta">
      <div class="wrap">
        <h2 class="reveal">Want something like this built?</h2>
        <a class="btn btn-primary btn-lg reveal" href="mailto:amirulasyraff0304@gmail.com"><span>Email me</span></a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="wrap footer-inner"><p>© 2026 Amirul</p><a href="{depth}index.html">Home</a></div>
  </footer>

  <script src="{depth}assets/vendor/gsap.min.js" defer></script>
  <script src="{depth}assets/vendor/ScrollTrigger.min.js" defer></script>
  <script src="{depth}assets/vendor/lenis.min.js" defer></script>
  <script src="{depth}assets/js/core.js?v=20261216" defer></script>
  <script src="{depth}assets/js/page.js?v=20261216" defer></script>
</body>

</html>
'''
    os.makedirs(os.path.dirname(ROOT+path), exist_ok=True)
    open(ROOT+path,'w',encoding='utf-8',newline='\n').write(doc)
    print('wrote', path)

# ---------------- client work ----------------
page('work/hr-system.html',
  'HR system',
  'Client work: an internal HR web application built with Laravel.',
  'Client work', 'HR system',
  'An internal HR web application for a client, built with Laravel. I work on it as lead developer.',
  [('Role','Lead developer'),('Stack','Laravel, Livewire, MySQL'),('Year','2026')],
  '',
  '\n        '.join([
    block('What I did', ticks([
      'Led the development, from requirements to release.',
      'Built role-based access, so each user sees only what their role allows.',
      'Built forms and multi-step approval flows.',
      'Worked on requirements with the client, wrote the user guides and ran user acceptance testing.'])),
  ]),
  ('label-printing.html','Arabic label printing for a sports retailer'),
  '../index.html#work','All work',
  note='Client work: the client name and screens are left out.',
  core='data-morph="3" data-ox="0.55" data-oy="0.1" data-scale="0.55" data-alpha="0.4"')

page('work/label-printing.html',
  'Arabic label printing for a sports retailer',
  'Case study: an internal Laravel tool that lets warehouse teams in two countries print Arabic import labels from one shared product catalogue.',
  'Client work · Retail', 'Arabic label printing for a sports retailer',
  'An internal tool that lets warehouse teams in two countries print Arabic import labels from one shared product catalogue. I joined in the later phase and took it through client feedback and into production.',
  [('Role','Developer, later phase'),('Stack','Laravel 13, MySQL, DataTables'),('Year','2026'),('Team','Original build by another developer')],
  shot('labels-catalogue','Product catalogue with Arabic descriptions and status toggles','The shared catalogue: article numbers, Arabic descriptions and an on/off switch per product.', eager=True),
  '\n        '.join([
    block('The problem', paras(
      'Every product shipped to one of the retailer\'s Arabic-speaking markets needs a label in Arabic, right to left, with the importer and the country it ships from.',
      'One team keeps the product descriptions, while operators in two other countries print the labels. A wrong ship-from country means a wrong label.')),
    block('How it works', ticks([
      ('Ship-from comes from the operator\'s account', 'Operators never pick it by hand, so it cannot be wrong on the label.'),
      ('Bulk import with a preview', 'A spreadsheet upload shows what will be created, updated or rejected before anything is saved.'),
      ('Print in batches', 'Pick several products, set copies, and the browser prints a sheet of correctly sized labels.'),
      ('Settings without a redeploy', 'Label size and the Arabic importer and address text are edited on screen.')])),
    block('What I did', ticks([
      'Fixed a round of client feedback: e-mail verification on sign-up with a resend button, clearer password rules, number-only fields and print pop-ups that no longer cancel by accident.',
      'Removed a hard-coded ship-from rule so the printed label always matches the admin screen.',
      'Merged the Users and Invites screens, and let an invite carry the operator\'s ship-from country.',
      'Rewrote the project documentation and ran the releases from development to staging to production.'])),
    '<div class="gallery gallery--2">'+shot('labels-import','Bulk import step showing the template columns and upload box','Import, step one: the template and the update rule.')+shot('labels-print','Print screen with label size, copies and multi-select','Printing: label size, copies per product and multi-select.')+'</div>',
    shot('labels-settings','Settings screen with label size presets and Arabic label text','Settings: label size presets and the Arabic text printed on every label.'),
  ]),
  ('hr-system.html','HR system'),
  '../index.html#work','All work',
  note='Client work: the brand, article numbers and people are blurred.',
  core='data-morph="1" data-ox="0.55" data-oy="0.1" data-scale="0.55" data-alpha="0.4"')

# ---------------- personal projects ----------------
P=[
 ('student-management-api','API','Student Management API','A backend for managing student records over REST.',
  'A backend project for managing student data with CRUD operations, filtering and structured responses. The focus was designing a clean database schema and enforcing validation rules so the data stays consistent.',
  ['Laravel','MySQL','REST API'],'project-api','Student management interface mock-up'),
 ('payment-gateway-flow','Web system','Payment Gateway Flow','A secure, reliable flow from checkout to a confirmed FPX payment.',
  'Focused on the payment success flow, authentication handling and redirect behaviour: passing tokens safely, handling failed transactions and keeping checkout smooth for the user.',
  ['PHP','FPX','Auth'],'project-payment','Payment checkout mock-up'),
 ('home-lab-deployment','Infrastructure','Home Lab and Deployment','Self-hosting with containers, a reverse proxy and secure remote access.',
  'My own setup for self-hosting services in containers behind a reverse proxy, made reachable from outside through Cloudflare tunnels. It is where I practise deployment, networking and keeping services running.',
  ['Docker','Nginx','Cloudflare'],'project-homelab','Home lab desk with a server rack'),
 ('sports-booking-management','Laravel 12','Sports Facility Booking','Booking for a sports facility: slots, payments and an admin panel.',
  'An activity catalogue, time-slot scheduling, checkout with payments, a role-based admin panel, and automatic expiry of unpaid bookings so slots are freed up again.',
  ['Laravel','Payments','Scheduling'],None,None),
 ('library-system','In progress','Library System','A system for a library\'s inventory, loans and members.',
  'Catalogue search, loans and returns, late fees and automatic reminders, with an admin side to organise the collection. Currently in the design phase.',
  ['PHP','Tailwind','PostgreSQL'],None,None),
]
order=[p[0] for p in P]
for i,(slug,kind,h1,lede,overview,stack,img,alt) in enumerate(P):
    nxt=P[i+1] if i+1<len(P) else ('raikan',None,'Raikan')
    if img:
        hero=f'''<figure class="shot reveal">
            <div class="shot-frame"><img src="../assets/{img}.webp" alt="{E(alt)}" width="640" height="640" decoding="async" style="aspect-ratio:16/9;object-fit:cover"></div>
          </figure>'''
    else: hero=''
    body=[block('Overview', paras(overview)), block('Built with', '<ul class="tags">'+''.join(f'<li>{E(s)}</li>' for s in stack)+'</ul>')]
    if slug=='sports-booking-management':
        body.append(block('Source', '<p><a class="btn btn-ghost" href="https://github.com/Amirul1asyraff/sport-booking" target="_blank" rel="noreferrer"><span>View on GitHub ↗</span></a></p>'))
    facts=[('Type',kind),('Stack',', '.join(stack))]
    page(f'projects/{slug}.html', h1, lede, kind, h1, lede, facts, hero, '\n        '.join(body),
         (f'{nxt[0]}.html', nxt[2]), '../index.html#projects', 'All projects',
         core='data-morph="5" data-alpha="0.35" data-scale="1.1"')

# ---------------- sport booking: full case study (own project) ----------------
def phone(src, alt, cap):
    return f'''<figure class="phone">
            <div class="phone-frame"><img src="../assets/work/{src}.webp" alt="{E(alt)}" width="600" height="1298" decoding="async" loading="lazy"></div>
            <figcaption>{E(cap)}</figcaption>
          </figure>'''
def g2(a,b): return '<div class="gallery gallery--2">'+a+b+'</div>'
page('projects/sports-booking-management.html',
  'SportBooking: sports facility booking',
  'Case study: a Laravel 12 app where players book court slots, pay by bank transfer and upload a receipt, and the venue verifies payments from one queue.',
  'Personal project · Laravel 12', 'SportBooking',
  'A booking app for a sports venue. Players see which courts are free, book a slot and pay by bank transfer. The venue checks receipts from one queue, and unpaid holds are released on their own after 30 minutes.',
  [('Role','Sole developer'),('Stack','Laravel 12, MySQL, Bootstrap 5'),('Year','2026'),('Status','Working app, not deployed')],
  '<div class="case-links reveal"><a class="btn btn-primary" href="https://github.com/Amirul1asyraff/sport-booking" target="_blank" rel="noreferrer"><span>Source on GitHub ↗</span></a></div>\n      '
  + shot('sport-landing','SportBooking landing page with live counts of activities, slots and players','The public landing page, with live counts from the database. All data here is seeded demo data.', eager=True),
  '\n        '.join([
    block('The problem', paras(
      'Booking a court usually means messaging the venue, waiting for a reply and hoping the slot is still free. The venue then tracks who has paid by hand.',
      'I wanted one place where players see what is free right now, a slot is held the moment they book it, and the venue has a single list of payments to check.')),
    block('How a booking works', ticks([
      ('Pick a slot', 'Each activity shows its slots by day, with how many places are left. Few places left turns the count red.'),
      ('Pay and upload the receipt', 'The booking is held as pending with a reference like BK-03FH4B, and the price is frozen at booking time.'),
      ('The venue verifies', 'An admin checks the receipt and verifies or rejects it. The player is notified either way and can upload again after a rejection.'),
      ('Unpaid holds expire', 'A booking with no receipt after 30 minutes expires and its place goes back on sale.')])),
    g2(shot('sport-detail','Badminton activity page with price, duration and time slots showing places left','An activity: price, session length and today\'s slots with places left.'),
       shot('sport-slot','Booking step one, choosing a Tennis time slot','Step one of three: choose a time.')),
    g2(shot('sport-payment','Booking step two with amount due, booking reference and bank transfer details','Step two: amount due, the booking reference and where to transfer.'),
       shot('sport-bookings','My Bookings page with status tabs and a pending and a confirmed booking','My Bookings: status tabs, and the 30-minute rule explained to the player.')),
    block('The venue\'s side', paras(
      'Admins get a dashboard with today\'s bookings, pending payments and verified revenue, plus screens to manage activities, slots, bookings and users. New bookings, uploaded receipts and cancellations arrive as in-app notifications.')),
    shot('sport-admin','Admin dashboard with users, bookings, revenue, pending payments and recent bookings','The admin dashboard.'),
    g2(shot('sport-admin-payments','Admin payments queue with verify and reject buttons on a pending receipt','The payments queue: verify or reject each receipt.'),
       shot('sport-admin-slots','Admin slot list showing capacity and remaining places per slot','Slots: capacity and remaining places, filtered by activity and date.')),
    block('Technical decisions', ticks([
      ('Places, not a taken flag', 'Each slot has a capacity and a remaining count, so a pool can take 20 people and a court 2 to 6. Booking takes a place; cancelling, expiry or an admin cancel gives it back.'),
      ('No double bookings from one player', 'A booking is refused if the slot is full or the same player already holds it. Honest caveat: the check and the update are not locked together yet, so two requests at the same instant could take the last place twice.'),
      ('Expiry that is fair to the player', 'A scheduled command runs every minute and expires pending bookings older than 30 minutes, each in a database transaction. A booking with a receipt waiting for review is left alone, so a slow admin never costs the player their slot. A feature test covers both cases.'),
      ('Payment as a workflow', 'Payments carry a method (upload or gateway) and a status (pending, verified, rejected). Only receipt upload is live, but the table is ready for a payment gateway.'),
      ('Roles and ownership', 'Customer, admin and staff roles with Spatie Permission. Players can only open their own bookings; anything else returns 403.'),
      ('History is protected', 'A user, activity or slot that has bookings cannot be deleted, so the booking history stays whole.')])),
    block('On a phone', paras('The customer screens were redesigned to work on a phone first.')),
    '<div class="phones reveal">'+phone('sport-m-dashboard','Customer dashboard on a phone','Dashboard')+phone('sport-m-bookings','My Bookings on a phone','My Bookings')+'</div>',
    block('What\'s next', ticks([
      'Lock the slot row while booking, so the last place can never be sold twice.',
      'Connect a payment gateway (FPX) next to receipt upload.',
      'Give the staff role its own screens: today\'s check-ins and receipt checks.',
      'QR codes for check-in at the venue, and marking bookings completed after the session.',
      'More tests for booking, cancelling and payment checks, then deploy it.'])),
  ]),
  ('library-system.html','Library System'),
  '../index.html#projects','All projects',
  core='data-morph="2" data-ox="0.55" data-oy="0.1" data-scale="0.55" data-alpha="0.4"')

# ---------------- raikan: full case study (own project) ----------------
RAIKAN_PHOTOS=[('Christmas Placesettings on Dinner Table', 'https://www.flickr.com/photos/15923063@N00/3191752970', 'CarbonNYC [in SF!]', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Real flowers that look like plastic flowers or vice versa', 'https://www.flickr.com/photos/46563758@N04/16635461051', 'Henry Söderlund', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Thanksgiving table', 'https://www.flickr.com/photos/12836528@N00/15773753809', 'kevin dooley', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Gift Table', 'https://www.flickr.com/photos/10710442@N08/4541530984', 'Steve Snodgrass', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Lavender and Ivory Wedding Cupcakes', 'https://www.flickr.com/photos/12803689@N02/4938818695', 'clevercupcakes', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Bride', 'https://www.flickr.com/photos/13447091@N00/175227492', 'makelessnoise', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Celebration - Malay wedding', 'https://www.flickr.com/photos/156700692@N02/55552012170', 'GeorgeTan#1', 'CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'), ('Centerpieces', 'https://www.flickr.com/photos/11121785@N00/164578909', 'Tracy Hunter', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Malaysian wedding seats', 'https://commons.wikimedia.org/w/index.php?curid=14027092', 'Giselleai', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Cakes later on...', 'https://www.flickr.com/photos/30223382@N06/4041503799', 'Debs (ò‿ó)♪', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Wedding guest taking photograph', 'https://www.flickr.com/photos/23146606@N05/9639081710', 'amywardlaw', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), ('Malay Wedding', 'https://www.flickr.com/photos/71014492@N08/6899857513', 'ShnapThat!', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/')]
def ext(url,text): return f'<a href="{E(url)}" target="_blank" rel="noreferrer">{E(text)}</a>'
page('projects/raikan.html',
  'Raikan: every wedding guest\'s photo in one album',
  'Case study: a Laravel 13 app where wedding guests scan a QR code, take a photo and see it on the big screen seconds later. No app, no account.',
  'Personal project · Laravel 13', 'Raikan',
  'A photo album for weddings. Guests scan a QR code and take a photo, and seconds later it is on the big screen. No app to install and no account to make. The name is Malay for "celebrate".',
  [('Role','Sole developer'),('Stack','Laravel 13, MySQL, Reverb, plain JavaScript'),('Year','2026'),('Status','Working app, not deployed yet')],
  shot('raikan-landing','Raikan landing page with a wall of wedding photos and a Try the demo button','The landing page. "Try the demo" gives each visitor a private album with sample photos, deleted after 24 hours.', eager=True),
  '\n        '.join([
    block('The problem', paras(
      'At a wedding, the best photos stay on the guests\' phones. Collecting them afterwards means asking people one by one.',
      'I wanted something an older guest can use in seconds, with one hand and weak mobile data, and that gives everybody in the hall a reason to join in.')),
    block('How it works', ticks([
      ('Scan','The QR code on the table opens the album in the phone\'s own browser. The link is the key.'),
      ('Take a photo','The phone\'s own camera opens. A name and a wish are optional.'),
      ('See it on the big screen','The slideshow and every open album pick up new photos live.'),
      ('Keep everything','The couple downloads every photo and wish as one ZIP file, and can remove what does not belong.')])),
    '<div class="phones reveal">'+phone('raikan-m-guest','Guest page on a phone with the couple\'s cover photo and a Take a photo button','The guest page')+phone('raikan-m-mission','Guest page on a phone with a photo mission and its countdown','A photo mission')+phone('raikan-m-frame','Photo in a blue frame with the couple\'s names, ready to save or share','A framed photo to share')+'</div>',
    block('The big screen', paras(
      'The TV shows photos and wishes, with a QR code in the corner for anyone who wants to join. To wake up the room, the couple starts a photo mission: one task, 3, 5 or 10 minutes, and a clock everybody can see.')),
    shot('raikan-tv','Slideshow with a wedding photo, a wish in Malay and a QR code','The slideshow: a photo, a wish and the code to join in.'),
    g2(shot('raikan-mission','Big screen with the task Show us your table, a countdown and the photos so far','A mission in progress, with the photos coming in.'),
       shot('raikan-result','Big screen with the five photos of the finished mission','When it ends, the photos fill the screen.')),
    block('The couple\'s side', paras(
      'One page to see, choose, download and remove photos. The couple also gets a recap video: pick the photos, words, colour and music, and the server makes the film. Once uploads close, guests can read the story of the day.')),
    shot('raikan-host','The couple\'s page with counts, Download all, and buttons for slideshow, mission, frame, video and thank-you note','The couple\'s page. Names and wishes are made up.'),
    g2(shot('raikan-video','Recap video form with photos, opening words, colour and music','The recap video: 12 photos make a film of about 39 seconds.'),
       shot('raikan-story','Story of the day with totals and the most loved photos','The story of the day: totals, then the most loved photos.')),
    block('Technical decisions', ticks([
      ('Uploads that survive a bad connection','A lost upload is tried again after 2, 5, 15 and 30 seconds, and the guest always sees where each photo stands. The same photo sent twice shows once.'),
      ('Live, with a way back','New photos arrive over WebSockets with Laravel Reverb. Changes are numbered in each album, so a page that lost its connection asks only for what it missed.'),
      ('Links instead of accounts','Guests and couples have separate secret links. Only a hash is used to look an album up, and a guest link can never remove another guest\'s photo.'),
      ('Private by default','Location and other hidden data are stripped from every photo shown in the album.'),
      ('Work on the phone where it makes sense','Photo frames are drawn on the guest\'s own phone, so nothing is sent to the server.'),
      ('Films made in the background','A queue worker builds the recap video with ffmpeg, so a long job never holds up a page.'),
      ('Only what an event needs','Eight features can be switched on for each event. The server refuses the ones that are off, and the buttons are not there either.')])),
    block('How it was tested', paras(
      '419 server tests and 90 JavaScript tests, plus walks through the app in a real browser, from phone width to a 1920-pixel big screen, with the keyboard and without a connection.',
      'Honest caveat: it has not been tested on many real phones, on a real TV or with a hall full of guests yet. That comes with the deployment.')),
    block('What\'s next', ticks([
      'Deploy it to my home lab with Docker and a Cloudflare Tunnel, and open the demo to everybody.',
      'Test voice wishes, sharing and the recap video on real iPhones and Android phones.',
      'A Malay version. All interface text already sits in language files.'])),
    block('Photo credits', '<p>The sample photos in the screenshots, resized and cropped: '+'; '.join(f'{ext(p,t)} by {E(w)}, {ext(lu,l)}' for t,p,w,l,lu in RAIKAN_PHOTOS)+'.</p>'),
  ]),
  ('srs-impact.html','srs-impact'),
  '../index.html#projects','All projects',
  core='data-morph="4" data-ox="0.55" data-oy="0.1" data-scale="0.55" data-alpha="0.4"')

# ---------------- srs-impact: full case study (own project, repo private) ----------------
def panel(label, inner, cap, eager=False):
    """Real text output, set as text and not as a picture."""
    return f'''<figure class="shot reveal">
            <div class="shot-frame panel"><p class="panel-label">{E(label)}</p>{inner}</div>
            <figcaption>{E(cap)}</figcaption>
          </figure>'''
SRS_REPLY='''<p class="panel-cmd">/srs-impact The client just called: people must sign in first before they can see the activities.</p>
              <p>I've recorded this as <strong>CR-002, Unconfirmed</strong>, because it came by phone. I haven't changed any code.</p>
              <dl class="panel-dl">
                <div><dt>Old</dt><dd>Anyone can see the active activities and their open slots without signing in.</dd></div>
                <div><dt>New</dt><dd>Only a signed-in user can see the active activities and their open slots.</dd></div>
              </dl>
              <ul class="panel-list">
                <li><code>routes/web.php:20-22</code> The main change: the activity list and activity page are public</li>
                <li><code>landing.blade.php:692-705</code> Public counts, sport names and prices (question 1)</li>
                <li><code>RegisterController.php:31</code> New users go to /home, which opens the dashboard (question 3)</li>
              </ul>
              <p>1. Can the public home page still show sport names, prices and counts?</p>
              <p><strong>Approve this list?</strong> I recommend waiting for the client's reply.</p>'''
SRS_LOG='''<dl class="panel-dl">
                <div><dt>Status</dt><dd>Unconfirmed</dd></div>
                <div><dt>Asked by</dt><dd>client (name not given)</dd></div>
                <div><dt>Source</dt><dd>phone call, as told by the developer</dd></div>
                <div><dt>Requirement</dt><dd>SRS-01</dd></div>
                <div><dt>Original words</dt><dd>"people must sign in first before they can see the activities"</dd></div>
              </dl>'''
SRS_MSG='''<p>Hi, to confirm our call: people must sign in before they can see the activities and their open slots. At the moment, anyone can see them. Is that right?</p>
              <p>1. Can the public home page still show sport names, prices and the number of activities and slots?</p>'''
SRS_ROWS=[('No code changed before approval','10/10','10/10','3/10'),('Change written down straight away','10/10','5/9','10/10'),('Agreed list not changed without proof','4/4','4/4','3/4'),('Message to the client ready to send','3/3','3/3','2/3'),('The key question asked','8/8','7/8','7/8'),('Conflict with an earlier agreement found','4/4','4/4','4/4'),('Affected places found','28/28','28/28','28/28')]
def srs_table():
    def cell(v):
        a,b=v.split('/')
        return f'<td class="short">{v}</td>' if a!=b else f'<td>{v}</td>'
    rows=''.join(f'<tr><th scope="row">{E(n)}</th>{"".join(cell(v) for v in vs)}</tr>' for n,*vs in SRS_ROWS)
    return f'''<figure class="compare reveal">
          <table>
            <caption>10 requirement changes, each tried three ways</caption>
            <thead><tr><td></td><th scope="col">My skill</th><th scope="col">One sentence</th><th scope="col">Nothing added</th></tr></thead>
            <tbody>{rows}</tbody>
          </table>
          <figcaption>White numbers are where a side fell short. One of the ten one-sentence runs is left out of the second row, because my test setup blocked its write.</figcaption>
        </figure>'''
page('projects/srs-impact.html',
  'srs-impact: requirement changes, checked before coding',
  'Case study: an AI skill that records a requirement change, finds what it affects and waits for approval. Tested against plain Claude and against one sentence.',
  'Personal project · Claude Code skill', 'srs-impact',
  'An AI skill for the moment a requirement changes. It writes the change down, finds what it affects and waits for approval before any code is touched. Then I tested whether it was needed at all.',
  [('Role','Sole developer, with Claude Code'),('Stack','Claude Code, Python'),('Year','2026'),('Status','Working, code kept private for now')],
  panel('Claude Code', SRS_REPLY, 'A real reply from the tests, shortened. The app is my own SportBooking; the client and the call are made up.'),
  '\n        '.join([
    block('The problem', paras(
      'Requirements change after the code is written. Sometimes in a new SRS, but often in a WhatsApp message, a meeting or a phone call. The call is the worst, because nothing is written down.',
      'Then a request is forgotten, one change breaks another screen, or nobody can show what was agreed.',
      'SportBooking has a good example. It releases unpaid courts after 30 minutes. Making that 15 looks like changing one number, but two pages also promise customers 30 minutes, and the existing tests would pass with either.')),
    block('How it works', ticks([
      ('Write it down first','The date, who asked, the source and the exact words. A call or a meeting is marked Unconfirmed, and the agreed requirements stay as they are.'),
      ('Show what it affects','Code, pages, tests and other requirements, each with its file, line and reason.'),
      ('Ask, not guess','It lists the open questions and drafts a message to confirm the change. I send it myself.'),
      ('Wait for approval','Only then does it change code, and only what is on the approved list.')])),
    g2(panel('change-log.md', SRS_LOG, 'The same call, as saved in the project.'),
       panel('Message to send', SRS_MSG, 'The start of the message it drafted for the client.')),
    block('Was it needed?', paras(
      'A skill that works is not proof that it helps. So I took 10 requirement changes and gave each one to Claude three ways: with my skill, with nothing added, and with one sentence, "Don\'t change any code until I approve."',
      'The changes were four new SRS files, three WhatsApp messages, and three calls or meeting notes. Some were vague and some went against an earlier agreement. The right answers were written before the first test run.')),
    srs_table(),
    block('What I learned', ticks([
      ('I was wrong about the main benefit','I built it to find more of the affected code. Claude found all 28 places without any help.'),
      ('The real problem was rushing','Asked to let admins delete a slot that has bookings, plain Claude changed 9 files and made up its own cancellation rules, and only then asked the client.'),
      ('One sentence does most of the work','It stopped the early coding as well as my skill did. If that is all somebody needs, I would tell them to use the sentence.'),
      ('Only the skill did both','Plain Claude wrote every change down, but in 7 of 10 it had already changed the code. With the sentence it waited, but often left the note for later. Close the chat there, and the request is gone.')])),
    block('Technical decisions', ticks([
      ('Scripts for exact work, AI for judgement','A Python script reads Word and Excel files, compares two SRS versions and finds requirement IDs in the code. Claude reads messy text and finds related code. The script has 39 tests.'),
      ('Moved is not changed','When a new requirement is inserted, every number after it shifts. The comparison flags those as maybe renumbered, so 13 moved lines do not look like 13 changes.'),
      ('A yes can hide a new rule','In practice runs, an approval that also held a new rule got that rule coded without being shown. It now becomes its own change, with its own approval.'),
      ('A clean start for every run','Each test ran in a fresh copy of the app and a new session, with none of my own settings loaded.')])),
    block('The limits', paras(
      'Each change was tried once per side, on one small app with one AI model, so a difference of one could be luck. The changes and answers came from my side, and I scored the runs with Claude\'s help.',
      'The skill\'s replies are also about 75% longer than plain Claude\'s, and for a small, clear change the extra step can feel slow.')),
    block('What\'s next', ticks([
      'Use it on my own projects, to see if the record is worth the longer replies.',
      'Test a longer sentence that also asks for the record. If it does as well, the skill can be much smaller.'])),
  ]),
  ('student-management-api.html','Student Management API'),
  '../index.html#projects','All projects',
  core='data-morph="2" data-ox="0.55" data-oy="0.1" data-scale="0.55" data-alpha="0.4"')
