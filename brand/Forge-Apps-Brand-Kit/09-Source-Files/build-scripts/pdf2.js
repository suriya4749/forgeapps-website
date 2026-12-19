const {chromium}=require('playwright');const K='/tmp/claude-0/s/066700055844/scratchpad/Forge-Apps-Brand-Kit/08-Brand-Guidelines/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file://'+K+'Forge-Apps-Brand-Presentation.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:K+'Forge-Apps-Brand-Presentation.pdf',width:'1280px',height:'720px',printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});
const over=await p.evaluate(()=>[...document.querySelectorAll('.s')].map((s,i)=>{const r=s.getBoundingClientRect();let m=0;s.querySelectorAll('*').forEach(e=>{const q=e.getBoundingClientRect();if(q.width&&q.height&&!e.closest('.ft'))m=Math.max(m,q.bottom-r.top)});return i+1+':'+Math.round(m)}).join(' '));
console.log('max content bottom per slide (limit ~664):',over);
const els=await p.$$('.s');for(let i=0;i<els.length;i++)await els[i].screenshot({path:`/tmp/claude-0/s/066700055844/scratchpad/ps${i+1}.png`});
await b.close()})();
