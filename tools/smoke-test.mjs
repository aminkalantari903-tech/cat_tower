// Offline smoke test: boots the game, plays a few drops, then reloads with the network off.
import { chromium } from 'playwright';

const URL = process.env.URL || 'http://localhost:3000/';
const errors = [];
const remote = [];

const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'],
});
const context = await browser.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 2 });
const page = await context.newPage();

page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url() + ' ' + (r.failure()?.errorText || '')));
page.on('request', (r) => {
  const u = new URL(r.url());
  if (u.hostname !== 'localhost' && u.protocol.startsWith('http')) remote.push(r.url());
});

await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.__game && window.__game.state === 'home', null, { timeout: 30000 });

const boot = await page.evaluate(() => ({
  state: window.__game.state,
  fontsReady: document.fonts.check('16px Vazirmatn') && document.fonts.check('16px Lalezar'),
  brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
  images: document.images.length,
  canvas: [document.querySelector('#game').width, document.querySelector('#game').height],
  loadingHidden: getComputedStyle(document.getElementById('loading')).display === 'none',
}));

// Play three drops.
await page.click('#playBtn');
await page.waitForFunction(() => window.__game.state === 'play', null, { timeout: 15000 });
for (let i = 0; i < 3; i++) {
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.__game.tap());
  await page.waitForTimeout(1400);
}
const play = await page.evaluate(() => ({ state: window.__game.state, score: window.__game.score }));

// Offline reload, served fully from the cache.
await page.evaluate(async () => { await navigator.serviceWorker.ready; });
await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => window.__game && window.__game.state === 'home', null, { timeout: 30000 });
const onlineCache = await page.evaluate(async () => ({
  controlled: !!navigator.serviceWorker.controller,
  cached: (await caches.keys()).length,
}));

await context.setOffline(true);
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => window.__game && window.__game.state === 'home', null, { timeout: 30000 });
const offline = await page.evaluate(() => ({
  state: window.__game.state,
  images: document.images.length,
  brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
  canvasPainted: (() => {
    const gl = document.querySelector('#game').getContext('webgl2') || document.querySelector('#game').getContext('webgl');
    return !!gl;
  })(),
}));

await page.screenshot({ path: 'screenshots/offline-home.png' });
await context.setOffline(false);

console.log(JSON.stringify({ boot, play, onlineCache, offline, remote, errors }, null, 2));
await browser.close();
if (remote.length || errors.length || play.score < 1 || offline.brokenImages) process.exitCode = 1;
