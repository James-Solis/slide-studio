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
 let p=await device('sam');await p.fill('#sTitle','Synced title check');await p.press('#sTitle','Tab');await p.click('#stage g[data-k="c:0:0:1"][tabindex]');await p.fill('#cLabel','Delivered on the first knock');await p.keyboard.press('Tab');await p.keyboard.press('Escape');await p.waitForTimeout(1300);
 let q=await device('sam');console.log('device 2 title:',await p.inputValue('#sTitle'),'->',await q.inputValue('#sTitle'),'| label:',await q.$$eval('#stage g[aria-label*="knock"]',g=>g.length));await b.close()})();