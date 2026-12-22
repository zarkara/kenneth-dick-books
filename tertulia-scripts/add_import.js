const { chromium } = require('playwright');
(async () => {
  const ctx = await chromium.launchPersistentContext((process.env.TERTULIA_PROFILE || __dirname + '/profile'), { viewport: { width: 1440, height: 1100 } });
  const p = ctx.pages()[0] || await ctx.newPage();
  p.on('response', async r => { if (r.request().method()!=='GET' && r.url().includes('tertulia.com') && !/segment|experiments|sentry/.test(r.url())) console.log('RES', r.request().method(), r.status(), r.url().replace(/https:\/\/[^/]+/,'').slice(0,100), (await r.text().catch(()=>'')).slice(0,300)); });
  await p.goto('https://authors.tertulia.com/app/books', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000);
  await p.getByRole('button', { name: 'Add' }).first().click(); await p.waitForTimeout(1500);
  if (await p.locator('.modal.show').getByRole('button', { name: 'Confirm' }).count()) { await p.locator('.modal.show').getByRole('button', { name: 'Confirm' }).click(); await p.waitForTimeout(2500); }
  await p.fill('input[name=isbn_or_ean], #isbn_or_ean', process.argv[2]);
  await p.getByRole('button', { name: 'Import via ISBN or ASIN' }).click();
  await p.waitForTimeout(20000);
  if (await p.locator('.modal.show').count()) console.log('MODAL', (await p.locator('.modal.show').innerText()).slice(0,600));
  console.log('TITLE', await p.inputValue('#bookTitle').catch(()=>''), '| slug', await p.inputValue('#bookSlug').catch(()=>''));
  let t = (await p.innerText('body')).replace(/\n{2,}/g,'\n'); console.log(t.slice(t.indexOf('Active (')).slice(0,400));
  await p.screenshot({ path: 'out/add2.png' });
  await ctx.close();
})();
