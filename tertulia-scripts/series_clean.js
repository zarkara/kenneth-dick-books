const L = require('./lib.js');
(async () => {
  const { ctx, p } = await L.open();
  const load = async () => { await p.goto('https://authors.tertulia.com/app/series', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000); await L.dismiss(p); return p.locator('.draggableItem').allInnerTexts(); };
  let items = await load(); console.log('BEFORE', JSON.stringify(items));
  for (let g = 0; g < 6; g++) {
    const idx = items.findIndex(t => t.includes('Untitled Series')); if (idx < 0) break;
    const row = p.locator('.draggableItem').nth(idx); const box = await row.boundingBox();
    await p.mouse.click(box.x + box.width - 22, box.y + box.height / 2); await p.waitForTimeout(800);
    const opts = await p.$$eval('.dropdown-menu.show *, [role=menu] *', els => [...new Set(els.map(e => (e.innerText||'').trim()).filter(Boolean))]);
    if (g === 0) console.log('MENU', JSON.stringify(opts));
    const del = p.locator(':text-is("Delete"):visible, :text-is("Remove"):visible').last();
    if (!(await del.count())) { console.log('no delete option'); break; }
    await del.click(); await p.waitForTimeout(1000);
    const m = p.locator('.modal.show'); if (await m.count()) { console.log('CONFIRM:', (await m.innerText()).replace(/\n+/g,' / ').slice(0,200)); await m.getByRole('button', { name: /Confirm|Delete|Yes/ }).last().click(); await p.waitForTimeout(2500); }
    items = await load();
  }
  console.log('AFTER', JSON.stringify(items));
  await ctx.close();
})();
