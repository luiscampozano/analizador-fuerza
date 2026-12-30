// v2.79.0 «Cómo se hace» en 3D real: 172 ejercicios con cuerpo de hombre y de mujer, músculos y errores comunes.
// Modelos y movimientos: TalktoFit 3D Exercises (Mustafa Cihat Aykaş) y máquinas de gym3d (devteamdrew), licencia MIT
// (vendor/ejercicios3d/LICENCIA-*.txt). Se descarga SOLO al tocar «Ver en 3D» (unos 3 MB la primera vez, 0,2-1,5 MB después)
// y queda guardado en el teléfono (sw.js, caché af-3d). Los archivos viven en /3d/v1 (rama datos-3d del repo).
// Si no hay internet o el teléfono no puede con el 3D, se queda el muñeco de js/muneco.js.
import { EJ3D, MUSC3D_ES, MUSC3D_EN, ERR3D_ES, ERR3D_EN } from './datos3d.js';
import { enIngles } from './idioma.js';

const BASE = './3d/v1';
const tx = (es, en) => (enIngles() ? en : es);
const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
let webgl = null;
const puede = () => {
  if (webgl == null) { try { const c = document.createElement('canvas').getContext('webgl2'); webgl = !!c; const x = c && c.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { webgl = false; } }
  return webgl;
};
export const tiene3d = (id) => Object.prototype.hasOwnProperty.call(EJ3D, id || '') && puede();
const sexoInicial = () => {
  const s = leer('af_3d_sexo'); if (s === 'male' || s === 'female') return s;
  try { return JSON.parse(leer('af_nutri_perfil') || '{}').sexo === 'm' ? 'female' : 'male'; } catch (e) { return 'male'; }
};

// v2.80.0 imágenes del 3D (inicio = 1, final = 2, miniatura = m) para «Cómo se hace» y las listas: 5-25 KB cada una.
// Si una no carga (sin internet la primera vez), js/muneco.js pone el muñeco de siempre.
export const tieneImagen = (id) => Object.prototype.hasOwnProperty.call(EJ3D, id || '');
// v2.81.0 deportes: una animación corta (65-340 KB) que se repite sola, y su miniatura. Movimientos y figura de Booca All
// Sports (booca.org, CC BY 4.0) con fondo oscuro y músculos en naranja; ver vendor/ejercicios3d/LICENCIA-booca.txt
const DEPORTES = ['futbol', 'basquet', 'voley', 'tenis', 'boxeo', 'patinaje', 'kayak', 'bicicleta', 'baile'];
export const esDeporte = (id) => DEPORTES.includes(id);
export const deporte = (id, mini) => `${BASE}/img/dep-${id}${mini ? '-m' : ''}.webp`;
export const imagen = (id, cual) => `${BASE}/img/${EJ3D[id][0]}-${sexoInicial()}-${cual}.webp`;
export const musculos3d = (id) => { const n = tx(MUSC3D_ES, MUSC3D_EN), p = [], s = []; for (const [i, f] of EJ3D[id][1]) (f * 0.8 >= 0.55 ? p : s).push(n[i]); return { pri: p, sec: s }; };

// un solo visor para toda la app: se mueve de una ficha a otra (los teléfonos permiten pocos lienzos 3D a la vez)
let visor = null, lienzo = null, turno = 0, alCuadro = null, quiere = true, seVe = false;
const quieto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
async function prepararVisor() {
  if (visor) return visor;
  const { ExercisePlayer } = await import('../vendor/ejercicios3d/visor3d-1.js');
  if (visor) return visor;
  lienzo = document.createElement('canvas'); lienzo.className = 'e3-lienzo'; lienzo.setAttribute('role', 'img');
  visor = new ExercisePlayer(lienzo, { data: BASE, accent: 0xff6a2b, onFrame: (f) => { if (alCuadro) alCuadro(f); } });
  lienzo.style.touchAction = 'pan-y'; // el visor pone 'none' y no dejaría bajar la página con el dedo encima
  // fuera de la pantalla no gasta batería
  new IntersectionObserver((es) => { seVe = es[es.length - 1].isIntersecting; if (seVe && quiere) visor.play(); else visor.pause(); }).observe(lienzo);
  return visor;
}

// Pone el 3D en `caja` (donde ya está el muñeco). auto: empieza a descargar sin esperar el toque.
export function montar(caja, ej, { auto = false, conMusculos = true } = {}) {
  turno++; // otra ficha: lo que se estaba descargando para la anterior ya no se muestra
  if (!tiene3d(ej.id)) return;
  const muneco = caja.querySelector('.mu-3d'); if (!muneco) return;
  const pie = document.createElement('div'); pie.className = 'e3-pie';
  pie.innerHTML = `<button type="button" class="btn-sec mu-ver e3-ver">🧊 ${tx('Ver en 3D', 'View in 3D')}</button><p class="hint e3-nota" role="status">${tx('La primera vez descarga unos 3 MB; después funciona sin internet.', 'The first time it downloads about 3 MB; after that it works offline.')}</p>`;
  muneco.after(pie);
  const b = pie.querySelector('button'), nota = pie.querySelector('.e3-nota');
  b.onclick = async () => {
    b.disabled = true; nota.textContent = tx('Descargando el 3D…', 'Downloading the 3D…');
    try { if (!(await abrir(caja, muneco, ej, conMusculos))) b.disabled = false; } catch (e) {
      b.disabled = false; nota.textContent = tx('No se pudo descargar el 3D. Revisa tu internet y toca otra vez; mientras, sigue el muñeco.', "The 3D couldn't be downloaded. Check your connection and tap again; meanwhile, follow the figure.");
    }
  };
  if (auto) b.onclick();
}

async function abrir(caja, muneco, ej, conMusculos) {
  const yo = ++turno, [archivo, musculos, errores] = EJ3D[ej.id];
  const fuerza = musculos.map((m) => m[1]), nom = tx(MUSC3D_ES, MUSC3D_EN), errTx = tx(ERR3D_ES, ERR3D_EN);
  const v = await prepararVisor(); if (yo !== turno || !muneco.isConnected) return false;
  let sexo = sexoInicial();
  const listo = await v.load(archivo, sexo, fuerza); if (!listo || yo !== turno || !muneco.isConnected) return false;

  const d = document.createElement('div'); d.className = 'e3'; d.dataset.sinTraducir = '';
  const chips = musculos.map(([i, f]) => `<b class="${f * 0.8 >= 0.55 ? 'mu-p' : 'mu-s'}">${nom[i]}</b>`).join('');
  d.innerHTML = `<div class="e3-vis"><span class="e3-et" hidden></span></div>
    <p class="mu-gira">☝️ ${tx('Arrástralo para verlo desde otro lado', 'Drag it to see it from another side')}</p>
    <div class="e3-ctl"><button type="button" class="btn-sec e3-pausa">⏸</button><input type="range" class="e3-barra" min="0" value="0" aria-label="${tx('Momento del movimiento', 'Moment of the movement')}"><button type="button" class="btn-sec e3-vel" aria-pressed="false">🐢 ${tx('Lento', 'Slow')}</button></div>
    <div class="e3-ctl"><button type="button" class="chip" data-s="male">${tx('Hombre', 'Male')}</button><button type="button" class="chip" data-s="female">${tx('Mujer', 'Female')}</button></div>
    ${conMusculos ? `<div class="mu-ley"><span><i class="mu-p"></i>${tx('Principal', 'Primary')}</span><span><i class="mu-s"></i>${tx('Secundario', 'Secondary')}</span></div><div class="mu-chips">${chips}</div>` : ''}
    <b class="mu-pasos-t">${tx('Errores comunes', 'Common mistakes')}</b>
    <div class="e3-err">${errores.map((e, i) => `<button type="button" class="btn-sec" data-i="${i}" aria-pressed="false">${errTx[e[2]]}</button>`).join('')}</div>
    <div class="e3-ctl e3-cmp" hidden><button type="button" class="chip" data-c="mal">❌ ${tx('Así no', 'Wrong')}</button><button type="button" class="chip" data-c="bien">✅ ${tx('Así sí', 'Right')}</button><button type="button" class="chip" data-c="todo">${tx('Volver', 'Back')}</button></div>`;
  const $ = (s) => d.querySelector(s), barra = $('.e3-barra'), et = $('.e3-et'), pausa = $('.e3-pausa');
  let err = -1, mal = true, lento = false;
  const mover = (si) => { quiere = si; if (si && seVe) v.play(); else v.pause(); pausa.textContent = si ? '⏸' : '▶️'; pausa.setAttribute('aria-label', si ? tx('Pausar', 'Pause') : tx('Seguir', 'Play')); };
  const pintar = () => {
    d.querySelectorAll('[data-s]').forEach((x) => { x.classList.toggle('active', x.dataset.s === sexo); x.setAttribute('aria-pressed', x.dataset.s === sexo); });
    d.querySelectorAll('[data-i]').forEach((x) => { x.classList.toggle('e3-on', +x.dataset.i === err); x.setAttribute('aria-pressed', +x.dataset.i === err); });
    $('.e3-cmp').hidden = err < 0; et.hidden = err < 0;
    d.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('active', err >= 0 && x.dataset.c === (mal ? 'mal' : 'bien')));
    et.textContent = mal ? `❌ ${tx('Así no', 'Wrong')}` : `✅ ${tx('Así sí', 'Right')}`; et.classList.toggle('mal', mal);
  };
  const comparar = () => { v.compare(err < 0 ? null : { id: errores[err][0], region: errores[err][1] }, mal); pintar(); };
  const cargado = () => { barra.max = Math.max(1, v.frames - 1); v.speed = lento ? 0.5 : 1; mover(!quieto()); };
  pausa.onclick = () => mover(!quiere);
  $('.e3-vel').onclick = (e) => { lento = !lento; v.speed = lento ? 0.5 : 1; e.currentTarget.classList.toggle('e3-lento', lento); e.currentTarget.setAttribute('aria-pressed', lento); };
  barra.oninput = () => { mover(false); v.seek(+barra.value); };
  d.querySelectorAll('[data-i]').forEach((x) => (x.onclick = () => { err = +x.dataset.i; mal = true; comparar(); $('.e3-vis').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));
  d.querySelectorAll('[data-c]').forEach((x) => (x.onclick = () => { if (x.dataset.c === 'todo') err = -1; else mal = x.dataset.c === 'mal'; comparar(); }));
  d.querySelectorAll('[data-s]').forEach((x) => (x.onclick = async () => {
    const nuevo = x.dataset.s; if (nuevo === sexo) return;
    const t = ++turno; d.classList.add('e3-cargando');
    try { if (!(await v.load(archivo, nuevo, fuerza)) || t !== turno || !d.isConnected) return; sexo = nuevo; try { localStorage.setItem('af_3d_sexo', sexo); } catch (e) { /* nada */ } dispatchEvent(new Event('af-3d-sexo')); err = -1; cargado(); pintar(); } catch (e) { /* sin internet: sigue el cuerpo que ya estaba */ } finally { d.classList.remove('e3-cargando'); }
  }));
  // el 3D reemplaza al muñeco y sus músculos; los pasos («Cómo hacerlo») se quedan
  lienzo.setAttribute('aria-label', `${ej.nombre || ''} 3D`);
  $('.e3-vis').prepend(lienzo);
  const teniaFoco = caja.contains(document.activeElement);
  caja.querySelectorAll(':scope > .mu-gira, :scope > .mu-ley, :scope > .mu-chips, :scope > .e3-pie').forEach((x) => x.remove());
  muneco.replaceWith(d);
  alCuadro = (f) => { if (document.activeElement !== barra || quiere) barra.value = f; };
  cargado(); pintar(); if (teniaFoco) pausa.focus({ preventScroll: true });
  return true;
}
