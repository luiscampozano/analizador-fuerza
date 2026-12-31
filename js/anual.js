// v2.82.0 «Tu año en FuerzaPro»: resumen del año con tarjetas para compartir (como el Wrapped de Spotify). Todo se calcula en
// el teléfono con lo que la persona ya registró; no se envía nada. Sale en Perfil y con un aviso al abrir la app, una sola
// vez por año, del 31 de diciembre al 31 de enero (hora del teléfono). Cada tarjeta solo aparece si hay datos para ella.
import * as almacen from './almacen.js';
import * as hist from './historial.js';
import * as salud from './salud.js';
import * as U from './unidades.js';
import { enIngles } from './idioma.js';
import { kit as K, NOMBRES_MUSC } from './tarjetas.js';
import { tieneImagen, imagen, esDeporte, deporte } from './ejercicios3d.js';

const { W, H, C, texto: tx, fmt } = K;
const $ = (id) => document.getElementById(id);
const L = (es, en) => (enIngles() ? en : es);
const NAR = '#FF6A2B', NAR2 = '#FFB26B';
const VISTO = 'af_anual_visto';
let deps = null, actual = null;

// año del resumen: el 31 de diciembre es el que termina; en enero, el anterior. El resto del año no se muestra.
export function anioActivo(d = new Date()) {
  if (d.getMonth() === 11 && d.getDate() === 31) return d.getFullYear();
  return d.getMonth() === 0 ? d.getFullYear() - 1 : null;
}

// ------------------------------------------------------------------ datos
const cuenta = (s) => s.hecha && s.tipo !== 'calentamiento'; // igual que Perfil y Entrenar
const dia0 = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const lunes = (d) => { const x = dia0(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); };
const mayor = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || null;

export function resumir(anio, entrenos, analisis, porId = {}) {
  const del = (iso) => new Date(iso).getFullYear() === anio;
  const ens = entrenos.filter((e) => e && e.inicio && del(e.inicio)).map((e) => ({ ...e, ejercicios: (e.ejercicios || []).filter(Boolean).map((x) => ({ ...x, series: (x.series || []).filter((s) => s && cuenta(s)).map((s) => ({ ...s, kg: +s.kg || 0, reps: +s.reps || 0 })) })).filter((x) => x.series.length) })).filter((e) => e.ejercicios.length);
  const vids = (Array.isArray(analisis) ? analisis : []).filter((r) => r && r.fecha && del(r.fecha));
  if (!ens.length && !vids.length) return null;
  const dias = {}, meses = Array(12).fill(0), semana = Array(7).fill(0), franja = { m: 0, t: 0, n: 0 }, ejs = {}, sem = new Set();
  let kg = 0, series = 0, reps = 0, min = 0;
  for (const en of ens) {
    const f = new Date(en.inicio), k = dia0(f).getTime();
    if (!dias[k]) { meses[f.getMonth()]++; semana[(f.getDay() + 6) % 7]++; }
    dias[k] = (dias[k] || 0) + 1; sem.add(lunes(f));
    const h = f.getHours(); if (h || f.getMinutes() || f.getSeconds()) franja[h >= 4 && h < 12 ? 'm' : h >= 12 && h < 18 ? 't' : 'n']++;
    const m = en.fin ? (new Date(en.fin) - f) / 60000 : 0; if (m > 0 && m < 600) min += m;
    for (const e of en.ejercicios) {
      const def = e.ej && porId[e.ej], c = e.ej || 'n:' + (e.nombre || '');
      const x = ejs[c] ||= { id: e.ej || '', nombre: def ? def.nombre : e.nombre || 'Ejercicio', grupo: def ? def.musculo || def.grupo : 'Otros', series: [], veces: 0, mejor: null };
      x.veces++;
      for (const s of e.series) {
        x.series.push(s); series++; reps += s.reps || 0; kg += (s.kg || 0) * (s.reps || 0);
        if (s.kg > 0 && s.reps > 0 && (!x.mejor || s.kg > x.mejor.kg || (s.kg === x.mejor.kg && s.reps > x.mejor.reps))) x.mejor = { kg: s.kg, reps: s.reps };
      }
    }
  }
  // racha: semanas seguidas con al menos un entrenamiento
  let racha = 0, va = 0, antes = null;
  for (const s of [...sem].sort((a, b) => a - b)) { va = antes != null && Math.round((s - antes) / 604800000) === 1 ? va + 1 : 1; racha = Math.max(racha, va); antes = s; }
  const lista = Object.values(ejs).sort((a, b) => b.series.length - a.series.length);
  const carga = K.cargaMuscular({ ejs: lista }), musc = {};
  for (const [k, v] of Object.entries(carga)) { const n = NOMBRES_MUSC[k]; if (n) musc[n] = Math.max(musc[n] || 0, v); }
  const vel = vids.filter((r) => r.vMejor > 0 && r.vMejor < 3).sort((a, b) => b.vMejor - a.vMejor)[0] || null;
  return { anio, entrenos: ens.length, dias, nDias: Object.keys(dias).length, meses, semana, franja, kg, series, reps, min, racha, ejs: lista, carga, videos: vids.length,
    musculos: Object.entries(musc).sort((a, b) => b[1] - a[1]).map(([n]) => n), marcas: lista.filter((e) => e.mejor && !/asistid/i.test(e.id + e.nombre)).sort((a, b) => b.mejor.kg - a.mejor.kg).slice(0, 5),
    repsVideo: vids.reduce((a, r) => a + (r.reps || 0), 0), vel: vel && { v: vel.vMejor, nombre: (porId[vel.ejercicio] || {}).nombre || '' } };
}

