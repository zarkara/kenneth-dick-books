const L = require('./lib.js');
const PLAN = [
  { book: 'flower-shop', ops: [
    ['edit', 'https://tertulia.com/book/null', 'https://www.amazon.com/dp/B0G65R787B', 'Amazon – Paperback'],
    ['deactivate', 'https://www.barnesandnoble.com/s/null'],
    ['deactivate', 'https://bookshop.org/book/null'] ] },
  { book: 'the-teenage-professional', ops: [
    ['edit', 'https://www.amazon.com/dp/B0FTNSBGNG', 'https://www.amazon.com/dp/B0FTNSBGNG', 'Amazon – Paperback'],
    ['add', 'https://www.amazon.com/dp/B0G1K9YJ1B', 'Amazon – Kindle'] ] },
  { book: 'the-savings-adventure', ops: [
    ['edit', 'https://www.amazon.com/dp/1915535638', 'https://www.amazon.com/dp/1915535638', 'Amazon – Hardcover'],
    ['add', 'https://www.amazon.com/dp/1915535611', 'Amazon – Paperback'],
    ['add', 'https://www.amazon.com/dp/B0G1JT7X9S', 'Amazon – Kindle'] ] },
  { book: 'kavin-s-christmas', ops: [
    ['edit', 'https://www.amazon.com/dp/B0DPJVXL2L', 'https://www.amazon.com/dp/B0DPJVXL2L', 'Amazon – Paperback'],
    ['add', 'https://www.amazon.com/dp/B0G1K5KNM7', 'Amazon – Kindle'] ] },
  { book: 'the-eloi-factor', ops: [
    ['edit', 'https://www.amazon.com/dp/B0HRSW4MNW', 'https://www.amazon.com/dp/B0HRSW4MNW', 'Amazon – Kindle'] ] },
];
(async () => {
  const { ctx, p } = await L.open();
  const only = process.argv[2];
  for (const item of PLAN) {
    if (only && !item.book.includes(only)) continue;
    await L.gotoBooks(p); await L.selectBook(p, item.book);
    await p.locator('label[for=tab-retailers]').click(); await p.waitForTimeout(1500);
    console.log('BOOK', item.book);
    for (const op of item.ops) {
      try {
        if (op[0] === 'add') {
          await p.getByRole('button', { name: 'Add link' }).click(); await p.waitForTimeout(800);
        } else {
          await p.keyboard.press('Escape'); await p.waitForTimeout(300);
          const box = await p.getByText(op[1], { exact: true }).first().boundingBox();
          await p.mouse.click(1360, box.y - 6); await p.waitForTimeout(700);
          await p.locator(':text-is("' + (op[0] === 'edit' ? 'Edit' : 'Deactivate') + '"):visible').last().click(); await p.waitForTimeout(900);
        }
        if (op[0] !== 'deactivate') {
          const url = op[0] === 'add' ? op[1] : op[2], name = op[0] === 'add' ? op[2] : op[3];
          await p.locator('textarea#url:visible, textarea[name=url]:visible').first().fill(url);
          await p.locator('input#label:visible, input[name=label]:visible').first().fill(name);
          await p.getByRole('button', { name: 'Save Changes' }).first().click(); await p.waitForTimeout(1200);
        }
        console.log('  ok', op.join(' | '));
      } catch (e) { console.log('  FAIL', op.join(' | '), e.message.split('\n')[0]); await p.screenshot({ path: 'out/link_fail.png' }); }
    }
    await p.locator('button[type=submit]:has-text("Save Changes")').last().click(); await p.waitForTimeout(4000);
    let t = (await p.innerText('body')); t = t.slice(t.indexOf('External Retailers')); console.log('  NOW:', t.replace(/\n+/g,' ; ').slice(0,500));
  }
  await ctx.close();
})();
