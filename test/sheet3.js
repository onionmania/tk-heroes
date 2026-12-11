const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const p=await b.newPage({viewport:{width:1000,height:900}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/claude/samgukji/tools/order_sheet.html');
 const tabs=await p.$$('.tab'); 
 let found=false;
 for(const t of tabs){await t.click(); if(await p.$('button.fn[data-f="1"]')){found=true;break;}}
 console.log('horse card',found);
 await p.click('button[data-p="1"]');
 console.log((await p.inputValue('.pbox textarea')).slice(0,80));
 await p.click('input[data-c="b"]');
 console.log(await p.textContent('#p1'),'/',await p.textContent('#tot'));
 await p.screenshot({path:'test/sheet3.png'});
 console.log('errs',errs);
 await b.close();
})();
