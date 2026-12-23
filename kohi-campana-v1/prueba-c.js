const {chromium,devices}=require('playwright');
(async()=>{
const [,,mode,...paths]=process.argv;
const b=await chromium.launch();const c=await b.newContext(mode==='m'?{...devices['iPhone 13']}:{viewport:{width:1366,height:850}});
await c.request.get('https://kohiycha.com/?preview_theme_id=206351401343');
for(const p of paths){const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,200)));
const r=await pg.goto('https://kohiycha.com'+p,{waitUntil:'load'});await pg.waitForTimeout(2500);
console.log(p,r.status(),await pg.evaluate(()=>({trial:document.documentElement.classList.contains('kt-on'),title:document.title,forms:[...document.querySelectorAll('form[action*="/cart/add"]')].filter(f=>f.getClientRects().length).map(f=>f.id||f.dataset.name),liquid:(document.body.innerText.match(/Liquid error[^\n]*/g)||[]),overflow:document.documentElement.scrollWidth-innerWidth})),errs);
await pg.close()}
await b.close()})()
