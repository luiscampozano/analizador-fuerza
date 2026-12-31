// v2.82.0 aviso «Hay una versión nueva»: quien deja la app abierta en segundo plano puede pasar días con una versión vieja. Al
// volver a la app (y cada 30 min) se lee la versión publicada en sw.js; si es más nueva sale una barra arriba para actualizar con
// un toque. No sale (ni deja actualizar) si hay un análisis en marcha, la cámara en vivo o un video elegido sin analizar. El
// entrenamiento en curso se guarda solo en cada cambio y sigue abierto después de actualizar.
import { enIngles } from './idioma.js';
const CADA = 30 * 60000, MINIMO = 5 * 60000, INTENTO = 'af_act_intento', VOLVER = 'af_act_volver';
const PESTANAS = ['v-entrenar', 'v-form', 'v-nutricion', 'v-comunidad', 'v-perfil'];
const L = (es, en) => (enIngles() ? en : es);
let deps = null, nueva = null, ultima = 0, cerrada = null, barra = null, actualizando = false;

export const esMayor = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const sesion = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* nada */ } return null; };

export async function revisar(forzar = false) {
  if (!deps || actualizando || document.hidden || navigator.onLine === false || (!forzar && Date.now() - ultima < MINIMO)) return;
  ultima = Date.now();
  try {
    const r = await fetch('sw.js', { cache: 'no-store' }); if (!r.ok) return;
    const v = ((await r.text()).match(/VERSION\s*=\s*'af-([\d.]+)'/) || [])[1];
    if (!v || !esMayor(v, deps.version)) { nueva = null; pintar(); return; }
    // si ya se actualizó a esa versión y sigue la vieja (Cloudflare tarda unos minutos en repartirla), se espera 10 min
    const [iv, it] = (sesion(INTENTO) || '').split('|');
    nueva = iv === v && Date.now() - +it < 600000 ? null : v; pintar();
  } catch (e) { /* sin internet: se revisa la próxima vez */ }
}
export function pintar() {
  const ver = !!(nueva && nueva !== cerrada && !deps.ocupado());
  if (ver && !barra) {
    barra = document.createElement('div'); barra.className = 'ver-nueva'; barra.setAttribute('role', 'status'); barra.dataset.sinTraducir = '';
    barra.innerHTML = `<span class="ver-txt"><b>${L('✨ Hay una versión nueva', '✨ New version available')}</b><small>${L('No pierdes nada: todo queda guardado', 'You won’t lose anything: it’s all saved')}</small></span>
      <button type="button" class="btn-primary ver-si">${L('Actualizar', 'Update')}</button><button type="button" class="ver-no" aria-label="${L('Cerrar', 'Close')}">✕</button>`;
    barra.querySelector('.ver-si').onclick = actualizar;
    barra.querySelector('.ver-no').onclick = () => { cerrada = nueva; pintar(); };
    document.body.prepend(barra);
  }
  if (barra) barra.style.display = ver ? '' : 'none';
  document.body.classList.toggle('con-ver', ver);
}
async function actualizar() {
  if (actualizando || deps.ocupado()) return pintar();
  actualizando = true;
  const capa = document.createElement('div'); capa.className = 'ver-capa'; capa.dataset.sinTraducir = ''; capa.textContent = L('Actualizando…', 'Updating…'); document.body.append(capa); // nadie escribe algo que se pierda al recargar
  const b = barra.querySelector('.ver-si'); b.disabled = true; b.textContent = L('Actualizando…', 'Updating…');
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // guarda lo que se estaba escribiendo
  sesion(INTENTO, `${nueva}|${Date.now()}`);
  const act = document.querySelector('.view.active'); sesion(VOLVER, act && PESTANAS.includes(act.id) ? act.id : null);
  // se baja la versión nueva completa (hasta 10 s) para que también funcione sin internet después
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) await Promise.race([new Promise((ok) => setTimeout(ok, 10000)), (async () => { await reg.update(); const w = reg.installing || reg.waiting; if (w && w.state !== 'activated') await new Promise((ok) => w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') ok(); })); })()]);
  } catch (e) { /* igual se recarga */ }
  if (deps.ocupado()) { actualizando = false; capa.remove(); b.disabled = false; b.textContent = L('Actualizar', 'Update'); return pintar(); } // empezó algo mientras bajaba
  location.reload();
}
export function iniciar(d) { // { version, ocupado, vista }
  deps = d;
  const v = sesion(VOLVER); sesion(VOLVER, null); if (v && PESTANAS.includes(v)) deps.vista(v);
  document.addEventListener('visibilitychange', () => revisar());
  setInterval(() => revisar(), CADA);
  setTimeout(() => revisar(true), 6000);
}
