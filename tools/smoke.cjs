const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:8016/';
(async()=>{
 const b=await chromium.launch(process.env.CHANNEL?{channel:process.env.CHANNEL}:{});
 try{
  const page=await b.newPage({viewport:{width:1320,height:850}});
  page.setDefaultTimeout(4500);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const click=s=>page.locator(s).first().click();
  const get=s=>page.locator(s).innerText();
  const snap=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
  await page.goto(url+'hub.html');
  assert.equal(await page.locator('a').count(),5);await snap('hub');
  await click('a[href="index.html"]');
  await snap('teach');
  await click('[data-opt="0"]');
  assert.match(await get('#feedback'),/正确/);
  await click('#done');await page.reload();
  assert.match(await get('#done'),/已完成/);
  await click('nav a:nth-child(2)');
  await page.selectOption('#element','W');await click('#high');await click('#batch');
  assert.match(await get('#mini'),/W Lα/);
  await page.selectOption('#element','Ti');
  await click('#low');assert.ok(await page.isDisabled('#next'));
  await click('#high');await click('#batch');assert.match(await get('#count'),/100/);
  await snap('atom');
  await click('#view');assert.match(await get('#scene'),/跃迁/);
  await page.selectOption('#path',{index:1});await click('#batch');
  assert.match(await get('#count'),/^0/);await snap('levels');
  await click('#toLab');await click('#reset');
  await page.selectOption('#recipe','tungsten');
  await click('#excite');assert.match(await get('#area'),/W Lα/);
  await page.selectOption('#metal','TiN');assert.match(await get('#filmInfo'),/77.4%/);
  await page.selectOption('#metal','HfO2');assert.match(await get('#area'),/Hf Lα/);
  await snap('highk');
  await page.selectOption('#recipe','film');
  await snap('desktop');
  await click('#pin');await click('#acquire');await click('#zoom');await click('#log');
  assert.match(await get('#results'),/1/);
  await click('#ten');assert.match(await get('#stats'),/10 \/ 10/);
  await click('#close');
  await page.selectOption('#recipe','edge');
  assert.match(await get('#status'),/阈值/);
  await page.selectOption('#recipe','density');
  await page.fill('#thicknessVal','25');await page.press('#thicknessVal','Enter');
  await page.fill('#densityVal','3.6');await page.press('#densityVal','Enter');
  assert.equal(await get('#nm'),'20.00 nm');
  await click('#zoom');await click('#log');
  await click('details:last-child summary');
  for(const id of ['csv','png','export']){
    const [download]=await Promise.all([page.waitForEvent('download'),click('#'+id)]);
    assert.ok(require('fs').statSync(await download.path()).size>100);
    if(id==='export'){
      await click('#reset');await page.setInputFiles('#file',await download.path());
      await page.waitForSelector('#fileInfo:not(:empty)');
      assert.equal(await page.inputValue('#thickness'),'25');
    }
  }
  for(const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390],[568,320]]){
    await page.setViewportSize({width,height});
    await page.locator('.panel').evaluate(el=>el.scrollTop=0);
    await page.waitForTimeout(120);
    const box=await page.locator('canvas').boundingBox();
    console.log(width,height,box);
    assert.ok(box.height>90&&box.width>210);
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight));
    await snap('view'+width);
    await page.locator('.panel').evaluate(el=>el.scrollTop=500);
    assert.equal((await page.locator('canvas').boundingBox()).y,box.y);
    await click('#acquire');
  }
  assert.deepEqual(errors,[]);console.log('Browser checks passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
