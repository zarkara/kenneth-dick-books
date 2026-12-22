const { chromium } = require('playwright');
(async () => {
  const ctx = await chromium.launchPersistentContext((process.env.TERTULIA_PROFILE || __dirname + '/profile'), { viewport: { width: 1280, height: 900 } });
  const p = ctx.pages()[0] || await ctx.newPage();
  await p.goto('https://authors.tertulia.com/login', { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(3000);
  p.on('request', r => { if (r.method()!=='GET') console.log('REQ', r.method(), r.url().split('?')[0].slice(0,120)); });
  p.on('response', r => { if (r.request().method()!=='GET') console.log('RES', r.status(), r.url().split('?')[0].slice(0,120)); });
  p.on('requestfailed', r => console.log('FAIL', r.url().slice(0,100), r.failure()?.errorText));
  p.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text().slice(0,200)); });
  await p.fill('input[type=email]', ''); await p.click('input[type=email]'); await p.keyboard.type(process.argv[2], { delay: 30 }); console.log('VALUE', await p.inputValue('input[type=email]'));
  await p.keyboard.press('Enter');
  await p.waitForTimeout(10000);
  console.log('URL', p.url());
  console.log('TEXT', (await p.innerText('body')).slice(0, 1200));
  await p.screenshot({ path: 'out/login2.png' });
  await ctx.close();
})();
