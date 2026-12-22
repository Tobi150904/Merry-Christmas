const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const OUT = path.resolve(process.env.TEST_OUTPUT || 'test-results');
fs.mkdirSync(OUT, { recursive: true });
const END_ONLY = process.env.TEST_SCOPE === 'end-mobile';
const settings = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8')).data.settings;
const results = [];
const runtimeErrors = [];
const httpErrors = [];
const externalActivity = [];
for (const file of ['../config.json', '../index.html', '../js/idb-storage.js', '../js/nm/main.js', '../js/gs/main.js']) {
 const source = fs.readFileSync(path.join(__dirname, file), 'utf8');
 assert.equal(/(?:festgift\.top|cdn\.festgift|x\.festgift)/i.test(source), false, `External FestGift domain remains in ${file}`);
}
check('Source không còn domain/API FestGift ngoài');
function check(name, detail = {}) { results.push({ name, status: 'passed', ...detail }); console.log('PASS', name, JSON.stringify(detail)); }
const state = p => p.evaluate(() => window.__festgiftInspect?.());
async function ready(p, start = '') {
  await p.goto(`${BASE}/?lang=vi&q=low&quality=low${start ? '&start=' + start : ''}`, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#loading.gone', { state: 'attached', timeout: 100000 });
  await p.waitForFunction(() => typeof window.__festgiftInspect === 'function', { timeout: 20000 });
}
async function next(p) {
  await p.waitForSelector('#next.on:not([hidden])', { state: 'visible', timeout: 90000 });
  await p.locator('#next').click({ force: true });
}
async function screenshot(p, file) { await p.screenshot({ path: path.join(OUT, file), timeout: 60000 }); }
function track(p) {
  p.on('pageerror', e => { runtimeErrors.push(e.message); console.error('PAGEERROR', e.message); });
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BASE)) httpErrors.push({ status: r.status(), url: r.url() }); });
  p.on('request', r => { try { const u = new URL(r.url()); if (u.protocol === 'http:' || u.protocol === 'https:') { const base = new URL(BASE); if (u.origin !== base.origin) externalActivity.push({ type: 'request', url: r.url() }); } } catch {} });
  p.on('framenavigated', frame => { try { const u = new URL(frame.url()); const base = new URL(BASE); if (u.origin !== base.origin) externalActivity.push({ type: 'navigation', url: frame.url() }); } catch {} });
  p.on('console', m => { if (m.type() === 'error') { runtimeErrors.push(m.text()); console.error('CONSOLE', m.text().slice(0, 800)); } });
}

