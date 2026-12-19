const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///tmp/claude-0/s/066700055844/scratchpad/Forge-Apps-Brand-Kit/08-Brand-Guidelines/Forge-Apps-Brand-Guidelines.html',{waitUntil:'networkidle'});
await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:'/tmp/claude-0/s/066700055844/scratchpad/Forge-Apps-Brand-Kit/08-Brand-Guidelines/Forge-Apps-Brand-Guidelines.pdf',format:'A4',printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});
const n=await p.evaluate(()=>document.querySelectorAll('.pg').length);
const fonts=await p.evaluate(()=>['Inter','Space Grotesk','JetBrains Mono'].map(f=>f+':'+document.fonts.check(`600 12px "${f}"`)));
console.log('sections',n,fonts.join(' '));
for(let i=0;i<n;i++){const el=(await p.$$('.pg'))[i];await el.screenshot({path:`/tmp/claude-0/s/066700055844/scratchpad/gp${i}.png`});}
await b.close()})();
