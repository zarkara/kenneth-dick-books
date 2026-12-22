// usage: node prune.js <slugSubstring>=<targetActive> ...
const { chromium } = require('playwright');
(async () => {
  const ctx = await chromium.launchPersistentContext((process.env.TERTULIA_PROFILE || __dirname + '/profile'), { viewport: { width: 1440, height: 1400 } });
  const p = ctx.pages()[0] || await ctx.newPage();
  const load = async () => { const got = p.waitForResponse(r => r.url().includes('books-ordered'), { timeout: 30000 }); await p.goto('https://authors.tertulia.com/app/books', { waitUntil: 'domcontentloaded' }); const d = await (await got).json(); await p.waitForTimeout(5000); return d.data; };
  const dismiss = async () => { if (await p.locator('.modal.show').count()) { await p.locator('.modal.show').getByRole('button', { name: 'Confirm' }).click(); await p.waitForTimeout(800); } };
  for (const arg of process.argv.slice(2)) {
    const [sub, t] = arg.split('='); const target = +t;
    for (let guard = 0; guard < 6; guard++) {
      const books = await load();
      const group = books.filter(b => b.book_slug.includes(sub)); const act = group.filter(b => !b.is_inactive).length;
      console.log(sub, 'entries', group.length, 'active', act, 'target', target);
      if (act <= target) break;
      const n = books.length; let done = false;
      for (let i = n - 1; i >= 0 && !done; i--) {   // from the bottom, so the earliest entry is the one kept
        await p.locator('.draggableItem').nth(i).click(); await p.waitForTimeout(1000); await dismiss(); await p.waitForTimeout(1500);
        const slug = await p.inputValue('#bookSlug');
        if (slug.includes(sub) && await p.isChecked('#isInactive')) {
          await p.locator('#isInactive').setChecked(false, { force: true }); await p.waitForTimeout(400);
          await p.getByRole('button', { name: 'Save Changes' }).click(); await p.waitForTimeout(4000); done = true; console.log('  hid row', i);
        }
      }
      if (!done) { console.log('  nothing to hide found'); break; }
    }
  }
  const books = await load(); books.forEach(b => console.log(b.id, b.asin, b.ean, 'inactive='+b.is_inactive, b.title.slice(0,70)));
  await ctx.close();
})();
