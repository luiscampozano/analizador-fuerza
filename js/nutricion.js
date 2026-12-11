// Pestaña Nutricion: registro de comidas por dia, metas de calorias y macros, buscador de alimentos
// (base local + base de la comunidad FuerzaPro + Open Food Facts) y escaner de codigo de barras. Todo se guarda en el
// telefono; los productos con codigo que crea el usuario pueden compartirse con la comunidad (v2.19.0).
import * as almacen from './almacen.js';
import * as salud from './salud.js';
import * as nube from './nube.js';
import * as macros3d from './macros3d.js';
import { ALIMENTOS } from './alimentos.js';
import { calcularPlan, OBJETIVOS, ajusteSemanal } from './objetivos.js';
import { POR_ID } from './ejercicios.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString('es-EC', { minimumFractionDigits: d, maximumFractionDigits: d }) : '--');
const norm = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const leerLS = (k, def) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? def; } catch (e) { return def; } };
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* nada */ } };
const COMIDAS = [['desayuno', '🌅 Desayuno'], ['almuerzo', '☀️ Almuerzo'], ['cena', '🌙 Cena'], ['snack', '🍎 Snacks']];
const OFF = 'https://world.openfoodfacts.org';
const CAMPOS = 'code,product_name,product_name_es,brands,nutriments,serving_size,serving_quantity,countries_tags';

const fechaISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const desdeISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const sumarDias = (s, n) => { const d = desdeISO(s); d.setDate(d.getDate() + n); return fechaISO(d); };
const total = (r, k) => (r.base[k] || 0) * r.gramos / 100;
const totales = (lista) => ['kcal', 'p', 'c', 'g'].reduce((o, k) => ({ ...o, [k]: lista.reduce((a, r) => a + total(r, k), 0) }), {});

let dia = fechaISO(new Date()), registros = [], metas = null;
let comidaSel = 'desayuno', elegido = null, editando = null, recientes = [], camara = null;

// ------------------------------------------------------------------ inicio
export function iniciar() {
  metas = leerLS('af_nutri_metas', null);
  $('nu-ant').onclick = () => { dia = sumarDias(dia, -1); pintar(); };
  $('nu-sig').onclick = () => { dia = sumarDias(dia, 1); pintar(); };
  $('nu-hoy').onclick = () => { dia = fechaISO(new Date()); pintar(); };
  $('nu-btn-metas').onclick = abrirMetas;
  $('nu-cerrar').onclick = cerrarHoja;
  $('nu-buscar').oninput = () => pintarResultados();
  $('nu-buscar').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); buscarInternet(); } };
  $('nu-internet').onclick = buscarInternet;
  $('nu-escanear').onclick = escanear;
  $('nu-crear').onclick = () => formularioPropio();
  $('nu-plato').onclick = () => { if (!nube.conectado()) return alert('La foto del plato usa IA en el servidor: inicia sesión (Perfil → Cuenta) para usarla.'); $('nu-plato-in').click(); };
  $('nu-plato-in').onchange = () => { const f = $('nu-plato-in').files[0]; $('nu-plato-in').value = ''; if (f) fotoPlato(f); };
  $('nu-texto').onclick = () => { if (!nube.conectado()) return alert('Escribir lo que comiste usa IA en el servidor: inicia sesión (Perfil → Cuenta) para usarlo.'); comidaEscrita(); };
  $('nu-scan-cerrar').onclick = cerrarCamara;
}

export async function pintar() {
  const hoy = fechaISO(new Date());
  $('nu-fecha').textContent = dia === hoy ? 'Hoy' : dia === sumarDias(hoy, -1) ? 'Ayer'
    : desdeISO(dia).toLocaleDateString('es-EC', { weekday: 'short', day: 'numeric', month: 'short' });
  $('nu-hoy').style.visibility = dia === hoy ? 'hidden' : '';
  registros = (await almacen.leerComidas(dia)).sort((a, b) => a.creado - b.creado);
  pintarResumen(); pintarNutriIA(); pintarComidas(); pintarSemana();
}

function pintarResumen() {
  const t = totales(registros);
  if (!metas) {
    $('nu-resumen').innerHTML = `<div class="nu-anillo-fila"><div><div class="kpi-value">${fmt(t.kcal)}</div><div class="kpi-sub">kcal hoy</div></div></div>
      <button type="button" class="btn-sec" id="nu-config" style="width:100%;margin-top:10px">🎯 Configura tus metas de calorías y proteína</button>`;
    $('nu-config').onclick = abrirMetas;
  } else {
    const pct = Math.min(100, 100 * t.kcal / metas.kcal), resta = metas.kcal - t.kcal;
    const barra = (k, nombre, color) => {
      const m = metas[k] || 1, v = t[k];
      return `<div class="nu-macro"><div class="nu-macro-cab"><span>${nombre}</span><span><b>${fmt(v)}</b> / ${fmt(m)} g</span></div>
        <div class="nu-macro-barra"><div style="width:${Math.min(100, 100 * v / m)}%;background:${color}"></div></div></div>`;
    };
    $('nu-resumen').innerHTML = `<div class="nu-anillo-fila">
        <div class="nu-anillo" style="background:conic-gradient(${resta < 0 ? 'var(--accent-orange)' : 'var(--accent-green)'} ${pct}%, var(--bg-input) 0)"><div>
          <b>${fmt(Math.abs(resta))}</b><small>${resta < 0 ? 'kcal de más' : 'kcal restantes'}</small></div></div>
        <div class="nu-anillo-txt"><div><small>Meta</small><b>${fmt(metas.kcal)}</b></div><div><small>Comido</small><b>${fmt(t.kcal)}</b></div></div></div>
      ${barra('p', 'Proteína', 'var(--accent-blue)')}${barra('c', 'Carbohidratos', 'var(--accent-green)')}${barra('g', 'Grasa', 'var(--accent-orange)')}${lineaObjetivo()}`;
  }
}
// v2.44.0 tu objetivo bajo los anillos: peso meta y, si es fuerza, tus metas de 1RM del entrenamiento
function lineaObjetivo() {
  const pf = leerLS('af_nutri_perfil', {}); if (!pf.objetivo || !Object.hasOwn(OBJETIVOS, pf.objetivo)) return '';
  const logP = leerLS('af_peso_log', []), ult = [...(Array.isArray(logP) ? logP : [])].reverse().find((x) => x && x.kg > 0), actual = (ult && ult.kg) || pf.peso;
  const meta = pf.pesoMeta > 0 && actual > 0 && Math.abs(pf.pesoMeta - actual) >= 0.5 ? ` · meta ${fmt(pf.pesoMeta, 1)} kg (te ${pf.pesoMeta < actual ? 'falta bajar' : 'falta subir'} ${fmt(Math.abs(pf.pesoMeta - actual), 1)} kg)` : '';
  const rm = pf.objetivo === 'fuerza' ? Object.entries(leerLS('af_meta_1rm', {})).filter(([id, kg]) => +kg > 0 && POR_ID[id]).slice(0, 3).map(([id, kg]) => `${esc((POR_ID[id] && (POR_ID[id].corto || POR_ID[id].nombre)) || id)} ${fmt(+kg, 1)} kg`).join(' · ') : '';
  // meta del mes y lo que llevas: peso de hoy contra el registro más cercano a hace 30 días
  let mes = '';
  if (Number.isFinite(pf.cambioMes) && Math.abs(pf.cambioMes) >= 0.2) {
    const log = (Array.isArray(logP) ? logP : []).filter((x) => x && x.kg > 0 && x.fecha), hace = sumarDias(fechaISO(new Date()), -30);
    const base = log.filter((x) => x.fecha <= hace).pop() || log.find((x) => x.fecha > hace && (!ult || x.fecha !== ult.fecha));
    const llevas = base && ult && base.fecha !== ult.fecha ? ult.kg - base.kg : null;
    mes = `<br>Meta del mes: <b>${pf.cambioMes > 0 ? 'subir' : 'bajar'} ${fmt(Math.abs(pf.cambioMes), 1)} kg</b>${llevas !== null ? ` · llevas ${llevas > 0 ? '+' : llevas < 0 ? '−' : ''}${fmt(Math.abs(llevas), 1)} kg desde el ${desdeISO(base.fecha).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })}` : ' · registra tu peso en Perfil para ver tu avance'}`;
  }
  return `<p class="hint nu-objetivo">🎯 <b>${OBJETIVOS[pf.objetivo]}</b>${meta}${mes}${rm ? `<br>Metas de 1RM: ${rm}` : ''}</p>`;
}

