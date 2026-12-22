const L = require('./lib.js');
(async () => {
  const { ctx, p } = await L.open();
  await p.goto('https://authors.tertulia.com/app/series', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  await p.getByRole('button', { name: 'Add' }).first().click(); await p.waitForTimeout(2500); await L.dismiss(p);
  await p.fill('input[name=name], #name', 'Adventures in BudgetLand');
  await p.locator('[contenteditable=true]').first().click();
  await p.keyboard.type('Penny and Howie step through a golden door into Budgetland, where money comes to life. Two illustrated adventures that teach kids ages 5–10 to save, spend, share and build.');
  const rows = await p.$$eval('button', bs => bs.filter(b => b.innerText.trim()==='Add' && b.getBoundingClientRect().x > 1200).map((b,i) => { let e=b, lv=0; while (e.parentElement && e.parentElement.innerText.trim()==='Add') { e=e.parentElement; lv++; } return [i, lv, e.parentElement.innerText.replace(/\n/g,' | ').slice(0,160)]; }));
  rows.forEach(r => console.log(r.join(' :: ')));
  const addBtns = p.locator('button:text-is("Add")');
  const picks = [];
  for (const w of ['The Savings Adventure', 'The Flower Shop']) { const r = rows.find(r => r[2].includes(w) && !r[2].includes('Inactive')); console.log(w, '->', r && r[0]); if (r) picks.push(r[0]); }
  // click by original index; buttons to the right column are a suffix of all Add buttons
  const total = await addBtns.count(); const offset = total - rows.length;
  const order = { 7: '1', 2: '2' };
  for (const i of picks.sort((a,b)=>b-a)) { await addBtns.nth(offset + i).click(); await p.waitForTimeout(1200);
    const m = p.locator('.modal.show'); console.log('adding:', (await m.innerText()).split('\n').filter(Boolean)[2]);
    await m.locator('input[type=number]').fill(order[i]); await m.getByRole('button', { name: 'Confirm' }).click(); await p.waitForTimeout(1200); }
  if (picks.length !== 2) { console.log('ABORT: could not identify both books'); await ctx.close(); return; }
  await p.screenshot({ path: 'out/series2.png', fullPage: true });
  await p.getByRole('button', { name: 'Save Changes' }).click(); await p.waitForTimeout(4000);
  let t = await p.innerText('body'); console.log(t.slice(t.indexOf('Series\nAdd')).replace(/\n+/g,' ; ').slice(0,700));
  await p.screenshot({ path: 'out/series3.png', fullPage: true });
  await ctx.close();
})();
