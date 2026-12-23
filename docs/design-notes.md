# kirsah.com design notes

The rules this site follows, and the lessons from building it. Read before changing the design.

## The design: Folder room (since 25 Nov 2026)
- Kirsah chose a completely new look herself on 25 Nov 2026 ("i want everything in new design too font and
  everything"), inspired by the MotionSites "Book Library" prompt, with her work projects as folders instead of books.
  It replaces the V1 "Kolibrie" design and its old "do not change the design" rule.
- Approved draft: artifact https://claude.ai/artifact/8JwAZoEkYBVzw9crqxXsHa (version 4, "draft 3"); readable source
  in `L Life/kirsah-website/folder-room-draft/draft3-source.html`. Compare with it before changing the look.
- Look: warm grey `#eeece8`, ink `#161616`; Inter Tight headlines, Inter text, Instrument Serif accents; each folder
  has its own poster colour.
- Top screen: 8 folders orbit "Ideas that go live." Drag to throw, scroll spins, click opens (the folder flies to the
  middle, its photo slides up, details on the right, below it on phones); arrows and Esc; Ring / Grid; chips
  Built / Grown / Run / About; the cursor label is for a mouse only. The big button under the headline is
  "My resume" (opens /resume/). As in the draft, a closed
  folder shows no back tab; the tab appears when it opens.
- Below: "The proof wall." (6 number cards), tools row, black "Let's talk." card with email, Copy and resume, footer.
- Her changes after seeing it live on her iPhone (25 Nov 2026): no search box, no Resume button in the top corner,
  "Open my work" became "My resume", the "Every folder, one list." section is gone.
- Folders, their details, number cards, tools and contact are plain HTML in the page; JavaScript only
  adds the motion and the opening. Without JavaScript the folders show as a plain grid.
- 4,267 tests and 180+ code changes are labelled "Engineering" until she confirms which project they come from.
- Polish inside this design. Do not swap fonts, colours or layout without her OK.
- Every size, computers: folders never pass over the headline, sentence, button or chips (a check spins the ring
  and looks). A folder whose path would cross the text swings out sideways.
- Phones (her pick, 25 Nov 2026): the folders go round in one big circle, like her first draft, and come down the
  sides past the words. The words sit above the folders, and a folder fades to 25% while it covers a real part of
  them (a brush past does not count), so the text stays readable. She tried "two rows" first (PR 14) and asked for
  the circle back; she chose "words on top" over the old circle at full strength. Checks: the circle passes
  beside the words, and any folder behind them is faded. Short phones drop the sentence under the headline.
- Lesson (25 Nov 2026): the motion's shape is part of the approved design. Fix a bug (here: folders over the
  words) without changing how the motion looks; if the only fix changes it, show her the options first.
- The folder area clips with `overflow: clip`, not `hidden`: with `hidden`, focusing a folder that sat off screen
  scrolled the whole area sideways. On short
  screens the open folder is smaller and the details scroll inside their panel, between the top and bottom buttons.
  Checked at 1440×900, 1280×720, 390×844, 390×667 and 700×500.
- Lesson (25 Nov 2026): the draft was only looked at on desktop and a tall phone, so the short-phone and short-window
  problems above only showed when building. Look at every draft at 390×667 and 700×500 too before she approves it.
- Folder room bottom edge (her call, 26 Nov 2026): folders are always drawn whole, never cut and never faded.
  The room clips only sideways (`overflow-x: clip`); where the circle dips below it, the folders hang into the space
  under it, and `--spill` adds just enough space so they stay clear of "Real numbers from real work". The room's
  colour fades into the page colour at the bottom, so there is no line. Checks spin the ring at 4 sizes.
- Lesson (26 Nov 2026): I offered a soft fade as my pick; she wanted the folders whole. For things that move across
  a section edge, offer "whole, with room made for it" first; a fade or a cut is a last resort.
- Focus after a tap (26 Nov 2026): putting focus back on the folder after closing it made iPhone Safari draw a black
  outline on it, which looked like a design mistake. Focus moves (to the back button, back to the folder) only when
  the visitor used the keyboard; after a tap or click nothing keeps focus.
- The whole site is in the Folder room look, including `/resume/` (her drawing, 26 Nov 2026) and the icons.

