const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const p=await b.newPage({viewport:{width:1000,height:900}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file:///home/claude/samgukji/tools/order_sheet.html');
 console.log('tabs',(await p.$$('.tab')).length,'cards',(await p.$$('.card')).length);
 await b.close();
})();