// ------------------------------------------------------------------ dibujo
function fondo(g, a, b, luz) {
  const gr = g.createLinearGradient(0, 0, W * 0.7, H); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, C.fondo);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (const [x, y, r, op] of [[W * 0.95, H * 0.02, 520, 0.34], [W * 0.02, H * 0.78, 460, 0.2]]) {
    const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, luz); q.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = op; g.fillStyle = q; g.fillRect(0, 0, W, H);
  }
  g.globalAlpha = 1;
}
const COLORES = { morado: ['#3B1FA8', '#171130', '#9B7BFF'], naranja: ['#8A2E0A', '#22100E', '#FF8A4C'], cian: ['#0B5569', '#0D1826', '#22D3EE'], oro: ['#6E4A05', '#1C1509', '#F2C200'], rosa: ['#7A1557', '#1D0F22', '#FF6FB5'] };
function hoja(color, etiqueta, d) {
  const [c, g] = K.lienzo(); fondo(g, ...COLORES[color]);
  tx(g, etiqueta.toUpperCase(), 64, 116, { tam: 32, peso: 800, color: '#FFFFFFCC', max: W - 300 });
  g.beginPath(); g.roundRect(W - 64 - 150, 72, 150, 62, 31); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
  tx(g, String(d.anio), W - 64 - 75, 116, { tam: 34, peso: 900, alin: 'center' });
  K.marca(g, d); return [c, g];
}
function grande(g, t, x, y, tam, colores, alin = 'left', max = W - 128) { // número con degradado, achicado si no cabe
  do { g.font = `900 ${tam}px ${K.FUENTE}`; if (g.measureText(t).width <= max) break; tam -= 6; } while (tam > 60);
  const w = g.measureText(t).width, x0 = alin === 'center' ? x - w / 2 : x, gr = g.createLinearGradient(x0, y - tam, x0 + w, y);
  gr.addColorStop(0, colores[0]); gr.addColorStop(1, colores[1]); g.fillStyle = gr; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, x0, y); return w;
}
const pesoTxt = (x) => { const v = Math.round(U.desdeKg(x, U.global()) * 10) / 10; return fmt(v, v % 1 ? 1 : 0); }; // sin redondear los medios kilos
const emoji = (g, ...a) => { g.fillStyle = '#fff'; K.emoji(g, ...a); }; // con un color transparente el emoji sale apagado
const vidrio = (g, x, y, w, h, r = 34) => K.caja(g, x, y, w, h, r, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.14)');
const MES = () => L(['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
const DIA = () => L(['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'], ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays']);
const mil = (x) => K.kg(x); // convierte a libras si toca
const veces = (n) => L(n === 1 ? '1 vez' : `${fmt(n)} veces`, n === 1 ? 'once' : `${fmt(n)} times`);

// 1) Portada
function tPortada(d) {
  const [c, g] = hoja('morado', L('Tu año en FuerzaPro', 'Your year in FuerzaPro'), d);
  if (d.nombre) tx(g, d.nombre, W / 2, 330, { tam: 58, peso: 700, alin: 'center', max: W - 160, color: '#E9E3FF' });
  grande(g, String(d.anio), W / 2, 640, 340, ['#FFFFFF', NAR2], 'center');
  const n = d.entrenos || d.videos;
  vidrio(g, 120, 740, W - 240, 330, 60);
  grande(g, fmt(n), W / 2, 925, 170, [NAR2, NAR], 'center', W - 400);
  tx(g, d.entrenos ? L(n === 1 ? 'entrenamiento' : 'entrenamientos', n === 1 ? 'workout' : 'workouts') : L(n === 1 ? 'serie medida con video' : 'series medidas con video', n === 1 ? 'set measured on video' : 'sets measured on video'), W / 2, 1010, { tam: 46, peso: 700, alin: 'center' });
  tx(g, L('Cada serie contó 💪', 'Every set counted 💪'), W / 2, 1160, { tam: 38, peso: 600, alin: 'center', color: '#CFC6F5' });
  return c;
}
// 2) Constancia: los días entrenados del año, semana por semana
function tDias(d) {
  if (d.nDias < 3) return null; // con menos no hay «mejor mes» ni «día favorito»
  const [c, g] = hoja('naranja', L('Tu constancia', 'Your consistency'), d);
  const w = grande(g, fmt(d.nDias), 64, 390, 250, ['#FFFFFF', NAR2], 'left', 620);
  tx(g, L(d.nDias === 1 ? 'día' : 'días', d.nDias === 1 ? 'day' : 'days'), 96 + w, 330, { tam: 56, peso: 800 }); tx(g, L('entrenando', 'training'), 96 + w, 390, { tam: 44, peso: 600, color: '#FFD9C4' });
  vidrio(g, 64, 460, W - 128, 440);
  const cols = 14, por = Math.floor((W - 128 - 72) / 2 / cols); // dos filas de medio año: cada columna es una semana
  const ini = new Date(d.anio, 0, 1), off = (ini.getDay() + 6) % 7, total = Math.round((new Date(d.anio + 1, 0, 1) - ini) / 86400000);
  const nSem = Math.ceil((off + total) / 7), mitad = Math.ceil(nSem / 2), paso = (W - 128 - 72) / mitad, tam = Math.min(paso - 6, 24, por);
  for (let i = 0; i < total; i++) {
    const p = off + i, col = Math.floor(p / 7), fila = p % 7, bajo = col >= mitad;
    const f = new Date(d.anio, 0, 1 + i), ok = d.dias[f.getTime()], x = 100 + (col - (bajo ? mitad : 0)) * paso, y = 498 + (bajo ? 196 : 0) + fila * 25;
    g.beginPath(); g.roundRect(x, y, tam, 20, 6); g.fillStyle = ok ? (ok > 1 ? '#FFD08A' : NAR) : 'rgba(255,255,255,.10)'; g.fill();
  }
  const mes = d.meses.indexOf(Math.max(...d.meses)), ds = d.semana.indexOf(Math.max(...d.semana)), a = (W - 128 - 48) / 3;
  [[fmt(d.racha), L(d.racha === 1 ? 'semana entrenando' : 'semanas seguidas', d.racha === 1 ? 'week training' : 'weeks in a row')], [MES()[mes], L('tu mejor mes', 'your best month')], [DIA()[ds], L('tu día favorito', 'your favorite day')]].forEach(([v, n], i) => {
    const x = 64 + i * (a + 24); vidrio(g, x, 936, a, 220);
    let t = i ? 46 : 90; g.font = `900 ${t}px ${K.FUENTE}`; while (g.measureText(v).width > a - 40) { t -= 2; g.font = `900 ${t}px ${K.FUENTE}`; }
    tx(g, v, x + a / 2, 1052, { tam: t, peso: 900, alin: 'center' }); tx(g, n, x + a / 2, 1112, { tam: 27, peso: 600, color: '#FFD9C4', alin: 'center', max: a - 24 });
  });
  return c;
}
// 3) Kilos del año con una comparación
const COSAS = [[150000, '🐋', ['ballena azul', 'ballenas azules'], ['blue whale', 'blue whales']], [41000, '✈️', ['avión comercial vacío', 'aviones comerciales vacíos'], ['empty passenger jet', 'empty passenger jets']],
  [12000, '🚌', ['bus urbano', 'buses urbanos'], ['city bus', 'city buses']], [6000, '🐘', ['elefante africano', 'elefantes africanos'], ['African elephant', 'African elephants']],
  [1300, '🚗', ['auto compacto', 'autos compactos'], ['compact car', 'compact cars']], [250, '🦍', ['gorila', 'gorilas'], ['gorilla', 'gorillas']], [60, '🐕', ['perro grande', 'perros grandes'], ['big dog', 'big dogs']]];
function tKilos(d) {
  if (!(d.kg >= 60)) return null;
  const [c, g] = hoja('oro', L('Lo que levantaste', 'What you lifted'), d);
  grande(g, mil(d.kg), W / 2, 420, 220, ['#FFF6D6', C.amarillo], 'center');
  tx(g, L(d.un === 'lb' ? 'libras en todo el año' : 'kilos en todo el año', d.un === 'lb' ? 'pounds in the whole year' : 'kilos in the whole year'), W / 2, 520, { tam: 46, peso: 700, alin: 'center' });
  const [peso, ico, es, en] = COSAS.find(([p]) => d.kg / p >= 1), n = d.kg / peso, m = Math.min(8, Math.round(n)), nom = L(es, en);
  vidrio(g, 64, 570, W - 128, 480, 44);
  tx(g, L('ES COMO LEVANTAR', 'THAT’S LIKE LIFTING'), W / 2, 640, { tam: 30, peso: 800, color: C.amarillo, alin: 'center' });
  const por = m <= 4 ? m : Math.ceil(m / 2), filas = Math.ceil(m / por), tam = filas > 1 ? 130 : m === 1 ? 240 : 185;
  for (let k = 0; k < m; k++) { const f = Math.floor(k / por), enF = Math.min(por, m - f * por); emoji(g, ico, W / 2 + ((k % por) - (enF - 1) / 2) * tam * 1.22, filas > 1 ? 735 + f * 150 : 795, tam); }
  tx(g, `${fmt(n, n < 10 && Math.abs(n - Math.round(n)) >= 0.05 ? 1 : 0)} ${nom[n < 1.05 ? 0 : 1]}`, W / 2, 1005, { tam: 52, peso: 900, alin: 'center', max: W - 200 });
  tx(g, L(`${fmt(d.series)} series · ${fmt(d.reps)} repeticiones`, `${fmt(d.series)} sets · ${fmt(d.reps)} reps`), W / 2, 1140, { tam: 40, peso: 600, alin: 'center', color: '#F3E3B0' });
  return c;
}
// 4) Ejercicio favorito, con su figura en 3D
function tFavorito(d) {
  const f = d.ejs[0]; if (!f) return null;
  const [c, g] = hoja('rosa', L('Tu ejercicio favorito', 'Your favorite exercise'), d);
  const im = d.figura;
  if (im) { const s = Math.min(820 / im.width, 540 / im.height), w = im.width * s, h = im.height * s; g.save(); g.shadowColor = 'rgba(255,111,181,.55)'; g.shadowBlur = 60; g.drawImage(im, (W - w) / 2, 170 + (560 - h) / 2, w, h); g.restore(); }
  else emoji(g, '🏋️', W / 2, 450, 300);
  let t = 72; g.font = `900 ${t}px ${K.FUENTE}`; while (t > 44 && g.measureText(f.nombre).width > W - 128) { t -= 2; g.font = `900 ${t}px ${K.FUENTE}`; }
  tx(g, f.nombre, W / 2, 822, { tam: t, peso: 900, alin: 'center', max: W - 128 });
  tx(g, L(`${fmt(f.series.length)} ${f.series.length === 1 ? 'serie' : 'series'} · lo hiciste ${veces(f.veces)}`, `${fmt(f.series.length)} ${f.series.length === 1 ? 'set' : 'sets'} · you did it ${veces(f.veces)}`), W / 2, 882, { tam: 38, peso: 600, alin: 'center', color: '#FFC9E3' });
  const o = d.ejs.slice(1, 4); if (o.length) {
    vidrio(g, 64, 930, W - 128, 40 + o.length * 66);
    o.forEach((e, i) => { const y = 992 + i * 66; tx(g, `${i + 2}. `, 104, y, { tam: 36, peso: 900, color: '#FF9CCB' }); tx(g, e.nombre, 160, y, { tam: 36, peso: 700, max: 600 }); tx(g, L(`${fmt(e.series.length)} ${e.series.length === 1 ? 'serie' : 'series'}`, `${fmt(e.series.length)} ${e.series.length === 1 ? 'set' : 'sets'}`), W - 104, y, { tam: 32, peso: 600, color: '#FFC9E3', alin: 'right' }); });
  }
  return c;
}
// 5) Músculos del año
function tMusculos(d) {
  if (!d.musculos.length) return null;
  const [c, g] = hoja('morado', L('Tus músculos del año', 'Your muscles of the year'), d);
  const max = Math.max(...Object.values(d.carga), 1), esc = 3.4;
  K.cuerpo(g, K.FRENTE, 125, 180, esc, d.carga, max); K.cuerpo(g, K.ESPALDA, W - 125 - 100 * esc, 180, esc, d.carga, max);
  d.musculos.slice(0, 3).forEach((n, i) => {
    const a = (W - 128 - 48) / 3, x = 64 + i * (a + 24); vidrio(g, x, 960, a, 200);
    tx(g, ['🥇', '🥈', '🥉'][i], x + a / 2, 1040, { tam: 60, alin: 'center' }); tx(g, n, x + a / 2, 1115, { tam: 36, peso: 900, alin: 'center', max: a - 24 });
  });
  return c;
}
// 6) Los pesos más altos
function tMarcas(d) {
  if (!d.marcas.length) return null;
  const [c, g] = hoja('oro', L('Tus pesos más altos', 'Your heaviest lifts'), d), [m, ...o] = d.marcas;
  emoji(g, '🏆', W / 2, 270, 170);
  const w = grande(g, pesoTxt(m.mejor.kg), W / 2 - 40, 590, 250, ['#FFF6D6', C.amarillo], 'center', W - 340);
  tx(g, d.un, W / 2 - 20 + w / 2, 590, { tam: 64, peso: 800 });
  tx(g, m.nombre, W / 2, 712, { tam: 52, peso: 800, alin: 'center', max: W - 128 });
  tx(g, `× ${m.mejor.reps} ${m.mejor.reps === 1 ? 'rep' : 'reps'}`, W / 2, 768, { tam: 38, peso: 600, alin: 'center', color: '#F3E3B0' });
  if (o.length) { vidrio(g, 64, 810, W - 128, 40 + o.length * 78); o.forEach((e, i) => { const y = 880 + i * 78; tx(g, e.nombre, 104, y, { tam: 36, peso: 700, max: 560 }); tx(g, `${pesoTxt(e.mejor.kg)} ${d.un} × ${e.mejor.reps}`, W - 104, y, { tam: 36, peso: 900, color: C.amarillo, alin: 'right' }); }); }
  return c;
}
// 7) Horas y a qué hora entrena
function tHoras(d) {
  if (d.min < 60 || !(d.franja.m + d.franja.t + d.franja.n)) return null;
  const [c, g] = hoja('cian', L('Tu tiempo', 'Your time'), d), h = Math.round(d.min / 60), k = mayor(d.franja)[0];
  const w = grande(g, fmt(h), 64, 400, 270, ['#FFFFFF', C.cian], 'left', 640);
  tx(g, L(h === 1 ? 'hora' : 'horas', h === 1 ? 'hour' : 'hours'), 96 + w, 340, { tam: 56, peso: 800 }); tx(g, L('en el gimnasio', 'at the gym'), 96 + w, 396, { tam: 40, peso: 600, color: '#BFEFF8' });
  const F = { m: ['🌅', L('Madrugas', 'Early bird'), L('Entrenas sobre todo en la mañana', 'You mostly train in the morning')], t: ['☀️', L('Eres de la tarde', 'Afternoon lifter'), L('Entrenas sobre todo después de mediodía', 'You mostly train in the afternoon')], n: ['🌙', L('Eres de la noche', 'Night owl'), L('Entrenas sobre todo cuando cae el sol', 'You mostly train after sunset')] }[k];
  vidrio(g, 64, 480, W - 128, 420, 44);
  emoji(g, F[0], W / 2, 610, 170); tx(g, F[1], W / 2, 780, { tam: 62, peso: 900, alin: 'center' }); tx(g, F[2], W / 2, 844, { tam: 34, peso: 600, alin: 'center', color: '#BFEFF8', max: W - 200 });
  const tot = d.franja.m + d.franja.t + d.franja.n;
  [['m', L('Mañana', 'Morning')], ['t', L('Tarde', 'Afternoon')], ['n', L('Noche', 'Night')]].forEach(([q, n], i) => {
    const y = 962 + i * 68, p = d.franja[q] / tot; tx(g, n, 64, y + 26, { tam: 32, peso: 700 });
    g.beginPath(); g.roundRect(260, y, W - 260 - 190, 34, 17); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill();
    if (p > 0) { g.beginPath(); g.roundRect(260, y, Math.max(34, (W - 260 - 190) * p), 34, 17); g.fillStyle = q === k ? C.cian : '#4B8FA3'; g.fill(); }
    tx(g, `${Math.round(100 * p)} %`, W - 64, y + 28, { tam: 32, peso: 800, alin: 'right' });
  });
  return c;
}
// 8) Series medidas con video (lo propio de FuerzaPro)
function tVideo(d) {
  if (!d.videos) return null;
  const [c, g] = hoja('cian', L('Medido con la cámara', 'Measured with the camera'), d);
  emoji(g, '⚡', W / 2, 290, 190);
  grande(g, fmt(d.videos), W / 2, 620, 260, ['#FFFFFF', C.cian], 'center');
  tx(g, L(d.videos === 1 ? 'serie analizada con video' : 'series analizadas con video', d.videos === 1 ? 'set analyzed on video' : 'sets analyzed on video'), W / 2, 700, { tam: 46, peso: 700, alin: 'center' });
  if (d.repsVideo) tx(g, L(`${fmt(d.repsVideo)} repeticiones contadas por la IA`, `${fmt(d.repsVideo)} reps counted by AI`), W / 2, 764, { tam: 36, peso: 600, alin: 'center', color: '#BFEFF8' });
  if (d.vel) { vidrio(g, 64, 840, W - 128, 290, 44); tx(g, L('TU REP MÁS RÁPIDA', 'YOUR FASTEST REP'), W / 2, 906, { tam: 30, peso: 800, alin: 'center', color: C.cian }); tx(g, `${fmt(d.vel.v, 2)} m/s`, W / 2, 1012, { tam: 92, peso: 900, alin: 'center' }); if (d.vel.nombre) tx(g, d.vel.nombre, W / 2, 1080, { tam: 36, peso: 600, alin: 'center', color: '#BFEFF8', max: W - 220 }); }
  return c;
}
// 9) Todo en una
function tFinal(d) {
  if (!d.entrenos) return null;
  const [c, g] = hoja('morado', L('Mi año en FuerzaPro', 'My year in FuerzaPro'), d), a = (W - 128 - 28) / 2;
  grande(g, L(`Mi ${d.anio}`, `My ${d.anio}`), 64, 290, 150, ['#FFFFFF', NAR2]);
  const h = Math.round(d.min / 60);
  const q = [[fmt(d.entrenos), L(d.entrenos === 1 ? 'entrenamiento' : 'entrenamientos', d.entrenos === 1 ? 'workout' : 'workouts')], d.kg >= 60 ? [`${mil(d.kg)}`, L(`${d.un} levantados`, `${d.un} lifted`)] : [fmt(d.reps), L('repeticiones', 'reps')],
    h ? [fmt(h), L(h === 1 ? 'hora entrenando' : 'horas entrenando', h === 1 ? 'hour training' : 'hours training')] : [fmt(d.series), L('series', 'sets')], [fmt(d.racha), L(d.racha === 1 ? 'semana entrenando' : 'semanas seguidas', d.racha === 1 ? 'week training' : 'weeks in a row')]];
  q.forEach(([v, n], i) => { const x = 64 + (i % 2) * (a + 28), y = 350 + Math.floor(i / 2) * 238; vidrio(g, x, y, a, 210); grande(g, v, x + 36, y + 120, 92, i % 3 ? ['#FFFFFF', '#CFC6F5'] : [NAR2, NAR], 'left', a - 72); tx(g, n, x + 36, y + 170, { tam: 32, peso: 600, color: '#CFC6F5', max: a - 60 }); });
  const f = [[L('Ejercicio favorito', 'Favorite exercise'), d.ejs[0].nombre], d.musculos[0] && [L('Músculo del año', 'Muscle of the year'), d.musculos[0]], d.marcas[0] && [L('Peso más alto', 'Heaviest lift'), `${pesoTxt(d.marcas[0].mejor.kg)} ${d.un} × ${d.marcas[0].mejor.reps}`]].filter(Boolean);
  vidrio(g, 64, 840, W - 128, 34 + f.length * 92); f.forEach(([n, v], i) => { const y = 910 + i * 92; tx(g, n, 104, y, { tam: 32, peso: 600, color: '#CFC6F5' }); tx(g, v, W - 104, y, { tam: 38, peso: 900, alin: 'right', max: 520 }); });
  return c;
}
const TIPOS = [['portada', 'Tu año', 'Your year', tPortada], ['dias', 'Constancia', 'Consistency', tDias], ['kilos', 'Lo que levantaste', 'What you lifted', tKilos], ['favorito', 'Ejercicio favorito', 'Favorite exercise', tFavorito],
  ['musculos', 'Músculos', 'Muscles', tMusculos], ['marcas', 'Pesos más altos', 'Heaviest lifts', tMarcas], ['horas', 'Tu tiempo', 'Your time', tHoras], ['video', 'Análisis de video', 'Video analysis', tVideo], ['final', 'Todo en una', 'All in one', tFinal]];

const cargar = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); setTimeout(() => ok(null), 4000); im.src = src; });
// las imágenes del 3D traen mucho borde vacío: se recorta a la figura
function recortar(im) {
  const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const p = g.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0 || y1 <= y0) return im;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(im, -x0, -y0); return o;
}
const conLimite = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((ok) => setTimeout(() => ok(null), ms))]);
async function datos(anio) { return resumir(anio, await almacen.leerEntrenos(), hist.leer(), (deps && deps.porId) || {}); }
export async function generar(d) {
  await K.logoListo();
  d.un = K.unidad(U.global());
  const f = d.ejs[0], src = f && (tieneImagen(f.id) ? imagen(f.id, 2) : esDeporte(f.id) ? deporte(f.id, true) : null);
  const im = src ? await cargar(src) : null;
  try { d.figura = im && recortar(im); } catch (e) { d.figura = im; }
  return TIPOS.map(([id, es, en, h]) => { try { const canvas = h(d); return canvas ? { id, nombre: L(es, en), canvas } : null; } catch (e) { console.warn(e); return null; } }).filter(Boolean);
}

