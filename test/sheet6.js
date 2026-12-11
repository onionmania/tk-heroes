const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}); const p=await b.newPage({viewport:{width:1000,height:1800}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file:///home/claude/samgukji/tools/order_sheet.html');
 console.log(await p.textContent('#p1'),'/',await p.textContent('#tot'),'game',await p.textContent('#p2'), await p.textContent('.tab small'));
 await p.screenshot({path:'test/sheet6.png'}); await b.close();})();