function pintarComidas() {
  $('nu-comidas').innerHTML = COMIDAS.map(([k, titulo]) => {
    const lista = registros.filter((r) => r.comida === k), t = totales(lista);
    return `<div class="nu-comida"><div class="nu-comida-cab"><strong>${titulo}</strong><span>${lista.length ? `${fmt(t.kcal)} kcal · P ${fmt(t.p)} g` : ''}</span></div>
      ${lista.map((r) => `<div class="nu-item" data-id="${r.id}" role="button"><div><b data-sin-traducir>${esc(r.nombre)}</b><small>${r.marca ? esc(r.marca) + ' · ' : ''}${fmt(r.gramos)} g · P ${fmt(total(r, 'p'), 1)} · C ${fmt(total(r, 'c'), 1)} · G ${fmt(total(r, 'g'), 1)}</small></div><span>${fmt(total(r, 'kcal'))}</span></div>`).join('')}
      <button type="button" class="nu-agregar" data-c="${k}">+ Agregar alimento</button></div>`;
  }).join('') + (registros.length ? '' : '<button type="button" class="btn-sec" id="nu-copiar" style="width:100%">📋 Copiar las comidas del día anterior</button>');
  $('nu-comidas').querySelectorAll('.nu-agregar').forEach((b) => (b.onclick = () => abrirHoja(b.dataset.c)));
  $('nu-comidas').querySelectorAll('.nu-item').forEach((x) => (x.onclick = () => editar(registros.find((r) => r.id === x.dataset.id))));
  if ($('nu-copiar')) $('nu-copiar').onclick = copiarAyer;
}

async function pintarSemana() {
  const lista = await almacen.leerComidas(sumarDias(dia, -6), dia);
  const dias = {};
  lista.forEach((r) => { (dias[r.fecha] = dias[r.fecha] || []).push(r); });
  const n = Object.keys(dias).length;
  if (n < 2) { $('nu-semana').innerHTML = ''; return; }
  const prom = (k) => Object.values(dias).reduce((a, l) => a + totales(l)[k], 0) / n;
  $('nu-semana').innerHTML = `<p class="hint">Promedio de los últimos 7 días (${n} días registrados): <b>${fmt(prom('kcal'))} kcal</b> · proteína <b>${fmt(prom('p'))} g</b> · carbohidratos ${fmt(prom('c'))} g · grasa ${fmt(prom('g'))} g${metas ? ` · ${prom('kcal') > metas.kcal * 1.05 ? 'por encima' : prom('kcal') < metas.kcal * 0.95 ? 'por debajo' : 'en línea con'} tu meta` : ''}.</p>`;
}

async function copiarAyer() {
  if (!(await salud.asegurar())) return; // v2.62.0
  const ayer = await almacen.leerComidas(sumarDias(dia, -1));
  if (!ayer.length) return alert('El día anterior no tiene comidas registradas.');
  const t = Date.now();
  for (const [i, r] of ayer.entries()) await almacen.guardarComida({ ...r, id: `c-${t}-${i}`, fecha: dia, creado: t + i });
  pintar();
}

// ------------------------------------------------------------------ agregar alimentos
async function abrirHoja(comida) {
  if (!(await salud.asegurar())) return; // v2.62.0 permiso de datos de salud (LOPDP)
  comidaSel = comida; elegido = null; editando = null;
  $('nu-hoja-titulo').textContent = `Agregar a ${COMIDAS.find(([k]) => k === comida)[1].replace(/^\S+\s/, '')}`;
  $('nu-buscar').value = ''; $('nu-off').innerHTML = '';
  $('nu-paso-buscar').style.display = ''; $('nu-paso-cant').style.display = 'none';
  $('nu-hoja').style.display = 'flex';
  const hace30 = await almacen.leerComidas(sumarDias(fechaISO(new Date()), -30), fechaISO(new Date()));
  const vistos = new Map();
  hace30.sort((a, b) => b.creado - a.creado).forEach((r) => {
    const k = norm(r.nombre + '|' + (r.marca || ''));
    if (!vistos.has(k)) vistos.set(k, { nombre: r.nombre, marca: r.marca, ...r.base, porciones: r.porciones || [], fuente: r.fuente, codigo: r.codigo, ultimo: r.gramos });
  });
  recientes = [...vistos.values()].slice(0, 15);
  pintarResultados();
  setTimeout(() => $('nu-buscar').focus({ preventScroll: true }), 50);
}
function cerrarHoja() { $('nu-hoja').style.display = 'none'; cerrarCamara(); }

function pintarResultados() {
  const q = norm($('nu-buscar').value), pal = q.split(/\s+/).filter(Boolean);
  const pasa = (a) => pal.every((w) => norm(`${a.nombre} ${a.marca || ''} ${a.extra || ''}`).includes(w));
  const propios = leerLS('af_alimentos_propios', []);
  const item = (a, i, grupo) => `<button type="button" class="en-sel-item" data-g="${grupo}" data-i="${i}"><span>${a.fuente === 'off' ? '🏷️' : a.fuente === 'comunidad' ? '👥' : a.fuente === 'ia' ? '📸' : a.fuente === 'propio' ? '⭐' : '🥗'}</span>
    <span><b data-sin-traducir>${esc(a.nombre)}</b><small>${a.marca ? esc(a.marca) + ' · ' : ''}${fmt(a.kcal)} kcal · P ${fmt(a.p, 1)} · C ${fmt(a.c, 1)} · G ${fmt(a.g, 1)} por 100 g</small></span></button>`;
  const grupos = { r: recientes.filter(pasa), p: propios.filter(pasa), l: ALIMENTOS.filter(pasa) };
  $('nu-res').innerHTML = (grupos.r.length ? `<div class="en-sel-grupo">Recientes</div>${grupos.r.map((a, i) => item(a, i, 'r')).join('')}` : '')
    + (grupos.p.length ? `<div class="en-sel-grupo">Mis alimentos</div>${grupos.p.map((a, i) => item(a, i, 'p')).join('')}` : '')
    + (grupos.l.length ? `<div class="en-sel-grupo">Alimentos comunes</div>${grupos.l.map((a, i) => item(a, i, 'l')).join('')}` : '')
    + (q && !grupos.r.length && !grupos.p.length && !grupos.l.length ? '<p class="hint">No está en la lista local. Pulsa «Buscar en internet» para buscar productos con marca.</p>' : '');
  $('nu-res').querySelectorAll('.en-sel-item').forEach((b) => (b.onclick = () => elegir(grupos[b.dataset.g][+b.dataset.i])));
}

function offAAlimento(p) {
  const n = p.nutriments || {};
  let kcal = n['energy-kcal_100g'];
  if (kcal == null && n.energy_100g != null) kcal = n.energy_100g / 4.184;
  if (kcal == null || !Number.isFinite(+kcal)) return null;
  const sq = parseFloat(p.serving_quantity);
  return { nombre: (p.product_name_es || p.product_name || 'Producto sin nombre').trim(), marca: String(p.brands || '').split(',')[0].trim(),
    kcal: +kcal, p: +n.proteins_100g || 0, c: +n.carbohydrates_100g || 0, g: +n.fat_100g || 0,
    porciones: sq > 0 ? [[`1 porción${p.serving_size ? ` (${p.serving_size})` : ''}`, sq]] : [], fuente: 'off', codigo: p.code,
    ecuador: (p.countries_tags || []).includes('en:ecuador') };
}
// producto de la base de la comunidad FuerzaPro (servidor propio) -> alimento de la app
const deComunidad = (x) => ({ nombre: x.nombre, marca: x.marca || '', kcal: x.kcal, p: x.p || 0, c: x.c || 0, g: x.g || 0,
  porciones: x.porcion > 0 ? [['1 porción', x.porcion]] : [], fuente: 'comunidad', codigo: x.codigo });
