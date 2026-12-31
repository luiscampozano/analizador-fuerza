// Recorrido 5 (v2.82.0): «Tu año en FuerzaPro» — aviso al abrir el 31 de diciembre, tarjetas, tarjeta de Perfil y fechas
const { abrir } = require('./comun.cjs');
const DIR = process.env.CAPTURAS || '';
(async () => {
  const { p, ok, fin } = await abrir('anual', process.env.IDIOMA ? { af_idioma: process.env.IDIOMA } : {});
  const foto = async (n) => { if (DIR) await p.screenshot({ path: `${DIR}/${n}.png` }); };
  try {
    if (process.env.ANCHO) await p.setViewportSize({ width: +process.env.ANCHO, height: 900 });
    await p.clock.setFixedTime(new Date('2026-12-31T10:00:00')); await p.reload(); await p.waitForTimeout(3500);
    ok(!(await p.isVisible('#anual-aviso')), 'sin datos no sale el aviso');
    await p.evaluate(async () => { // año de ejemplo: 4 días por semana desde junio
      const al = await import('./js/almacen.js'), R = [['press_banca', 60], ['sentadilla', 80], ['jalon', 50], ['curl_mancuernas', 14], ['peso_muerto', 100], ['press_hombro_mancuernas', 20]], l = [];
      for (let d = new Date(2026, 5, 1, 18), k = 0; d < new Date(2026, 11, 31); d.setDate(d.getDate() + 1)) {
        if (![1, 2, 4, 5].includes(d.getDay()) || d.getDate() % 9 === 0) continue; k++;
        const ini = new Date(d); ini.setHours(k % 4 ? 18 : 7);
        l.push({ id: 'x' + k, titulo: 'Día ' + k, inicio: ini.toISOString(), fin: new Date(+ini + 62 * 60000).toISOString(), ejercicios: [0, 1, 2].map((j) => { const [ej, kg] = R[(j ? k + j : k % 3 ? 0 : 3) % 6]; return { ej, series: [0, 1, 2, 3].map(() => ({ kg: kg + Math.floor(k / 8) * 2.5, reps: 8, tipo: 'normal', hecha: true })) }; }) });
      }
      l.push({ id: 'viejo', titulo: '2025', inicio: '2025-11-01T10:00:00.000Z', ejercicios: [{ ej: 'press_banca', series: [{ kg: 500, reps: 1, hecha: true }] }] });
      await al.guardarEntrenos(l);
      localStorage.setItem('af_historial_v1', JSON.stringify([{ id: 'a', fecha: '2026-11-02T12:00:00.000Z', ejercicio: 'press_banca', nombre: 'Press de banca', reps: 8, vMejor: 0.62 }, { id: 'b', fecha: '2026-12-02T12:00:00.000Z', ejercicio: 'sentadilla', nombre: 'Sentadilla', reps: 6, vMejor: 0.71 }]));
      localStorage.setItem('af_perfil', JSON.stringify({ nombre: 'Atleta de prueba' }));
    });
    await p.reload(); await p.waitForSelector('#anual-aviso', { state: 'visible' }); await p.waitForTimeout(300); await foto('1_aviso');
    await p.click('#an-av-ver'); await p.waitForSelector('#an-carrusel img', { timeout: 40000 });
    const n = await p.locator('#an-carrusel img').count(); ok(n === 9, `salen las 9 tarjetas (${n})`); await p.waitForTimeout(400); await foto('2_tarjetas');
    if (DIR) for (let i = 0; i < n; i++) { const b = await p.evaluate(async (i) => { const im = document.querySelectorAll('#an-carrusel img')[i], r = await (await fetch(im.src)).blob(); return new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(r); }); }, i); require('fs').writeFileSync(`${DIR}/t${i + 1}.png`, Buffer.from(b, 'base64')); }
    const r = await p.evaluate(async () => { const a = await import('./js/anual.js'), al = await import('./js/almacen.js'), l = await al.leerEntrenos(), { POR_ID } = await import('./js/ejercicios.js'); const d = a.resumir(2026, l, [], POR_ID); const v = l.filter((e) => e.id !== 'viejo'); return { n: d.entrenos === v.length, kg: d.kg === v.reduce((x, e) => x + e.ejercicios.reduce((y, q) => y + q.series.reduce((z, s) => z + s.kg * s.reps, 0), 0), 0), max: d.marcas[0].mejor.kg < 500, f: [new Date(2026, 11, 30), new Date(2026, 11, 31), new Date(2027, 0, 31), new Date(2027, 1, 1)].map(a.anioActivo).join() }; });
    ok(r.n && r.kg && r.max, 'los totales cuadran y no entra nada de 2025'); ok(r.f === ',2026,2026,', 'solo sale del 31 de diciembre al 31 de enero');
    ok(await p.evaluate(async () => { // libras, máquina asistida y registros dañados
      const a = await import('./js/anual.js'), { kit } = await import('./js/tarjetas.js'), { POR_ID } = await import('./js/ejercicios.js'), f = '2026-05-05T15:00:00.000Z';
      const d = a.resumir(2026, [{ id: 1, inicio: f, ejercicios: [{ ej: 'dominadas_asistidas', nombre: 'Dominadas asistidas', series: [{ kg: 90, reps: 5, hecha: true }] }, { ej: 'press_banca', series: [{ kg: '45', reps: '10', hecha: true }, null] }, { ej: 'x' }] }, { id: 2, inicio: f }, { id: 3, inicio: 'mal', ejercicios: [] }], null, POR_ID);
      kit.unidad('lb'); const lb = kit.kg(10829); kit.unidad('kg'); return d.entrenos === 1 && d.marcas.length === 1 && d.marcas[0].mejor.kg === 45 && lb === '23.874';
    }), 'asistidas sin récord, libras convertidas y registros dañados sin fallar');
    await p.click('#an-listo'); await p.reload(); await p.waitForTimeout(4000); ok(!(await p.isVisible('#anual-aviso')), 'el aviso sale una sola vez');
    await p.click('[data-vista="v-perfil"]'); await p.waitForSelector('#pf-anual', { state: 'visible' }); await foto('3_perfil');
    await p.click('#pf-anual'); await p.waitForSelector('#an-carrusel img', { timeout: 40000 }); await p.goBack(); await p.waitForTimeout(400); ok(!(await p.isVisible('#anual')) && await p.isVisible('#v-perfil'), 'se abre desde Perfil y el gesto Atrás la cierra');
  } catch (e) { ok(false, 'el recorrido se completó: ' + e.message.split('\n')[0]); }
  await fin();
})();
