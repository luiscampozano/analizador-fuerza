// v2.79.0 comprueba que cada ejercicio de js/datos3d.js tenga todos sus archivos 3D. Uso: node pruebas/datos3d.mjs carpeta/v1
import fs from 'node:fs';
const D = process.argv[2], { EJ3D } = await import('../js/datos3d.js');
const faltan = new Set(), hay = (f) => fs.existsSync(`${D}/${f}`) || faltan.add(f);
for (const [archivo] of Object.values(EJ3D)) for (const s of ['male', 'female']) {
  const f = `clips/${archivo}-${s}.bin`; hay(f); hay(`skins/${s}.jpg`); for (const n of ['1', '2', 'm']) hay(`img/${archivo}-${s}-${n}.webp`); if (!fs.existsSync(`${D}/${f}`)) continue;
  const b = fs.readFileSync(`${D}/${f}`), h = JSON.parse(b.subarray(8, b.readUInt32LE(4)).toString().replace(/\0+$/, ''));
  const eq = [h.prop, h.stationary, ...(h.pieces || []).map((p) => p[0]), ...(h.rigid || [])].filter(Boolean);
  for (const x of [`rigs/${h.rig}`, ...eq.map((n) => `equipment/${n}`)]) { hay(x + '.bin'); hay(x + '.json'); }
}
for (const k of ['futbol', 'basquet', 'voley', 'tenis', 'boxeo', 'patinaje', 'kayak', 'bicicleta', 'baile']) { hay(`img/dep-${k}.webp`); hay(`img/dep-${k}-m.webp`); } // v2.81.0 deportes
if (faltan.size) { console.log('FALTAN', faltan.size, [...faltan].slice(0, 10)); process.exit(1); }
console.log('OK', Object.keys(EJ3D).length, 'ejercicios en 3D completos');
