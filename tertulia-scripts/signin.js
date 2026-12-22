const { chromium } = require('playwright');
(async () => {
  const ctx = await chromium.launchPersistentContext((process.env.TERTULIA_PROFILE || __dirname + '/profile'), { viewport: { width: 1440, height: 1000 } });
  const p = ctx.pages()[0] || await ctx.newPage();
  p.on('response', async r => { const u = r.url(); if (u.includes('tertulia.com') && !u.includes('/segment/') && !/\.(js|css|png|svg|woff2?|jpg|webp|ico)(\?|$)/.test(u)) { const h = await r.allHeaders().catch(()=>({})); console.log('RES', r.request().method(), r.status(), u.replace(/sign-in\/\w+/,'sign-in/<token>').split('?')[0].slice(0,110), h['set-cookie'] ? 'SET-COOKIE:'+h['set-cookie'].split('=')[0] : '', h['location']||''); } });
  await p.goto(process.argv[2], { waitUntil: 'commit', timeout: 60000 }).catch(e => console.log('goto', e.message.slice(0,80)));
  await p.waitForTimeout(15000);
  console.log('URL', p.url().replace(/sign-in\/\w+/,'sign-in/<token>'));
  console.log('TEXT', (await p.innerText('body')).replace(/\s+/g,' ').slice(0, 1500));
  console.log('COOKIES', (await ctx.cookies()).map(c => c.domain+' '+c.name).join(', '));
  await p.screenshot({ path: 'out/signedin.png' });
  await ctx.close();
})();
