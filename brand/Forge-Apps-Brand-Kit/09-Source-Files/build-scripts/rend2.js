const {chromium}=require('playwright');const fs=require('fs');
const jobs=JSON.parse(fs.readFileSync('jobs.json','utf8'));
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const [svg,png,w,h] of jobs){
  await p.setViewportSize({width:w,height:h});
  const s=fs.readFileSync(svg,'utf8').replace(/ width="[^"]*" height="[^"]*"/,` width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"`);
  await p.setContent(`<html><body style="margin:0;background:transparent;width:${w}px;height:${h}px;overflow:hidden">${s.replace('<svg ','<svg style="display:block" ')}</body></html>`);
  await p.screenshot({path:png,omitBackground:true,clip:{x:0,y:0,width:w,height:h}});}
await b.close();console.log('rendered',jobs.length)})();
