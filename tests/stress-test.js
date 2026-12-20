const p=require('puppeteer-core');const w=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});
const pg=await b.newPage();await pg.setViewport({width:390,height:844});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('DIALOG '+d.message());d.dismiss()});
await pg.goto('file:///tmp/t/prod.html');await w(800);
const cities=['mumbai','delhi','bangalore','kolkata','chennai','hyderabad','pune','ahmedabad','jaipur','lucknow'];
const chans=['cab','train','metro','airport','bus','street','unsure'];
const cats=['Phone','Wallet','Bag','Laptop','Documents','Keys','Jewellery','Pet','Person','Other'];
const modes=['ok','ok','ok','ok','empty','fail','bad','slow'];const geos=['ok','fail','ok'];
const hrs=[0,0.5,1,3,6,24,72,500,'',-5,'abc'];
let bad=[],t0=Date.now(),times=[];
for(let i=0;i<80;i++){
 const cfg={geo:geos[i%3],city:cities[i%10],chan:chans[i%7],cat:cats[i%10],mode:modes[i%8],h:hrs[i%11],
  ll:i%13===0?'not a place':i%17===0?'':null,desc:i%5===0?'<script>alert(1)</script> "quote" \'s & ₹':'black bag '+i};
 await pg.evaluate(c=>{window.MODE=c.mode;window.GEO=c.geo;localStorage.removeItem&&Object.keys(localStorage).filter(k=>k.startsWith('slc_')).forEach(k=>localStorage.removeItem(k));
  document.getElementById('newCase')?.click();
  const s=document.getElementById('city');s.value=c.city;s.dispatchEvent(new Event('change'));
  const cat=document.getElementById('category');cat.value=c.cat;cat.dispatchEvent(new Event('change'));
  document.querySelector(`input[name=chan][value=${c.chan}]`).checked=true;
  document.getElementById('hours').value=c.h;document.getElementById('desc').value=c.desc;
  if(c.ll!==null) document.getElementById('latlng').value=c.ll;
  document.getElementById('runBtn').click()},cfg);
 const st=Date.now();
 await pg.waitForFunction(()=>!document.getElementById('runBtn').disabled,{timeout:60000}).catch(()=>bad.push('TIMEOUT '+i));
 times.push(Date.now()-st);
 const r=await pg.evaluate(()=>{const t=document.getElementById('results').innerText;const s=document.getElementById('status');return {len:t.length,nan:/NaN|undefined|Infinity|\[object/.test(t),err:s.className==='err'?s.textContent:'' ,cands:document.querySelectorAll('.cand').length}});
 if(r.nan||r.err||r.len<50) bad.push(`#${i} ${JSON.stringify(cfg).slice(0,140)} -> ${JSON.stringify(r)}`);
 if(i%9===0&&r.cands){await pg.evaluate(()=>document.querySelector('[data-chk]')?.click());await w(100);await pg.evaluate(()=>document.querySelector('[data-todo]')?.click());await w(100)}
}
console.log('runs done in',Math.round((Date.now()-t0)/1000),'s; avg',Math.round(times.reduce((a,b)=>a+b)/times.length),'ms, max',Math.max(...times),'ms');
// storage stress: 40 ads with photos
const st=await pg.evaluate(async()=>{location.hash='#post';await new Promise(r=>setTimeout(r,200));
  const cv=document.createElement('canvas');cv.width=900;cv.height=700;const x=cv.getContext('2d');for(let i=0;i<4000;i++){x.fillStyle=`hsl(${i%360},70%,50%)`;x.fillRect(Math.random()*900,Math.random()*700,20,20)}
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const f=new File([blob],'p.png',{type:'image/png'});
  const dt=new DataTransfer();dt.items.add(f);const inp=document.getElementById('adPhoto');inp.files=dt.files;inp.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,600));
  let ok=0;for(let i=0;i<70;i++){document.getElementById('adTitle').value='Lost <b>bag</b> '+i;document.getElementById('adConsent').checked=true;document.getElementById('adPublish').click();await new Promise(r=>setTimeout(r,120));ok++}
  let used=0;for(const k in localStorage) used+=(localStorage.getItem(k)||'').length;return {ok,usedKB:Math.round(used/1024)}});
console.log('ads posted',st);
await pg.evaluate(()=>location.hash='#feed');await w(500);
console.log('feed cards',await pg.$$eval('.ad',e=>e.length),'bold tag injected?',await pg.$$eval('.ad b b',e=>e.length));
await pg.evaluate(()=>location.hash='#find');await w(300);
// whatif + team under failure
await pg.evaluate(()=>{window.MODE='ok';location.hash='#whatif'});await w(300);await pg.evaluate(()=>document.getElementById('runSc').click());await w(4000);
await pg.evaluate(()=>{location.hash='#team'});await w(300);await pg.evaluate(()=>document.getElementById('tgDemo')?.click());await w(5000);
await pg.evaluate(()=>{location.hash='#find';document.getElementById('newCase')?.click();window.MODE='ok';document.getElementById('runBtn').click()});await w(3000);await pg.evaluate(()=>document.querySelector('[data-chk]')?.click());await w(300);
console.log('case saved after storage full?',await pg.evaluate(()=>{const c=JSON.parse(localStorage.getItem('sl_cases3')||'{}');return Object.values(c).some(x=>x.checks&&x.checks.length&&Date.now()-x.updated<20000)}));
// outcome flow
await pg.evaluate(()=>document.getElementById('foundBtn').click());await w(300);await pg.evaluate(()=>{document.getElementById('ocNote').value='Dadar SM office';document.getElementById('ocSave').click()});await w(300);
console.log('outcome saved',await pg.evaluate(()=>/Thank you for telling us/.test(document.getElementById('results').innerText)));
// Mumbai sea test + tip test
await pg.evaluate(()=>{location.hash='#find';window.MODE='ok';window.GEO='ok';document.getElementById('newCase')?.click();const s=document.getElementById('city');s.value='mumbai';s.dispatchEvent(new Event('change'));const cat=document.getElementById('category');cat.value='Bag';cat.dispatchEvent(new Event('change'));document.querySelector('input[name=chan][value=cab]').checked=true;document.getElementById('hours').value=3;document.getElementById('latlng').value='19.0178, 72.8478';document.getElementById('runBtn').click()});
await pg.waitForFunction(()=>!document.getElementById('runBtn').disabled,{timeout:60000});
console.log('sea lookups',await pg.evaluate(()=>window.SEA),'| land log:',(await pg.$eval('#mathlog',e=>e.textContent)).split('\n').filter(l=>l.includes('land:')).slice(-1)[0]||'none');
console.log('spots west of coast (lng<72.825):',await pg.evaluate(()=>[...document.querySelectorAll('.cand .top')].length), 'cands');
await pg.evaluate(()=>{document.getElementById('tipWhere').value='Shivaji Park gate';document.getElementById('tipRel').value='0.6';document.getElementById('tipAdd').click()});await w(1500);
console.log('tip log:',(await pg.$eval('#mathlog',e=>e.textContent)).split('\n').filter(l=>l.includes('evidence:')).slice(-1)[0]);
console.log('xss fired?',await pg.evaluate(()=>!!window.XSS));
console.log('PAGE ERRORS',errs.length,[...new Set(errs)].slice(0,8));
console.log('BAD RUNS',bad.length);bad.slice(0,15).forEach(x=>console.log(' ',x));
await b.close()})();
