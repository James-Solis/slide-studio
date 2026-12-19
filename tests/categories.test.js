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
 let p=await device('kim');await p.click('#left summary:has-text("Categories")');
 const names=()=>p.$$eval('#stage text',t=>t.map(x=>x.textContent)).then(l=>l.filter(x=>/Coverage|Volume|Claims|Crew|Fleet|Speed|category/i.test(x)).slice(0,8));
 console.log('cards',await p.$$eval('.cat',c=>c.map(x=>x.querySelector('input').value+' | '+x.querySelector('.slb').textContent)));
 await p.fill('#gn-0-3','Crew & Cost');console.log('live rename',await names());await p.keyboard.press('Tab');
 await p.click('[data-a="catAdd:0"]');await p.waitForTimeout(100);console.log('focused',await p.evaluate(()=>document.activeElement.id),'cards',await p.$$eval('.cat input',c=>c.map(x=>x.value)));
 await p.keyboard.type('Speed');await p.keyboard.press('Tab');
 await p.click('#sb-grp-0-4');await p.waitForTimeout(100);console.log('picker title',await p.textContent('#slicer h2').catch(()=>'?'));
 const lab=await p.$$eval('#tree label',l=>l.map(x=>x.textContent));console.log('list',lab.length);
 await p.check('#tree input[data-pk="on_time"]');await p.check('#tree input[data-pk="door_time"]');await p.keyboard.press('Escape');await p.waitForTimeout(100);
 console.log('after move',await p.$$eval('.cat',c=>c.map(x=>x.querySelector('input').value+' | '+x.querySelector('.slb').textContent)));
 console.log('slide headers',await names());await p.screenshot({path:'n-c1.png'});
 await p.selectOption('#gc-0-4',{index:5}).catch(e=>console.log('color',e.message.slice(0,60)));
 await p.click('[data-a="catCut:0:1"]');console.log('after delete',await p.$$eval('.cat input',c=>c.map(x=>x.value)));
 await p.click('#undo');console.log('undo',await p.$$eval('.cat input',c=>c.map(x=>x.value)));
 // empty category
 await p.click('[data-a="catAdd:0"]');await p.waitForTimeout(100);console.log('empty ok, header count',(await names()).length);await p.screenshot({path:'n-c2.png'});
 await p.click('#bExp');await p.click('#doExp');await p.waitForFunction(()=>/Saved/.test(document.getElementById('expMsg').textContent),null,{timeout:20000});console.log('export ok');
 console.log('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
