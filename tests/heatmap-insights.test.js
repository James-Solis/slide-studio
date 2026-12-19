const {chromium}=require('playwright');const fs=require('fs');
const server={};// uid -> {docId: data}: stands in for the account store
(async()=>{
 const b=await chromium.launch(),errs=[],files=[];
 async function device(uid,vp={width:1440,height:900}){const c=await b.newContext({viewport:vp,acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/pptxgen.bundle.js',r=>r.fulfill({path:require('path').join(require('path').dirname(require.resolve('pptxgenjs')),'pptxgen.bundle.js'),contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
  if(uid){await p.exposeFunction('srv',(op,id,d)=>{const s=server[uid]??={};if(op==='set')s[id]=d;if(op==='del')delete s[id];return Object.entries(s)});await p.exposeFunction('keep',(n,b64)=>{files.push(n);fs.writeFileSync('./'+n,Buffer.from(b64,'base64'))});
   await p.addInitScript(u=>{window.claude={use:async n=>n==='user'?{id:async()=>u}:n==='db'?{collection:()=>({doc:id=>({set:d=>srv('set',id,d),delete:()=>srv('del',id)}),onSnapshot:(ok)=>{srv('get').then(l=>ok({metadata:{fromCache:false},docs:l.map(([id,d])=>({id,data:()=>d}))}));return()=>{}}})}:n==='downloads'?{save:async({filename,data})=>{const a=new Uint8Array(await data.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));await keep(filename,btoa(s));return{status:'saved'}}}:null}},uid)}
  await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);return p}
 const shot=(p,n)=>p.screenshot({path:`./n-${n}.png`});

 let p=await device('ana');await shot(p,'1');
 const cells=()=>p.$$eval('#stage svg > g[data-k^="c:"]',g=>g.length);
 console.log('insights:',await p.$$eval('#stage g[data-k="v:1"] text',t=>t.map(x=>x.textContent)));
 console.log('labels:',await p.$$eval('#stage svg > text',t=>t.map(x=>x.textContent)));
 await p.click('#bDev');await shot(p,'2');
 console.log('pickers:',await p.$$eval('#dev .slb',b=>b.map(x=>x.id+'='+x.textContent)));
 const fills=()=>p.$$eval('#stage g[data-k="c:0:0:1"] rect,#stage g[data-k="c:0:0:1"] path.hl',r=>r.map(x=>x.getAttribute('fill')));
 await p.click('#sb-rank');await p.click('#tree >> text=First-attempt delivery success');console.log('ranked fills:',await fills(),'|',await p.textContent('#slBadge'));await shot(p,'3');await p.fill('#slQ','sat');await p.click('#tree input');console.log(await p.textContent('#slBadge'));await p.keyboard.press('Escape');console.log('picker closed',await p.isHidden('#slicer'));
 await p.click('#undo');await p.click('#undo');
 await p.click('#sb-arrow');await p.click('#tree >> text=On-time delivery rate');await p.keyboard.press('Escape');await p.click('summary:has-text("Arrow settings: Retention")');const arrows=()=>p.$$eval('#stage g[data-k="c:0:2:0"] path:not(.hl)',x=>x.map(e=>e.getAttribute('fill')+e.getAttribute('d').slice(0,9)));console.log('arrows',new Set(await arrows()));await p.fill('#af-retention','5');console.log('flat 5:',new Set(await arrows()));await shot(p,'4');await p.fill('#af-retention','0');await p.press('#af-retention','Tab');
 await p.selectOption('#hMode','target');await shot(p,'5');await p.selectOption('#hMode','off');
 // visuals section
 await p.click('#sb-kpis-0');await p.click('#tree >> text=Stops per route mile');await p.click('#tree >> text=Customer satisfaction');console.log('kpis',await p.textContent('#slBadge'),await p.$$eval('#stage g[aria-label^="Edit KPI"]',g=>g.length));await p.keyboard.press('Escape');await shot(p,'6');await p.click('#undo');await p.click('#undo');await p.click('#bDev');
 // edit insights
 await p.click('#bIns');await shot(p,'7');await p.fill('#it-themes','Recovery plans for Midtown and Ridgeway start in January.');console.log('edited shows:',await p.$$eval('#stage g[data-k="v:1"] text',t=>t.map(x=>x.textContent).slice(0,4)));await p.uncheck('#ip-trend');await p.keyboard.press('Escape');console.log('buttons',await p.$$eval('#insBtns button',b=>b.map(x=>x.textContent)),'| issues:',await p.textContent('#issues'));
 await p.click('#bDev');await p.click('#dev summary:has-text("Filters")');await p.click('#sb-place');await p.click('#tree >> text=Coast');await p.keyboard.press('Escape');console.log('after filter:',await p.textContent('#issues'));await p.click('#issues button');if(await p.isVisible('#conf')){console.log('asked first:',await p.textContent('#confTx'));await p.click('#confYes')}console.log('refreshed:',await p.textContent('#issues')||'ok',await p.$$eval('#stage g[data-k="v:1"] text',t=>t.map(x=>x.textContent)));await p.click('#sb-place');await p.click('[data-a="every:1"]');await p.keyboard.press('Escape');await p.click('#bDev');await p.click('#bIns');await p.check('#ip-trend');await p.keyboard.press('Escape');
 // other row grains don't break
 await p.click('#bDev');await p.click('#dev summary:has-text("Aggregation")');for(const g of ['area','region','site','month','tree']){await p.selectOption('#aBy',g);console.log(g,await p.$$eval('#stage g[data-k="v:1"] text',t=>t.map(x=>x.textContent).filter(x=>/^(Top|Bottom)/.test(x))),'issues:',await p.textContent('#issues')||'none');if(g==='month'||g==='site')await shot(p,'g-'+g)}await p.click('#bDev');
 // example storyboard in another profile, reload keeps everything
 await p.click('#bProf');await p.click('#profList >> text=Customer team');await p.click('text=Add example storyboard');console.log('example:',await p.inputValue('#deck'),await p.textContent('#bProf'));await p.waitForTimeout(1200);await p.reload();await p.waitForTimeout(600);console.log('after reload:',await p.inputValue('#deck'),await p.$$eval('#insBtns button',b=>b.length));
 for(const id of ['xsShapes','xsTable']){await p.click('#bExp');await p.check('#'+id);await p.click('#doExp');await p.waitForFunction(()=>document.getElementById('expMsg').textContent==='Saved.');fs.renameSync('Network review example.pptx','v3-'+id+'.pptx');await p.click('#exp [data-close]')}
 await p.click('#bFull');await p.waitForTimeout(300);await shot(p,'8');
 // a deck saved by yesterday's version
 let o=await device(null);const old=await o.evaluate(()=>1);await o.click('#bDev');console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,700));process.exit(1)});
