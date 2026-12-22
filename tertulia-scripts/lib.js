const { chromium } = require('playwright');
exports.open = async () => {
  const ctx = await chromium.launchPersistentContext((process.env.TERTULIA_PROFILE || __dirname + '/profile'), { viewport: { width: 1440, height: 1300 } });
  const p = ctx.pages()[0] || await ctx.newPage();
  return { ctx, p };
};
exports.dismiss = async (p) => { const b = p.locator('.modal.show').getByRole('button', { name: 'Confirm' }); if (await b.count()) { await b.click(); await p.waitForTimeout(1000); } };
exports.gotoBooks = async (p) => { await p.goto('https://authors.tertulia.com/app/books', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000); };
// select an ACTIVE book (first 5 rows) whose slug contains sub
exports.selectBook = async (p, sub) => {
  for (let i = 0; i < 5; i++) {
    await p.locator('label[for=tab-details]').click().catch(()=>{}); 
    await p.locator('.draggableItem').nth(i).click(); await p.waitForTimeout(1000); await exports.dismiss(p); await p.waitForTimeout(1500);
    if ((await p.inputValue('#bookSlug')).includes(sub)) return i;
  }
  throw new Error('book not found: ' + sub);
};