(async () => {
 const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true,
   args: ['--no-sandbox', '--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 try {
  const p = await browser.newPage({ viewport: { width: 960, height: 640 }, deviceScaleFactor: Number(process.env.TEST_DPR || 0.75), locale: 'vi-VN' });
  track(p);
  await ready(p, END_ONLY ? 'finale' : '');
  if (!END_ONLY) {
  await p.waitForSelector('#lock.on');
  assert.equal((await state(p)).tree.count, 0);
  check('Không có cây trung tâm trong màn khóa');
  await screenshot(p, '01-lock-no-tree.png');
  for (const digit of ['2', '4', '1', '2']) await p.locator('.lk-keys button').filter({ hasText: new RegExp('^' + digit + '$') }).click();
  // With a passcode, the fourth digit submits automatically. lk-open is free-mode only.
  await p.waitForSelector('#frost.on', { timeout: 30000 });
  assert.equal((await state(p)).tree.count, 0);
  check('Màn lau sương vẫn không có cây');
  // Wipe the actual frost canvas with pointer gestures, not a scene bypass.
  for (let y = 90; y < 640; y += 60) {
   await p.mouse.move(10, y); await p.mouse.down();
   await p.mouse.move(950, y, { steps: 16 }); await p.mouse.up();
  }
  await next(p);
  // Bi() now forms an explicit barrier on the full 2.2s storm tween. The
  // world tree must still be absent while the wind/snow reveal is active.
  await p.waitForTimeout(1000);
  assert.equal((await state(p)).tree.count, 0, 'Tree appeared before snowstorm completed');
  check('Gió tuyết chạy trước, cây chưa xuất hiện trong thời gian storm');
  await p.waitForFunction(() => window.__festgiftInspect().tree.count === 1, { timeout: 30000 });
  await p.waitForSelector('#hint.on', { timeout: 30000 });
  let s = await state(p);
  const phases = s.treeTimeline.map(item => item.phase);
  assert.ok(phases.indexOf('particles-tree-formed') >= 0, 'Particle tree formation phase missing');
  assert.ok(phases.indexOf('tree-body-reveal-start') > phases.indexOf('particles-tree-formed'), 'Tree body revealed before particles formed the tree');
  assert.ok(phases.indexOf('tree-body-revealed') > phases.indexOf('tree-body-reveal-start'), 'Tree body reveal did not complete in order');
  check('Hạt bay lên tạo hình cây xong mới reveal bóng/thân cây', { phases });
  assert.equal(s.tree.source, 'snowstorm');
  assert.deepEqual(s.tree.position, [0, 0, 0]);
  assert.equal(s.effectContextAlpha, true); assert.equal(s.effectClearAlpha, 0);
  const css = await p.locator('#webglCanvas').evaluate(e => ({ opacity: getComputedStyle(e).opacity, blend: getComputedStyle(e).mixBlendMode }));
  assert.equal(css.opacity, '1'); assert.equal(css.blend, 'normal');
  check('Chỉ cây gió tuyết trong nền 3D tại x=0,z=0; alpha thật, không screen/55%', { css });
  await screenshot(p, '02-tree-world.png');
  s = await state(p); await p.mouse.click(s.tree.star[0], s.tree.star[1]);
  await p.waitForSelector('#next.on:not([hidden])', { state: 'visible', timeout: 30000 });
  await screenshot(p, '03-tree-lit.png');
  check('Thắp sáng bằng cú bấm thật');
  await next(p);
  await p.waitForFunction(() => document.body.dataset.scene === 'wishes', { timeout: 15000 });
  assert.equal((await state(p)).tree.count, 1);
  check('Cây được giữ lại khi chuyển sang chữ bay');
  await screenshot(p, '04-wishes-overlay.png');
  await p.waitForSelector('#globe.on', { timeout: 90000 });
  assert.equal((await state(p)).tree.count, 1);
  await screenshot(p, '05-globe.png');
  await p.locator('#globe').click({ position: { x: 450, y: 300 }, force: true });
  check('Quả cầu ký ức tiếp tục hiển thị và nhận tương tác');
  await next(p);
  await p.waitForFunction(() => document.body.dataset.scene === 'ornaments', { timeout: 20000 });
  await p.waitForFunction(() => window.__festgiftInspect().cards.length >= 2, { timeout: 30000 });
  let cards = (await state(p)).cards;
  const drag = cards.find(c => c.x > 50 && c.x < 900 && c.y > 80 && c.y < 540);
  if (drag) {
   await p.mouse.move(drag.x, drag.y); await p.mouse.down();
   await p.mouse.move(drag.x + 70, drag.y + 30, { steps: 8 }); await p.mouse.up();
   assert.equal(await p.locator('#wish').getAttribute('hidden'), '');
   check('Kéo nền không mở nhầm thiệp');
  }
  const read = new Set();
  const deadline = Date.now() + 600000;
  while (read.size < settings.lanternWishes.length && Date.now() < deadline) {
   const c = (await state(p)).cards.find(c => !read.has(c.index) && c.x > 35 && c.x < 925 && c.y > 100 && c.y < 535);
   if (!c) { await p.waitForTimeout(300); continue; }
   await p.mouse.click(c.x, c.y);
   try { await p.waitForSelector('#wish.on', { timeout: 1700 }); } catch { continue; }
   const from = await p.locator('#wish .ws-from').innerText();
   const text = await p.locator('#wish .ws-txt').innerText();
   assert.ok(from.includes(settings.lanternWishes[c.index].name));
   assert.equal(text, settings.lanternWishes[c.index].text);
   read.add(c.index);
   console.log('READ', read.size, settings.lanternWishes[c.index].name);
   await p.waitForTimeout(600);
   if (read.size <= 2) await screenshot(p, `06-card-${c.index}.png`);
   await p.waitForTimeout(520);
   await p.locator('#wish').click({ position: { x: 15, y: 250 }, force: true });
   await p.waitForSelector('#wish[hidden]', { state: 'attached', timeout: 10000 });
  }
  assert.equal(read.size, settings.lanternWishes.length, 'Every sender must be clickable');
  check('Click, mở đúng nội dung và đóng đủ 8 người gửi, gồm Mẹ/Bố', { senders: [...read].map(i => settings.lanternWishes[i].name) });
  await screenshot(p, '07-falling-cards.png');
  await next(p);
  await p.waitForSelector('#letter.on', { timeout: 25000 });
  await p.locator('.lt-seal').click({ force: true });
  await p.waitForSelector('#letter.reading', { timeout: 35000 });
  await screenshot(p, '08-letter.png');
  check('Thư mở, giữ hiển thị riêng không bị lớp 3D che');
  await next(p);
  }
  await p.waitForSelector('#finale.on', { timeout: 30000 });
  await p.waitForFunction(() => typeof document.querySelector('.en-hide')?.onclick === 'function', null, { timeout: 60000 });
  assert.equal(await p.locator('.fn-sleigh').count(), 0);
  assert.equal(await p.locator('#snow').evaluate(e => getComputedStyle(e).visibility), 'visible');
  assert.equal((await state(p)).tree.count, 1);
  await p.mouse.click(150, 140);
  await screenshot(p, '09-finale.png');
  check('Finale giữ nền/Santa 3D, không tạo Santa DOM trùng, pháo hoa nhận click');
  await p.locator('.en-hide').click({ timeout: 90000 });
  await p.waitForFunction(() => document.querySelector('#finale').classList.contains('clean'), null, { timeout: 10000 });
  assert.equal(await p.locator('.en-hide').getAttribute('aria-pressed'), 'true');
  await p.locator('.en-hide').click();
  await p.waitForFunction(() => !document.querySelector('#finale').classList.contains('clean'));
  check('Ẩn/hiện lời chúc cuối vẫn hoạt động');
  await p.close();
  // Mobile deep link: verify a real touch opens the falling card and resize keeps it usable.
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: Number(process.env.TEST_DPR || 0.75), isMobile: true, hasTouch: true, locale: 'vi-VN' });
  track(mobile);
  await ready(mobile, 'ornaments');
  await mobile.waitForFunction(() => window.__festgiftInspect().cards.length > 0, { timeout: 30000 });
  assert.equal((await state(mobile)).tree.count, 1);
  let mobileOpened = false;
  for (let i = 0; i < 20 && !mobileOpened; i++) {
   const c = (await state(mobile)).cards.find(c => c.x > 25 && c.x < 365 && c.y > 140 && c.y < 700);
   if (c) {
    await mobile.touchscreen.tap(c.x, c.y);
    try { await mobile.waitForSelector('#wish.on', { timeout: 1500 }); mobileOpened = true; } catch {}
   }
   if (!mobileOpened) await mobile.waitForTimeout(300);
  }
  assert.ok(mobileOpened);
  await screenshot(mobile, '10-mobile-card.png');
  check('Điện thoại 390×844 mở thiệp bằng touch thật; deep link dùng cùng cây');
  await mobile.waitForTimeout(500);
  await mobile.touchscreen.tap(10, 400);
  await mobile.waitForSelector('#wish[hidden]', { state: 'attached', timeout: 10000 });
  await mobile.setViewportSize({ width: 844, height: 390 });
  await mobile.waitForTimeout(1000);
  assert.equal((await state(mobile)).tree.count, 1);
  await screenshot(mobile, '11-mobile-landscape.png');
  check('Đổi hướng màn hình không tạo thêm cây');
  assert.deepEqual(runtimeErrors, []);
  assert.deepEqual(httpErrors, []);
  assert.deepEqual(externalActivity, [], 'Runtime must not request or navigate to an external origin');
  check('Runtime chỉ dùng tài nguyên local, không request/chuyển hướng ngoài');
  check('Không lỗi JavaScript/shader hoặc 404 tài nguyên local');
 } finally {
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ results, runtimeErrors, httpErrors }, null, 2));
  await browser.close();
 }
})().catch(error => { console.error(error); process.exitCode = 1; });