## Decisions (V1 design, kept where they still apply)
- Nav: no frame. Logo and nav text sit on a soft glow that fades out at the edges, so a photo
  passing behind never shows a hard shape ("make it smoother").
- Stickers: professional over playful. Titan One was "catchy but not professional".
- Fonts are chosen by Kirsah from a picker (5 choices per spot, live preview on the proof wall),
  not by us.
- Contact: email under "Let's talk", resume button. The home page has no phone number; the resume page shows it
  (her choice, 20 Nov 2026).
- Hero: no video for now. The video and still from the design prompt belong to someone else.

## Pictures
- Every picture must have a known owner and licence before it goes live. Log the source and
  licence the moment a picture is added (we had to trace the stand-ins back afterwards).
- Current stand-ins are CC0, except the phone photo (Elena Rossini, CC BY-SA 4.0, credited in
  the footer). The plan is to replace them with AI-made pictures.

## Links
- The resume buttons point to Kirsah's current resume PDF on Google Drive, shared "Anyone with the link".
  Before changing the link, check the file is the newest one and not in the Drive trash (the first live
  version pointed at a trashed old copy with the same name), and that it opens without signing in.
  `tests/site.spec.mjs` holds the expected link.

## Deploys
- Merge to `main` = live on kirsah.com (Cloudflare Workers Builds runs `npx wrangler deploy`).
- Every pull request also gets a Cloudflare preview build (`npx wrangler preview`). That command
  needs the `"previews": {}` block in `wrangler.jsonc`; without it the "Workers Builds" check on
  each PR fails. Keep the block when editing that file.

## Share card and icons
- Share card `public/og.png` (1200 × 630), Folder room look since 25 Nov 2026 (her approval): "Ideas that go live."
  with her name, title and kirsah.com on the left, five real folders on the right (45.9K, TeamPit, Hi, I'm Kirsah,
  9 days, 26×). Built from the home page's own styles and folder covers, rendered with headless Chrome.
  Source: `L Life/kirsah-website/share-preview/folder-room/` (`make.py` builds the page, `render.mjs` takes the
  picture). The V1 card (headline plus 9 days / 26× / 4,267 on cream) was replaced.
- `og:image:alt` on both pages describes the picture; change it whenever the card changes (a check holds it).
- Icons (her pick, 26 Nov 2026): "Mix C", a lilac folder with a black "k." in front of a yellow folder, on the
  page's warm grey (`favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`; manifest colours #eeece8).
  Flat colours and the site's real folder shape only: she called a shaded, glowing version "so AI". She picked it by
  mixing my options herself (C5 pile + C3 "k." signature, then yellow back folder and black dot). Source:
  `L Life/kirsah-website/tab-icon-mix-c/` (`mix-c.html` is the drawing, `render.mjs` saves each size). The orange K
  from the V1 look was replaced.
- After changing the share card, social apps keep the old one for a while; refresh with each platform's
  debugger (Facebook Sharing Debugger, LinkedIn Post Inspector).

## Search and AI
- What AI assistants read: `public/llms.txt` (the "who is Kirsah" answer and key facts) and the
  `application/ld+json` profile in the page head. Every fact must match her current resume; update both
  together when the resume changes. Keep the phone number out of these two (it is only on the resume page).
- The folders and their details, the tools row and the proof wall are plain HTML (not built by
  JavaScript), so crawlers that don't run code can read them. Keep it that way.
- `robots.txt` allows everyone; Cloudflare adds its own lines on top. `sitemap.xml` lists the page.
- Open: LinkedIn link and Thai spelling of her name (add to `sameAs` / `alternateName` when she gives them).
- Open (design change, needs her OK): Lighthouse notes low contrast on the small grey text of the new design
  (Grid button, small labels). Accessibility still scores 96; making the grey darker changes her approved look.

## Checks and deploys
- Every pull request: `site-checks` (Playwright, `tests/`) and `lighthouse` (SEO ≥ 95, best practices ≥ 90,
  accessibility ≥ 90; speed is a warning). Cloudflare also builds a preview copy for each PR.
- After every merge, and every day at 09:00 Thailand time: `Live check` waits for Cloudflare to serve the
  new version, then checks kirsah.com, www, the resume link, and the share/AI files.
- Dependabot proposes tool updates every Monday; they go through the same checks.