async function comunidadGet(ruta) {
  const r = await fetch(ruta, { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
let ultimaBusqueda = 0;
async function buscarInternet() {
  const q = $('nu-buscar').value.trim();
  if (q.length < 2) return alert('Escribe qué alimento o producto buscas.');
  if (!navigator.onLine) return alert('Sin conexión: solo puedes usar la lista local y tus alimentos.');
  if (Date.now() - ultimaBusqueda < 4000) return; // Open Food Facts limita las busquedas seguidas
  ultimaBusqueda = Date.now();
  $('nu-off').innerHTML = '<p class="hint">Buscando en la comunidad FuerzaPro y en Open Food Facts…</p>';
  // las dos fuentes a la vez: si una falla, se muestra la otra
  const [com, off] = await Promise.allSettled([
    comunidadGet(`/api/alimentos?q=${encodeURIComponent(q)}`).then((j) => (j.alimentos || []).map(deComunidad)),
    fetch(`${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=30&fields=${CAMPOS}`)
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((j) => (j.products || []).map(offAAlimento).filter(Boolean).sort((a, b) => b.ecuador - a.ecuador)),
  ]);
  const lc = com.status === 'fulfilled' ? com.value : [], lo = off.status === 'fulfilled' ? off.value : [];
  const lista = [...lc, ...lo];
  const fila = (a, i) => `<button type="button" class="en-sel-item" data-i="${i}"><span>${a.fuente === 'comunidad' ? '👥' : '🏷️'}</span>
      <span><b data-sin-traducir>${esc(a.nombre)}</b><small>${a.marca ? esc(a.marca) + ' · ' : ''}${a.ecuador ? '🇪🇨 · ' : ''}${fmt(a.kcal)} kcal · P ${fmt(a.p, 1)} · C ${fmt(a.c, 1)} · G ${fmt(a.g, 1)} por 100 g</small></span></button>`;
  $('nu-off').innerHTML = (lc.length ? `<div class="en-sel-grupo">Comunidad FuerzaPro</div>${lc.map((a, i) => fila(a, i)).join('')}` : '')
    + (lo.length ? `<div class="en-sel-grupo">Open Food Facts</div>${lo.map((a, i) => fila(a, lc.length + i)).join('')}` : '')
    + (!lista.length ? (off.status === 'rejected' && com.status === 'rejected' ? '<p class="hint">No pude conectar. Revisa tu internet o inténtalo en un rato.</p>'
      : '<p class="hint">No encontré productos con ese nombre. Prueba otra palabra, escanea el código o créalo tú.</p>') : '');
  $('nu-off').querySelectorAll('.en-sel-item').forEach((b) => (b.onclick = () => elegir(lista[+b.dataset.i])));
}

// Orden de busqueda de un codigo: 1) mis alimentos (sin internet) 2) comunidad FuerzaPro 3) Open Food Facts 4) crearlo
async function buscarCodigo(codigo) {
  const mio = leerLS('af_alimentos_propios', []).find((x) => x.codigo === codigo);
  if (mio) { elegir(mio); return; }
  $('nu-off').innerHTML = `<p class="hint">Buscando el código ${esc(codigo)}…</p>`;
  let sinRed = 0;
  try {
    const j = await comunidadGet(`/api/alimentos/${encodeURIComponent(codigo)}`);
    if (j.alimento) { $('nu-off').innerHTML = ''; elegir(deComunidad(j.alimento)); return; }
  } catch (e) { sinRed++; }
  try {
    const r = await fetch(`${OFF}/api/v2/product/${encodeURIComponent(codigo)}.json?fields=${CAMPOS}`);
    const j = r.ok ? await r.json() : null;
    const a = j && j.status === 1 && j.product ? offAAlimento({ code: codigo, ...j.product }) : null;
    if (a) { $('nu-off').innerHTML = ''; elegir(a); return; }
  } catch (e) { sinRed++; }
  $('nu-off').innerHTML = '';
  if (sinRed === 2) { $('nu-off').innerHTML = '<p class="hint">No pude buscar el código: revisa tu internet. Igual puedes crearlo con la etiqueta.</p>'; }
  if (confirm(`El código ${codigo} todavía no está en ninguna base de datos. ¿Lo creas con los datos de la etiqueta?${nube.conectado() ? ' Quedará para toda la comunidad FuerzaPro.' : ''}`)) formularioPropio(codigo);
}

// ------------------------------------------------------------------ escaner de codigo de barras
async function escanear() {
  if (!('BarcodeDetector' in window)) {
    const c = prompt('Tu navegador no puede leer códigos con la cámara. Escribe el número del código de barras:');
    if (c && /^\d{6,14}$/.test(c.trim())) buscarCodigo(c.trim());
    return;
  }
  let det;
  try { det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); } catch (e) { det = new window.BarcodeDetector(); }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
    camara = { stream, activo: true };
    const v = $('nu-video'); v.srcObject = stream; await v.play().catch(() => {});
    $('nu-scan').style.display = 'flex';
    const bucle = async () => {
      if (!camara || !camara.activo) return;
      try {
        const cods = await det.detect(v);
        if (cods.length && /^\d{6,14}$/.test(cods[0].rawValue)) {
          const c = cods[0].rawValue; cerrarCamara();
          if (navigator.vibrate) navigator.vibrate(60);
          buscarCodigo(c); return;
        }
      } catch (e) { /* cuadro sin leer */ }
      setTimeout(bucle, 250);
    };
    bucle();
  } catch (e) {
    alert(e.name === 'NotAllowedError' ? 'Necesito permiso para usar la cámara.' : 'No pude abrir la cámara.');
  }
}
function cerrarCamara() {
  if (camara) { camara.activo = false; camara.stream.getTracks().forEach((t) => t.stop()); camara = null; }
  $('nu-scan').style.display = 'none';
}

// ------------------------------------------------------------------ foto del plato (IA: Claude Haiku en el servidor)
// La foto se reduce en el telefono (~768 px) para que llegue rapido y cueste poco. La IA reconoce los alimentos y
// propone gramos y macros; el usuario ajusta los gramos (la porcion es lo que mas falla en una foto). (v2.22.0)
async function reducirFoto(archivo, lado = 768) {
  const bmp = await createImageBitmap(archivo), k = Math.min(1, lado / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75).split(',')[1];
}
// v2.64.0 si falla o no reconoce nada: «Intentar de nuevo» (misma foto) u «Otra foto»; sin resultado no se cobra
const esLimite = (m) => /límite|Ya usaste|aceptar|Inicia sesión|disponible muy pronto/.test(m || '');
function reintentoIA(caja, texto, gratis, deNuevo, otra) {
  caja.innerHTML = `<p class="hint">${esc(texto)}</p>${gratis ? '<p class="nu-ia-gratis">✅ No se descontó tu crédito.</p>' : ''}
    <div class="en-det-botones"><button type="button" class="btn-sec en-terminar" data-ia="otra">🔄 Intentar de nuevo</button>${otra ? `<button type="button" class="btn-sec" data-ia="cambiar">${otra[0]}</button>` : ''}</div>`;
  caja.querySelector('[data-ia="otra"]').onclick = deNuevo;
  if (otra) caja.querySelector('[data-ia="cambiar"]').onclick = otra[1];
}
async function fotoPlato(archivo) {
  $('nu-off').innerHTML = '<p class="hint">📸 Analizando tu plato con IA… (unos segundos)</p>';
  let r;
  let img;
  const otraFoto = ['📷 Otra foto', () => $('nu-plato-in').click()];
  try { img = await reducirFoto(archivo); r = await nube.api('POST', '/api/ia/plato', { imagen: img }); }
  catch (e) { const m = e.message || String(e); if (esLimite(m)) $('nu-off').innerHTML = `<p class="hint">${esc(m)}</p>`; else reintentoIA($('nu-off'), m, true, () => fotoPlato(archivo), otraFoto); return; }
  $('nu-off').innerHTML = '';
  if (!r.alimentos.length) { reintentoIA($('nu-off'), `${r.nota || 'No reconocí alimentos en la foto.'} Prueba con otra foto, desde arriba y con buena luz.`, r.cobrado === false, () => fotoPlato(archivo), otraFoto); return; }
  r._ap = { origen: 'foto', ia: r.alimentos.filter((a) => a.gramos > 0).map((a) => ({ nombre: a.nombre, gramos: a.gramos })), corr: [] }; // v2.78.0 aprender de las correcciones
  listaIA(r, '📸 Tu plato', `Te quedan ${r.quedan} fotos hoy.`, null, null, 'data:image/jpeg;base64,' + img, { gratis: !!r.vale, vale: r.vale });
}

// comida escrita: "arroz con menestra, carne asada y un jugo de mora" -> lista editable igual que la foto (v2.23.0)
function comidaEscrita(previo = '') {
  $('nu-paso-buscar').style.display = 'none'; $('nu-paso-cant').style.display = '';
  $('nu-cant').innerHTML = `<h3 class="en-det-titulo">✍️ ¿Qué comiste?</h3>
    <p class="hint" style="margin-top:2px">Escríbelo como se lo contarías a alguien, con cantidades si las sabes. Ej.: «2 huevos revueltos, un bolón de verde con queso y café con leche».</p>
    <textarea id="nu-texto-in" class="nu-texto-in" maxlength="400">${esc(previo)}</textarea><p class="hint" id="nu-texto-txt" style="margin:4px 0 0"></p>
    <div class="en-det-botones"><button type="button" class="btn-sec" id="nu-volver">‹ Volver</button><button type="button" class="btn-sec en-terminar" id="nu-texto-ok">Calcular</button></div>`;
  $('nu-volver').onclick = () => { $('nu-paso-buscar').style.display = ''; $('nu-paso-cant').style.display = 'none'; };
  $('nu-texto-in').focus();
  $('nu-texto-ok').onclick = async () => {
    const t = $('nu-texto-in').value.trim();
    if (t.length < 3) return alert('Escribe qué comiste.');
    $('nu-texto-ok').disabled = true; $('nu-texto-txt').textContent = '🤖 Calculando… (unos segundos)';
    let r;
    try { r = await nube.api('POST', '/api/ia/texto', { texto: t }); }
    catch (e) { $('nu-texto-ok').disabled = false; $('nu-texto-ok').textContent = esLimite(e.message) ? 'Calcular' : '🔄 Intentar de nuevo'; $('nu-texto-txt').textContent = (e.message || String(e)) + (esLimite(e.message) ? '' : ' No se descontó tu crédito.'); return; }
    if (!r.alimentos.length) { $('nu-texto-ok').disabled = false; $('nu-texto-txt').textContent = (r.nota || 'No entendí qué comiste.') + ' Prueba escribiéndolo de otra forma.' + (r.cobrado === false ? ' ✅ No se descontó tu crédito.' : ''); return; }
    r._ap = { origen: 'texto', ia: r.alimentos.filter((a) => a.gramos > 0).map((a) => ({ nombre: a.nombre, gramos: a.gramos })), corr: [t] };
    listaIA(r, '✍️ Lo que comiste', `Te quedan ${r.quedan} consultas escritas hoy.`, () => comidaEscrita(t), null, null, { gratis: !!r.vale, vale: r.vale });
  };
}

// lista editable de alimentos que propone la IA (foto o texto): el usuario ajusta gramos y desmarca lo que no comio
function listaIA(r, titulo, pie, volver = null, intro = null, foto = null, corr = null) {
  const items = r.alimentos.map((a) => ({ ...a, base: { kcal: a.kcal / a.gramos * 100, p: a.p / a.gramos * 100, c: a.c / a.gramos * 100, g: a.g / a.gramos * 100 }, usar: true }));
  $('nu-paso-buscar').style.display = 'none'; $('nu-paso-cant').style.display = '';
  const CONF = { alta: '🟢', media: '🟡', baja: '🔴' };
  $('nu-cant').innerHTML = `<h3 class="en-det-titulo">${titulo}</h3>
    <p class="hint" style="margin-top:2px">${intro || `Estimación de la IA: reconoce bien los alimentos, pero en las porciones puede equivocarse bastante (±40 %). <b>Ajusta los gramos</b> (mejor si pesas) y desmarca lo que no comiste.${r.nota ? ' ' + esc(r.nota) : ''}`}</p>
    <div class="nu-plato">${items.map((a, i) => `<label class="nu-plato-fila"><input type="checkbox" data-i="${i}" checked>
      <span><b data-sin-traducir>${esc(a.nombre)}</b> <small title="confianza de la IA en la porción">${CONF[a.confianza] || ''}</small><small id="nu-pl-k${i}"></small></span>
      <input type="number" inputmode="decimal" min="0" step="any" value="${Math.round(a.gramos)}" data-g="${i}"><span class="nu-plato-u">g</span></label>`).join('')}</div>
    <div id="nu-prev" class="nu-prev"></div>
    <details class="m3" id="nu-3d"${foto ? ' open' : ''}><summary>🧊 Tus macros en 3D <span class="v3d-exp">Experimental</span></summary><div id="nu-3d-caja"></div></details>
    <p class="hint" style="margin:0">${intro ? '' : '🟢🟡🔴 = qué tan segura está la IA de la porción. '}${pie} <a href="fuentes.html#alimentos" target="_blank" rel="noopener">📚 Fuentes</a></p>
    ${corr ? `<div class="nu-corr"><b>✏️ ¿Algo está mal? Corrígelo</b>
      <textarea id="nu-corr-txt" maxlength="300" placeholder="Ej.: eran 2 huevos, sin aceite"></textarea><p class="hint" id="nu-corr-msg" style="margin:4px 0 0"></p>
      <button type="button" class="btn-sec en-terminar" id="nu-corr-ok" style="width:100%">Corregir${corr.gratis ? ' · gratis' : ''}</button>
      <p class="hint" style="margin:6px 0 0">${corr.gratis ? 'La primera corrección es gratis; las siguientes usan 1 crédito.' : 'Esta corrección usa 1 crédito.'}</p></div>` : ''}
    <div class="en-det-botones"><button type="button" class="btn-sec" id="nu-volver">‹ Volver</button><button type="button" class="btn-sec en-terminar" id="nu-ok">Agregar</button></div>`;
  if (corr) $('nu-corr-ok').onclick = async () => { // v2.64.0 la IA corrige su resultado con lo que escribe la persona
    total(); // lee los gramos y lo marcado justo ahora
    const t = $('nu-corr-txt').value.trim(); if (t.length < 3) return alert('Escribe qué está mal. Ej.: «eran 2 huevos».');
    if (!items.some((a) => a.usar && a.gramos > 0)) return alert('Marca al menos un alimento para corregir.');
    const b = $('nu-corr-ok'); b.disabled = true; $('nu-corr-msg').textContent = '🤖 Corrigiendo… (unos segundos)';
    let r2;
    try { r2 = await nube.api('POST', '/api/ia/corregir', { alimentos: items.filter((a) => a.usar && a.gramos > 0).map((a) => ({ ...a, kcal: a.base.kcal * a.gramos / 100, p: a.base.p * a.gramos / 100, c: a.base.c * a.gramos / 100, g: a.base.g * a.gramos / 100 })), correccion: t, vale: corr.gratis ? corr.vale : null }); }
    catch (e) { b.disabled = false; $('nu-corr-msg').textContent = (e.message || String(e)) + (esLimite(e.message) ? '' : ' No se descontó tu crédito.'); return; }
    if (!r2.alimentos.length) { b.disabled = false; $('nu-corr-msg').textContent = 'No entendí la corrección. Escríbela de otra forma. ✅ No se descontó tu crédito.'; return; }
    listaIA({ ...r2, nota: '', _ap: r._ap ? { ...r._ap, corr: [...r._ap.corr, t] } : null }, titulo, r2.gratis ? 'Corrección gratis.' : r2.quedan != null ? `Te quedan ${r2.quedan} correcciones o créditos.` : '', volver, null, foto, { gratis: false, vale: null });
  };
  const total = () => {
    let t = { kcal: 0, p: 0, c: 0, g: 0 }, n = 0;
    items.forEach((a, i) => {
      a.gramos = parseFloat(($(`nu-cant`).querySelector(`[data-g="${i}"]`).value || '0').replace(',', '.')) || 0;
      a.usar = $(`nu-cant`).querySelector(`[data-i="${i}"]`).checked;
      $(`nu-pl-k${i}`).textContent = ` · ${fmt(a.base.kcal * a.gramos / 100)} kcal`;
      if (a.usar && a.gramos > 0) { n++; for (const k in t) t[k] += a.base[k] * a.gramos / 100; }
    });
    $('nu-prev').innerHTML = `<div><b>${fmt(t.kcal)}</b><small>kcal</small></div><div><b>${fmt(t.p, 1)}</b><small>proteína</small></div><div><b>${fmt(t.c, 1)}</b><small>carbos</small></div><div><b>${fmt(t.g, 1)}</b><small>grasa</small></div>`;
    $('nu-ok').textContent = n ? `Agregar ${n} alimento${n > 1 ? 's' : ''}` : 'Agregar';
    $('nu-ok').disabled = !n;
  };
  $('nu-cant').querySelectorAll('input').forEach((x) => (x.oninput = x.onchange = total)); total();
  macros3d.montar($('nu-3d-caja'), items, foto); // v2.54.0 vista 3D de los macros (lee los gramos que se van ajustando)
  $('nu-volver').onclick = volver || (() => { $('nu-paso-buscar').style.display = ''; $('nu-paso-cant').style.display = 'none'; });
  $('nu-ok').onclick = async () => {
    if (r._ap) { // v2.78.0 si la persona cambió algo (gramos, alimentos o corrección), se guarda para mejorar la IA (sin la foto)
      const fin = items.filter((a) => a.usar && a.gramos > 0).map((a) => ({ nombre: a.nombre, gramos: Math.round(a.gramos) }));
      const igual = r._ap.corr.length <= (r._ap.origen === 'texto' ? 1 : 0) && fin.length === r._ap.ia.length && fin.every((a, i) => a.nombre === r._ap.ia[i].nombre && Math.abs(a.gramos - r._ap.ia[i].gramos) < 1);
      if (!igual && nube.conectado()) nube.api('POST', '/api/ia/aprender', { origen: r._ap.origen, ia: r._ap.ia, final: fin, correcciones: r._ap.corr }).catch(() => {});
    }
    let k = 0;
    for (const a of items) {
      if (!a.usar || !(a.gramos > 0)) continue;
      await almacen.guardarComida({ id: `c-${Date.now()}-${k++}`, fecha: dia, comida: comidaSel, creado: Date.now(), nombre: a.nombre, marca: '', gramos: a.gramos,
        base: a.base, porciones: [], fuente: 'ia', codigo: null });
    }
    cerrarHoja(); pintar();
  };
}

// ------------------------------------------------------------------ cantidad
function elegir(a, gramos = null) {
  elegido = a;
  $('nu-paso-buscar').style.display = 'none'; $('nu-paso-cant').style.display = '';
  const g0 = gramos ?? a.ultimo ?? (a.porciones && a.porciones[0] ? a.porciones[0][1] : 100);
  $('nu-cant').innerHTML = `<h3 class="en-det-titulo">${esc(a.nombre)}</h3><p class="hint" style="margin-top:2px">${a.marca ? esc(a.marca) + ' · ' : ''}${fmt(a.kcal)} kcal por 100 g${a.fuente === 'off' ? ' · datos de Open Food Facts' : a.fuente === 'comunidad' ? ' · datos de la comunidad FuerzaPro' : ''}${a.fuente === 'comunidad' && a.codigo ? ' · <button type="button" class="btn-link" id="nu-reportar">⚠️ ¿Datos incorrectos?</button>' : ''}</p>
    <div class="nu-cant-fila"><input id="nu-g" type="number" inputmode="decimal" min="0" step="any" value="${g0}"><span>gramos</span></div>
    <div class="chips">${(a.porciones || []).map(([n, g]) => `<button type="button" class="chip" data-g="${g}">${esc(n)} · ${fmt(g)} g</button>`).join('')}<button type="button" class="chip" data-g="100">100 g</button></div>
    <div id="nu-prev" class="nu-prev"></div>
    <div class="en-det-botones">${editando ? '<button type="button" class="btn-sec peligro" id="nu-borrar">Borrar</button>' : '<button type="button" class="btn-sec" id="nu-volver">‹ Volver</button>'}
      <button type="button" class="btn-sec en-terminar" id="nu-ok">${editando ? 'Guardar' : 'Agregar'}</button></div>`;
  const prev = () => {
    const g = parseFloat(($('nu-g').value || '0').replace(',', '.')) || 0, f = g / 100;
    $('nu-prev').innerHTML = `<div><b>${fmt(a.kcal * f)}</b><small>kcal</small></div><div><b>${fmt(a.p * f, 1)}</b><small>proteína</small></div><div><b>${fmt(a.c * f, 1)}</b><small>carbos</small></div><div><b>${fmt(a.g * f, 1)}</b><small>grasa</small></div>`;
  };
  $('nu-g').oninput = prev; prev();
  if ($('nu-reportar')) $('nu-reportar').onclick = async () => {
    if (!nube.conectado()) return alert('Inicia sesión (Perfil → Cuenta) para reportar un producto.');
    if (!confirm('¿Los datos no coinciden con la etiqueta? Con 3 reportes de personas distintas el producto se oculta para todos y se puede volver a crear.')) return;
    try { const r = await nube.api('POST', `/api/alimentos/${encodeURIComponent(a.codigo)}/reportar`); alert(r.oculto ? 'Gracias. El producto quedó oculto: escanéalo otra vez para crearlo con los datos correctos.' : 'Gracias por avisar.'); }
    catch (e) { alert('No pude enviar el reporte: ' + (e.message || e)); }
  };
  $('nu-cant').querySelectorAll('.chip').forEach((b) => (b.onclick = () => { $('nu-g').value = b.dataset.g; prev(); }));
  if ($('nu-volver')) $('nu-volver').onclick = () => { $('nu-paso-buscar').style.display = ''; $('nu-paso-cant').style.display = 'none'; };
  if ($('nu-borrar')) $('nu-borrar').onclick = async () => { await almacen.borrarComida(editando.id); cerrarHoja(); pintar(); };
  $('nu-ok').onclick = async () => {
    const g = parseFloat(($('nu-g').value || '').replace(',', '.'));
    if (!(g > 0)) return alert('Escribe la cantidad en gramos.');
    const reg = editando ? { ...editando, gramos: g } : { id: `c-${Date.now()}`, fecha: dia, comida: comidaSel, creado: Date.now(), nombre: a.nombre, marca: a.marca || '',
      gramos: g, base: { kcal: a.kcal, p: a.p, c: a.c, g: a.g }, porciones: a.porciones || [], fuente: a.fuente, codigo: a.codigo || null };
    await almacen.guardarComida(reg);
    cerrarHoja(); pintar();
  };
}
function editar(r) {
  editando = r; comidaSel = r.comida;
  $('nu-hoja-titulo').textContent = 'Editar';
  $('nu-hoja').style.display = 'flex';
  elegir({ nombre: r.nombre, marca: r.marca, ...r.base, porciones: r.porciones, fuente: r.fuente }, r.gramos);
}

// alimento propio (o producto que no esta en Open Food Facts)
function formularioPropio(codigo = null) {
  $('nu-paso-buscar').style.display = 'none'; $('nu-paso-cant').style.display = '';
  $('nu-cant').innerHTML = `<h3 class="en-det-titulo">⭐ Nuevo alimento</h3><p class="hint" style="margin-top:2px">Copia los datos de la tabla nutricional de la etiqueta${codigo ? ` (código ${esc(codigo)})` : ''}.</p>
    <button type="button" class="btn-sec" id="pa-foto" style="width:100%;margin-top:8px">📷 Leer la tabla de la etiqueta con la cámara</button>
    <input type="file" id="pa-foto-in" accept="image/*" capture="environment" hidden>
    <p class="hint" id="pa-foto-txt" style="margin:4px 0 0"></p>
    <button type="button" class="btn-sec" id="pa-ia" style="width:100%;margin-top:6px" hidden>🤖 Leerla con IA (más preciso)</button>
    <details id="pa-foto-det" class="nu-ocr" hidden><summary>Ver lo que leyó la cámara</summary><pre id="pa-foto-ocr"></pre></details>
    <div class="form-grid" style="margin-top:8px">
      <div class="form-group full"><label for="pa-nombre">Nombre</label><input id="pa-nombre" maxlength="60" value="${esc($('nu-buscar').value.trim())}"></div>
      <div class="form-group full"><label for="pa-marca">Marca (opcional)</label><input id="pa-marca" maxlength="40" placeholder="ej.: Toni, Pronaca, La Favorita"></div>
      <div class="form-group"><label for="pa-base">Los datos son por</label><select id="pa-base"><option value="100">100 g</option><option value="porcion">porción</option></select></div>
      <div class="form-group"><label for="pa-porcion">Porción (g)</label><input id="pa-porcion" type="number" inputmode="decimal" placeholder="ej.: 30"></div>
      <div class="form-group"><label for="pa-kcal">Calorías (kcal)</label><input id="pa-kcal" type="number" inputmode="decimal"></div>
      <div class="form-group"><label for="pa-p">Proteína (g)</label><input id="pa-p" type="number" inputmode="decimal"></div>
      <div class="form-group"><label for="pa-c">Carbohidratos (g)</label><input id="pa-c" type="number" inputmode="decimal"></div>
      <div class="form-group"><label for="pa-g">Grasa (g)</label><input id="pa-g" type="number" inputmode="decimal"></div>
    </div>
    ${codigo ? (nube.conectado() ? `<label class="nu-compartir"><input type="checkbox" id="pa-compartir" checked> Compartir con la comunidad FuerzaPro: quien escanee este código lo encontrará (solo se comparten el producto y sus datos, no tu nombre).</label>`
      : '<p class="hint">Si inicias sesión (Perfil → Cuenta), los productos que crees con código se comparten con la comunidad y todos los encuentran al escanear.</p>') : ''}
    <div class="en-det-botones"><button type="button" class="btn-sec" id="nu-volver">‹ Volver</button><button type="button" class="btn-sec en-terminar" id="pa-ok">Guardar y usar</button></div>`;
  $('nu-volver').onclick = () => { $('nu-paso-buscar').style.display = ''; $('nu-paso-cant').style.display = 'none'; };
  // foto de la tabla nutricional -> numeros (OCR en el telefono). El usuario revisa antes de guardar.
  $('pa-foto').onclick = () => $('pa-foto-in').click();
  $('pa-foto-in').onchange = async () => {
    const f = $('pa-foto-in').files[0]; $('pa-foto-in').value = ''; if (!f) return;
    const b = $('pa-foto'), txt = $('pa-foto-txt'); b.disabled = true;
    const ETAPAS = { 'segunda lectura': 'Segunda lectura para completar', 'loading tesseract core': 'Preparando el lector', 'initializing tesseract': 'Preparando el lector', 'loading language traineddata': 'Cargando español', 'initializing api': 'Preparando el lector', 'recognizing text': 'Leyendo la etiqueta' };
    txt.textContent = 'Preparando el lector (la primera vez descarga ~10 MB)…';
    try {
      const { leerEtiqueta } = await import('./etiqueta.js');
      const r = await leerEtiqueta(f, (et, p) => { txt.textContent = `${ETAPAS[et] || 'Leyendo'}… ${Math.round(p * 100)} %`; });
      const calc = r.calculados || [];
      $('pa-foto-ocr').textContent = (r.texto || '').trim(); $('pa-foto-det').hidden = !r.texto; // para revisar (y mandar captura si algo sale mal)
      const poner = (id, v, k) => { if (v != null) { $(id).value = String(v); $(id).classList.add(calc.includes(k) ? 'nu-calculado' : 'nu-leido'); } };
      poner('pa-kcal', r.kcal, 'kcal'); poner('pa-p', r.p, 'p'); poner('pa-c', r.c, 'c'); poner('pa-g', r.g, 'g'); poner('pa-porcion', r.porcion, 'porcion');
      $('pa-base').value = r.por100 || !r.porcion ? '100' : 'porcion';
      const n = ['kcal', 'p', 'c', 'g'].filter((k) => r[k] != null && !calc.includes(k)).length, nc = calc.filter((k) => k !== 'porcion').length;
      const NOM = { kcal: 'las calorías', p: 'la proteína', c: 'los carbohidratos', g: 'la grasa' };
      txt.textContent = n ? `Leí ${n} de 4 datos (en violeta)${nc ? ` y calculé ${calc.map((k) => NOM[k]).join(' y ')} con los demás (en amarillo)` : ''}. Revísalos con la etiqueta antes de guardar: la lectura automática puede equivocarse.${n + nc < 4 ? ' Escribe los que falten.' : ''}`
        : 'No pude leer los números. Toma la foto de cerca, solo la tabla, derecha y con buena luz; o escríbelos a mano.';
      // si la lectura del telefono quedo incompleta, se ofrece leer la misma foto con IA en el servidor
      if (n < 4 && nube.conectado()) { fotoEt = f; $('pa-ia').hidden = false; txt.textContent += ' O toca «Leerla con IA».'; }
    } catch (e) {
      txt.textContent = 'No pude leer la etiqueta: ' + (e.message || e) + ' Escribe los datos a mano.';
      if (nube.conectado()) { fotoEt = f; $('pa-ia').hidden = false; }
    } finally { b.disabled = false; }
  };
  let fotoEt = null;
  $('pa-ia').onclick = async () => {
    if (!fotoEt) return;
    const b = $('pa-ia'), txt = $('pa-foto-txt'); b.disabled = true; txt.textContent = '🤖 Leyendo la tabla con IA… (unos segundos)';
    try {
      const r = await nube.api('POST', '/api/ia/etiqueta', { imagen: await reducirFoto(fotoEt, 1280) });
      if (r.kcal == null) { txt.textContent = (r.nota || 'La IA no encontró la tabla nutricional.') + ' Toma otra foto solo de la tabla o escribe los datos.' + (r.cobrado === false ? ' ✅ No se descontó tu crédito.' : ''); b.disabled = false; return; }
      const poner = (id, v) => { if (v != null) { $(id).value = String(v); $(id).classList.remove('nu-leido', 'nu-calculado'); $(id).classList.add('nu-ia'); } };
      poner('pa-kcal', r.kcal); poner('pa-p', r.p); poner('pa-c', r.c); poner('pa-g', r.g); poner('pa-porcion', r.porcion);
      $('pa-base').value = r.por100 || !r.porcion ? '100' : 'porcion';
      if (r.nombre && !$('pa-nombre').value.trim()) $('pa-nombre').value = r.nombre;
      if (r.marca && !$('pa-marca').value.trim()) $('pa-marca').value = r.marca;
      txt.textContent = `La IA leyó la tabla (en celeste). Revisa que coincida con la etiqueta antes de guardar. Te quedan ${r.quedan} lecturas con IA hoy.`;
      b.hidden = true;
    } catch (e) { txt.textContent = (e.message || String(e)) + (esLimite(e.message) ? '' : ' No se descontó tu crédito: toca de nuevo para reintentar.'); b.disabled = false; }
  };
  $('pa-ok').onclick = async () => {
    const v = (id) => parseFloat(($(id).value || '0').replace(',', '.')) || 0;
    const nombre = $('pa-nombre').value.trim(), porcion = v('pa-porcion'), porPorcion = $('pa-base').value === 'porcion';
    if (!nombre) return alert('Ponle un nombre.');
    if (!(v('pa-kcal') > 0)) return alert('Escribe las calorías.');
    if (porPorcion && !(porcion > 0)) return alert('Escribe cuántos gramos tiene la porción.');
    const f = porPorcion ? 100 / porcion : 1;
    const marca = $('pa-marca').value.trim();
    const a = { nombre, marca, kcal: v('pa-kcal') * f, p: v('pa-p') * f, c: v('pa-c') * f, g: v('pa-g') * f,
      porciones: porcion > 0 ? [['1 porción', porcion]] : [], fuente: 'propio', codigo };
    const r1 = (x) => Math.round(x * 10) / 10;
    if ($('pa-compartir') && $('pa-compartir').checked) {
      $('pa-ok').disabled = true;
      try {
        await nube.api('POST', '/api/alimentos', { codigo, nombre, marca, kcal: r1(a.kcal), p: r1(a.p), c: r1(a.c), g: r1(a.g), porcion: porcion > 0 ? porcion : null });
      } catch (e) {
        $('pa-ok').disabled = false;
        // datos que no cuadran (p. ej. por porcion marcada como 100 g): se avisa para corregir antes de guardar
        if (!confirm(`${e.message || e}\n\n¿Guardarlo igual, solo en tu teléfono?`)) return;
      }
    }
    guardarLS('af_alimentos_propios', [a, ...leerLS('af_alimentos_propios', []).filter((x) => norm(x.nombre) !== norm(nombre) && (!codigo || x.codigo !== codigo))].slice(0, 200));
    elegir(a);
  };
}

// ------------------------------------------------------------------ metas
// v2.62.0 las metas usan sexo, edad y peso: primero el permiso de datos de salud
async function abrirMetas() { if (await salud.asegurar()) abrirMetasYa(); }
function abrirMetasYa() {
  const m = metas || {}, perfil = leerLS('af_nutri_perfil', {});
  const pc = perfil.peso || parseFloat(localStorage.getItem('af_pc')) || '', alt = perfil.altura || Math.round((parseFloat(localStorage.getItem('af_altura')) || 0) * 100) || '';
  $('nu-hoja-titulo').textContent = '🎯 Metas diarias';
  $('nu-paso-buscar').style.display = 'none'; $('nu-paso-cant').style.display = '';
  $('nu-hoja').style.display = 'flex';
  $('nu-cant').innerHTML = `<p class="hint" style="margin-top:0">Calcula una meta orientativa con tus datos o escribe la tuya (por ejemplo, la de tu nutricionista).</p>
    <div class="form-grid">
      <div class="form-group"><label for="mt-sexo">Sexo</label><select id="mt-sexo"><option value="h">Hombre</option><option value="m"${perfil.sexo === 'm' ? ' selected' : ''}>Mujer</option></select></div>
      <div class="form-group"><label for="mt-edad">Edad</label><input id="mt-edad" type="number" inputmode="numeric" value="${esc(perfil.edad || '')}"></div>
      <div class="form-group"><label for="mt-peso">Peso (kg)</label><input id="mt-peso" type="number" inputmode="decimal" value="${esc(pc)}"></div>
      <div class="form-group"><label for="mt-alt">Estatura (cm)</label><input id="mt-alt" type="number" inputmode="numeric" value="${esc(alt)}"></div>
      <div class="form-group"><label for="mt-act">Actividad</label><select id="mt-act">
        ${[['1.375', 'Entreno 1–3 días'], ['1.55', 'Entreno 3–5 días'], ['1.725', 'Entreno 6–7 días o trabajo físico']].map(([v, t]) => `<option value="${v}"${+(perfil.actividad || 1.55) === +v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="form-group" style="grid-column:span 2"><label for="mt-obj">Objetivo</label><select id="mt-obj">
        ${Object.entries(OBJETIVOS).map(([k, t]) => `<option value="${k}"${(perfil.objetivo || 'mantener') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="form-group" id="mt-ritmo-g"><label for="mt-ritmo">Ritmo</label><select id="mt-ritmo">
        <option value="suave"${perfil.ritmo === 'suave' ? ' selected' : ''}>Suave</option><option value="normal"${perfil.ritmo !== 'suave' ? ' selected' : ''}>Moderado</option></select></div>
      <div class="form-group"><label for="mt-meta">Peso meta (kg, opcional)</label><input id="mt-meta" type="number" inputmode="decimal" value="${esc(perfil.pesoMeta || '')}"></div>
      <div class="form-group" style="grid-column:span 2"><label for="mt-salud">Situación especial</label><select id="mt-salud">
        <option value="">Ninguna</option><option value="emb"${perfil.salud === 'emb' ? ' selected' : ''}>Embarazo o lactancia</option><option value="enf"${perfil.salud === 'enf' ? ' selected' : ''}>Enfermedad o medicación que afecta la dieta</option></select></div>
    </div>
    <button type="button" class="btn-sec" id="mt-calc" style="width:100%;margin:6px 0 12px">🧮 Calcular sugerencia</button>
    <div class="form-grid">
      <div class="form-group"><label for="mt-kcal">Calorías (kcal)</label><input id="mt-kcal" type="number" inputmode="numeric" value="${m.kcal || ''}"></div>
      <div class="form-group"><label for="mt-p">Proteína (g)</label><input id="mt-p" type="number" inputmode="numeric" value="${m.p || ''}"></div>
      <div class="form-group"><label for="mt-c">Carbohidratos (g)</label><input id="mt-c" type="number" inputmode="numeric" value="${m.c || ''}"></div>
      <div class="form-group"><label for="mt-g">Grasa (g)</label><input id="mt-g" type="number" inputmode="numeric" value="${m.g || ''}"></div>
    </div>
    <p class="hint" id="mt-nota">Fórmula Mifflin-St Jeor × actividad. Proteína 1,8–2,2 g por kg, grasa ~0,9 g por kg y el resto carbohidratos. Es una estimación: ajústala según cómo cambie tu peso en 2–3 semanas. <a href="fuentes.html#nutricion" target="_blank" rel="noopener">📚 Fuentes</a></p>
    <p class="hint">Orientativo: no reemplaza a un nutricionista o médico.</p>
    <div class="en-det-botones"><button type="button" class="btn-sec" id="mt-cancelar">Cancelar</button><button type="button" class="btn-sec en-terminar" id="mt-ok">Guardar metas</button></div>`;
  // v2.44.0 objetivo con ritmo, peso meta y límites seguros (js/objetivos.js)
  const verRitmo = () => { $('mt-ritmo-g').style.display = ['perder', 'ganar'].includes($('mt-obj').value) ? '' : 'none'; };
  $('mt-obj').onchange = verRitmo; verRitmo();
  const datosObj = () => ({ objetivo: $('mt-obj').value, ritmo: $('mt-ritmo').value, pesoMeta: parseFloat($('mt-meta').value) || null, salud: $('mt-salud').value || undefined });
  $('mt-calc').onclick = () => {
    const sexo = $('mt-sexo').value, edad = +$('mt-edad').value, peso = +$('mt-peso').value, alt = +$('mt-alt').value;
    if (!(edad > 0 && peso > 30 && alt > 120)) return alert('Completa edad, peso y estatura.');
    guardarLS('af_nutri_perfil', { ...leerLS('af_nutri_perfil', {}), salud: $('mt-salud').value || undefined });
    if ($('mt-salud').value) {
      $('mt-nota').innerHTML = `<b>${$('mt-salud').value === 'emb' ? 'En embarazo o lactancia' : 'Con una enfermedad o medicación que afecta la dieta'} no calculamos metas automáticas.</b> Pide tus metas a tu médico o nutricionista y escríbelas en las casillas de metas: la app te ayuda a seguirlas.`;
      ['mt-kcal', 'mt-p', 'mt-c', 'mt-g'].forEach((id) => { $(id).value = ''; });
      return;
    }
    const o = datosObj(), r = calcularPlan({ sexo, edad, peso, altura: alt, actividad: +$('mt-act').value, ...o });
    if (r.bloqueado) { $('mt-nota').innerHTML = `<b>${r.bloqueado}</b>`; ['mt-kcal', 'mt-p', 'mt-c', 'mt-g'].forEach((id) => { $(id).value = ''; }); return; }
    guardarLS('af_nutri_perfil', { ...leerLS('af_nutri_perfil', {}), sexo, edad, peso, altura: alt, ...o, actividad: +$('mt-act').value, cambioMes: r.cambioMes });
    $('mt-kcal').value = r.kcal; $('mt-p').value = r.p; $('mt-c').value = r.c; $('mt-g').value = r.g;
    const sem = r.cambioSemana, txtSem = Math.abs(sem) < 0.05 ? 'tu peso se mantiene' : `${sem > 0 ? 'subirías' : 'bajarías'} unos ${fmt(Math.abs(sem), 2)} kg por semana`;
    $('mt-nota').innerHTML = `<b>Meta diaria:</b> ${fmt(r.kcal)} kcal · proteína ${fmt(r.p)} g.<br><b>Meta del mes:</b> ${Math.abs(r.cambioMes) < 0.2 ? 'mantener tu peso' : `${r.cambioMes > 0 ? 'subir' : 'bajar'} unos ${fmt(Math.abs(r.cambioMes), 1)} kg en 30 días`}.<br>Mantenimiento estimado: <b>${fmt(r.mant)} kcal</b>. Con <b>${fmt(r.kcal)} kcal</b> ${txtSem}`
      + (r.semanas ? ` y llegarías a ${fmt(o.pesoMeta, 1)} kg en <b>unas ${r.semanas} semanas</b>` : '') + '.'
      + (o.objetivo === 'fuerza' ? ' Para fuerza: come un poco por encima de tu mantenimiento, con buena proteína y carbohidratos alrededor del entreno.' : '')
      + r.avisos.map((t) => `<br>⚠️ ${esc(t)}`).join('') + '<br>Es una estimación: ajústala según cómo cambie tu peso en 2–3 semanas. <a href="fuentes.html#nutricion" target="_blank" rel="noopener">📚 Fuentes</a>';
  };
  $('mt-cancelar').onclick = cerrarHoja;
  $('mt-ok').onclick = () => {
    const v = (id) => Math.round(+$(id).value || 0);
    if (!(v('mt-kcal') > 500)) return alert('Escribe tu meta de calorías (o pulsa Calcular).');
    metas = { kcal: v('mt-kcal'), p: v('mt-p'), c: v('mt-c'), g: v('mt-g') };
    guardarLS('af_nutri_metas', metas);
    guardarLS('af_nutri_perfil', { ...leerLS('af_nutri_perfil', {}), ...datosObj() });
    cerrarHoja(); pintar();
  };
}


// ================================================================== NUTRICIONISTA PERSONAL IA (v2.45.0)
// Revisión semanal (sin IA, con tu peso) y menú del día con IA que cumple tus metas, con comida de aquí.
function pintarNutriIA() {
  const cont = $('nu-nutri-ia'); if (!cont) return;
  const pf = leerLS('af_nutri_perfil', {});
  if (pf.edad > 0 && pf.edad < 18) { cont.innerHTML = '<strong>🤖 Nutricionista personal IA</strong><p class="hint">Es para mayores de 18 años. Para menores, el plan de comidas lo debe hacer un nutricionista o pediatra.</p>'; return; }
  if (pf.salud) { cont.innerHTML = '<strong>🤖 Nutricionista personal IA</strong><p class="hint">Por tu situación especial (embarazo, lactancia o salud), tu plan de comidas y sus ajustes los debe hacer tu médico o nutricionista. La app te ayuda a anotar y seguir sus metas.</p>'; return; }
  const aj = ajusteSemanal({ log: leerLS('af_peso_log', []), perfil: pf, metas, ultimoAjuste: leerLS('af_nutri_ajuste', null) });
  const menu = menuValido(leerLS('af_nutri_menu', null));
  cont.innerHTML = `<div class="nu-ia-cab"><strong>🤖 Nutricionista personal IA</strong></div>
    <div class="nu-ia-rev"><small>Revisión semanal</small><p>${esc(aj.texto)}</p>
      ${aj.nuevas ? `<button type="button" class="btn-sec" id="nu-ia-aplicar" style="width:100%">${aj.delta > 0 ? '⬆️ Subir' : '⬇️ Bajar'} a ${fmt(aj.nuevas.kcal)} kcal al día</button>` : ''}</div>
    <button type="button" class="btn-primary" id="nu-ia-menu" style="width:100%;margin-top:10px">🍽️ Armar mi menú de hoy con IA</button>
    ${menu ? `<button type="button" class="btn-sec" id="nu-ia-ultimo" style="width:100%;margin-top:8px">📋 Ver mi último menú (${esc(menu.fecha === fechaISO(new Date()) ? 'hoy' : menu.fecha)})</button>` : ''}`;
  if ($('nu-ia-aplicar')) $('nu-ia-aplicar').onclick = async () => {
    if (!(await salud.asegurar())) return; // v2.62.0
    if (!confirm(`¿Cambiar tu meta diaria de ${fmt(metas.kcal)} a ${fmt(aj.nuevas.kcal)} kcal? (los carbohidratos se ajustan; la proteína no cambia)`)) return;
    metas = aj.nuevas; guardarLS('af_nutri_metas', metas); guardarLS('af_nutri_ajuste', fechaISO(new Date())); pintar();
  };
  $('nu-ia-menu').onclick = abrirMenuIA;
  if ($('nu-ia-ultimo')) $('nu-ia-ultimo').onclick = () => verMenu(menu);
}

const menuValido = (m) => (m && typeof m === 'object' && Array.isArray(m.comidas) && m.comidas.length && typeof m.fecha === 'string'
  && m.comidas.every((c) => c && Array.isArray(c.alimentos)) ? m : null);
function abrirMenuIA() {
  if (!metas) return abrirMetas();
  const pf = leerLS('af_nutri_perfil', {}), pref = leerLS('af_nutri_gustos', {});
  $('nu-hoja-titulo').textContent = '🤖 Nutricionista personal IA';
  $('nu-paso-buscar').style.display = 'none'; $('nu-paso-cant').style.display = '';
  $('nu-hoja').style.display = 'flex';
  $('nu-cant').innerHTML = `<p class="hint" style="margin-top:0">Te armo un menú de un día con comida de aquí que cumpla tus metas: <b>${fmt(metas.kcal)} kcal</b> · proteína ${fmt(metas.p)} g${pf.objetivo && OBJETIVOS[pf.objetivo] ? ` · ${OBJETIVOS[pf.objetivo]}` : ''}.</p>
    <div class="form-grid">
      <div class="form-group" style="grid-column:span 2"><label for="mi-n">Comidas al día</label><select id="mi-n">${[3, 4, 5].map((n) => `<option value="${n}"${(pref.n || 4) === n ? ' selected' : ''}>${n}${n === 3 ? ' (desayuno, almuerzo y cena)' : n === 4 ? ' (con un snack)' : ' (con dos snacks)'}</option>`).join('')}</select></div>
      <div class="form-group" style="grid-column:span 2"><label for="mi-entreno">¿Entrenas hoy?</label><select id="mi-entreno">
        ${[['', 'No, hoy descanso'], ['manana', 'Sí, en la mañana'], ['tarde', 'Sí, en la tarde'], ['noche', 'Sí, en la noche']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
      <div class="form-group" style="grid-column:span 2"><label for="mi-gusta">Lo que te gusta (opcional)</label><input id="mi-gusta" maxlength="200" placeholder="ej. pescado, bolón, avena" value="${esc(pref.gustos || '')}"></div>
      <div class="form-group" style="grid-column:span 2"><label for="mi-evitar">Lo que no comes o te cae mal (opcional)</label><input id="mi-evitar" maxlength="200" placeholder="ej. cerdo, lácteos, soy vegetariano" value="${esc(pref.evitar || '')}"></div>
    </div>
    <p class="hint">Usa 1 crédito IA. Es una guía orientativa: no reemplaza a un nutricionista o médico (sobre todo con alergias o enfermedades).</p>
    <p class="hint" id="mi-estado"></p>
    <div class="en-det-botones"><button type="button" class="btn-sec" id="mi-cancelar">Cancelar</button><button type="button" class="btn-sec en-terminar" id="mi-ok">Armar menú</button></div>`;
  $('mi-cancelar').onclick = cerrarHoja;
  // v2.46.0 si hoy ya registraste un entrenamiento, se marca solo con su hora
  const hoyE = fechaISO(new Date());
  almacen.leerEntrenos().then((l) => {
    const e = l.filter((x) => x && x.inicio && fechaISO(new Date(x.inicio)) === hoyE).pop(); if (!e || !$('mi-entreno')) return;
    const h = new Date(e.inicio).getHours(); $('mi-entreno').value = h < 12 ? 'manana' : h < 18 ? 'tarde' : 'noche';
    entrenoHoy = e.titulo ? String(e.titulo).slice(0, 60) : '';
  }).catch(() => {});
  let entrenoHoy = '';
  $('mi-ok').onclick = async () => {
    if (!nube.conectado()) return alert('El nutricionista IA trabaja en el servidor: inicia sesión (Perfil → Cuenta) para usarlo.');
    const pedido = { n: +$('mi-n').value, gustos: $('mi-gusta').value.trim(), evitar: $('mi-evitar').value.trim() };
    guardarLS('af_nutri_gustos', pedido);
    $('mi-ok').disabled = true; $('mi-estado').textContent = '🤖 Armando tu menú… (unos 15 segundos)';
    try {
      // v2.46.0 contexto del gimnasio: entreno de hoy, días por semana y metas de 1RM
      const dias = { 1.375: '1 a 3', 1.55: '3 a 5', 1.725: '6 a 7' }[pf.actividad] || '';
      const metas1RM = Object.entries(leerLS('af_meta_1rm', {})).filter(([id, kg]) => +kg > 0 && POR_ID[id]).slice(0, 5).map(([id, kg]) => ({ ejercicio: POR_ID[id].nombre, kg: +kg }));
      const r = await nube.api('POST', '/api/ia/menu', { metas, objetivo: pf.objetivo || 'mantener', comidas: pedido.n, gustos: pedido.gustos, evitar: pedido.evitar,
        entrena: $('mi-entreno').value, entrenoHoy, diasEntreno: dias, metas1RM });
      const menu = { ...r, fecha: fechaISO(new Date()) }; guardarLS('af_nutri_menu', menu);
      verMenu(menu); pintarNutriIA();
    } catch (e) { $('mi-estado').textContent = e.message || String(e); $('mi-ok').disabled = false; }
  };
}

const NOMBRE_COMIDA = { desayuno: '🌅 Desayuno', almuerzo: '☀️ Almuerzo', cena: '🌙 Cena', snack: '🍎 Snack' };
function verMenu(menu) {
  menu = menuValido(menu); if (!menu) return;
  $('nu-hoja-titulo').textContent = '🍽️ Tu menú del día';
  $('nu-paso-buscar').style.display = 'none'; $('nu-paso-cant').style.display = '';
  $('nu-hoja').style.display = 'flex';
  const t = menu.total || {}, m = menu.metas || metas || {};
  $('nu-cant').innerHTML = `<div class="nu-prev"><div><b>${fmt(t.kcal)}</b><small>de ${fmt(m.kcal)} kcal</small></div><div><b>${fmt(t.p)}</b><small>de ${fmt(m.p)} g prot.</small></div><div><b>${fmt(t.c)}</b><small>carbos</small></div><div><b>${fmt(t.g)}</b><small>grasa</small></div></div>
    ${menu.comidas.map((c, i) => {
      const k = c.alimentos.reduce((a, x) => a + x.kcal, 0), p = c.alimentos.reduce((a, x) => a + x.p, 0);
      return `<div class="nu-comida nu-menu"><div class="nu-comida-cab"><strong>${NOMBRE_COMIDA[c.comida] || '🍽️'} · ${esc(c.titulo)}</strong><span>${fmt(k)} kcal · P ${fmt(p)} g</span></div>
        <ul>${c.alimentos.map((a) => `<li>${esc(a.nombre)} <small>${fmt(a.gramos)} g</small></li>`).join('')}</ul>
        <button type="button" class="nu-agregar" data-i="${i}">+ Agregar a ${esc((NOMBRE_COMIDA[c.comida] || 'hoy').replace(/^\S+\s/, '').toLowerCase())} de hoy</button></div>`;
    }).join('')}
    ${menu.porque ? `<p class="hint nu-porque">🎯 ${esc(menu.porque)}</p>` : ''}
    ${(menu.consejos || []).length ? `<p class="hint">💡 ${menu.consejos.map(esc).join('<br>💡 ')}</p>` : ''}
    <p class="hint">Valores aproximados de la IA. Puedes cambiar cualquier alimento por otro parecido.</p>
    <div class="en-det-botones"><button type="button" class="btn-sec" id="mn-otro">🔄 Otro menú</button><button type="button" class="btn-sec en-terminar" id="mn-cerrar">Listo</button></div>`;
  $('nu-cant').querySelectorAll('.nu-agregar').forEach((b) => (b.onclick = () => {
    const c = menu.comidas[+b.dataset.i]; comidaSel = c.comida;
    const hoyM = fechaISO(new Date()); if (dia !== hoyM) { dia = hoyM; pintar(); } // «de hoy»: la pantalla también vuelve a hoy
    listaIA({ alimentos: c.alimentos.filter((a) => a && a.gramos > 0).map((a) => ({ ...a, confianza: '' })) }, `${NOMBRE_COMIDA[c.comida] || ''} · ${esc(c.titulo)}`, 'Ajusta los gramos a lo que realmente comiste.', () => verMenu(menu),
      'Del menú de tu nutricionista IA. Desmarca lo que no comiste y ajusta las porciones.');
  }));
  $('mn-otro').onclick = abrirMenuIA;
  $('mn-cerrar').onclick = cerrarHoja;
}
