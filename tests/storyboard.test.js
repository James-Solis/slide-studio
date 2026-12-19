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
 const T=()=>p.$$eval('.thumb span',t=>t.map(x=>x.textContent.slice(0,26)));const N=()=>p.textContent('#nSlides');
 console.log('start',await T(),'| bar:',await p.$$eval('#sbar2 button',b=>b.map(x=>x.textContent+(x.disabled?'(off)':''))));await shot(p,'a1');
 await p.check('#tkAll');console.log('all:',await p.textContent('#sbar2 small'),'delete off?',await p.isDisabled('[data-a="sDel"]'));
 await p.uncheck('#tkAll');const ids=await p.$$eval('.tk',x=>x.map(e=>e.id));await p.check('#'+ids[1]);await p.check('#'+ids[2]);console.log('two:',await p.textContent('#sbar2 small'),'indeterminate',await p.$eval('#tkAll',e=>e.indeterminate));
 await p.click('[data-a="sHide"]');console.log('hidden:',await T(),await N());await shot(p,'a2');
 await p.click('[data-a="sMove:-1"]');console.log('moved up:',await T());await p.click('[data-a="sDup"]');console.log('dup:',await T(),'| picked',await p.textContent('#sbar2 small'));
 await p.click('[data-a="sDel"]');console.log('del:',await T(),await p.textContent('#picMsg'));await p.click('#undo');console.log('undo:',await T());await p.click('#undo');await p.click('#undo');console.log('back to:',await T());
 // export skips hidden
 await p.click('#bExp');console.log('export says:',await p.textContent('#expIssues'));await p.click('#doExp');await p.waitForFunction(()=>document.getElementById('expMsg').textContent==='Saved.');await p.click('#exp [data-close]');
 // subtitle
 await p.click('[data-a="slide:0"]');await p.waitForTimeout(100);console.log('subtitle hidden:',await p.isHidden('#subBox'),'button:',await p.textContent('#bSub'));await p.click('#bSub');await p.keyboard.type('All regions, fall');console.log('on slide:',await p.$$eval('#stage g[data-k="sub"] text',t=>t.map(x=>x.textContent)));await p.click('[data-a="slide:1"]');await p.click('[data-a="slide:0"]');console.log('kept open with text',await p.isVisible('#sSub'));await p.click('[data-a="subOff"]');console.log('removed',await p.isHidden('#subBox'));
 // inline insight editing
 const ins=()=>p.$$eval('#stage g[data-part="themes"] text',t=>t.map(x=>x.textContent).join(' '));console.log('before:',(await ins()).slice(0,70));
 await p.click('#stage g[data-part="themes"] >> nth=0');await shot(p,'a3');console.log('editor open',await p.isVisible('#ined'),await p.$eval('#ined',e=>[e.style.fontSize,e.style.width]));
 await p.fill('#ined','Recovery plans for Midtown and Ridgeway start in January.\nEvery other region is on track.');console.log('live:',await ins());await p.keyboard.press('Control+Enter');console.log('closed',await p.isHidden('#ined'));
 await p.click('#stage g[data-part="top"] >> nth=0');await p.keyboard.type(' Extra');await p.keyboard.press('Escape');console.log('esc reverts:',(await p.$$eval('#stage g[data-part="top"] text',t=>t.map(x=>x.textContent).join(' '))).includes('Extra')?'NO':'yes');
 await p.focus('#stage g[data-part="trend"] >> nth=0');await p.keyboard.press('Enter');console.log('keyboard opens editor',await p.isVisible('#ined'));await p.click('#sTitle');await p.waitForTimeout(150);console.log('click away closes',await p.isHidden('#ined'));
 // banding
 await p.click('#left summary:has-text("Categories")');await p.check('#sBand');console.log('band fills:',await p.$$eval('#stage svg > g[data-k="c:0:0:1"] .hl',r=>r.map(x=>x.getAttribute('fill')).slice(0,7).join(' ')));await shot(p,'a4');
 await p.waitForTimeout(1200);await p.reload();await p.waitForTimeout(700);await p.click('#left summary:has-text("Storyboard")').catch(()=>{});console.log('after reload:',await T(),await p.isChecked('#sBand'),(await ins()).slice(0,40));
 console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});