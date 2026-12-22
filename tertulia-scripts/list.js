const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const ctx = await chromium.launchPersistentContext((process.env.TERTULIA_PROFILE || __dirname + '/profile'), { viewport: { width: 1440, height: 1100 } });
  const p = ctx.pages()[0] || await ctx.newPage();
  const got = p.waitForResponse(r => r.url().includes('books-ordered'), { timeout: 30000 });
  await p.goto('https://authors.tertulia.com/app/books', { waitUntil: 'domcontentloaded' });
  const d = await (await got).json(); fs.writeFileSync('out/books.json', JSON.stringify(d));
  d.data.forEach((b,i) => console.log(i, b.id, b.asin, b.ean, 'inactive='+b.is_inactive, 'series='+(b.series&&b.series.title||b.series), '|', b.title.slice(0,75)));
  await ctx.close();
})();
