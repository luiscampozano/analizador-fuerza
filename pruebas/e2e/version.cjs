// Recorrido 6 (v2.82.0): aviso de versión nueva — sale al haber una versión más nueva, y al actualizar no se pierde el entrenamiento
const { abrir } = require('./comun.cjs');
const DIR = process.env.CAPTURAS || '';
(async () => {
  const { p, ok, fin } = await abrir('version');
  try {
    if (process.env.ANCHO) await p.setViewportSize({ width: +process.env.ANCHO, height: 900 });
    let pub = '0.0.1'; await p.route('**/sw.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `const VERSION = 'af-${pub}';` }));
    const revisar = () => p.evaluate(async () => { const v = await import('./js/version.js'); await v.revisar(true); });
    ok(await p.evaluate(async () => { const { esMayor: m } = await import('./js/version.js'); return m('2.10.0', '2.9.9') && !m('2.82.0', '2.82.0') && !m('2.81.9', '2.82.0'); }), 'compara bien las versiones');
    await revisar(); ok(!(await p.locator('.ver-nueva').count()), 'con la misma versión (o una menor) no sale');
    await p.click('[data-vista="v-entrenar"]'); await p.click('#en-empezar'); await p.fill('#en-buscar', 'press banca'); await p.click('#en-sel-lista .en-sel-item >> nth=0');
    pub = '99.0.0'; await revisar(); await p.waitForSelector('.ver-nueva', { state: 'visible' });
    const f = '.en-fila[data-is="0"]'; await p.fill(f + ' [data-campo="kg"]', '80'); await p.fill(f + ' [data-campo="reps"]', '8');
    if (DIR) await p.screenshot({ path: `${DIR}/v1.png` });
    const top = await p.evaluate(() => { const b = document.querySelector('#en-terminar').getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!e && !!e.closest('#en-terminar'); });
    ok(top, 'la barra no tapa el botón de terminar');
    await p.evaluate(() => { document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'v-progreso')); return import('./js/version.js').then((v) => v.pintar()); });
    ok(!(await p.isVisible('.ver-nueva')), 'durante un análisis no sale');
    await p.evaluate(() => document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'v-entrenar'))); // termina el análisis
    await p.click('.nav [data-vista="v-perfil"]'); await p.waitForSelector('.ver-nueva', { state: 'visible' }); if (DIR) await p.screenshot({ path: `${DIR}/v2.png` });
    await Promise.all([p.waitForNavigation(), p.click('.ver-si')]); await p.waitForTimeout(1500);
    ok(await p.isVisible('#v-perfil') && await p.isVisible('.en-barra'), 'vuelve a la misma pestaña, con la barra del entrenamiento en curso');
    await revisar(); ok(!(await p.locator('.ver-nueva').count()), 'recién actualizada no insiste');
    await p.click('.nav [data-vista="v-entrenar"]');
    ok(await p.inputValue(f + ' [data-campo="kg"]') === '80' && await p.inputValue(f + ' [data-campo="reps"]') === '8', 'el entrenamiento sigue abierto con lo escrito (sin marcar ✓)');
  } catch (e) { ok(false, 'el recorrido se completó: ' + e.message.split('\n')[0]); }
  await fin();
})();
