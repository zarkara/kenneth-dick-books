const L = require('./lib.js');
(async () => {
  const { ctx, p } = await L.open();
  const jobs = [
    ['the-savings-adventure', 'The Journey of Penny and Howie in Budgetland: The Savings Adventure', null],
    ['flower-shop', 'The Journey of Penny and Howie in Budgetland: The Flower Shop', null],
    ['the-teenage-professional', 'The Teenage Professional: A Brave Life Teen BluePrint', ['2020s Teen Cheat Codes', 'A Brave Life Teen BluePrint']],
  ];
  for (const [sub, title, repl] of jobs) {
    await L.gotoBooks(p); await L.selectBook(p, sub);
    console.log('BOOK', sub, '| old title:', await p.inputValue('#bookTitle'));
    await p.fill('#bookTitle', title);
    if (repl) {
      const ok = await p.evaluate(([from]) => { const ed = [...document.querySelectorAll('[contenteditable=true]')].find(e => e.innerText.includes(from)); if (!ed) return false; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.nodeValue.indexOf(from); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + from.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ed.focus(); return true; } } return false; }, repl);
      console.log('  found old subtitle text:', ok); if (ok) { await p.keyboard.type(repl[1]); }
    }
    await p.getByRole('button', { name: 'Save Changes' }).first().click(); await p.waitForTimeout(4000);
  }
  await ctx.close();
})();
