// Screenshots one page at three sizes and reports errors, sideways scroll and blocks that never faded in.
// Setup once:  npm install --prefix tools --no-save puppeteer-core
// Serve:       python -m http.server 5178 --bind 127.0.0.1
// Run:         node tools/check.js projects/raikan.html <output folder>
const path = require('path');
const puppeteer = require('puppeteer-core');
const [page = 'index.html', out = require('os').tmpdir()] = process.argv.slice(2);
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = ms => new Promise(done => setTimeout(done, ms));

(async () => {
  let bad = 0;
  // One at a time: background tabs pause the fade-in, and the small Python server refuses many requests at once.
  for (const [w, h] of [[1440, 900], [820, 1180], [375, 812]]) {
    const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const p = await browser.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('requestfailed', r => errors.push('failed ' + r.url()));
    p.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    await p.setViewport({ width: w, height: h, isMobile: w < 500, hasTouch: w < 500 });
    await p.goto('http://127.0.0.1:5178/' + page, { waitUntil: 'networkidle0' });
    await wait(1000);
    const height = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += h * 0.6) { await p.evaluate(y => window.scrollTo(0, y), y); await wait(300); }
    await wait(1200);
    const r = await p.evaluate(() => ({
      sideways: document.documentElement.scrollWidth - innerWidth,
      hidden: [...document.querySelectorAll('.reveal')].filter(e => getComputedStyle(e).opacity < 0.9).length,
    }));
    await p.screenshot({ path: path.join(out, path.basename(page, '.html') + '-' + w + '.png'), fullPage: true });
    if (errors.length || r.sideways > 0 || r.hidden) bad++;
    console.log(w, 'sideways', r.sideways, 'hidden', r.hidden, errors.join(' | ') || 'no errors');
    await browser.close();
  }
  process.exitCode = bad ? 1 : 0;
})();