// ------------------------------------------------------------------ ventana
const hoy = () => anioActivo();
export async function abrir(anio = hoy()) {
  if (!anio || !(await salud.asegurar())) return;
  try { localStorage.setItem(VISTO, String(anio)); } catch (e) { /* nada */ }
  const m = $('anual'), car = $('an-carrusel'), yo = {}; cerrar(); actual = { yo, i: 0, lista: [], anio };
  $('an-titulo').textContent = L(`Tu ${anio} en FuerzaPro ✨`, `Your ${anio} in FuerzaPro ✨`);
  $('an-sub').textContent = L('Desliza para ver tu año y comparte las que más te gusten.', 'Swipe through your year and share your favorites.');
  car.innerHTML = `<p class="tj-cargando">${L('Preparando tu año…', 'Getting your year ready…')}</p>`; $('an-puntos').innerHTML = ''; $('an-nombre').textContent = '';
  $('an-compartir').textContent = L('📤 Compartir esta', '📤 Share this one'); $('an-todas').textContent = L('🎁 Compartir todas', '🎁 Share all'); $('an-descargar').textContent = L('⬇️ Descargar', '⬇️ Download'); $('an-listo').textContent = L('Listo', 'Done');
  m.style.display = 'flex';
  const mal = (t) => { if (actual && actual.yo === yo) car.innerHTML = `<p class="tj-cargando">${t}</p>`; };
  let d; try { d = await datos(anio); } catch (e) { console.warn(e); return mal(L('No se pudo preparar tu resumen.', 'Your recap could not be prepared.')); }
  if (!actual || actual.yo !== yo) return;
  if (!d) { car.innerHTML = `<p class="tj-cargando">${L(`Aún no hay entrenamientos ni análisis guardados de ${anio}.`, `There are no saved workouts or analyses from ${anio} yet.`)}</p>`; return; }
  let pf = {}; try { pf = JSON.parse(localStorage.getItem('af_perfil') || '{}') || {}; } catch (e) { /* sin perfil */ }
  d.nombre = pf.nombre || ''; d.alias = (deps.alias && await conLimite(deps.alias(), 2500)) || '';
  const lista = await generar(d);
  const listas = await Promise.all(lista.map(async (t) => { const blob = await new Promise((ok) => t.canvas.toBlob(ok, 'image/png')); t.canvas.width = 0; return { ...t, canvas: null, blob }; }));
  if (!actual || actual.yo !== yo) return;
  actual.lista = listas.filter((t) => t.blob); actual.lista.forEach((t) => { t.url = URL.createObjectURL(t.blob); });
  car.innerHTML = actual.lista.map((t) => `<img src="${t.url}" alt="${t.nombre}">`).join('');
  car.querySelectorAll('img').forEach((im) => { im.onclick = () => im.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }); // en computadora se pasa con un clic
  $('an-puntos').innerHTML = actual.lista.map((_, i) => `<span class="${i ? '' : 'on'}"></span>`).join('');
  car.scrollLeft = 0; marcar(0);
  const puede = (fs) => !!(fs.length && navigator.canShare && navigator.canShare({ files: fs }));
  $('an-compartir').style.display = puede([archivo(0)]) ? '' : 'none'; $('an-todas').style.display = actual.lista.length > 1 && puede(actual.lista.map((_, i) => archivo(i))) ? '' : 'none';
}
const archivo = (i) => { const t = actual.lista[i]; return new File([t.blob], `fuerzapro_${actual.anio}_${i + 1}_${t.id}.png`, { type: 'image/png' }); };
function marcar(i) { actual.i = i; $('an-nombre').textContent = `${actual.lista[i].nombre} · ${i + 1}/${actual.lista.length}`; $('an-puntos').querySelectorAll('span').forEach((s, k) => s.classList.toggle('on', k === i)); }
function cerrar() { if (actual) actual.lista.forEach((t) => URL.revokeObjectURL(t.url)); actual = null; $('anual').style.display = 'none'; }
const enviar = (files) => navigator.share({ files, title: 'FuerzaPro', text: L(`Mi ${actual.anio} en FuerzaPro 💪 #FuerzaPro`, `My ${actual.anio} in FuerzaPro 💪 #FuerzaPro`) }).catch(() => {});

