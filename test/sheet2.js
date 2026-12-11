const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 420, height: 700 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/tools/order_sheet.html'); await p.waitForTimeout(300);
  await p.click('.card:nth-of-type(2) .fn'); await p.waitForTimeout(200);
  console.log('clipboard:', await p.evaluate(() => navigator.clipboard.readText()));
  await p.screenshot({ path: 'test/sheet2.png', clip: { x: 0, y: 380, width: 420, height: 320 } });
  await b.close();
})();
