// Renders every slide (all build steps shown) to lecture-notes/img/sNN.jpg. Usage: node shoot_thumbs.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.goto('file://' + path.resolve(__dirname, '../deck/index.html') + '#1'); await p.waitForTimeout(800);
  const ids = await p.evaluate(() => [...document.querySelectorAll('section.slide')].map(s => s.id));
  for (let i = 0; i < ids.length; i++) {
    await p.evaluate(i => Deck.show(i, 99), i); await p.waitForTimeout(ids[i] === 's-why' ? 2500 : 900);
    await p.screenshot({ path: path.resolve(__dirname, 'img', `s${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 });
  }
  console.log(ids.length, 'thumbnails'); await b.close();
})();
