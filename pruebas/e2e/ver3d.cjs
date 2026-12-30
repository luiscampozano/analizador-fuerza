// Recorrido 4 (v2.79.0): «Cómo se hace» en 3D. Con los archivos (3d/v1 en la carpeta) abre el 3D, cambia de cuerpo y ve un
// error; sin ellos (en GitHub) comprueba que se queda el muñeco y sale el aviso. CAPTURAS=carpeta guarda imágenes.
const { abrir } = require('./comun.cjs'), fs = require('fs'), path = require('path');
const HAY = fs.existsSync(path.resolve(__dirname, '../../3d/v1/skins/male.jpg')), CAP = process.env.CAPTURAS;
(async () => {
  const { p, ok, fin } = await abrir('ver3d', { af_ej: 'press_banca', ...(process.env.IDIOMA ? { af_idioma: process.env.IDIOMA } : {}) });
  const foto = async (n) => { if (CAP) await p.screenshot({ path: `${CAP}/${n}.png` }); };
  if (process.env.ANCHO) await p.setViewportSize({ width: +process.env.ANCHO, height: 820 });
  try {
    await p.click('[data-vista="v-form"]');
    const ver = p.locator('.mu-caja .mu-ver').first(); await ver.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await foto('0_analizar');
    if (HAY) ok(await p.evaluate(() => { const i = [...document.querySelectorAll('#ej-demo .mu-foto img')]; return i.length === 2 && i.every((x) => x.naturalWidth > 100); }), 'salen las imágenes de inicio y final');
    else ok((await p.locator('#ej-demo .mu-v canvas').count()) === 2, 'sin imágenes: queda el muñeco de siempre');
    ok(await p.evaluate(() => { const i = document.querySelector('.mu-mini'); return !!i && i.naturalWidth > 50; }), 'la miniatura se ve');
    await ver.click();
    ok(await p.isVisible('#mu-modal'), 'se abre la ficha del ejercicio');
    if (!(await p.locator('#mu-modal .e3-pie, #mu-modal .e3').count())) ok(await p.isVisible('#mu-modal .mu-3d canvas'), 'sin 3D en este navegador: queda el muñeco');
    else if (!HAY) {
      await p.waitForFunction(() => /No se pudo/.test(document.querySelector('.e3-nota').textContent));
      ok(await p.isVisible('#mu-modal .mu-3d canvas') && await p.isEnabled('.e3-ver'), 'sin descarga: queda el muñeco, el aviso y se puede reintentar');
    } else {
      await p.waitForSelector('#mu-modal .e3-lienzo', { timeout: 40000 }); await p.waitForTimeout(1500); await foto('1_ficha');
      ok((await p.locator('#mu-modal .mu-3d').count()) === 0 && (await p.locator('#mu-modal .mu-pasos li').count()) === 3, 'el 3D reemplaza al muñeco y siguen los 3 pasos');
      const a = await p.inputValue('.e3-barra'); await p.waitForTimeout(900); ok(a !== await p.inputValue('.e3-barra'), 'el ejercicio se mueve');
      await p.click('.e3-pausa'); await p.waitForTimeout(300); const b = await p.inputValue('.e3-barra'); await p.waitForTimeout(600); ok(b === await p.inputValue('.e3-barra'), 'la pausa funciona');
      await p.click('.e3-err [data-i="0"]'); await p.waitForTimeout(1300); ok(await p.isVisible('.e3-et.mal'), 'muestra el error'); await foto('2_error');
      await p.click('[data-c="bien"]'); ok(await p.isVisible('.e3-et:not(.mal)'), 'muestra la forma correcta');
      await p.click('[data-s="female"]'); await p.waitForFunction(() => document.querySelector('[data-s="female"]').classList.contains('active'), null, { timeout: 40000 }); await p.waitForTimeout(700); await foto('3_mujer');
      ok((await p.evaluate(() => localStorage.getItem('af_3d_sexo'))) === 'female', 'recuerda el cuerpo elegido');
      ok(await p.evaluate(() => { const c = document.querySelector('.mu-modal-caja'); return c.scrollWidth <= c.clientWidth + 1; }), 'nada se sale por los lados');
      ok(await p.evaluate(() => [...document.querySelectorAll('#ej-demo img[data-foto3d], .mu-mini[src*="3d/"]')].every((x) => x.src.includes('-female-'))), 'las imágenes cambian al cuerpo elegido');
      await p.click('#mu-cerrar'); await ver.click(); await p.waitForSelector('#mu-modal .e3-lienzo'); ok((await p.locator('.e3-lienzo').count()) === 1, 'se puede cerrar y volver a abrir');
    }
  } catch (e) { ok(false, 'el recorrido se completó: ' + e.message.split('\n')[0]); }
  await fin();
})();
