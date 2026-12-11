const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 700, height: 900 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  const base = 'file://' + process.cwd() + '/';
  await p.goto(base + 'tools/viewer.html'); await p.waitForTimeout(800);
  await p.getByRole('button', { name: '말 타기' }).click();
  await p.getByRole('button', { name: '걷기', exact: true }).click(); await p.waitForTimeout(300);
  await p.screenshot({ path: '/home/claude/viewer.png', fullPage: true });
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.goto(base + 'dist/index.html'); await p.waitForTimeout(800);
  await p.screenshot({ path: '/home/claude/title.png' });
  await b.close();
})();
