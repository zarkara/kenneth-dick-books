const L = require('./lib.js');
const BIO = [
"Kenneth Dick is a finance professional and engineering leader who began writing in 2023, after his children taught him that a bit of silliness takes the anxiety out of learning. Each of his children's books started as a story made up for his own four kids, and the characters grow as the lessons do.",
"His Adventures in BudgetLand series turns saving, spending, sharing and starting a business into illustrated adventures for ages 5–10. Kavin's Christmas Eve Mischief is a rhyming holiday read-aloud about one very curious cat. For older readers, The Teenage Professional is a practical guide to earning real credentials before twenty, and The Eloi Factor is a dystopian thriller for adults about AI, memory and surveillance.",
"Kenneth lives in Florida with his wife, their children and a lively assortment of pets, from cats and dogs to tortoises and ducks."];
(async () => {
  const { ctx, p } = await L.open();
  await p.goto('https://authors.tertulia.com/app/author-profile', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000); await L.dismiss(p);
  await p.fill('#headline, input[name=headline]', 'Stories that make big ideas fun, for kids, teens and grown-ups');
  const ed = p.locator('[contenteditable=true]').first(); await ed.click();
  console.log('existing bio length', (await ed.innerText()).trim().length);
  if ((await ed.innerText()).trim().length === 0) { for (let i = 0; i < BIO.length; i++) { await p.keyboard.type(BIO[i]); if (i < BIO.length - 1) await p.keyboard.press('Enter'); } }
  await p.getByRole('button', { name: 'Save Changes' }).click(); await p.waitForTimeout(4000);
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000); await L.dismiss(p);
  console.log('SAVED headline:', await p.inputValue('#headline, input[name=headline]')); console.log('SAVED bio:', (await p.locator('[contenteditable=true]').first().innerText()).slice(0,200));
  await ctx.close();
})();
