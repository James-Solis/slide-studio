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


 let p=await device('lee');await p.click('#left summary:has-text("Storyboard")');
 await p.click('#bDev');console.log('model explorer:',await p.$eval('[data-a="model"]',e=>[getComputedStyle(e).writingMode,Math.round(e.getBoundingClientRect().width)]),'| tab:',await p.$eval('#bDev',e=>getComputedStyle(e).writingMode));await shot(p,'b0');await p.click('#bDev');
 console.log('thumb size:',await p.$$eval('.thumb',t=>t.map(x=>Math.round(x.getBoundingClientRect().width)+'x'+Math.round(x.getBoundingClientRect().height))));
 await p.hover('.thumb >> nth=2');console.log('tip:',await p.textContent('#ttip'));await shot(p,'b1');
 console.log('toolbar:',await p.$$eval('#tbar > button',b=>b.map(x=>x.getAttribute('aria-label'))));
 const ins=()=>p.$$eval('#stage g[data-part="themes"] text',t=>t.map(x=>x.textContent).join(' '));
 await p.click('#bRef');console.log('menu:',await p.$$eval('#refMenu button',b=>b.map(x=>x.textContent)));await shot(p,'b2');await p.keyboard.press('Escape');console.log('menu closed',!(await p.isVisible('#refMenu')));
 // no edits: refresh data and insights needs no question
 await p.click('#bRef');await p.click('#rmAll');console.log('no confirm needed:',!(await p.isVisible('#conf')),await p.textContent('#picMsg'));
 // edit, then refresh data keeps it
 await p.click('#bIns');await shot(p,'b3');await p.fill('#it-themes','My own note about the network.');await p.keyboard.press('Escape');console.log('edited:',await ins());
 await p.click('#bRef');await p.click('#rmData');console.log('data only keeps edit:',await ins(),'|',await p.textContent('#picMsg'));
 await p.click('#bRef');await p.click('#rmAll');console.log('confirm shown:',await p.isVisible('#conf'),'|',await p.textContent('#confTx'));await shot(p,'b4');await p.click('#confNo');console.log('kept:',await ins());
 await p.click('#bRef');await p.click('#rmAll');await p.click('#confYes');console.log('replaced:',(await ins()).slice(0,50));await p.click('#undo');console.log('undo restores:',await ins());
 // refresh from the insights editor asks too
 await p.click('#bIns');await p.click('#pop [data-a="insFresh"]');console.log('editor refresh asks:',await p.isVisible('#conf'));await p.click('#confNo');await p.keyboard.press('Escape');
 // drag in the grid: slide 1 to after slide 3
 const T=()=>p.$$eval('.thumb',t=>t.map(x=>x.getAttribute('aria-label').slice(0,22)));const a=await p.locator('.thumb').nth(0).boundingBox(),z=await p.locator('.thumb').nth(2).boundingBox();await p.mouse.move(a.x+40,a.y+30);await p.mouse.down();await p.mouse.move(z.x+z.width-5,z.y+30,{steps:8});await shot(p,'b5');await p.mouse.up();console.log('grid drag:',await T());await p.click('#undo');
 await p.click('#bFull');await p.waitForTimeout(250);console.log('full: toolbar hidden',!(await p.isVisible('#tbar')));await p.keyboard.press('Escape');await p.waitForTimeout(250);console.log('focus back on',await p.evaluate(()=>document.activeElement.id));
 console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});