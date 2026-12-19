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
 let p=await device('kim');await p.click('#left summary:has-text("Storyboard")');
 const st=()=>p.$eval('#thumbs',t=>({n:t.children.length,max:t.style.maxHeight,client:t.clientHeight,scroll:t.scrollHeight,top:t.scrollTop,cls:t.className,w:t.children[0].offsetWidth}));
 console.log('3 slides',await st());
 for(let i=0;i<14;i++){await p.click('[data-a="slide:0"]');await p.click('[data-a="sAdd"]')}
 console.log('17 slides',await st(),'current',await p.$eval('[aria-current=true]',e=>e.dataset.a));
 // current slide visible after adding at end?
 await p.click('[data-a="slide:16"]').catch(e=>console.log('click16',e.message.slice(0,80)));console.log('after pick 16',await st());
 const vis=await p.$eval('#thumbs',t=>{const b=t.querySelector('[aria-current=true]').parentElement;return b.offsetTop>=t.scrollTop-1&&b.offsetTop+b.offsetHeight<=t.scrollTop+t.clientHeight+3});console.log('current in view',vis);
 console.log('toolbar',await p.$$eval('#sbar2 .sic button',b=>b.map(x=>x.getAttribute('aria-label')+(x.disabled?'(off)':'')+' '+x.offsetWidth+'x'+x.offsetHeight)));
 await p.hover('[data-a="sDup"]');await p.waitForTimeout(900);await p.screenshot({path:'n-s1.png',clip:{x:0,y:60,width:320,height:840}});
 await p.$eval('#thumbs',t=>t.scrollTop=0);await p.screenshot({path:'n-s2.png',clip:{x:0,y:60,width:320,height:840}});
 // drag 0 to near bottom while scrolled
 const a=await p.$('[data-a="slide:0"]'),bb=await a.boundingBox(),tb=await (await p.$('#thumbs')).boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(bb.x+30,bb.y+40,{steps:3});console.log("live?",await p.evaluate(()=>document.body.className),await p.$eval("#thumbs",t=>t.scrollTop));for(let i=0;i<25;i++){await p.mouse.move(bb.x+30,tb.y+tb.height-8);await p.waitForTimeout(20)}console.log('auto-scrolled to',await p.$eval('#thumbs',t=>t.scrollTop),'line',await p.$eval('#tline',l=>l.style.top));await p.mouse.up();
 console.log('hide toggle');await p.click('[data-a="sHide"]');console.log(await p.$eval('[data-a="sHide"]',b=>b.getAttribute('aria-label')+' '+b.getAttribute('aria-pressed')));
 console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
