import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// The "Folder room" home page (Kirsah's own pick, 25 Nov 2026): eight work folders orbit the headline,
// then the proof wall, the tools row and "Let's talk". (25 Nov, her call: no search box, no work list, no top-right
// Resume button; the big button under the headline is "My resume".)

const TITLE = 'Kirsah Tiathawornchai · Forward Deployed Engineer';
const BG = 'rgb(238, 236, 232)';
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
  { width: 390, height: 667 },
  { width: 700, height: 500 },
];
// Folder order, the title its panel shows, and where its main button goes.
const FOLDERS = [
  { name: 'About me', title: 'Kirsah Tiathawornchai', href: '/resume/' },
  { name: 'TeamPit', title: 'TeamPit', href: 'https://teampit.formulal.cc' },
  { name: 'AirPlus store', title: 'AirPlus store', href: 'https://airplusauto.com' },
  { name: 'PixDay', title: 'PixDay', href: 'https://for.kirsah.com' },
  { name: 'BeeReady', title: 'BeeReady', href: 'https://beeready.ing' },
  { name: 'AirPlus Auto', title: '26× on Shopee', href: 'https://shopee.co.th/air.plus.auto' },
  { name: 'GoGoCash', title: 'GoGoCash', href: 'https://about.gogocash.co/th' },
  { name: 'Den Air TikTok', title: '45.9K views', href: null },
  { name: 'Den Air Service', title: 'Den Air Service', href: 'https://www.facebook.com/profile.php?id=100063697504009' },
  { name: 'Let’s talk', title: 'Let’s talk', href: 'https://www.linkedin.com/in/kirsah-tiathawornchai/' },
];

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

async function widestScroll(page) {
  return page.evaluate(async () => {
    let widest = 0;
    for (let y = 0; y <= document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
      widest = Math.max(widest, document.documentElement.scrollWidth);
    }
    return widest;
  });
}

// Folders keep drifting, so tests that need them still (a real mouse click, hovering) use reduced motion.
async function stillPage(browser, viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(600);
  return { context, page };
}

const overlap = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;