## Proof wall colour (19 Nov 2026)

_V1 design (replaced 25 Nov 2026). The general lessons still apply._
- Dark chocolate `#2e1d15` (`--night`), picked from 5 browns because the proof numbers must pop
  (cream text 14.6:1, orange headline 4.4:1). Walnut felt warmer but its orange sat near the 3:1 minimum.
- The same brown is used, see-through, for the soft glow behind the logo and menu on the dark section
  and for the title panel on phones. Change all three together.

## Round 6: her own photos, resume page, icon (19 Nov 2026)

_V1 design (replaced 25 Nov 2026). The general lessons still apply._

- **Work cards:** six cards, one per picture in her Desktop "Work" folder (Den Air card added). The picture fills
  the card edge to edge; a frame of card colour around it looked like a mistake to her ("fix the popup background").
- **No fade filter on photos.** The old `saturate/sepia` filter only existed to blend stock photos; on her own photos
  it looked faded. Do not add filters to her pictures.
- **Proof wall spacing follows the photo count.** Photos are spread over the whole wall height, so fewer photos means
  bigger empty gaps. With 6 photos: wall 170vh (180vh under 992px), left and right spots staggered. The check
  "each side always shows at least two photos" guards it on laptop, small laptop and phone.
- **Let's talk** fills the last screen (min-height 100vh, grid 1fr / content / 1fr), so its content sits in the middle
  when you reach the end of the page; footer at the bottom. Checked at ±4% of screen height on three sizes.
- **Resume page** at `/resume/` (folder + index.html so the local test server and Cloudflare both serve it). The PDF
  lives on the site, but `_headers` sends `X-Robots-Tag: noindex` for it, because the PDF has her phone number and
  Google indexes PDFs. (Round 10: the resume page now shows the phone too, her choice.)
- **Tab icon:** her orange K picture. At 16–48 px the soft orange-on-orange K disappears, so the tab sizes use the same
  picture with the K's edges strengthened; phone sizes use it exactly as she made it. She picked this ("Clearer K").
- **Privacy check on every picture she sends:** the TeamPit mock-up showed her phone number and PromptPay QR on the
  phone screen; both are blurred before the picture is used.

## Round 7: every screen size gets its best version (19 Nov 2026)

_V1 design (replaced 25 Nov 2026). The general lessons still apply._

L: "if the full desktop design / layout / motion is the best version > make all sizes the best version of itself too."
- **Text size must not jump between breakpoints.** The phone scale (100vw/24.375) grew to 24.6px at 600px and the
  tablet scale started at 10px at 601px: a narrow desktop window got oversized phone text. Now phone ≤ 17px, tablet ≥ 13px.
- **Resizing a window must look like loading at that size.** Two leftovers broke it: the desktop card stack left its
  centring transform on the cards (cleared when the desktop layout switches off), and text split into lines kept the old
  line breaks (lines are now split only when they appear and put back after).
- **Top of the page:** her own 8 photos (no stand-ins left anywhere). On phones, tablets and touch screens the picture
  sits in the flow above the text, never on top of it.
- **Proof wall:** inner photos at 9.5vw so photos and stickers never cross the title on any desktop size; on tablets the
  title gets the same frosted panel as phones; phone photos stay inside the screen edges.
- **Let's talk** leaves room for the menu at the top, so in a short window nothing hides under the logo.
- Checks cover 390, 572, 768, 1024, 1280 and 1440 wide, touch and mouse, and a wide-to-narrow resize.

## Rounds 8 and 9: the same motion on every size (19 Nov 2026)

_V1 design (replaced 25 Nov 2026). The general lessons still apply._

L checked on her phone: "it's totally the same". Fitting the layout is not enough; the motion must match desktop too.
- **Work cards:** the same pinned card stack on every size (no plain list on phones). Each card behind is the same
  step smaller and higher (scale −0.06, up 26px per card), so the frames peek out evenly. The old 3D depth made the
  steps shrink toward the back ("frame spacing is not even"). These two numbers keep the desktop stack the same size
  and height as the approved 3D one; compare with the live site before changing them.
- **Equal card heights:** every card takes the tallest card's height, measured again whenever card text changes size
  (late fonts, a frame that changes width). A narrow card puts its line of text under the title; squeezed beside the
  title it broke into many lines, one card grew tall, and every card copied that height ("fix the frame").