// tarjeta de Perfil: solo en fechas y con datos
export async function pintar() {
  const b = $('pf-anual'); if (!b || !deps) return; const anio = hoy();
  let d = null; try { d = anio && salud.tienePermiso() ? await datos(anio) : null; } catch (e) { console.warn(e); }
  b.style.display = d ? '' : 'none'; if (!d) return;
  b.innerHTML = `<span class="pf-an-num">${anio}</span><span class="pf-an-txt"><b>${L('Tu año en FuerzaPro', 'Your year in FuerzaPro')} ✨</b><small>${L('Mira tu resumen y compártelo', 'See your recap and share it')}</small></span><span class="pf-an-ir" aria-hidden="true">›</span>`;
}
// aviso al abrir (o al volver a) la app: una vez por año, sin pisar otra ventana ni un entrenamiento en curso
let esperando = false, intentos = 0;
export async function avisar() {
  const anio = hoy(); if (esperando || !anio || !salud.tienePermiso()) return;
  try { if (localStorage.getItem(VISTO) === String(anio)) return; } catch (e) { return; }
  const ocupado = () => [...document.querySelectorAll('.modal, #bienvenida, #en-activo')].some((m) => m.offsetParent !== null || getComputedStyle(m).display === 'flex') || document.querySelector('.tour') || document.body.classList.contains('procesando');
  if (ocupado()) { if (intentos++ < 60) { esperando = true; setTimeout(() => { esperando = false; avisar(); }, 5000); } return; }
  esperando = true; let d = null; try { d = await datos(anio); } catch (e) { console.warn(e); } esperando = false;
  if (!d || ocupado()) return;
  $('an-av-txt').innerHTML = `<div class="an-av-num">${anio}</div><h3 id="an-av-titulo">${L('¡Tu año en FuerzaPro ya está listo!', 'Your year in FuerzaPro is ready!')}</h3>
    <p>${d.entrenos ? L(`${fmt(d.entrenos)} ${d.entrenos === 1 ? 'entrenamiento' : 'entrenamientos'}, tu ejercicio favorito, tus mejores pesos y más.`, `${fmt(d.entrenos)} ${d.entrenos === 1 ? 'workout' : 'workouts'}, your favorite exercise, your heaviest lifts and more.`) : L('Mira lo que midió la cámara este año.', 'See what the camera measured this year.')} ${L('En tarjetas para compartir.', 'In cards you can share.')}</p>`;
  $('an-av-ver').textContent = L('✨ Ver mi año', '✨ See my year'); $('an-av-cerrar').textContent = L('Más tarde (queda en tu Perfil)', 'Later (it stays in your Profile)');
  $('anual-aviso').style.display = 'flex';
}
export function iniciar(d) {
  deps = d;
  $('pf-anual').onclick = () => abrir();
  $('an-cerrar').onclick = $('an-listo').onclick = cerrar;
  $('an-compartir').onclick = () => { if (actual && actual.lista.length) enviar([archivo(actual.i)]); };
  $('an-todas').onclick = () => { if (actual && actual.lista.length) enviar(actual.lista.map((_, i) => archivo(i))); };
  $('an-descargar').onclick = () => { if (!actual || !actual.lista.length) return; const f = archivo(actual.i), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); };
  $('an-carrusel').onscroll = () => {
    if (!actual || !actual.lista.length) return; const car = $('an-carrusel'), centro = car.scrollLeft + car.clientWidth / 2; let i = 0, mejor = Infinity;
    car.querySelectorAll('img').forEach((im, k) => { const x = Math.abs(im.offsetLeft - car.offsetLeft + im.offsetWidth / 2 - centro); if (x < mejor) { mejor = x; i = k; } });
    if (i !== actual.i) marcar(i);
  };
  const visto = () => { try { localStorage.setItem(VISTO, String(hoy())); } catch (e) { /* nada */ } $('anual-aviso').style.display = 'none'; };
  $('an-av-cerrar').onclick = visto; $('an-av-ver').onclick = () => { visto(); setTimeout(() => abrir(), 60); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { intentos = 0; pintar(); avisar(); } });
  setTimeout(avisar, 2500);
}
