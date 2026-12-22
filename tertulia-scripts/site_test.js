const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const R = 'file://' + require('path').resolve(__dirname, '..');
  const errs = [];
  for (const [scheme, w] of [['light', 1280], ['dark', 390]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(R + '/quiz/index.html'); await p.screenshot({ path: `out/quiz_intro_${scheme}.png` });
    await p.click('#start');
    for (let k = 0; k < 12; k++) { const pick = scheme === 'light' ? [4,1,4,3,4,3,1,3,2,1,2,4][k] : 2; await p.locator('#q-scale label').nth(pick).click(); if (k === 0) await p.screenshot({ path: `out/quiz_q_${scheme}.png` }); await p.click('#next'); }
    await p.waitForTimeout(600);
    console.log(scheme, '|', await p.innerText('#r-type'), '|', await p.innerText('#r-pos'), '| grit', await p.innerText('#g-val'));
    console.log('  traits:', (await p.locator('.trait .val').allInnerTexts()).join(' ; '));
    await p.screenshot({ path: `out/quiz_result_${scheme}.png`, fullPage: true });
    await p.fill('form.signup input[name=name]', 'Sam Tester'); await p.fill('form.signup input[name=email]', 'sam@example.com'); await p.click('form.signup button'); console.log('  signup:', await p.innerText('.signup-msg'));
    console.log('  overflow-x:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
    for (const pg of ['teenage-professional', 'eloi-factor']) { await p.goto(R + '/' + pg + '/index.html'); await p.screenshot({ path: `out/${pg}_${scheme}.png`, fullPage: true }); console.log('  ', pg, 'overflow-x:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'broken imgs:', await p.$$eval('img', is => is.filter(i => !i.naturalWidth).length)); }
    await p.goto(R + '/index.html'); await p.screenshot({ path: `out/home_${scheme}.png`, fullPage: true }); console.log('   home broken imgs:', await p.$$eval('img', is => is.filter(i => !i.naturalWidth).length), 'overflow-x:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
    await ctx.close();
  }
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
