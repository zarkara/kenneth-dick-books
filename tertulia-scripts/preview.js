const L = require('./lib.js');
(async () => {
  const { ctx, p } = await L.open();
  const base = 'https://authors.tertulia.com/kennethdick-draftmiangc';
  for (const path of ['/', '/books', '/about']) {
    await p.goto(base + path, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000);
    const f = p.frames().find(fr => fr !== p.mainFrame() && fr.url().includes('draftmiangc')) || p.mainFrame();
    let t = (await f.innerText('body')).replace(/\n{2,}/g,'\n'); console.log('=====', path, '\n' + t.slice(0, 1400));
    if (path === '/books') console.log('BOOKLINKS', JSON.stringify(await f.$$eval('a[href]', els => [...new Set(els.map(e => e.getAttribute('href')))].filter(h => /book|amazon/.test(h)).slice(0,30))));
    await p.screenshot({ path: 'out/prev' + path.replace(/\W/g,'_') + '.png', fullPage: true });
  }
  await ctx.close();
})();
