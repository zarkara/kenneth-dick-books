// usage: node mkpage.js <htmlfile> <menu:0|1> [reuseUntitled:0|1] ; replaces {{KEY}} using env LINKS json
const L = require('./lib.js'); const fs = require('fs');
(async () => {
  const [file, menu, reuse, menuTitle] = process.argv.slice(2);
  let html = fs.readFileSync(file, 'utf8'); const title = html.match(/<!-- TITLE: (.*?) -->/)[1]; html = html.replace(/<!--.*?-->\n?/, '').replace(/\n/g, '');
  const links = JSON.parse(process.env.LINKS || '{}'); for (const k in links) html = html.split('{{' + k + '}}').join(links[k]);
  if (html.includes('{{')) console.log('WARNING unresolved placeholder');
  const { ctx, p } = await L.open();
  await p.goto('https://authors.tertulia.com/app/custom-pages', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000); await L.dismiss(p);
  const items = await p.locator('.draggableItem').allInnerTexts();
  const existing = items.findIndex(t => t.trim().startsWith(title));
  if (existing >= 0) { await p.locator('.draggableItem').nth(existing).click(); console.log('editing existing page'); }
  else if (reuse === '1' && items.findIndex(t => t.includes('Untitled')) >= 0) { await p.locator('.draggableItem').nth(items.findIndex(t => t.includes('Untitled'))).click(); console.log('reusing untitled draft'); }
  else { await p.getByRole('button', { name: 'New Page' }).click(); console.log('new page'); }
  await p.waitForTimeout(2500); await L.dismiss(p); await p.waitForTimeout(1000);
  await p.fill('input[name=title], #title', title);
  const cb = p.locator('#displayInMenu, input[name=displayInMenu]'); await cb.setChecked(menu === '1', { force: true }); await p.waitForTimeout(500); if (menu === '1') { const mt = p.locator('input[type=text]:visible').filter({ hasNot: p.locator('#title') }); const names = await p.$$eval('input[type=text]', els => els.filter(e => e.getBoundingClientRect().width > 0).map(e => e.id || e.name)); console.log('text inputs:', names.join(',')); const mid = names.find(n => /menu/i.test(n)); await p.fill('#' + mid + ', input[name=' + mid + ']', menuTitle); }
  const ed = p.locator('.tiptap[contenteditable=true]').first();
  for (let k = 0; k < 6; k++) { await ed.focus(); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace'); await p.waitForTimeout(300); const left = (await ed.innerText()).trim().length + await ed.locator('iframe, img, h2, li').count(); if (left === 0) break; if (k === 5) { console.log('COULD NOT CLEAR EDITOR, aborting'); await ctx.close(); process.exit(1); } }
  await p.evaluate((html) => { const el = document.querySelector('.tiptap[contenteditable=true]'); el.focus(); const dt = new DataTransfer(); dt.setData('text/html', html); dt.setData('text/plain', ''); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, html);
  await p.waitForTimeout(1200);
  console.log('editor words:', (await ed.innerText()).split(/\s+/).length);
  await p.getByRole('button', { name: 'Save Changes' }).click(); await p.waitForTimeout(4000); await p.screenshot({ path: 'out/aftersave.png', fullPage: true }); console.log('AFTER SAVE:', JSON.stringify(await p.$$eval('.invalid-feedback, .text-danger, [role=alert], .toast, .alert', els => els.map(e => e.innerText.trim()).filter(Boolean))), '| modal:', await p.locator('.modal.show').count() ? (await p.locator('.modal.show').innerText()).replace(/\n+/g,' / ').slice(0,300) : 'none');
  const pub = p.getByRole('button', { name: 'Publish', exact: true }).last();
  if (await pub.isVisible().catch(() => false)) { await pub.click(); await p.waitForTimeout(4000); if (await p.locator('.modal.show').count()) { console.log('MODAL', (await p.locator('.modal.show').innerText()).replace(/\n+/g, ' / ').slice(0, 300)); } }
  let t = await p.innerText('body'); const m = t.match(/Preview Link[\s\S]{0,300}/); console.log('PREVIEW:', m && m[0].replace(/\n+/g, ' | '));
  console.log('LINKS:', JSON.stringify(await p.$$eval('a[href*="draftmiangc"]', els => [...new Set(els.map(e => e.href))])));
  console.log('ITEMS:', JSON.stringify(await p.locator('.draggableItem').allInnerTexts()));
  await p.screenshot({ path: 'out/mkpage.png', fullPage: true });
  await ctx.close();
})();
