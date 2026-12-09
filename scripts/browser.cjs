const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const server = spawn(process.execPath,['local.mjs'],{cwd:process.argv[2] || '.',stdio:'inherit'});
(async()=>{
 let browser;
 try {
  for(let n=0;;n++){try{await fetch('http://127.0.0.1:8787/');break}catch(e){if(n===99)throw e;await new Promise(r=>setTimeout(r,50))}}
  browser=await chromium.launch();
  const page=await browser.newPage({timezoneId:"America/New_York",viewport:{width:320,height:680}});
  page.on('pageerror',e=>{console.error(e);process.exitCode=1});
  page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
  const base={name:'OldName',status:'ok',updatedAt:'2026-12-09T10:00:00Z'};
  let response;
  await page.route('**/api/status',route=>route.fulfill(response));
  const note=page.locator('[role=status]'), rows=page.locator('dd'), button=page.locator('button');
  async function load(data,first=false){
   response=data===503?{status:503}:{json:data};
   const seen=page.waitForResponse(r=>r.url().endsWith('/api/status'));
   if(first) await page.goto('http://127.0.0.1:8787/');else await button.click();
   assert.equal((await seen).status(),data===503?503:200);
   await note.getByText(data===503?/Ошибка загрузки/:/Данные загружены/).waitFor();
  }
  for(const [i,[extra,want]] of [[{errors:null},'Ошибок нет'],[{},'Нет данных'],[{errors:'Сбой'},'Сбой']].entries()){
   await load({...base,...extra},i===0);
   try{assert.equal(await rows.last().innerText(),want)}catch(e){console.error(e.message);process.exitCode=1}
  }
  await load(503);
  console.log('503 row visibility:',await Promise.all((await rows.all()).map(r=>r.isVisible())));
  assert.equal(await page.locator('dd:visible').count(),0);
  await load({...base,name:'NewName',updatedAt:'2026-12-09T11:00:00Z'});
  assert.equal(await rows.first().innerText(),'NewName');
  assert.equal(await rows.nth(2).innerText(),'2026-12-09 11:00:00 UTC');
  assert.equal(await page.locator('dd:visible').count(),4);
  const zone=page.getByLabel('Часовой пояс');
  assert.equal(await zone.count(),1);
  await zone.selectOption('local');
  assert.match(await rows.nth(2).innerText(),/09\.12\.2026, 0?6:00:00 GMT-5/);
  await zone.selectOption('utc');
  assert.equal(await rows.nth(2).innerText(),'2026-12-09 11:00:00 UTC');
  await load({status:'ok'});
  for(const mode of ['local','utc']){
   await zone.selectOption(mode);
   assert.equal(await rows.nth(2).innerText(),'Нет данных');
  }
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
