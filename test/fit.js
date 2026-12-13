const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w, h] of [[1280, 720], [1280, 800], [1600, 720], [1920, 1080], [800, 1280]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const r = stage.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
    console.log(w + 'x' + h, JSON.stringify(r)); await p.close();
  }
  await b.close();
})();
