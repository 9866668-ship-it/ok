const { chromium } = require('playwright'); const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); await p.goto('file://' + __dirname + '/r.html');
  
  await p.evaluate(() => document.fonts.load('700 100px Fredoka')); await p.waitForTimeout(500);
  const names = await p.evaluate(() => Object.keys(B));
  for (const n of names) { const d = await p.evaluate(n => B[n](), n); fs.writeFileSync(__dirname + '/out/x-' + n + '.png', Buffer.from(d.split(',')[1], 'base64')); }
  console.log(names.join(' '));
  await b.close();
})();
