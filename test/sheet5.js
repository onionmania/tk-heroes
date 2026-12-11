const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}); const p=await b.newPage({viewport:{width:1000,height:1400}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file:///home/claude/samgukji/tools/order_sheet.html'); const t=await p.$$('.tab'); await t[t.length-1].click();
 console.log(await p.$$eval('.card .nm',a=>a.map(x=>x.textContent).join(',')), await p.textContent('#tot'));
 await p.screenshot({path:'test/sheet5.png'}); await b.close();})();