- **Small screens:** the stack shrinks to fit under "Latest work" and is centred in the space left. Short screens
  (small phones, short narrow windows) were the ones where the back cards covered the title.
- **Top of the page:** the floating photo is only for a mouse (`hover: hover` and `pointer: fine`), at any window
  width. Phones and tablets have no cursor, so it is hidden there (her call). All its photos load as soon as a mouse is
  found; lazy loading left an empty frame when the card flipped to a photo not loaded yet.
- **Proof wall:** no blurred panel behind the title on small screens; the photos move over the title like on desktop.
- **Let's talk on phones:** two equal buttons side by side, 48px tall (still easy to tap), smaller text.
- Checks: even steps at 1440/991/768/572/390/320, stack under the title at five sizes, no empty gap bigger than one
  line at seven sizes with fonts arriving late, no floating photo on touch, photo loaded when it follows the mouse.

## Round 10: resume contact and quick look (20 Nov 2026)

- **Contact on the resume page:** phone with tap-to-call (her choice, she overruled "no phone"), email, and both towns
  at district level only: "Prasat, Surin 32140 and Makkasan, Ratchathewi, Bangkok 10400 · willing to work hybrid
  between Surin and Bangkok". She picked district + province over full addresses: no street, house or room number on
  the site or the PDF. A check guards it.
- **Copy buttons are plain icons** (no text, no frame); the icon turns into an orange tick for a moment, and screen
  readers hear what was copied.
- **Quick look:** every name in Work experience opens a panel (right side on a computer, from the bottom on a phone)
  with her own picture, 2–3 real numbers from the resume and a Visit button; Previous / Next go through all 7.
  She wanted the real sites to scroll inside kirsah.com, but airplusauto.com, about.gogocash.co, Shopee and Facebook
  forbid being shown inside another site (only formulal.cc allows it), so she chose to keep this panel. Check a
  site's `X-Frame-Options` / `frame-ancestors` before promising to show it inside the page.
- **Links she gave:** Den Air = its Facebook page, AirPlus Auto = shopee.co.th/air.plus.auto, GoGoCash =
  about.gogocash.co/th (also on the home page card and in llms.txt). TeamPit (sign-in only) and the AI agents (no
  public page) get a short note instead of a Visit button.
- **PDF:** the address line says "Makkasan, Ratchathewi, Bangkok 10400 (hybrid with Surin)". Made from her resume file
  (`L Life/resume/resume-pi-r-square.html`) with `~/.claude/skills/prepare-papers/scripts/html_sheet_to_pdf.py`;
  re-print the unchanged file first and compare the text, so only the intended line changes. `_headers` adds
  `Content-Disposition: attachment`, so Download PDF saves the file in every browser.


## iPhone Safari: page content under the clock and the bottom bar (20 Nov 2026)

- iPhone Safari (iOS 26) draws page content under its clock and its floating bottom bar ONLY when that content scrolls
  with the page. Fixed layers (the old load wipe, pinned sections) are cut at both bars, and the strips are painted
  with the page background colour, which Safari keeps once it has seen it. Proven in her TeamPit app on 7 Nov
  (Kira.office memory "phone-website-fills-screen"); read sibling projects' phone lessons first.
- Tried and reverted the same day: turning the background orange during the wipe. The clock band stayed orange after
  the wipe, and the nav's soft glow became an orange blur. She called it "worse". The background now stays cream.
- `wrangler.jsonc` has `"preview_urls": true`, so every pushed branch gets a test link she can open on her phone:
  `https://<branch>-kirsah-website.lady-kirsah.workers.dev`. iPhone-only changes are checked there before merge.
  The links only work once that setting is live on main: merge the setting first, then push branches.
- The opening (load wipe) is now part of the page: `position:absolute`, moved to the scroll position at load, 130% of
  the screen height so it reaches under both bars. Its box is exactly screen-wide with `overflow:clip`, and the SVG
  inside is 130% wide. A layer wider than the screen makes a phone widen the whole page (390 px became 449 px), so keep
  any sideways overscan inside a screen-wide clipping box.
- Timing, her pick on the artifact (round of 20 Nov): full orange for 0.3 s, then one even sweep (1.6 s, `sine.inOut`,
  stroke 72% to 20%): about 2 seconds in all. She found the earlier version not smooth: no blur over moving layers,
  even easing.
