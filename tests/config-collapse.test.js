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
 let p=await device('kim');const h=()=>p.$eval('#cfg',e=>e.offsetHeight);console.log('open h',await h());
 await p.click('#bCfg');console.log('shut h',await h(),await p.getAttribute('#bCfg','aria-expanded'),await p.textContent('#bCfg'));await p.screenshot({path:'n-g1.png',clip:{x:290,y:60,width:1150,height:420}});
 await p.click('[data-a="slide:1"]').catch(()=>{});await p.click('#left summary:has-text("Storyboard")');await p.click('[data-a="slide:1"]');console.log('slide 2 still shut',await h(),await p.textContent('#bCfg'));
 await p.reload();await p.waitForTimeout(600);console.log('after reload',await h());await p.click('#bCfg');console.log('reopen',await h());
 console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
