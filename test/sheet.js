const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 420, height: 900 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/tools/order_sheet.html'); await p.waitForTimeout(300);
  await p.click('button[data-k=prompt]'); await p.waitForTimeout(200);
  await p.click('input[data-c=b]');
  await p.screenshot({ path: 'test/sheet.png', fullPage: false });
  console.log(await p.textContent('#p1'), await p.textContent('#tot'));
  await b.close();
})();