- On touch screens the Work card stack is pinned with `pinType: "transform"`, so it scrolls with the page and Safari
  keeps drawing it under the bottom bar. Mouse screens keep the fixed pin.

## Her own resume, Forward Deployed Engineer, PixDay (28 Nov 2026)
- She redesigned her resume herself (Downloads/"L's Resume.pdf"). The download is her exact file, renamed
  `Kirsah_Tiathawornchai_Forward_Deployed_Engineer.pdf`; the old name forwards to it (`public/_redirects`, 301).
  Her PDF still says ฿13M GMV: her choice ("use this version"). The web page leaves ฿13M out (no source for it).
- The resume page copies her PDF: Work Experience (GoGoCash, AirPlus Auto, Den Air), AI Solution projects (TeamPit,
  AirPlus web store), Education, Awards and training. Her titles and dates exactly (TeamPit Jul 2026, web store
  Jun 2026: her dates). Skills, Formula L, the AI agents box, the formulal.cc line and TOEIC left the page with her PDF.
  Typos fixed on the page only: repair, Entrepreneurship, Neuro-Linguistic.
- Her title everywhere is **Forward Deployed Engineer** (her pick): page titles, share tags, the AI profile,
  llms.txt, the About folder and the share card (`og.png`, re-made from `L Life/kirsah-website/share-preview/folder-room`).
  Numbers follow her resume: 170+ code changes, 4,100+ tests (never 180+ or 4,267).
- PixDay (for.kirsah.com, her own life tracker app) is the 4th folder, in Built. Paper = her artwork; cover = her
  app icon file, placed so the caption sits below the logo (background-position 50% 58%). The app is invite only,
  so the panel says so next to the Visit button.
- `TILTS` needs one tilt per folder; a missing one put the 9th folder at the top-left corner in Grid view.
  The list now repeats for any folder added later.

## Her newest resume and LinkedIn (29 Nov 2026)
- She sent a newer resume (Desktop/"Kirsah Tiathawornchai - Resume.pdf", US Letter): the download is that exact file
  under the same site name. The page mirrors it: Professional Summary, Core Competencies & Technical Skills (two chip
  cards, the old `.skills` style), Professional Experience (GoGoCash · Forward Deployed Engineer; AirPlus Auto · Solo
  Entrepreneur; Den Air Service · AI Solutions Lead since Jun 2026 and General Manager & B2B Sales 2021 – Jan 2026),
  Certifications & Awards, Education. Bold lead-ins and numbers follow her PDF. She confirmed every fact on it (29 Nov), so ฿13M GMV is on the page too.
- TeamPit and the AirPlus web store now sit inside the Den Air entry, as in her PDF. Their quick looks stay: the
  names in the two bullets are small inline `.peek` buttons, so Next still goes through all five.
- LinkedIn (https://www.linkedin.com/in/kirsah-tiathawornchai/): resume contact pills, the home page Let's talk
  section and Let's talk folder (new tab), the AI profile `sameAs` and llms.txt. Checks hold each one.
- The home page keeps the title Forward Deployed Engineer; the resume page shows her full headline
  "Forward Deployed Engineer | AI Project Manager & AI Business Analyst".

## BeeReady folder (21 Dec 2026)
- 5th folder, "Built" group: BeeReady (https://beeready.ing), Formula L's Thai assistant-teacher exam practice site.
  Paper picture = her own BeeReady banner (work-beeready.webp). Prices on the panel come from the BeeReady repo
  (`packages/shared/src/billing.ts`): month ฿45, year ฿245 (list ฿540), updated 23 Dec 2026.
  Never invent prices: the live source is https://beeready.ing/api/billing/status (the admin studio can change them).
- Her call: a folder cover shows NO logo. Covers are big type + a small caption + at most one quiet pattern
  (BeeReady: "Bee / Ready" in dark brown on honey yellow, soft honeycomb top-right). PixDay's art cover is the only exception she kept.
- Patterns go in /img files, never `data:image` in the page (a check forbids it).
- Adding a folder: add a tilt to `TILTS`, raise the chip count, and update every folder count in tests/site.spec.mjs and tests/seo.spec.mjs.