test.describe('home page', () => {
  test('on load > shows the headline with no errors', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('h1')).toContainText(/ideas that\s*go\s*live/i);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);
    expect(errors).toEqual([]);
  });

  test('tab title > is her name and role', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(TITLE);
  });

  // iPhone Safari paints the strips under its clock and bottom bar with the page background and keeps the
  // colour it first saw, so the background is the warm grey from the first frame.
  test('page background > is warm grey from the first frame, with and without JavaScript', async ({ page, browser }) => {
    await page.goto('/');
    const bg = () => page.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor]);
    expect(await bg()).toEqual([BG, BG]);
    await page.waitForTimeout(900);
    expect(await bg()).toEqual([BG, BG]);
    const context = await browser.newContext({ javaScriptEnabled: false });
    const nojs = await context.newPage();
    await nojs.goto('/');
    expect(await nojs.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(BG);
    await context.close();
  });

  test('test links > every pushed branch gets its own preview link (to check on a phone)', async () => {
    const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
    expect(config).toMatch(/"preview_urls"\s*:\s*true/);
  });

  test('every picture > is served as an image file', async ({ page, request }) => {
    await page.goto('/');
    const sources = await page.evaluate(() => [...new Set([...document.images].map((i) => i.src))]);
    expect(sources.length).toBeGreaterThan(0);
    for (const src of sources) {
      const res = await request.get(src);
      expect(res.ok(), src).toBe(true);
      expect(res.headers()['content-type'], src).toMatch(/^image\//);
    }
  });

  test('page > has no sample video or sample still', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('video')).toHaveCount(0);
    expect(await page.content()).not.toMatch(/hero\.mp4|plate\.webp|data:video|data:image/);
  });

  test('footer > has no draft label and says the photos are my own', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer).not.toContainText(/draft|stand-in/i);
    await expect(footer).toContainText('Photos: my own');
  });

  test('folders > ten folders in order, each with my own picture except Let’s talk', async ({ page }) => {
    await page.goto('/');
    const folders = page.locator('.folder');
    await expect(folders).toHaveCount(10);
    expect(await folders.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).toEqual(FOLDERS.map((f) => `Open ${f.name}`));
    const srcs = await folders.locator('img').evaluateAll((els) => els.map((i) => i.getAttribute('src')));
    expect(srcs).toHaveLength(9);
    for (const src of srcs) expect(src).toMatch(/^\/img\/(work|hero)-[a-z]+\.webp$/);
  });

  // PixDay, her own app at for.kirsah.com (added 28 Nov 2026): her own art, only shrunk.
  test('PixDay folder > shows her own PixDay art on the cover and the picture, and opens to for.kirsah.com', async ({ page, request }) => {
    await page.goto('/');
    const pixday = page.locator('.folder[aria-label="Open PixDay"]');
    expect(await pixday.getAttribute('data-group')).toBe('build');
    expect(await pixday.locator('.paper img').getAttribute('src')).toBe('/img/work-pixday.webp');
    const cover = await pixday.locator('.pixday-art').evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(cover).toContain('/img/pixday-cover.png');
    for (const src of ['/img/work-pixday.webp', '/img/pixday-cover.png']) {
      const res = await request.get(src);
      expect(res.ok(), src).toBe(true);
      expect(res.headers()['content-type'], src).toMatch(/^image\//);
    }
    await expect(page.locator('.chip[data-group="build"] span')).toHaveText('5');
  });

  // BeeReady, Formula L's Thai teacher-exam practice site (added 21 Dec 2026): her banner and the real BeeReady logo.
  test('BeeReady folder > shows big BeeReady type (no logo) and her banner, real prices, and opens to beeready.ing', async ({ page, request }) => {
    await page.goto('/');
    const bee = page.locator('.folder[aria-label="Open BeeReady"]');
    expect(await bee.getAttribute('data-group')).toBe('build');
    expect(await bee.locator('.paper img').getAttribute('src')).toBe('/img/work-beeready.webp');
    // her call (21 Dec): no logo on the cover, big type like the other folders, honey yellow kept
    await expect(bee.locator('.front .cv')).toHaveText('BeeReady');
    expect(await bee.locator('.front').innerHTML()).not.toContain('beeready-logo');
    for (const src of ['/img/work-beeready.webp']) {
      const res = await request.get(src);
      expect(res.ok(), src).toBe(true);
      expect(res.headers()['content-type'], src).toMatch(/^image\//);
    }
    const detail = page.locator('#details .detail', { has: page.locator('h2', { hasText: 'BeeReady' }) });
    const text = await detail.textContent();
    // prices from BeeReady's live /api/billing/status (23 Dec 2026): month ฿45, year ฿245, cut from ฿540
    for (const price of ['฿45', '฿245', '฿540']) expect(text).toContain(price);
    for (const old of ['฿129', '฿49 ', '฿588']) expect(text).not.toContain(old);
  });

  test('title > every page says Forward Deployed Engineer; the home page never shows the old Tech / AI Project Manager title', async ({ request }) => {
    for (const path of ['/', '/resume/', '/llms.txt']) {
      const text = await (await request.get(path)).text();
      expect(text, path).toContain('Forward Deployed Engineer');
      expect(text, path).not.toContain('Tech / AI Project Manager');
    }
    expect(await (await request.get('/')).text()).not.toMatch(/project manager/i);
  });

  test("linkedin > Let's talk links to my LinkedIn, in a new tab", async ({ page }) => {
    await page.goto('/');
    const li = page.locator('#contact a', { hasText: 'LinkedIn' });
    await expect(li).toHaveCount(1);
    expect(await li.getAttribute('href')).toBe('https://www.linkedin.com/in/kirsah-tiathawornchai/');
    expect(await li.getAttribute('target')).toBe('_blank');
    expect(await li.getAttribute('rel')).toContain('noopener');
  });

  test('numbers > match her new resume: 170+ code changes and 4,100+ tests, never the old 180+ or 4,267', async ({ request }) => {
    for (const path of ['/', '/resume/', '/llms.txt']) {
      const text = await (await request.get(path)).text();
      for (const old of ['180+', '4,267']) expect(text, `${path} ${old}`).not.toContain(old);
    }
  });

  test('photos > show their real colours, no fade filter', async ({ page }) => {
    await page.goto('/');
    const filters = await page.evaluate(() => [...document.querySelectorAll('.folder img')].map((i) => getComputedStyle(i).filter));
    expect(filters.length).toBeGreaterThan(0);
    expect(new Set(filters)).toEqual(new Set(['none']));
  });

  test('folder > a mouse click opens it in the middle; Escape closes it', async ({ browser }) => {
    const { context, page } = await stillPage(browser);
    const teampit = page.locator('.folder[aria-label="Open TeamPit"]');
    await teampit.click();
    await page.waitForTimeout(1200);
    await expect(page.locator('#panel h2')).toHaveText('TeamPit');
    await expect(teampit).toHaveClass(/\bopen\b/);
    const box = await teampit.boundingBox();
    expect(box.x + box.width / 2).toBeGreaterThan(1440 * 0.15);
    expect(box.x + box.width / 2).toBeLessThan(1440 * 0.5);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);
    await expect(teampit).not.toHaveClass(/\bopen\b/);
    expect(await page.locator('#panel').evaluate((p) => +getComputedStyle(p).opacity)).toBeLessThan(0.1);
    await context.close();
  });

  test('folder panel > Next goes through all ten with the right buttons, then back to the start', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1200);
    await page.locator('.folder').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(900);
    for (const f of FOLDERS) {
      await expect(page.locator('#panel h2')).toHaveText(f.title);
      const link = page.locator('#panel .actions a');
      if (f.href) {
        await expect(link).toHaveCount(1);
        expect(await link.getAttribute('href')).toBe(f.href);
        expect(await link.getAttribute('target')).toBe(f.href.startsWith('http') ? '_blank' : null);
      } else {
        await expect(link).toHaveCount(0);
      }
      await page.locator('#next').click();
      await page.waitForTimeout(300);
    }
    await expect(page.locator('#panel h2')).toHaveText(FOLDERS[0].title);
    await page.locator('#prev').click();
    await expect(page.locator('#panel h2')).toHaveText(FOLDERS[FOLDERS.length - 1].title);
  });

  test('top of page > no search box and no Resume button in the top corner (her call, 25 Nov)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#q, .search, input[type="search"]')).toHaveCount(0);
    await expect(page.locator('.bar.top a[data-resume]')).toHaveCount(0);
  });

  test('top of page > the big button under the headline says My resume and opens the resume page, same tab', async ({ page, baseURL }) => {
    await page.goto('/');
    const start = page.locator('#start');
    await expect(start).toHaveText(/^\s*My resume\s*→\s*$/);
    expect(await start.evaluate((a) => [a.href, a.target, a.hasAttribute('data-resume')])).toEqual([new URL('/resume/', baseURL).href, '', true]);
  });

  test('chips > "Run" keeps only Den Air Service bright; pressing it again shows all', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1200);
    const run = page.locator('.chip', { hasText: 'Run' });
    await run.click();
    await page.waitForTimeout(900);
    expect(await page.locator('.folder').evaluateAll((els) => els.map((e) => e.classList.contains('dim')))).toEqual([true, true, true, true, true, true, true, true, false, true]);
    await expect(run).toHaveAttribute('aria-pressed', 'true');
    await run.click();
    await page.waitForTimeout(900);
    expect(await page.locator('.folder.dim').count()).toBe(0);
  });

  for (const size of [SIZES[0], SIZES[2], SIZES[4]]) {
    test(`grid view > at ${size.width}x${size.height}, folders sit side by side on screen without covering each other`, async ({ browser }) => {
      const { context, page } = await stillPage(browser, size);
      await page.locator('#vGrid').click();
      await page.waitForTimeout(400);
      const boxes = await page.locator('.folder').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
      for (let i = 0; i < boxes.length; i++) {
        expect(boxes[i].left).toBeGreaterThanOrEqual(0);
        expect(boxes[i].right).toBeLessThanOrEqual(size.width);
        for (let j = i + 1; j < boxes.length; j++) expect(overlap(boxes[i], boxes[j]), `${i} and ${j}`).toBe(false);
      }
      await page.locator('#vRing').click();
      await expect(page.locator('#vRing')).toHaveAttribute('aria-pressed', 'true');
      await context.close();
    });
  }

  test('work list > the "Every folder, one list." section is gone (her call, 25 Nov)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#index, #work')).toHaveCount(0);
    await expect(page.getByText('Every folder')).toHaveCount(0);
  });

  // Spin the ring step by step (drag along the top band) and record, for each folder, its box (cover + photo),
  // how faded it is, and which of the words it covers.
  async function spinAndLook(page, size, turns = 12) {
    const looks = [];
    for (let turn = 0; turn < turns; turn++) {
      looks.push(await page.evaluate(() => {
        const words = ['h1', '.sub', '#start', '#chips'].map((s) => document.querySelector(s)).filter((e) => e && e.offsetHeight)
          .map((e) => e.getBoundingClientRect());
        const copy = { top: Math.min(...words.map((r) => r.top)), bottom: Math.max(...words.map((r) => r.bottom)) };
        return [...document.querySelectorAll('.folder')].map((f) => {
          const a = f.querySelector('.front').getBoundingClientRect(), b = f.querySelector('.paper').getBoundingClientRect();
          const box = { left: Math.min(a.left, b.left), right: Math.max(a.right, b.right), top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom) };
          // a real cover-up, not a brush past: at least 24 px across and 18 px down of one word block
          const covers = words.some((w) => Math.min(box.right, w.right) - Math.max(box.left, w.left) > 24
            && Math.min(box.bottom, w.bottom) - Math.max(box.top, w.top) > 18);
          const anyOverlap = words.some((w) => box.left < w.right && box.right > w.left && box.top < w.bottom && box.bottom > w.top);
          const midY = (a.top + a.bottom) / 2;
          return { name: f.getAttribute('aria-label'), covers, anyOverlap, opacity: Number(getComputedStyle(f).opacity),
            besideWords: midY > copy.top && midY < copy.bottom && a.right > 0 && a.left < innerWidth };
        });
      }));
      await page.mouse.move(size.width * 0.3, 70);
      await page.mouse.down();
      await page.mouse.move(size.width * 0.3 + 40, 70, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(1600);
    }
    return looks.flat();
  }

  // Computers: the ring swings out beside the text, so no folder (with its photo) ever covers the words.
  test('folders > at 1280x720, spinning the ring never puts a folder over the headline', async ({ browser }) => {
    const size = { width: 1280, height: 720 };
    const { context, page } = await stillPage(browser, size);
    const hits = (await spinAndLook(page, size, 10)).filter((f) => f.anyOverlap).map((f) => f.name);
    expect(hits).toEqual([]);
    await context.close();
  });

  // Her call (25 Nov): folders are always drawn whole. When the circle dips below the folder room they hang into the
  // space under it (no straight cut line, no fade), and they never reach the next heading.
  for (const size of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 700, height: 500 }]) {
    test(`folders > at ${size.width}x${size.height}, a folder dipping below the room is drawn whole and stays clear of the next heading`, async ({ browser }) => {
      const { context, page } = await stillPage(browser, size);
      let deepest = -Infinity, closest = Infinity;
      for (let turn = 0; turn < 12; turn++) {
        const r = await page.evaluate(() => {
          const room = document.querySelector('.stage').getBoundingClientRect();
          const heading = document.querySelector('#numbers .eyebrow2').getBoundingClientRect();
          const low = Math.max(...[...document.querySelectorAll('.folder')].map((f) => f.getBoundingClientRect().bottom));
          return { dip: low - room.bottom, gap: heading.top - low };
        });
        deepest = Math.max(deepest, r.dip); closest = Math.min(closest, r.gap);
        await page.mouse.move(size.width * 0.3, 70);
        await page.mouse.down();
        await page.mouse.move(size.width * 0.3 + 40, 70, { steps: 4 });
        await page.mouse.up();
        await page.waitForTimeout(400);
      }
      expect(deepest, 'some folder dips below the room at this size').toBeGreaterThan(0);
      expect(await page.locator('.stage').evaluate((s) => getComputedStyle(s).overflowY), 'the room does not cut folders off').toBe('visible');
      expect(closest, 'folders stay at least 24 px above "Real numbers from real work"').toBeGreaterThanOrEqual(24);
      await context.close();
    });
  }

  test('folder room > its bottom edge is the same colour as the page below, so there is no line', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.addStyleTag({ content: '.ring,.bar{visibility:hidden}' });
    const bottom = await page.locator('.stage').evaluate((s) => s.getBoundingClientRect().bottom + scrollY);
    await page.evaluate((y) => scrollTo(0, y - 450), bottom);
    await page.waitForTimeout(300);
    const shot = await page.screenshot({ clip: { x: 40, y: 440, width: 1, height: 20 } });
    const colours = await page.evaluate(async (b64) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const px = (y) => [...x.getImageData(0, y, 1, 1).data.slice(0, 3)];
      return { above: px(Math.round(img.height * 0.35)), below: px(img.height - 1) };
    }, shot.toString('base64'));
    for (let i = 0; i < 3; i++) expect(Math.abs(colours.above[i] - colours.below[i]), JSON.stringify(colours)).toBeLessThanOrEqual(2);
  });

  test('folder > after a click opens and closes it, focus is not left on the folder (no outline after a tap)', async ({ browser }) => {
    const { context, page } = await stillPage(browser);
    await page.locator('.folder[aria-label="Open TeamPit"]').click();
    await page.waitForTimeout(1000);
    await page.locator('#close').click();
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).not.toBe('Open TeamPit');
    await context.close();
  });

  test('folder > with the keyboard, Enter opens it and Escape puts focus back on it', async ({ browser }) => {
    const { context, page } = await stillPage(browser);
    await page.locator('.folder[aria-label="Open TeamPit"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('close');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Open TeamPit');
    await context.close();
  });

  // Phones (her pick, 25 Nov): the folders go round in a full circle again, down the sides past the words,
  // and the words stay on top: a folder fades while it passes behind them.
  for (const size of [{ width: 440, height: 860 }, { width: 390, height: 844 }, { width: 390, height: 667 }]) {
    test(`folders > at ${size.width}x${size.height}, the ring is a circle that passes beside the words`, async ({ browser }) => {
      const { context, page } = await stillPage(browser, size);
      const looks = await spinAndLook(page, size);
      expect(looks.some((f) => f.besideWords), 'some folder comes down the side, level with the words').toBe(true);
      await context.close();
    });

    test(`folders > at ${size.width}x${size.height}, a folder behind the words is faded so they stay readable`, async ({ browser }) => {
      const { context, page } = await stillPage(browser, size);
      const z = await page.evaluate(() => [getComputedStyle(document.querySelector('.copy')).zIndex, getComputedStyle(document.querySelector('#ring')).zIndex].map(Number));
      expect(z[0], 'the words sit above the folders').toBeGreaterThan(z[1]);
      const looks = await spinAndLook(page, size);
      const loud = looks.filter((f) => f.covers && f.opacity > 0.4).map((f) => `${f.name} (${f.opacity})`);
      expect(loud).toEqual([]);
      await context.close();
    });
  }

  test('proof wall > six number cards; the two unconfirmed numbers are labelled Engineering', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#numbers .num');
    await expect(cards.locator('b')).toHaveText(['5 yrs', '4,100+', '1,035', '26×', '45.9K', '170+']);
    await expect(cards.locator('.from')).toHaveText(['Den Air', 'Engineering', 'GoGoCash', 'AirPlus Auto', 'Den Air TikTok', 'Engineering']);
  });

  test('tools row > lists the eight tools I use', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.track li:not([aria-hidden])')).toHaveText(['Claude Code', 'Cursor', 'Cloudflare', 'GitHub', 'Figma', 'Shopee', 'TikTok Shop', 'LINE OA']);
  });

  test("let's talk > shows my email and Copy email copies it", async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await expect(page.locator('#addr')).toHaveText('lady.kirsah@gmail.com');
    await page.locator('#copyMail').click();
    await expect(page.locator('#copyMail')).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('lady.kirsah@gmail.com');
  });

  test('resume buttons > open the resume page on this site, same tab', async ({ page, baseURL }) => {
    await page.goto('/');
    const links = page.locator('[data-resume]');
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    for (const { href, target } of await links.evaluateAll((els) => els.map((a) => ({ href: a.href, target: a.target })))) {
      expect(href).toBe(new URL('/resume/', baseURL).href);
      expect(target).toBe('');
    }
  });

  test('cursor label > follows the mouse over a folder', async ({ browser }) => {
    const { context, page } = await stillPage(browser);
    const box = await page.locator('.folder[aria-label="Open TeamPit"]').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
    await page.waitForTimeout(400);
    const label = page.locator('#follow');
    await expect(label).toHaveText('Open TeamPit');
    await expect(label).toHaveClass(/\bon\b/);
    await context.close();
  });

  test('cursor label > is never shown on a touch screen', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto('/');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('#follow')).display)).toBe('none');
    await context.close();
  });

  test('reduced motion > folders stay still and the tools row does not slide', async ({ browser }) => {
    const { context, page } = await stillPage(browser);
    const where = () => page.locator('.folder').evaluateAll((els) => els.map((e) => e.style.transform));
    const before = await where();
    await page.waitForTimeout(1200);
    expect(await where()).toEqual(before);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.track')).animationName)).toBe('none');
    await context.close();
  });

  test('without JavaScript > the folders show as a tidy grid, none covering another', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    await page.goto('/');
    const boxes = await page.locator('.folder').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    expect(boxes).toHaveLength(10);
    for (let i = 0; i < boxes.length; i++) {
      expect(boxes[i].width).toBeGreaterThan(100);
      for (let j = i + 1; j < boxes.length; j++) expect(overlap(boxes[i], boxes[j]), `${i} and ${j}`).toBe(false);
    }
    await context.close();
  });

  for (const size of SIZES) {
    test(`at ${size.width}x${size.height} > headline, button and chips stay clear of the top and bottom bars`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.waitForTimeout(1500);
      const r = await page.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        const start = box('#start');
        const hit = document.elementFromPoint(start.left + start.width / 2, start.top + start.height / 2);
        const chips = box('#chips');
        return { h1: box('h1').toJSON(), search: box('.logo').bottom, bottomBar: box('.bar.bottom').top,
          last: chips.height > 0 ? chips.bottom : start.bottom, startHit: !!hit?.closest('#start') };
      });
      expect(r.h1.top).toBeGreaterThanOrEqual(r.search + 4);
      expect(r.last).toBeLessThanOrEqual(r.bottomBar - 4);
      expect(r.h1.left).toBeGreaterThanOrEqual(0);
      expect(r.h1.right).toBeLessThanOrEqual(size.width);
      expect(r.startHit).toBe(true);
    });

    test(`at ${size.width}x${size.height} > an open folder and its details never cover each other, and the details can be read`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.waitForTimeout(1200);
      await page.locator('.folder[aria-label="Open TeamPit"]').focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1200);
      const r = await page.evaluate(() => {
        const panel = document.querySelector('#panel');
        return { folder: document.querySelector('.folder.open').getBoundingClientRect().toJSON(), panel: panel.getBoundingClientRect().toJSON(),
          title: panel.querySelector('h2').getBoundingClientRect().toJSON(), scrolls: panel.scrollHeight > panel.clientHeight + 1 };
      });
      expect(overlap(r.folder, r.panel)).toBe(false);
      expect(r.title.top).toBeGreaterThanOrEqual(0);
      expect(r.title.bottom).toBeLessThanOrEqual(size.height);
      expect(r.panel.right).toBeLessThanOrEqual(size.width);
      expect(r.folder.left).toBeGreaterThanOrEqual(-1);
      expect(r.folder.right).toBeLessThanOrEqual(size.width + 1);
      // the Visit button is on screen, or the details scroll to reach it
      const visit = page.locator('#panel .actions a');
      await visit.scrollIntoViewIfNeeded();
      const v = await visit.boundingBox();
      expect(v.y + v.height).toBeLessThanOrEqual(size.height);
    });

    test(`at ${size.width}x${size.height} > never scrolls sideways`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.waitForTimeout(1200);
      expect(await widestScroll(page)).toBeLessThanOrEqual(size.width);
    });
  }
});
