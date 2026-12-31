import * as IDI from './idioma.js'; // v2.73.0 primero: idioma (traduce la página si es inglés)
// FuerzaPro — interfaz principal. Todo el procesamiento ocurre en el dispositivo.
import { resumenPesas, resumenActividad } from './sencillo.js';
import { EJERCICIOS, POR_ID, GRUPOS, GRUPOS_MUSCULO, GRUPO_PROPIOS, agregarPropio, quitarPropio } from './ejercicios.js';
import { detectarPose, cargarModelo, cargarDetectorBalon } from './pose.js';
import { interpolar, quitarVolteos, analizar, anguloArticular, MP, escala, marcarReps } from './fisica.js';
import { analizarSerie, perfilCargaVelocidad, sugerirCalibracion, estadisticasSerie } from './analisis.js';
import * as almacen from './almacen.js';
import { crearSeguidor, calcularTrayectoria } from './trayectoria.js';
import { revisarTecnica } from './tecnica.js';
import { agruparSesiones, tonelajeSemanal, exportarExcel } from './sesiones.js';
import * as vivo from './vivo.js';
import * as nativo from './nativo.js';
import './glosario.js'; // v2.67.0 explicaciones ⓘ de los términos
import * as grabar from './grabar.js';
import * as U from './unidades.js';
// v2.68.0 el análisis también en libras (unidad de Perfil → ⚙️): los datos siguen en kg; solo cambia lo que se ve y se escribe
const UA = () => U.global(), UN = () => U.nombre(UA());
const pk = (kg, d = 0) => fmt(U.desdeKg(kg, UA()), d);
const kgDe = (id) => U.aKg(parseFloat($(id).value || '0') || 0, UA()); // campo en la unidad elegida → kg
const ponerKg = (id, kg) => { $(id).value = Number.isFinite(+kg) && kg !== '' && kg != null ? U.paraCampo(+kg, UA()) : ''; };
function pintarUnidadAnalisis() {
  document.querySelectorAll('.u-peso').forEach((s) => { s.textContent = UN(); });
  document.querySelectorAll('#in-unidad [data-u]').forEach((b) => b.classList.toggle('active', b.dataset.u === UA())); // v2.69.0
}
// v2.69.0 elegir kg o lb aquí mismo (es la misma unidad de Perfil → ⚙️): convierte lo escrito, el video y el informe
document.querySelectorAll('#in-unidad [data-u]').forEach((b) => (b.onclick = () => U.ponerGlobal(b.dataset.u)));
// si cambia la unidad en Ajustes con el formulario lleno, los números se convierten
window.addEventListener('af-unidades', (ev) => {
  const { antes, ahora } = ev.detail || {}; if (!antes || antes === ahora) return;
  for (const id of ['in-peso', 'in-carro', 'in-pc']) { const v = parseFloat($(id).value); if (Number.isFinite(v)) $(id).value = U.paraCampo(U.aKg(v, antes), ahora); }
  if (informeActual && metaRM(informeActual)) ponerKg('r-meta', metaRM(informeActual));
  pintarUnidadAnalisis(); cargaTotal();
});
nativo.instalar(); // v2.66.0 app de iPhone: vibración y compartir nativos
import { prepararDibujo, generarVideo } from './render.js';
import * as hist from './historial.js';
import * as plan from './plan.js';
import { icono as figIcono, demo as muDemo } from './muneco.js'; // v2.70.0 muñeco nuevo (antes figura.js)
import { DE_UNA_PIERNA, cambioDePierna } from './piernas.js';
import { abrirVideo } from './lector.js';
import * as entrenar from './entrenar.js';
import * as nutricion from './nutricion.js';
import * as perfil from './perfil.js';
import * as nube from './nube.js';
import * as version from './version.js'; // v2.82.0 aviso de versión nueva
import * as anual from './anual.js'; // v2.82.0 resumen del año
import * as comunidad from './comunidad.js';
import * as bienvenida from './bienvenida.js';
import * as tour from './tour.js';
import * as atras from './atras.js';
import { tipoActividad, analizarActividad, dibujoActividad, CONSEJO, CON_BALON } from './actividad.js';
import { EQUIPO, valoresEquipo, tieneEquipo } from './equipo.js';
import * as vista3d from './vista3d.js';
import * as consentia from './consentia.js';
import * as salud from './salud.js';

const VERSION = '2.82.0';
// v2.48.1 app de iPhone: que se sienta como app y no como página web (sin zoom al tocar campos, sin rebote ni arrastre)
if (/FuerzaProiOS/.test(navigator.userAgent || '')) {
  const vp = document.querySelector('meta[name="viewport"]');
  if (vp) vp.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
  document.documentElement.classList.add('ios');
}
const $ = (id) => document.getElementById(id);
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString('es-EC', { minimumFractionDigits: d, maximumFractionDigits: d }) : '--');
const redondear = (x, paso = 2.5) => Math.round(x / paso) * paso;
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let ej = POR_ID[leer('af_ej')] || POR_ID.remo_riel;
let grupo = 'Todos';
let seccEj = null; // v2.52.0 pestaña del selector: gym | cardio | deportes (null = la del ejercicio elegido)
let archivo = null;
// v2.64.0 «Analizar de nuevo · gratis»: 1 vez por video (mismo archivo cargado), sin contar en el plan
let gratisPara = null, ultimoAnalizado = null, fresco = false, anteriores = []; // fresco: los resultados en pantalla son del análisis recién hecho
const reanalizados = new WeakSet();
let cancelar = false;

// ------------------------------------------------------------------ navegacion
let versionLista = false;
function vista(id) {
  if (id !== 'v-vivo') vivo.detener();
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === id));
  const pestana = { 'v-resultados': 'v-form', 'v-progreso': 'v-form', 'v-vivo': 'v-form', 'v-actividad': 'v-form', 'v-historial': 'v-perfil', 'v-guia': 'v-perfil' }[id] || id;
  document.querySelectorAll('.nav button').forEach((b) => b.classList.toggle('active', b.dataset.vista === pestana));
  window.scrollTo({ top: 0 });
  if (id === 'v-historial') pintarHistorial();
  entrenar.alCambiarVista(id);
  if (id === 'v-nutricion') nutricion.pintar();
  if (id === 'v-perfil') perfil.pintar();
  if (id === 'v-comunidad') comunidad.pintar();
  if (versionLista) version.pintar(); // el aviso se esconde durante un análisis
}
document.querySelectorAll('.nav button').forEach((b) => b.addEventListener('click', () => {
  if ($('v-progreso').classList.contains('active')) return;
  vista(b.dataset.vista);
}));
// v2.39.3 boton/gesto Atras de Android: una sub-pantalla vuelve a su pestaña, otra pestaña vuelve a Entrenar y en
// Entrenar avisa «Toca atrás de nuevo para salir». Se deja una entrada «guardia» en el historial para que el primer Atras
// no cierre la app. Chrome puede saltarse entradas creadas sin que la persona toque la pantalla: por eso se vuelve a
// poner una al primer toque.
let guardias = 0, sinGesto = false, ignorarBase = 0, salirListo = false;
function guardia(conGesto) { try { history.pushState({ afBase: 1 }, ''); guardias++; sinGesto = !conGesto; } catch (e) { /* nada */ } }
addEventListener('pointerdown', () => { if (!salirListo && (guardias === 0 || sinGesto)) guardia(true); }, true);
function tostada(t) {
  let el = $('tostada');
  if (!el) { el = document.createElement('div'); el.id = 'tostada'; el.className = 'tostada'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = t; el.classList.add('ver'); clearTimeout(tostada.t); tostada.t = setTimeout(() => el.classList.remove('ver'), 2200);
}
function atrasBase() {
  if (ignorarBase > 0) { ignorarBase--; return; }
  guardias = Math.max(0, guardias - 1);
  const act = document.querySelector('.view.active'), id = act ? act.id : 'v-entrenar';
  if (id === 'v-entrenar') {
    salirListo = true; tostada('Toca atrás de nuevo para salir');
    if (guardias > 0) { ignorarBase++; const n = guardias; guardias = 0; history.go(-n); } // sin guardias: el próximo Atrás sale
    setTimeout(() => { salirListo = false; guardia(false); }, 2500);
    return;
  }
  if (id !== 'v-progreso') { // mientras se analiza un video no se sale de la pantalla
    const volver = { 'v-resultados': 'btn-nueva', 'v-actividad': 'act-volver' }[id], dv = act.querySelector('[data-volver]');
    if (volver) $(volver).click(); else if (dv) dv.click(); else vista(id === 'v-vivo' ? 'v-form' : 'v-entrenar');
  }
  if (!guardias) guardia(false);
}
atras.alAtrasSinVentana(atrasBase);
// tocar el logo de arriba siempre lleva a la pestaña Entrenar (salvo mientras se analiza un video)
const irInicio = () => { if (!$('v-progreso').classList.contains('active')) vista('v-entrenar'); };
$('ir-inicio').addEventListener('click', irInicio);
$('ir-inicio').addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') irInicio(); });
function aviso(txt, ok = false) {
  const a = $('aviso'); a.textContent = txt || ''; a.style.display = txt ? 'block' : 'none'; a.classList.toggle('ok', ok);
}

// ------------------------------------------------------------------ ejercicios
function pintarElegido() {
  const sub = [ej.propio ? (ej.musculo || GRUPO_PROPIOS) : ej.grupo, ej.equipo].filter(Boolean).join(' · ');
  const demo = muDemo($('ej-demo'), ej); $('ej-demo').style.display = demo ? '' : 'none'; // como se hace (v2.70.0 muñeco 2D + ficha 3D)
  $('ej-elegido').innerHTML = `<span class="preset-icon">${figIcono(ej.id, ej.icono)}</span><div><strong>${esc(ej.nombre)}</strong>
    <small>${esc(sub)}</small></div><div class="ej-botones">${ej.propio ? '<button type="button" class="btn-sec peligro" id="btn-borrar-ej">Borrar</button>' : ''}<button type="button" class="btn-sec" id="btn-cambiar">Cambiar</button></div>`;
  if (ej.propio) $('btn-borrar-ej').onclick = () => {
    if (!confirm(`¿Borrar el ejercicio "${ej.nombre}"? Tu historial de ese ejercicio se conserva.`)) return;
    quitarPropio(ej.id); elegir(POR_ID.sentadilla);
  };
  $('btn-cambiar').onclick = () => {
    const abierto = $('selector-ej').style.display !== 'none';
    $('selector-ej').style.display = abierto ? 'none' : 'block';
    // v2.37.2: al buscar, la figura se esconde y el buscador sube arriba para que el teclado no tape la lista
    if (demo) $('ej-demo').style.display = abierto ? '' : 'none';
    // v2.52.0 con las pestañas Gym/Cardio/Deportes ya no abre el teclado solo (tapaba la lista); se abre en la pestaña del ejercicio actual
    if (!abierto) { seccEj = null; $('buscar-ej').value = ''; pintarLista(); setTimeout(() => $('selector-ej').scrollIntoView({ block: 'start', behavior: 'smooth' }), 50); }
  };
  $('hint-ej').textContent = ej.cardio ? '🎥 ' + (CONSEJO[tipoActividad(ej)] || '') : ej.hint;
  $('grabar-ej').innerHTML = grabar.html(ej); // v2.67.0 cómo grabarse según el ejercicio
  pintarModoDep(); pintarEquipo();
}
// v2.51.0 equipo del deporte (guantes, raqueta, balón...): valores estándar que el usuario avanzado puede cambiar
function leerEquipo(tipo) { try { const o = JSON.parse(leer('af_equipo_' + tipo) || 'null'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function pintarEquipo() {
  const g = $('g-equipo'); if (!g) return; // pagina vieja en cache
  const tipo = ej.cardio ? tipoActividad(ej) : null;
  g.style.display = tipo && tieneEquipo(tipo) ? '' : 'none';
  if (!tipo || !tieneEquipo(tipo)) return;
  const vals = valoresEquipo(tipo, leerEquipo(tipo)), caja = $('equipo-campos');
  caja.innerHTML = EQUIPO[tipo].map((c) => `<div class="form-group"><label for="eq-${c.k}">${c.nombre}</label>${c.opciones
    ? `<select id="eq-${c.k}" data-k="${c.k}">${c.opciones.map(([v, txt]) => `<option value="${v}"${v === vals[c.k] ? ' selected' : ''}>${txt}</option>`).join('')}</select>`
    : `<div class="input-unit"><input type="number" id="eq-${c.k}" data-k="${c.k}" inputmode="decimal" step="${c.paso || 'any'}" min="${c.min}" max="${c.max}" value="${vals[c.k]}"><span>${c.unidad}</span></div>`}${c.ayuda ? `<small class="campo-ayuda">${c.ayuda}</small>` : ''}</div>`).join('');
  caja.querySelectorAll('[data-k]').forEach((el) => { el.onchange = () => { // sin redibujar: no se pierde el foco del siguiente campo
    const o = leerEquipo(tipo), c = EQUIPO[tipo].find((x) => x.k === el.dataset.k);
    const v = c.opciones ? (typeof c.def === 'number' ? +el.value : el.value) : el.value === '' ? NaN : +el.value;
    const ok = valoresEquipo(tipo, { [c.k]: v })[c.k] === v, ay = el.closest('.form-group').querySelector('.campo-ayuda');
    if (ok) o[c.k] = v; else { delete o[c.k]; el.value = c.def; }
    if (ay) ay.textContent = ok ? (c.ayuda || '') : el.dataset.k && Number.isNaN(v) ? `Escribe un número (con punto decimal): se usa el estándar. ${c.ayuda || ''}` : `Fuera de rango (${String(c.min).replace('.', ',')}–${String(c.max).replace('.', ',')} ${c.unidad}): se usa el estándar. ${c.ayuda || ''}`;
    guardar('af_equipo_' + tipo, JSON.stringify(o));
  }; });
  $('equipo-reset').onclick = () => { guardar('af_equipo_' + tipo, '{}'); pintarEquipo(); };
}
// v2.35.0 deportes con balón: «Solo cuerpo» (rápido) o «Análisis completo» con la IA del balón (experimental, más lento)
const modoDep = () => (CON_BALON.includes(tipoActividad(ej)) && leer('af_modo_dep') === 'completo' ? 'completo' : 'cuerpo');
function pintarModoDep() {
  const con = CON_BALON.includes(tipoActividad(ej));
  if (!$('g-modo-dep') || !$('modo-dep')) return; // pagina vieja en cache (v2.35.3): no romper el resto del formulario
  $('g-modo-dep').style.display = con ? '' : 'none';
  if (!con) return;
  const m = modoDep();
  $('modo-dep').querySelectorAll('.chip').forEach((c) => { c.classList.toggle('active', c.dataset.m === m); c.onclick = () => { guardar('af_modo_dep', c.dataset.m); pintarModoDep(); }; });
  $('modo-dep-hint').textContent = m === 'completo'
    ? '🧪 Experimental: además del cuerpo, otra IA busca el balón en cada cuadro y MIDE su velocidad. Tarda más (la primera vez descarga ~7 MB). El balón debe verse bien.'
    : 'Mide tu cuerpo (velocidad del pie o la mano) y ESTIMA la velocidad del balón y la fuerza del impacto con física.';
}
// v2.52.0 selector en 3 pestañas: Gym (por músculo), Cardio y Deportes. El buscador busca en las tres.
const DEPORTES = ['boxeo', 'futbol', 'basquet', 'voley', 'raqueta', 'natacion'];
const seccionDe = (e) => (!e.cardio ? 'gym' : DEPORTES.includes(tipoActividad(e)) ? 'deportes' : 'cardio');
const SECCIONES = { gym: '🏋️ Gym', cardio: '🏃 Cardio', deportes: '⚽ Deportes' };
function pintarLista() {
  const q = $('buscar-ej').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const secc = seccEj || seccionDe(ej);
  if ($('secc-ej')) {
    $('secc-ej').innerHTML = Object.entries(SECCIONES).map(([k, t]) => `<button type="button" data-s="${k}" class="${k === secc && !q ? 'activo' : ''}">${t}</button>`).join('');
    $('secc-ej').querySelectorAll('button').forEach((b) => (b.onclick = () => { seccEj = b.dataset.s; grupo = 'Todos'; $('buscar-ej').value = ''; pintarLista(); }));
  }
  const gruposGym = [...new Set(EJERCICIOS.filter((e) => !e.cardio).map((e) => e.grupo))];
  $('chips-grupo').style.display = secc === 'gym' && !q ? '' : 'none';
  $('btn-crear-ej').style.display = secc === 'gym' || q ? '' : 'none';
  $('chips-grupo').innerHTML = ['Todos', ...gruposGym].map((g) => `<button type="button" class="chip${g === grupo ? ' active' : ''}" data-g="${g}">${g}</button>`).join('');
  $('chips-grupo').querySelectorAll('.chip').forEach((c) => (c.onclick = () => { grupo = c.dataset.g; pintarLista(); }));
  if (grupo !== 'Todos' && !gruposGym.includes(grupo)) grupo = 'Todos';
  const palabras = q.split(/\s+/).filter(Boolean);
  const lista = EJERCICIOS.filter((e) => {
    if (e.cardio && !tipoActividad(e)) return false; // cardio sin analisis por video (natacion, deportes...)
    if (!palabras.length && seccionDe(e) !== secc) return false; // con búsqueda: en las tres pestañas
    if (!palabras.length && secc === 'gym' && grupo !== 'Todos' && e.grupo !== grupo) return false;
    const texto = [e.nombre, e.grupo, e.equipo, e.musculo, e.en, e.nombreEn].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return palabras.every((w) => texto.includes(w));
  });
  $('lista-ej').innerHTML = lista.map((e) => `<button type="button" class="preset-card${e.id === ej.id ? ' active' : ''}" data-id="${e.id}">
    <span class="preset-icon">${figIcono(e.id, e.icono)}</span><span class="preset-name">${esc(e.corto)}</span><span class="preset-sub">${esc(seccionDe(e) === 'deportes' ? 'Deporte' : e.equipo || e.grupo)}</span></button>`).join('')
    || '<p class="vacio">No encontré ese ejercicio. Puedes crearlo con el botón de abajo.</p>';
  $('lista-ej').querySelectorAll('.preset-card').forEach((b) => (b.onclick = () => elegir(POR_ID[b.dataset.id])));
}
function subirBuscador() {
  setTimeout(() => { const b = $('buscar-ej'); if (b && b.offsetParent) b.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 350); // espera al teclado
}
// v2.77.0 parte del cuerpo que se dibuja en el video, recordada por ejercicio (af_esqueleto = { id: 'superior'|'inferior' })
function zonaEsqueleto(e) { try { return (JSON.parse(leer('af_esqueleto') || '{}') || {})[e.id] || 'todo'; } catch (er) { return 'todo'; } }
function pintarEsqueleto() {
  const g = $('g-esqueleto'); if (!g) return;
  g.style.display = ej.cardio ? 'none' : '';
  const z = zonaEsqueleto(ej);
  g.querySelectorAll('[data-z]').forEach((b) => b.classList.toggle('active', b.dataset.z === z));
}
$('in-esqueleto').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-z]'); if (!b) return;
  let m = {}; try { m = JSON.parse(leer('af_esqueleto') || '{}') || {}; } catch (er) { m = {}; }
  if (b.dataset.z === 'todo') delete m[ej.id]; else m[ej.id] = b.dataset.z;
  guardar('af_esqueleto', JSON.stringify(m)); pintarEsqueleto();
});
function elegir(e) {
  ej = e; guardar('af_ej', e.id);
  $('selector-ej').style.display = 'none';
  // v2.35.3: si algo falla al dibujar la ficha, los campos del formulario igual se ajustan al ejercicio nuevo
  try { pintarElegido(); } catch (e) { console.error(e); }
  pintarLista(); ajustarCampos(); actualizarMarca(); pintarEsqueleto();
}
// ---- crear ejercicio propio
$('p-musculo').innerHTML = GRUPOS_MUSCULO.map((g) => `<option>${g}</option>`).join('');
$('btn-crear-ej').onclick = () => {
  const f = $('form-propio'), abierto = f.style.display !== 'none';
  f.style.display = abierto ? 'none' : 'block';
  if (!abierto) { $('p-nombre').value = $('buscar-ej').value.trim(); $('p-nombre').focus(); }
};
$('p-cancelar').onclick = () => { $('form-propio').style.display = 'none'; };
$('p-equipo').onchange = () => { // ayuda: con peso corporal casi siempre se mueve todo el cuerpo
  if ($('p-equipo').value === 'corporal') $('p-punto').value = 'hombros';
};
$('p-guardar').onclick = () => {
  const nombre = $('p-nombre').value.trim();
  if (nombre.length < 3) return alert('Ponle un nombre al ejercicio.');
  if (EJERCICIOS.some((e) => e.nombre.toLowerCase() === nombre.toLowerCase())) return alert('Ya existe un ejercicio con ese nombre.');
  const nuevo = agregarPropio({
    nombre, equipo: $('p-equipo').value, musculo: $('p-musculo').value, punto: $('p-punto').value,
    sentido: $('p-sentido').value, brazos: $('p-brazos').value, ancla: $('p-ancla').value,
  });
  $('form-propio').style.display = 'none'; $('buscar-ej').value = ''; grupo = 'Todos'; seccEj = null;
  elegir(nuevo);
  aviso(`Ejercicio "${nombre}" creado. Lo encuentras en "${GRUPO_PROPIOS}".`, true);
};

// el campo de barra/carro solo aparece si el equipo lo tiene (no con mancuernas, kettlebell ni palancas sin barra)
function usaCarro() {
  return ej.perfil === 'riel' || (ej.perfil === 'libre' && (ej.carro > 0 || /barra/i.test(ej.equipo || '')));
}
function ajustarCampos() {
  const p = ej.perfil;
  // v2.53.1 el recortador aplica a todos los ejercicios, también cardio y deportes
  const rc = $('recorte'); if (rc && archivo) rc.style.display = rc.dataset.listo ? '' : 'none';
  // cardio, boxeo y HIIT: sin carga; solo estatura (para las distancias) y peso corporal
  $('g-peso').style.display = p === 'cardio' ? 'none' : '';
  $('btn-vivo').style.display = p === 'cardio' && !tipoActividad(ej) ? 'none' : '';
  $('g-incl').style.display = p === 'riel' ? '' : 'none';
  $('g-rel').style.display = p === 'polea' ? '' : 'none';
  $('g-carro').style.display = usaCarro() ? '' : 'none';
  // v2.41.2 nombres claros + una línea de ayuda: la gente confundía discos, máquina y peso corporal
  const barra = usaCarro() && p !== 'riel';
  $('lbl-peso').textContent = p === 'corporal' ? 'Lastre' : p === 'polea' ? 'Peso de la pila' : p === 'riel' ? 'Discos que pusiste' : barra ? 'Discos (sin la barra)' : 'Peso';
  $('ay-peso').textContent = p === 'corporal' ? 'Chaleco o cinturón. 0 si no usas.' : p === 'polea' ? 'El número donde pusiste el pin.' : p === 'riel' || barra ? 'Suma de todos los discos.' : '';
  if (ej.asistido) { $('lbl-peso').textContent = 'Asistencia'; $('ay-peso').textContent = 'Lo que te ayuda la máquina.'; }
  $('lbl-carro').textContent = p === 'riel' ? 'Peso de la máquina' : 'Peso de la barra';
  $('ay-carro').textContent = p === 'riel' ? 'El carro o plataforma vacío. 0 si no sabes.' : 'Barra olímpica: 20 kg.';
  $('ay-incl').textContent = 'Ángulo del riel (mídelo con el celular).';
  $('ay-pc').textContent = p === 'corporal' ? 'Con esto se calcula la fuerza.' : 'No se suma a la carga.';
  $('in-incl').value = leer('af_incl_' + ej.id) || ej.alfa || 45;
  ponerKg('in-carro', leer('af_carro_' + ej.id) ?? ej.carro ?? 0);
  { const pz = leer('af_peso_' + ej.id); if (pz != null) ponerKg('in-peso', pz); else $('in-peso').value = p === 'corporal' ? 0 : ''; }
  pintarUnidadAnalisis();
  cargaTotal();
}
// v2.41.2 muestra cuánto mueves en total (discos + máquina o barra) para que no haya dudas
function cargaTotal() {
  const el = $('carga-total');
  if (!usaCarro()) { el.style.display = 'none'; return; }
  const d = parseFloat($('in-peso').value || '0') || 0, c = parseFloat($('in-carro').value || '0') || 0;
  const n = ej.perfil === 'riel' ? 'máquina' : 'barra';
  el.style.display = ''; el.innerHTML = `Mueves en total: <b>${fmt(d + c, (d + c) % 1 ? 1 : 0)} ${UN()}</b> (discos ${fmt(d, d % 1 ? 1 : 0)} + ${n} ${fmt(c, c % 1 ? 1 : 0)}). Tu peso corporal no se suma.`;
}
$('in-peso').addEventListener('input', cargaTotal); $('in-carro').addEventListener('input', cargaTotal);

// ------------------------------------------------------------------ video
const inVideo = $('input-video');
// v2.36.3 «Grabar» usa su propio campo con capture fijo desde el inicio: algunos Android (Xiaomi) ignoraban el
// capture puesto al momento y abrían la galería igual que el otro botón
const inGrabar = $('input-grabar');
$('btn-grabar').onclick = (e) => { e.stopPropagation(); inGrabar.value = ''; inGrabar.click(); };
inGrabar.onchange = () => { if (inGrabar.files && inGrabar.files[0]) ponerArchivo(inGrabar.files[0]); };
$('btn-galeria').onclick = (e) => { e.stopPropagation(); inVideo.value = ''; inVideo.click(); };
// v2.36.4 el clic que la app hace sobre los campos de archivo (que están dentro del recuadro) subía hasta el recuadro
// y abría la galería encima de la cámara: ese era el error de «Grabar». Se ignoran los clics que vienen de los campos.
$('dropzone').onclick = (e) => { if (e.target && e.target.tagName === 'INPUT') return; if (!archivo) inVideo.click(); };
function ponerArchivo(f) {
  archivo = f; marca = null;
  $('file-name').textContent = `${archivo.name || 'video'} · ${fmt(archivo.size / 1048576)} MB`;
  $('drop-content').style.display = 'none'; $('file-preview').style.display = 'flex';
  $('dropzone').classList.add('has-file');
  actualizarMarca(); recorte.abrir(f);
}
inVideo.onchange = () => { if (inVideo.files && inVideo.files[0]) ponerArchivo(inVideo.files[0]); };
$('btn-quitar').onclick = (e) => {
  e.stopPropagation(); archivo = null; marca = null; inVideo.value = '';
  $('drop-content').style.display = 'block'; $('file-preview').style.display = 'none'; $('dropzone').classList.remove('has-file');
  actualizarMarca(); recorte.cerrar();
};

// ---- v2.48.0 recortador visual: dos manijas sobre la barra de tiempo del video. No toca el archivo: solo llena
// «La serie empieza en / Termina en» (in-ini / in-fin), que el análisis ya usa. Lo que queda fuera no se cuenta.
const recorte = (() => {
  const v = $('rc-video'), barra = $('rc-barra'), A = $('rc-a'), B = $('rc-b');
  let url = null, dur = 0, a = 0, b = 0;
  const f1 = (x) => `${fmt(x, 1)} s`;
  function pintar() {
    if (!dur) return;
    const pa = 100 * a / dur, pb = 100 * b / dur;
    A.style.left = pa + '%'; B.style.left = pb + '%';
    $('rc-sel').style.left = pa + '%'; $('rc-sel').style.width = (pb - pa) + '%';
    $('rc-cursor').style.left = (100 * (v.currentTime || 0) / dur) + '%';
    $('rc-ta').textContent = f1(a); $('rc-tb').textContent = f1(b);
    $('rc-dur').textContent = a < 0.05 && b > dur - 0.05 ? `Video completo · ${f1(dur)}` : `Analiza ${f1(b - a)} de ${f1(dur)}`;
  }
  function aCampos() { // lo elegido pasa a los campos que usa el análisis
    $('in-ini').value = a >= 0.05 ? Math.round(a * 10) / 10 : '';
    $('in-fin').value = b <= dur - 0.05 ? Math.round(b * 10) / 10 : '';
  }
  function poner(na, nb, mover) {
    a = Math.max(0, Math.min(na, dur)); b = Math.max(0, Math.min(nb, dur));
    if (b - a < 0.5) { if (mover === 'a') a = Math.max(0, b - 0.5); else b = Math.min(dur, a + 0.5); }
    if (marca && a > 0.05 && a < marca.t) { marca = null; actualizarMarca(); } // la marca del disco quedaría fuera del tramo
    aCampos(); pintar();
  }
  const tDe = (ev) => { const r = barra.getBoundingClientRect(); return dur * Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); };
  function arrastrar(cual) {
    return (ev) => {
      ev.preventDefault(); ev.stopPropagation(); v.pause();
      const mover = (e) => { const t = tDe(e); if (cual === 'a') poner(t, b, 'a'); else poner(a, t, 'b'); v.currentTime = cual === 'a' ? a : b; };
      const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar); };
      window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
    };
  }
  A.onpointerdown = arrastrar('a'); B.onpointerdown = arrastrar('b');
  barra.onpointerdown = (ev) => { if (ev.target !== barra && !ev.target.classList.contains('rc-sel')) return; v.pause(); v.currentTime = tDe(ev); pintar(); };
  $('recorte').onclick = (ev) => ev.stopPropagation(); // que no abra la galería del recuadro
  $('rc-play').onclick = () => {
    if (!v.paused) return v.pause();
    if (v.currentTime < a || v.currentTime >= b - 0.05) v.currentTime = a;
    v.play().catch(() => {});
  };
  $('rc-ini').onclick = () => poner(v.currentTime || 0, b, 'a');
  $('rc-fin').onclick = () => poner(a, v.currentTime || dur, 'b');
  $('rc-todo').onclick = () => poner(0, dur);
  v.onplay = () => { $('rc-play').textContent = '⏸️'; };
  v.onpause = () => { $('rc-play').textContent = '▶️'; };
  v.ontimeupdate = () => { if (!v.paused && v.currentTime >= b) { v.pause(); v.currentTime = b; } pintar(); };
  v.onloadedmetadata = () => {
    dur = Number.isFinite(v.duration) ? v.duration : 0;
    if (!dur) { $('recorte').style.display = 'none'; return; } // formato que el navegador no puede previsualizar: queda lo de siempre
    $('recorte').dataset.listo = '1';
    const ini = parseFloat($('in-ini').value), fin = parseFloat($('in-fin').value);
    a = ini > 0 && ini < dur ? ini : 0; b = fin > a && fin < dur ? fin : dur;
    try { v.currentTime = Math.max(0.01, a); } catch (e) { /* nada */ }
    pintar();
  };
  v.onerror = () => { $('recorte').style.display = 'none'; };
  // si alguien escribe los segundos a mano en «Ajustes avanzados», las manijas lo siguen
  const desdeCampos = () => { if (!dur) return; const i = parseFloat($('in-ini').value), f = parseFloat($('in-fin').value); a = i > 0 && i < dur ? i : 0; b = f > a && f < dur ? f : dur; pintar(); };
  $('in-ini').addEventListener('change', desdeCampos); $('in-fin').addEventListener('change', desdeCampos);
  return {
    abrir(f) {
      if (url) URL.revokeObjectURL(url);
      $('in-ini').value = ''; $('in-fin').value = ''; // video nuevo: sin recorte heredado
      dur = 0; delete $('recorte').dataset.listo; url = URL.createObjectURL(f); v.src = url; $('recorte').style.display = ''; // v2.53.1 también en cardio y deportes
    },
    cerrar() {
      v.pause(); v.removeAttribute('src'); v.load(); if (url) URL.revokeObjectURL(url); url = null; dur = 0;
      $('recorte').style.display = 'none'; delete $('recorte').dataset.listo; $('in-ini').value = ''; $('in-fin').value = '';
    },
  };
})();

// ---- marcar el disco para seguir la barra
let marca = null; // {x, y (0-1), t (s)}
const CON_DISCO = ['Barra', 'Barra Z', 'Smith', 'Máquina con discos'];
function actualizarMarca() {
  const b = $('btn-marca');
  b.style.display = archivo && CON_DISCO.includes(ej.equipo) ? '' : 'none';
  b.classList.toggle('hecho', !!marca);
  b.textContent = marca ? '🎯 Disco marcado ✓ (toca para cambiar)' : '🎯 Marcar el disco (trayectoria más precisa)';
}
$('btn-marca').onclick = async (e) => {
  e.stopPropagation();
  const c = $('marca-canvas');
  try {
    const fuente = await abrirVideo(archivo);
    const ini = parseFloat($('in-ini').value);
    const t = Math.min(fuente.duration - 0.05, ini > 0 ? ini : 0);
    let img = null;
    for await (const x of fuente.iterar([t])) img = x.imagen;
    if (!img) throw new Error('sin cuadro');
    c.width = fuente.videoWidth; c.height = fuente.videoHeight;
    const ctx = c.getContext('2d');
    const pintar = () => {
      ctx.drawImage(img, 0, 0, c.width, c.height);
      if (marca) {
        const r = Math.max(14, c.width * 0.035);
        ctx.lineWidth = Math.max(3, c.width * 0.006); ctx.strokeStyle = '#ffd640';
        ctx.beginPath(); ctx.arc(marca.x * c.width, marca.y * c.height, r, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(marca.x * c.width - r * 1.6, marca.y * c.height); ctx.lineTo(marca.x * c.width + r * 1.6, marca.y * c.height);
        ctx.moveTo(marca.x * c.width, marca.y * c.height - r * 1.6); ctx.lineTo(marca.x * c.width, marca.y * c.height + r * 1.6); ctx.stroke();
      }
    };
    c.onpointerdown = (ev) => {
      const r = c.getBoundingClientRect();
      marca = { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height, t };
      pintar();
    };
    pintar();
    $('marca-modal').style.display = 'flex';
  } catch (err) { alert('No pude mostrar el primer cuadro del video para marcar el disco.'); }
};
$('marca-quitar').onclick = () => { marca = null; $('marca-modal').style.display = 'none'; actualizarMarca(); };
$('marca-listo').onclick = () => { $('marca-modal').style.display = 'none'; actualizarMarca(); };

// ------------------------------------------------------------------ progreso
let pasoActual = -1;
function progreso(paso, frac, msg) {
  const pesos = [0.08, 0.55, 0.04, 0.33], base = pesos.slice(0, paso).reduce((a, b) => a + b, 0);
  const total = Math.round(100 * (base + pesos[paso] * Math.min(1, frac)));
  $('p-barra').style.width = total + '%'; $('p-pct').textContent = total + '%';
  if (msg) $('p-msg').textContent = msg;
  if (paso !== pasoActual) {
    for (let i = 0; i < 4; i++) {
      $('paso-' + i).classList.toggle('active', i === paso); $('paso-' + i).classList.toggle('hecho', i < paso);
    }
    pasoActual = paso;
  }
}
$('btn-cancelar').onclick = () => { cancelar = true; cancelUsuario = true; };
// v2.58.0 «Seguir en modo Rápido»: se cancela este análisis y se vuelve a empezar con la precisión Rápida
let pasarARapida = false, reinicioAuto = false, cancelUsuario = false, reinicioRapido = false; // reinicioAuto: «Automática» pasó sola a Rápida en este video
$('btn-rapida').onclick = () => { if (pasoActual !== 1) return; pasarARapida = true; cancelar = true; $('p-lento').style.display = 'none'; };
const minutos = (s) => (s === null ? '' : s < 60 ? ` · faltan ~${Math.ceil(s)} s` : ` · faltan ~${Math.ceil(s / 60)} min`);

// ------------------------------------------------------------------ analisis
// Lee y valida los datos del formulario (los usa el analisis de videos y el modo en vivo)
function leerDatos() {
  const peso = kgDe('in-peso');
  const pc = kgDe('in-pc');
  const altura = parseFloat($('in-altura').value || '0');
  if (ej.perfil !== 'corporal' && ej.perfil !== 'cardio' && !(peso > 0)) { alert(`Indica el peso en ${UN()}.`); return null; }
  if (!(altura > 1 && altura < 2.4)) { alert('Revisa tu estatura (en metros, por ejemplo 1.68).'); return null; }
  if (ej.perfil === 'corporal' && !(pc > 20)) { alert('Indica tu peso corporal.'); return null; }
  const carro = usaCarro() ? kgDe('in-carro') : 0;
  const alfa = ej.perfil === 'riel' ? parseFloat($('in-incl').value || '45') : 90;
  const relacion = ej.perfil === 'polea' ? parseFloat($('in-rel').value || '1') : 1;
  guardar('af_peso_' + ej.id, peso); guardar('af_carro_' + ej.id, carro); guardar('af_incl_' + ej.id, alfa);
  guardar('af_altura', altura); guardar('af_pc', pc); guardar('af_calidad', $('in-calidad').value);
  const carga = peso + carro; // lo que el usuario mueve (discos + barra/carro, pila o lastre)
  const masa = ej.perfil === 'corporal' ? Math.max(5, pc * (ej.fraccion || 1) + (ej.asistido ? -peso : peso)) : carga;
  return { peso, pc, altura, carro, alfa, relacion, carga, masa };
}

let origen = 'video';
$('btn-analizar').onclick = () => analizarArchivo();
async function analizarArchivo() {
  if (!archivo) return alert('Primero graba o elige el video de la serie.');
  if (!reinicioRapido && !(await salud.asegurar())) return; // v2.62.0 permiso de datos de salud (LOPDP), antes de guardar estatura y peso
  const d = leerDatos(); if (!d) return;
  const esReinicio = reinicioRapido; reinicioRapido = false; // v2.61.0 el reinicio en modo Rápido no vuelve a revisar el cupo
  const gratisAhora = !!archivo && gratisPara === archivo; // v2.64.0 re-análisis gratis del mismo video
  if (!esReinicio && !gratisAhora && !(await plan.puedeAnalizar())) return; // cupo de analisis del plan (v2.33.0)
  ultimoAnalizado = archivo;
  const { peso, pc, altura, alfa, relacion, carga, masa } = d;
  cancelar = false; pasarARapida = false; cancelUsuario = false; pasoActual = -1; vista('v-progreso'); $('p-lento').style.display = 'none';
  // v2.59.0 «Automática»: empieza con la precisión Normal y, si el celular va lento, cambia sola a Rápida en este video
  const elegida = $('in-calidad').value, autoBaja = reinicioAuto; reinicioAuto = false;
  const calidad = autoBaja ? 'rapida' : elegida === 'auto' ? 'normal' : elegida;
  try {
    progreso(0, 0, 'Cargando la IA de pose (la primera vez descarga ~10 MB)…');
    await cargarModelo(calidad);
    let video = await abrirVideo(archivo);
    progreso(0, 1);
    let hz = { rapida: 15, normal: 30, maxima: 60 }[calidad] || 30;
    // v2.36.0 boxeo y deportes son muy rápidos: si el video es de 60 fps (o más) se analiza a 60 Hz aunque la
    // precisión sea Normal; así no se pierde el golpe (antes se tomaba solo 1 de cada 2 cuadros)
    if (ej.cardio && ['boxeo', 'futbol', 'basquet', 'voley', 'raqueta'].includes(tipoActividad(ej)) && video.fps >= 50) hz = video.fps >= 100 ? 120 : 60; // 120 fps: cámara lenta real (tarda el doble)
    const seguidor = marca && CON_DISCO.includes(ej.equipo) ? crearSeguidor(video.videoWidth, video.videoHeight, marca) : null;
    // Si la IA casi no ve a la persona puede ser el celular (la GPU o el decodificador de video entregan cuadros vacios),
    // no el video: se reintenta con la CPU y despues con el reproductor de video antes de rendirse.
    // v2.35.0 análisis completo: la IA del balón mira los mismos cuadros que la IA de pose (solo en el primer intento)
    let detBalon = null; const balonT = new Map();
    if (ej.cardio && modoDep() === 'completo') { progreso(0, 0, 'Cargando la IA del balón (la primera vez descarga ~7 MB)…'); detBalon = await cargarDetectorBalon(); }
    // v2.56.0 si recortó el video, la IA mira solo esa parte (más 3 s a cada lado: la física los usa para orientarse)
    const rIni = parseFloat($('in-ini').value), rFin = parseFloat($('in-fin').value);
    let rango = rIni > 0 || (rFin > 0 && rFin < video.duration) ? [Math.max(0, (rIni > 0 ? rIni : 0) - 3), rFin > 0 ? rFin + 3 : video.duration] : null;
    if (rango && !(rango[1] > rango[0] + 0.5 && rango[0] < video.duration)) rango = null; // recorte escrito mal: se mira todo el video
    const intentos = [{}, { soloCPU: true }, { soloCPU: true, conReproductor: true }];
    const LENTO_S = 70; // v2.59.0 Luis: se considera lento si faltan más de 70 s (antes 40)
    let lentas = 0; // estimaciones seguidas de más de LENTO_S
    let frames = [], delegado = '', diag = [];
    for (let k = 0; k < intentos.length; k++) {
      const op = intentos[k];
      if (op.conReproductor) { if (video.tipo !== 'webcodecs') break; video = await abrirVideo(archivo, { conReproductor: true }); }
      const r = await detectarPose(video, {
        calidad, hz, cancelado: () => cancelar, soloCPU: !!op.soloCPU, rango,
        alCuadro: seguidor && k === 0 ? (img, t) => seguidor.procesar(img, t) : detBalon ? (img, t) => balonT.set(t, detBalon(img, video.videoWidth, video.videoHeight)) : null,
        alAvanzar: (f, resta, del) => {
          progreso(1, f, `${k ? 'Reintentando con otro método · ' : ''}Detectando ${detBalon ? 'pose y balón (más lento)' : 'pose'} (${del === 'GPU' ? 'GPU' : 'CPU'})${minutos(resta)}`);
          // a pedido de Luis: si va a tardar más de LENTO_S se ofrece la IA liviana (o, en Automática, se cambia sola)
          // se muestra una vez (cuando dos estimaciones seguidas pasan de LENTO_S) y no se reescribe, para no repetir el anuncio
          lentas = calidad !== 'rapida' && resta > LENTO_S ? lentas + 1 : 0;
          if (lentas >= 2 && elegida === 'auto' && !cancelar) { pasarARapida = true; reinicioAuto = true; cancelar = true; return; } // Automática: cambia sola
          if (lentas >= 2 && $('p-lento').style.display === 'none') { $('p-lento-txt').textContent = `🐢 Este análisis va a tardar ${resta < 120 ? 'más de un minuto' : `unos ${Math.ceil(resta / 60)} minutos`} en tu celular.`; $('p-lento').style.display = ''; }
        },
      });
      frames = r.frames; delegado = r.delegado;
      const mirados = rango ? frames.filter((f) => f.t >= rango[0] && f.t <= rango[1]) : frames; // solo los cuadros que vio la IA
      const vistos = mirados.filter((f) => f.puntos).length / Math.max(1, mirados.length);
      diag.push({ fuente: video.tipo, delegado, vistos: Math.round(100 * vistos) });
      if (vistos >= 0.3) break;
      if (k === intentos.length - 1 || (op.soloCPU && video.tipo !== 'webcodecs')) {
        const e = new Error(`No se ve bien a la persona en el video (la IA la encontró en el ${diag[diag.length - 1].vistos} % de los cuadros). Graba con el cuerpo completo, el celular fijo y buena luz.`);
        e.diagnostico = { intentos: diag, W: video.videoWidth, H: video.videoHeight, dur: video.duration, nav: navigator.userAgent.slice(0, 160) };
        throw e;
      }
    }
    // terminó la detección: el aviso de modo Rápido ya no aplica (cambiar ahora duplicaría la serie, que se guarda antes del video)
    $('p-lento').style.display = 'none';
    if (cancelar) throw new Error('cancelado');
    if (ej.cardio) { await analizarActividadVideo(frames, video, d, detBalon ? frames.map((f) => balonT.get(f.t) || null) : null); contarVideo(gratisAhora); if (autoBaja) aviso('⚡ Tu celular iba lento con este video, así que se analizó en modo Rápido (un poquito menos preciso).', true); return; }
    progreso(2, 0.2, 'Calculando la física…');
    const ini = parseFloat($('in-ini').value), fin = parseFloat($('in-fin').value);
    d.ini = ini > 0 ? ini : null; d.fin = fin > 0 ? fin : null;
    const calc = calcularSerie(frames, video.duration, ej, d, { discoPts: seguidor ? seguidor.puntos : null });
    const { full, res, serie, pcv, tray, tec, fps } = calc;
    if (!res.reps.length) throw new Error('No se detectaron repeticiones. Revisa que elegiste el ejercicio correcto y que se vea todo el movimiento.');
    progreso(2, 1);

    // v2.26.0: ejercicio de una pierna con las dos piernas en el mismo video -> una serie por pierna.
    // v2.29.0: tambien los ejercicios a un brazo o a una pierna (remo con mancuerna, prensa a una pierna...): un lado y
    // despues el otro en el mismo video (res.cambioLado lo detecta js/fisica.js)
    const cp = !res.cambioLado && DE_UNA_PIERNA.test(ej.id) ? cambioDePierna(full, fps, res.reps) : null;
    const cambio = res.cambioLado || (cp && { k: cp.k, lados: cp.lados.map((l) => 'pierna ' + l) });
    const partes = cambio
      ? [res.reps.slice(cambio.k), res.reps.slice(0, cambio.k)].map((otras, h) => {
        const dh = { ...d, lado: cambio.lados[h], otraPierna: otras.map((r) => +(r.tope / fps).toFixed(3)) };
        return { dh, c: calcularSerie(frames, video.duration, ej, dh, { discoPts: seguidor ? seguidor.puntos : null }) };
      })
      : [{ dh: d, c: calc }];
    const infs = [];
    for (const [h, { dh, c }] of partes.entries()) {
      const infH = crearInforme({ res: c.res, s: c.serie, tray: c.tray, tec: c.tec, pcv: c.pcv, datos: datosInforme(dh, calidad, origen, video.duration), fps: c.fps, e: ej });
      const registro = hist.agregar({ ...registroDe(ej, dh, c.res, c.serie, c.tray, c.tec, infH, origen), ...(h ? { id: (Date.now() + 1).toString(36) } : {}) });
      infH.id = registro.id; infH.fecha = registro.fecha;
      if (h === 0 ? entrenar.vincular(registro) : entrenar.vincularOtraPierna(registro)) aviso('');
      await almacen.guardarPose(registro.id, frames, { dur: video.duration, W: video.videoWidth, H: video.videoHeight, version: VERSION });
      recordarArchivo(registro.id, archivo);
      infs.push(infH);
    }
    if (infs.length === 2) { infs[0].pareja = infs[1].id; infs[1].pareja = infs[0].id; }
    for (const x of infs) await almacen.guardarInforme(x);
    const inf = infs[0];
    origen = 'video';

    let salida = null;
    if ($('in-video').checked) { // un solo video con las reps de los dos lados
      salida = await crearVideoSerie(video, archivo, ej, d, calc, { alAvanzar: (f) => progreso(3, f, 'Creando el video con telemetría…') });
      for (const x of infs) await almacen.guardarVideo(x.id, salida);
    }
    mostrarInforme(inf, { video: salida, nuevo: true });
    contarVideo(gratisAhora);
    // un solo aviso con todo lo que haya que decir (cada aviso nuevo tapaba al anterior)
    const msgs = [];
    if (serie.calidadBaja) msgs.push('⚠️ La IA no vio bien el movimiento en este video: revisa que el conteo de reps sea correcto (detalles en Interpretación).');
    if (infs.length === 2) msgs.push(`↔️ Detecté los dos lados en el video: se guardaron como 2 series (${infs[0].datos.lado} y ${infs[1].datos.lado}). Arriba puedes cambiar de lado; el PDF trae la comparación.`);
    if (autoBaja) msgs.push('⚡ Tu celular iba lento con este video, así que se analizó en modo Rápido (un poquito menos preciso).');
    if (msgs.length) aviso(msgs.join(' · '), !serie.calidadBaja);
  } catch (e) {
    console.error(e);
    if (cancelar && pasarARapida && !cancelUsuario) { // se reinicia en modo Rápido sin volver al formulario y conservando el origen (video o en vivo)
      pasarARapida = false; if (!reinicioAuto) $('in-calidad').value = 'rapida';
      progreso(0, 0, reinicioAuto ? 'Tu celular va lento con este video: cambiando solo a modo Rápido…' : 'Cambiando a modo Rápido…'); reinicioRapido = true; return analizarArchivo();
    }
    reinicioAuto = false; pasarARapida = false; // no se reinicia: que no afecte al próximo análisis
    origen = 'video';
    vista('v-form');
    if (e && e.message === 'cancelado') return;
    alert((e && e.message) || (typeof Event !== 'undefined' && e instanceof Event ? 'No pude cargar un archivo necesario para el análisis. Revisa tu conexión y vuelve a intentarlo.' : String(e)));
    // la IA no vio a la persona: con permiso, se envian los datos tecnicos (sin el video) para encontrar la causa
    if (e && e.diagnostico && nube.conectado() && confirm('¿Enviar un diagnóstico técnico al equipo de FuerzaPro para revisar por qué falló? Solo se envían datos del celular y del análisis, nunca el video.')) {
      nube.api('POST', '/api/fallos', { ejercicio: ej.id, nombre: ej.nombre, repsApp: 0, repsReal: null, comentario: 'Diagnóstico: la IA no vio a la persona', version: VERSION,
        datos: { diagnostico: e.diagnostico, archivo: archivo ? { tipo: archivo.type, mb: Math.round(archivo.size / 1e5) / 10 } : null } })
        .then(() => aviso('Diagnóstico enviado. ¡Gracias!', true)).catch(() => {});
    }
  }
}

// ------------------------------------------------------------------ cardio, boxeo y HIIT (js/actividad.js)
// Se guardan en el almacen de informes (marcados actividad: true): asi se sincronizan con la nube y entran al respaldo.
const ACTS_VIEJO = 'af_actividades'; // version 2.15.0 (solo en el telefono): se mudan una vez
async function leerActs() {
  try {
    const viejo = JSON.parse(leer(ACTS_VIEJO) || 'null');
    if (Array.isArray(viejo)) { for (const a of viejo) await almacen.guardarInforme({ ...a, actividad: true }); localStorage.removeItem(ACTS_VIEJO); }
  } catch (e) { /* nada */ }
  return (await almacen.todos('informes')).filter((x) => x.actividad).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
}
async function analizarActividadVideo(frames, video, d, balon = null) {
  progreso(2, 0.5, 'Midiendo el ritmo y la técnica…');
  const tipoA = tipoActividad(ej), equipo = tieneEquipo(tipoA) ? valoresEquipo(tipoA, leerEquipo(tipoA)) : null; // v2.51.0
  // v2.53.1 recorte también en cardio y deportes: solo se analiza el tramo elegido (los tiempos siguen siendo los del video,
  // así el video con telemetría queda sincronizado; desde v2.56.0 el esqueleto solo se dibuja en el tramo que miró la IA)
  const ini = parseFloat($('in-ini').value), fin = parseFloat($('in-fin').value);
  const a0 = ini > 0 ? ini : 0, b0 = fin > a0 ? fin : Infinity;
  const dentro = frames.map((f) => f.t >= a0 && f.t <= b0);
  const recortado = a0 > 0 || b0 < video.duration;
  const act = analizarActividad(recortado ? frames.filter((_, i) => dentro[i]) : frames, video.duration, ej,
    { altura: d.altura, peso: d.pc, balon: recortado && balon ? balon.filter((_, i) => dentro[i]) : balon, equipo });
  if (balon) act.completo = true;
  act.id = 'act-' + Date.now(); act.fecha = new Date().toISOString(); act.icono = ej.icono;
  progreso(2, 1);
  let salida = null;
  if ($('in-video').checked) {
    const full = interpolar(frames, 30, video.duration);
    salida = await generarVideo(video, archivo, dibujoActividad(video, full, 30, act, balon && frames.map((f, i) => ({ t: f.t, b: balon[i] })), tramoDe(frames)), { cancelado: () => cancelar, alAvanzar: (f) => progreso(3, f, 'Creando el video con telemetría…') });
    await almacen.guardarVideo(act.id, salida);
  }
  await almacen.guardarPose(act.id, frames, { dur: video.duration, W: video.videoWidth, H: video.videoHeight, version: VERSION });
  act.actividad = true;
  await almacen.guardarInforme(act);
  const enEntreno = entrenar.vincularActividad(act);
  if (enEntreno) aviso('');
  nube.sincronizar && nube.sincronizar();
  mostrarActividad(act, { video: salida, desde: enEntreno ? 'v-entrenar' : 'v-form', nuevo: true });
}
let actActual = null, actDesde = 'v-form', actVideo = null;
function mostrarActividad(a, { video = null, desde = 'v-form', nuevo = false } = {}) {
  actActual = a; actDesde = desde; actVideo = video;
  pintarReanalizar('act-reanalizar', nuevo && desde === 'v-form');
  vista3d.preparar($('act-3d'), a.id);
  $('act-titulo').textContent = `${a.icono || '🏃'} ${a.nombre}`;
  $('act-sub').textContent = `${new Date(a.fecha).toLocaleString('es-EC', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${fmt(a.dur, 0)} s de video`;
  $('act-kpis').innerHTML = a.kpis.map((k) => `<div class="kpi-card"><span class="kpi-label">${esc(k.label)}</span><span class="kpi-value">${k.valor ?? '--'}</span><span class="kpi-sub">${esc(k.sub)}</span></div>`).join('');
  $('act-alertas').innerHTML = a.alertas.length ? a.alertas.map((x) => `<p class="act-alerta ${x.nivel}">${x.nivel === 'ok' ? '✓' : '⚠️'} ${esc(x.texto)}</p>`).join('') : '<p class="hint" style="margin:0">Sin observaciones.</p>';
  const porSalto = a.tipo === 'basquet' && !(a.eventos || []).some((e) => e.kmh > 0) && (a.eventos || []).some((e) => e.salto > 0);
  const barras = porSalto || (a.eventos || []).some((e) => e.kmh > 0); // v2.35.4 deportes con balón: velocidad de cada golpe
  $('act-graf-tit').textContent = porSalto ? 'Altura del salto en cada tiro (cm)' : barras ? ({ futbol: 'Velocidad del balón en cada patada', voley: 'Velocidad del balón en cada remate', raqueta: 'Velocidad de la pelota en cada golpe', basquet: 'Velocidad de salida en cada tiro' }[a.tipo] || 'Velocidad en cada golpe') + ' (km/h)' : `Ritmo durante el video (${a.unidad})`;
  $('act-sencillo').innerHTML = resumenActividad(a).map((t) => `<li>${t}</li>`).join('');
  $('act-pdf-op').style.display = 'none';
  vista('v-actividad');
  graficaRitmo($('act-graf'), a);
  if (video) {
    $('act-sec-video').style.display = '';
    const url = URL.createObjectURL(video.blob); $('act-video').src = url; $('act-descargar').href = url;
    $('act-descargar').download = `fuerzapro_${a.ejercicio}_${a.fecha.slice(0, 16).replace(/[-:T]/g, '')}.${video.extension}`;
    const f = new File([video.blob], $('act-descargar').download, { type: video.tipo });
    $('act-compartir').style.display = navigator.canShare && navigator.canShare({ files: [f] }) ? '' : 'none';
    $('act-compartir').onclick = () => navigator.share({ files: [f], title: 'FuerzaPro' }).catch(() => {});
    $('act-pub-com').onclick = () => comunidad.compartirAnalisis({ ref: 'act:' + (a.id || Date.now()), video: video.blob, datos: {
      v: 1, tipo: 'actividad', ej: a.ejercicio, titulo: a.nombre, icono: a.icono || '🏃', fecha: a.fecha, dur: a.dur,
      kpis: (a.kpis || []).slice(0, 6).map((k) => ({ label: String(k.label), valor: String(k.valor ?? '--'), sub: String(k.sub || '') })) } });
  } else $('act-sec-video').style.display = 'none';
}
function graficaRitmo(c, a) {
  const dpr = window.devicePixelRatio || 1, W = c.clientWidth || 340, H = 170;
  c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px';
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
  const porSalto = a.tipo === 'basquet' && !(a.eventos || []).some((e) => e.kmh > 0), val = (e) => (porSalto ? e.salto : e.kmh); // v2.36.6
  const ev = (a.eventos || []).filter((e) => val(e) > 0);
  if (ev.length) { // v2.35.4 deportes: una barra por golpe con su km/h
    const mx = Math.max(...ev.map((e) => val(e))) * 1.2, L = 12, B = 20, x = (t) => L + (W - 2 * L) * t / (a.dur || 1), y = (v) => 14 + (H - 14 - B) * (1 - v / mx);
    g.font = 'bold 11px system-ui, sans-serif'; g.textAlign = 'center';
    for (const e of ev) { g.fillStyle = e.medido ? '#22d3ee' : '#7c5cff'; g.fillRect(x(e.t) - 6, y(val(e)), 12, H - B - y(val(e))); g.fillStyle = '#f0f0f0'; g.fillText(Math.round(val(e)), x(e.t), y(val(e)) - 4); }
    g.fillStyle = '#8e95a5'; g.font = '10px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText('0 s', L, H - 5); g.textAlign = 'right'; g.fillText(`${Math.round(a.dur)} s`, W - L, H - 5);
    return;
  }
  const pts = (a.curva || []).filter((p) => p.v != null); if (!pts.length) return;
  const mx = Math.max(...pts.map((p) => p.v)) * 1.15, L = 34, B = 20, x = (t) => L + (W - L - 8) * t / (a.dur || 1), y = (v) => 8 + (H - 8 - B) * (1 - v / mx);
  g.font = '10px system-ui, sans-serif'; g.fillStyle = '#8e95a5'; g.strokeStyle = 'rgba(255,255,255,.07)';
  for (let k = 0; k <= 3; k++) { const v = mx * k / 3; g.beginPath(); g.moveTo(L, y(v)); g.lineTo(W - 8, y(v)); g.stroke(); g.fillText(Math.round(v), 2, y(v) + 3); }
  g.fillText('0 s', L, H - 5); g.textAlign = 'right'; g.fillText(`${Math.round(a.dur)} s`, W - 8, H - 5);
  g.strokeStyle = '#7c5cff'; g.lineWidth = 2.5; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(x(p.t), y(p.v)) : g.moveTo(x(p.t), y(p.v)))); g.stroke();
  g.fillStyle = '#5adc78'; for (const e of a.eventos || []) { g.beginPath(); g.arc(x(e.t), H - B + 4, 2.2, 0, 7); g.fill(); }
}
$('act-volver').onclick = () => vista(actDesde);
$('act-pdf').onclick = () => { const o = $('act-pdf-op'); o.style.display = o.style.display === 'none' ? '' : 'none'; };
$('act-pdf-simple').onclick = () => pdfActividad(false);
$('act-pdf-ia').onclick = () => pdfActividad(true);
async function pdfActividad(conIA) {
  if (!actActual) return;
  const b = $(conIA ? 'act-pdf-ia' : 'act-pdf-simple'), txt = b.textContent;
  b.disabled = true; b.textContent = conIA ? 'Analizando con IA…' : 'Generando PDF…';
  try {
    if (conIA) { if (!(await pedirIA(actActual, datosIAActividad(actActual), actVideo && actVideo.blob))) return; b.textContent = 'Generando PDF…'; }
    const { crearPDFActividad } = await import('./pdf.js');
    const { blob, nombre } = await crearPDFActividad(conIA ? actActual : { ...actActual, ia: null }, { video: actVideo, version: VERSION, muestra: !plan.permiso('pdf') });
    if (!plan.permiso('pdf')) setTimeout(() => plan.mostrarMejora('Con tu plan el PDF sale como muestra (con marca de agua). Desde Plus sale completo.'), 600);
    await entregarPDF(blob, nombre);
  } catch (e) { console.error(e); alert((conIA ? 'No pude crear el PDF con IA: ' : 'No pude crear el PDF: ') + (e.message || e)); }
  finally { b.disabled = false; b.textContent = txt; }
}
$('act-nueva').onclick = () => { $('btn-quitar').click(); vista('v-form'); };
$('act-borrar').onclick = async () => {
  if (!actActual || !confirm('¿Borrar este análisis?')) return;
  try { await almacen.borrarSerie(actActual.id); } catch (e) { /* nada */ }
  nube.sincronizar && nube.sincronizar();
  actActual = null; vista(actDesde === 'v-historial' ? 'v-historial' : 'v-form');
};
async function abrirActividad(id, desde = 'v-historial') {
  const a = await almacen.leerInforme(id); if (!a || !a.actividad) return alert('Ese análisis ya no está guardado.');
  mostrarActividad(a, { video: await almacen.leerVideo(id), desde });
}

// Video con telemetria (esqueleto, flecha de fuerza, graficas y contador de reps). Se usa al analizar y al corregir el conteo.
// v2.56.0 del primer al último cuadro en que la IA vio a la persona (con recorte, fuera de ese tramo no hay esqueleto)
const tramoDe = (frames) => { const v = frames.filter((f) => f.puntos); return v.length && (v[0].t > 0.5 || v[v.length - 1].t < frames[frames.length - 1].t - 0.5) ? [v[0].t, v[v.length - 1].t] : null; };
async function crearVideoSerie(video, archivoV, e, d, calc, { repsTotal = null, alAvanzar = () => {} } = {}) {
  const { full, res, tray, tec, fps } = calc;
  const ang = $('in-angulo').value ? anguloArticular(full, $('in-angulo').value, fps) : null;
  const titulo = e.perfil === 'riel' ? `${e.corto} · ${pk(d.carga, 1)} ${UN()} · peso efectivo (${d.alfa}°): ${pk(res.estatico)} ${UN()}`
    : e.perfil === 'corporal' ? `${e.corto} · peso corporal ${pk(d.pc, 1)} ${UN()}${d.peso ? (e.asistido ? ` − asistencia ${pk(d.peso, 1)} ${UN()}` : ` + lastre ${pk(d.peso, 1)} ${UN()}`) : ''}`
    : `${e.corto} · ${pk(d.carga, 1)} ${UN()}${d.relacion !== 1 ? ` (polea ${d.relacion}:1)` : ''}`;
  const leyendaVel = e.sentido === 'abajo' ? 'Velocidad de la carga (m/s)  ↑ subida  ↓ bajada' : 'Velocidad (m/s)  ↑ fase concéntrica  ↓ excéntrica';
  // v2.40.1 la linea amarilla del recorrido es opcional (apagada por defecto); el informe y el PDF la siguen midiendo
  const tramo = d.ini || d.fin ? [Math.max(0, (d.ini || 0) - 3), d.fin ? d.fin + 3 : Infinity] : null; // el mismo tramo que miró la IA
  const dibujar = prepararDibujo(video, full, res, { puntoIdx: MP[e.punto], angulo: ang, titulo, leyendaVel, trayectoria: $('in-estela').checked ? tray : null, alertas: tec.porRep, repsTotal, tramo, unidad: UA(), esqueleto: { zona: zonaEsqueleto(e) } });
  return generarVideo(video, archivoV, dibujar, { cancelado: () => cancelar, alAvanzar });
}
// Videos originales analizados en esta sesion (para rehacer el video al corregir el conteo sin pedirlo de nuevo)
const archivosSesion = new Map();
function recordarArchivo(id, arch) {
  if (!id || !arch) return;
  archivosSesion.set(id, arch);
  while (archivosSesion.size > 5) archivosSesion.delete(archivosSesion.keys().next().value);
}
// Rehace el video de una serie corregida: vuelve a calcular con los puntos guardados y dibuja el conteo nuevo
async function rehacerVideo(inf, arch) {
  const pose = await almacen.leerPose(inf.id), e = POR_ID[inf.ej.id];
  if (!pose || !e || !inf.datos) return alert('Esta serie no guardó los puntos del cuerpo: no se puede rehacer el video.');
  const desde = vistaPrevia;
  cancelar = false; pasoActual = -1; vista('v-progreso'); $('p-lento').style.display = 'none';
  try {
    progreso(0, 1); progreso(1, 1); progreso(2, 0.5, 'Recalculando con el conteo corregido…');
    const d = { ...inf.datos }, cor = inf.corregida || {};
    const calc = calcularSerie(almacen.desempacarPose(pose), pose.dur, e, d, { excluir: cor.excluidas || [], repsTotal: cor.real ?? null, idSerie: inf.id });
    const video = await abrirVideo(arch);
    if (Math.abs(video.duration - pose.dur) > 1.5 && !confirm(`Este video dura ${fmt(video.duration, 1)} s y el analizado duraba ${fmt(pose.dur, 1)} s. ¿Seguro que es el mismo?`)) { vista('v-resultados'); return; }
    recordarArchivo(inf.id, arch);
    const salida = await crearVideoSerie(video, arch, e, d, calc, { repsTotal: cor.real ?? null, alAvanzar: (f) => progreso(3, f, 'Rehaciendo el video con el conteo corregido…') });
    await almacen.guardarVideo(inf.id, salida);
    inf.videoCorregido = true; await almacen.guardarInforme(inf);
    mostrarInforme(inf, { video: salida, desde });
    aviso('Video actualizado con el conteo corregido.', true);
  } catch (err) {
    mostrarInforme(inf, { video: videoActual, desde });
    if (err.message !== 'cancelado') alert('No se pudo rehacer el video: ' + (err.message || err));
  }
}
$('btn-rehacer').onclick = () => {
  const inf = informeActual; if (!inf || !inf.id) return;
  const arch = archivosSesion.get(inf.id);
  if (arch) return rehacerVideo(inf, arch);
  alert('Elige el video original de esta serie (el que grabaste) para rehacer el video con el conteo corregido.');
  $('in-rehacer').value = ''; $('in-rehacer').click();
};
$('in-rehacer').onchange = () => { const f = $('in-rehacer').files[0]; if (f && informeActual) rehacerVideo(informeActual, f); };

// Fisica + interpretacion de una serie a partir de los puntos del cuerpo. Se usa al analizar un video y al corregir
// a mano las reps (se vuelve a calcular con los mismos puntos, sin el video).
// excluir: tiempos (s) del tope de las reps que el usuario dijo que no son reps · repsTotal: reps que dice que hizo
function calcularSerie(frames, dur, e, d, { excluir = [], repsTotal = null, discoPts = null, idSerie = null } = {}) {
  if (e.volteo) frames = quitarVolteos(frames); // v2.40.2 hip thrust y puente: cuadros con el cuerpo «volteado» por la IA
  const fps = 60, full = interpolar(frames, fps, dur);
  if (d.otraPierna && d.otraPierna.length) excluir = [...excluir, ...d.otraPierna]; // video con los dos lados: solo las reps de este
  const res = analizar(full, fps, e, { masa: d.masa, alfa: d.alfa, relacion: d.relacion, altura: d.altura, inicio: d.ini || null, fin: d.fin || null, frames });
  if (excluir.length) {
    res.reps = res.reps.filter((r) => !excluir.some((t) => Math.abs(r.tope / fps - t) < 0.06));
    if (res.reps.length) marcarReps(res.reps);
  }
  const pcv = perfilCargaVelocidad(hist.leer(), e, { excluir: idSerie });
  const serie = analizarSerie(res, e, { carga: e.perfil === 'corporal' ? d.peso : d.carga, masaTotal: d.masa, pesoCorporal: d.pc, perfil: e.perfil, pcv,
    rmReal: entrenar.rmRealDe(e.id), repsTotal });
  const mPx = escala(full, fps, d.altura);
  const tray = calcularTrayectoria(full, fps, res, e, discoPts, mPx);
  const tec = revisarTecnica(full, fps, res, e, mPx);
  return { full, res, serie, pcv, tray, tec, fps };
}
const datosInforme = (d, calidad, origen, dur) => ({ carga: d.carga, masa: d.masa, pc: d.pc, alfa: d.alfa, peso: d.peso, relacion: d.relacion, calidad, origen,
  altura: d.altura, ini: d.ini || null, fin: d.fin || null, dur, ...(ladoDe(d) ? { lado: ladoDe(d), otraPierna: d.otraPierna || [] } : {}) });
// lado de una serie partida en dos ('pierna izquierda', 'brazo derecho'...); las de v2.26-2.28 guardaban solo «pierna»
const ladoDe = (d) => (d && (d.lado || (d.pierna ? 'pierna ' + d.pierna : ''))) || '';
const otroLado = (l) => l.replace(/izquierd([ao])|derech([ao])/, (m, a, b) => (a ? 'derech' + a : 'izquierd' + b));
function registroDe(e, d, res, serie, tray, tec, inf, origenSerie) {
  const r3 = (x, k = 3) => (Number.isFinite(x) ? +x.toFixed(k) : null);
  return {
    ejercicio: e.id, nombre: e.nombre + (ladoDe(d) ? ` · ${ladoDe(d)}` : ''), ...(ladoDe(d) ? { lado: ladoDe(d) } : {}), equipo: e.equipo || '', carga: e.perfil === 'corporal' ? d.peso : d.carga, masa: d.masa, perfil: e.perfil, alfa: d.alfa,
    reps: serie.reps, repsValidas: serie.validas, vMejor: serie.vMejor, vUltima: serie.vUltima, perdida: serie.perdida, rir: serie.rir ?? null, rpe: serie.rpe,
    rm: serie.rm ?? null, rmLastre: serie.rmLastre ?? null, fPico: serie.fPico, pPico: serie.pPico,
    estatico: res.estatico, velocidades: res.reps.map((r) => +r.v_media.toFixed(3)), pesoCorporal: d.pc,
    desvio: r3(tray.desvioMedio, 1), alertas: tec.resumen, origen: origenSerie, informe: true,
    repsDet: inf.reps,
  };
}

// ------------------------------------------------------------------ informe de la serie
// Todo lo necesario para volver a mostrar la serie y generar el PDF, sin el video original.
function crearInforme({ res, s, tray, tec, pcv, datos, fps, e: ej }) {
  const r3 = (x, d = 3) => (Number.isFinite(x) ? +x.toFixed(d) : null);
  const caminos = res.reps.map((r) => {
    const pts = [], paso = Math.max(1, Math.round((r.fin - r.inicio) / 60));
    for (let i = r.inicio; i <= r.fin; i += paso) {
      if (!Number.isFinite(tray.x[i]) || !Number.isFinite(tray.x[r.inicio])) continue;
      pts.push([r3((tray.x[i] - tray.x[r.inicio]) * tray.mPx * 100, 1), r3(-(tray.y[i] - tray.y[r.inicio]) * tray.mPx * 100, 1)]);
    }
    return pts;
  }).filter((p) => p.length > 2);
  return {
    v: 2, ej: { id: ej.id, nombre: ej.nombre, corto: ej.corto, grupo: ej.grupo, equipo: ej.equipo || '', perfil: ej.perfil, mvt: ej.mvt,
      aprox: !!ej.aprox, carro: ej.carro, punto: ej.punto, sentido: ej.sentido, asistido: !!ej.asistido },
    datos, estatico: res.estatico,
    s: { rm: s.rm ?? null, rmMin: s.rmMin ?? null, rmMax: s.rmMax ?? null, pct: s.pct ?? null, rmLastre: s.rmLastre ?? null, rpeTexto: s.rpeTexto, rirTexto: s.rirTexto,
      validas: s.validas, vMejor: s.vMejor, perdida: s.perdida, fatiga: s.fatiga, zona: s.zona, recorridoCV: s.recorridoCV, fPico: s.fPico, pPico: s.pPico,
      mvt: s.mvt, mvtPersonal: !!s.mvtPersonal, tablaCargas: s.tablaCargas || [], metodos: (s.metodos || []).map((m) => ({ metodo: m.metodo, valor: m.valor })),
      recomendaciones: s.recomendaciones || [], notas: s.notas || [], ecuacion: s.ecuacion || null },
    reps: res.reps.map((r, k) => ({ n: r.n, lado: r.lado || '', parcial: !!r.parcial, atipica: !!r.atipica, rec: r3(r.recorrido_cm, 1), v: r3(r.v_media), vp: r3(r.v_pico),
      perd: r3(r.perdida, 1), f: r3(r.f_pico, 0), p: r3(r.p_pico, 0), ts: r3(r.t_subida, 2), tb: r3(r.t_bajada, 2), tope: r3(r.tope / fps, 2),
      desvio: r3(tray.porRep[k].desvio, 1), alertas: tec.porRep[k] || [] })),
    tec: { resumen: tec.resumen },
    tray: { fuente: tray.fuente, vertical: tray.vertical, desvioMedio: r3(tray.desvioMedio, 1), caminos },
    pcv: pcv ? { confianza: pcv.confianza, rm: pcv.rm ?? null, mvt: pcv.mvt, mvtPersonal: !!pcv.mvtPersonal, n: pcv.n } : null,
    stats: estadisticasSerie(res.reps),
  };
}
// Series guardadas antes de la version 1.5: se arma un informe con lo que haya en el historial
function informeDesdeRegistro(r) {
  const e = POR_ID[r.ejercicio] || { id: r.ejercicio, nombre: r.nombre || r.ejercicio, corto: r.nombre || r.ejercicio, perfil: r.perfil, mvt: 0.3, equipo: r.equipo || '' };
  const reps = (r.repsDet && r.repsDet.length ? r.repsDet : (r.velocidades || []).map((v, i) => ({ n: i + 1, v })))
    .map((x) => ({ alertas: [], ...x }));
  if (reps.length && reps.every((x) => Number.isFinite(x.rec) && Number.isFinite(x.v))) { // mismas reglas que la version actual
    const tmp = reps.map((x) => ({ recorrido_cm: x.rec, v_media: x.v }));
    marcarReps(tmp);
    reps.forEach((x, k) => { x.parcial = tmp[k].parcial; x.atipica = tmp[k].atipica; x.perd = tmp[k].perdida; });
  } else {
    const mejor = Math.max(...reps.filter((x) => !x.parcial).map((x) => x.v || 0), 0);
    reps.forEach((x) => { if (x.perd === undefined && mejor) x.perd = 100 * (1 - x.v / mejor); });
  }
  const at = reps.filter((x) => x.atipica).map((x) => x.n);
  const corporal = r.perfil === 'corporal';
  const tabla = r.rm ? [1, 2, 3, 5, 6, 8, 10, 12, 15].map((rp) => ({ reps: rp, carga: Math.max(0, (rp === 1 ? r.rm : r.rm / (1 + rp / 30)) - (corporal ? (r.masa - r.carga) : 0)) })) : [];
  const p = r.perdida;
  return {
    v: 1, id: r.id, fecha: r.fecha, antiguo: true,
    ej: { id: e.id, nombre: e.nombre, corto: e.corto, grupo: e.grupo, equipo: e.equipo || '', perfil: r.perfil || e.perfil, mvt: e.mvt, aprox: !!e.aprox, carro: e.carro, punto: e.punto, sentido: e.sentido },
    datos: { carga: r.carga, masa: r.masa, pc: r.pesoCorporal, alfa: r.alfa, peso: corporal ? r.carga : r.carga, relacion: 1, origen: r.origen || 'video' },
    estatico: r.estatico,
    s: { rm: r.rm, rmLastre: r.rmLastre, pct: r.rm ? 100 * (corporal ? r.masa : r.carga) / r.rm : null, rpeTexto: r.rpe ?? '—', rirTexto: r.rir ?? '—',
      validas: r.repsValidas ?? r.reps, vMejor: r.vMejor, perdida: p, fPico: r.fPico, pPico: r.pPico, mvt: e.mvt,
      fatiga: p < 10 ? 'Muy baja' : p < 20 ? 'Baja' : p < 30 ? 'Moderada' : p < 40 ? 'Alta' : 'Muy alta', zona: '', tablaCargas: tabla, metodos: [],
      recomendaciones: [], notas: ['Serie analizada con una versión anterior de la app: no se guardaron la interpretación completa ni el video.',
        ...(at.length ? [`Rep ${at.join(', ')} marcada${at.length > 1 ? 's' : ''} como atípica${at.length > 1 ? 's' : ''} (mucho más rápida que el resto). El RIR, el RPE y el 1RM de arriba son los que se calcularon en su momento; vuelve a analizar el video para recalcularlos.`] : [])] },
    reps, tec: { resumen: r.alertas || [] }, tray: { fuente: 'ia', vertical: false, desvioMedio: r.desvio ?? null, caminos: [] }, pcv: null,
    stats: estadisticasSerie(reps.map((x) => ({ n: x.n, parcial: x.parcial, atipica: x.atipica, v_media: x.v, v_pico: x.vp ?? x.v, recorrido_cm: x.rec ?? 0, f_pico: x.f ?? 0, p_pico: x.p ?? 0, t_subida: x.ts ?? 0 }))),
  };
}

// ------------------------------------------------------------------ resultados
let informeActual = null, videoActual = null, vistaPrevia = 'v-form';
function textoCarga(inf) {
  const { ej: e, datos: d } = inf;
  return e.perfil === 'corporal' ? `${IDI.t('peso corporal')}${d.peso ? (e.asistido ? ' − ' : ' + ') + pk(d.peso, 1) + ' ' + UN() : ''}` : pk(d.carga, 1) + ' ' + UN();
}
// notas que dependen del ejercicio y del perfil (se calculan al mostrar)
function notasInforme(inf) {
  const n = [...inf.s.recomendaciones, ...inf.s.notas];
  if (inf.ej.aprox) n.push('Este ejercicio es en arco o con palancas: la fuerza y la potencia son aproximadas. Velocidad, reps, RIR y pérdida de velocidad sí son confiables para comparar tus series.');
  if (!inf.antiguo) n.push(inf.pcv && (inf.pcv.confianza === 'alta' || inf.pcv.confianza === 'media')
    ? `Se usó tu perfil carga-velocidad personal (confianza ${inf.pcv.confianza}${inf.s.mvtPersonal ? `, tu velocidad mínima: ${fmt(inf.s.mvt, 2)} m/s` : ''}).`
    : 'Aún no había perfil carga-velocidad personal para este ejercicio: se usaron valores promedio. Mira «Historial → Progreso» para calibrarlo.');
  return n;
}
// ------------------------------------------------------------------ explicacion con IA (v2.39.0)
// Se envian los numeros de la serie y 4 fotos sacadas del video con telemetria (con aviso). La respuesta se guarda en
// el informe para no gastar otro credito al volver a abrirlo.
const r2 = (x, d = 2) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);
// v2.43.0 levantamientos grandes (fuerza, potencia y halterofilia): el PDF con IA agrega «Cómo mejorar tu levantamiento»
const GRANDES = new Set(['sentadilla', 'sentadilla_frontal', 'sentadilla_box', 'sentadilla_pausa', 'press_banca', 'press_banca_pausa',
  'press_agarre_cerrado', 'press_inclinado', 'press_militar', 'press_militar_sentado', 'push_press', 'remo_barra', 'remo_pendlay', 'peso_muerto', 'peso_muerto_sumo',
  'peso_muerto_hex', 'peso_muerto_deficit', 'peso_muerto_rumano', 'hip_thrust', 'cargada', 'cargada_colgante', 'arranque', 'envion',
  'thruster', 'dominadas', 'fondos']);
const esGrande = (inf) => !!(inf && inf.ej && GRANDES.has(inf.ej.id));
function metasRM() { try { return JSON.parse(leer('af_meta_1rm') || '{}') || {}; } catch (e) { return {}; } }
function metaRM(inf) { const v = Number(metasRM()[inf && inf.ej && inf.ej.id]); return v > 0 ? v : null; }
function guardarMetaRM(id, kg) {
  const m = metasRM(); if (kg > 0) m[id] = kg; else delete m[id];
  try { localStorage.setItem('af_meta_1rm', JSON.stringify(m)); } catch (e) { /* nada */ }
}
function datosIASerie(inf) {
  const { s = {}, ej: e = {} } = inf;
  const extra = esGrande(inf) ? { levantamientoGrande: true, meta1RMKg: e.perfil === 'corporal' ? null : metaRM(inf), puedePonerMeta: e.perfil !== 'corporal', rmRealKg: entrenar.rmRealDe(e.id) || null } : {};
  return { ...extra, tipo: 'pesas', ejercicio: e.nombre, maquina: e.perfil, lado: ladoDe(inf.datos) || null, carga: textoCarga(inf), reps: inf.corregida ? inf.corregida.real : inf.reps.length,
    rir: s.rirTexto, rpe: s.rpeTexto, perdidaVelocidadPct: r2(s.perdida, 0), mejorVelocidad: r2(s.vMejor), velocidadMinimaUltimaRep: r2(s.mvt), pesoMaximo1Rep: e.perfil === 'corporal' ? null : r2(s.rm, 1),
    seriePctDelMaximo: r2(s.pct, 0), fuerzaPicoKg: r2(s.fPico, 0), potenciaPicoW: r2(s.pPico, 0), explosivo: !!e.balistico,
    avisosTecnica: (inf.tec && inf.tec.resumen) || [], trayectoria: textoTrayectoria(inf),
    porRep: inf.reps.slice(0, 30).map((r) => ({ n: r.n, vel: r2(r.v), perdidaPct: r2(r.perd, 0), recorridoCm: r2(r.rec, 0), subidaS: r2(r.ts, 2), desvioCm: r2(r.desvio, 1), parcial: !!(r.parcial || r.atipica), alertas: r.alertas || [] })) };
}
function datosIAActividad(a) {
  return { tipo: 'deporte/cardio', actividad: a.nombre, duracionS: r2(a.dur, 0), contador: a.contador, total: a.total, ritmo: a.ritmo, unidad: a.unidad,
    indicadores: (a.kpis || []).map((k) => `${k.label}: ${k.valor ?? '--'} ${k.sub || ''}`), avisos: (a.alertas || []).map((x) => x.texto),
    curvaRitmo: (a.curva || []).filter((x) => Number.isFinite(x.v)).slice(0, 60).map((x) => [r2(x.t, 1), r2(x.v, 0)]),
    eventos: (a.eventos || []).slice(0, 60).map((x) => ({ t: r2(x.t, 1), ...(x.kmh ? { kmh: r2(x.kmh, 0) } : {}), ...(x.salto ? { saltoCm: x.salto } : {}), ...(x.lado ? { lado: x.lado } : {}) })) };
}
// 4 fotos del video (20, 40, 60 y 80 %), lado mayor 640 px, JPEG
async function fotosDeVideo(blob, n = 4) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
  const url = URL.createObjectURL(blob); v.src = url;
  try {
    await new Promise((ok, mal) => { v.onloadeddata = ok; v.onerror = () => mal(new Error('video')); setTimeout(() => mal(new Error('tiempo')), 15000); });
    const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
    c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
    const fotos = [];
    for (let i = 1; i <= n; i++) {
      await new Promise((ok) => { v.onseeked = ok; v.currentTime = (v.duration || 1) * i / (n + 1); setTimeout(ok, 4000); });
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      fotos.push(c.toDataURL('image/jpeg', 0.72).split(',')[1]);
    }
    return fotos;
  } finally { URL.revokeObjectURL(url); }
}
// pide la explicacion a la IA (con aviso) y la guarda en el informe; devuelve el texto o null si cancela (v2.39.2)
async function pedirIA(inf, datos, videoBlob) {
  if (inf.ia && (inf.iaMeta ?? null) === (datos.meta1RMKg ?? null)) return inf.ia; // v2.43.0 si cambió la meta, se pide de nuevo
  if (!nube.conectado()) { alert('El análisis con IA se hace en el servidor: inicia sesión en Perfil para usarlo.'); return null; }
  if (!(await consentia.asegurar())) return null; // v2.54.3 primero el permiso para la IA, antes de sacar las fotos
  if (!confirm(videoBlob ? 'Para el PDF completo se envían a la IA (Anthropic) los números y 4 fotos sacadas del video. No se guardan ni se publican. Gasta 1 crédito IA. ¿Continuar?' : 'Para el PDF completo se envían a la IA (Anthropic) los números de esta serie (este análisis ya no tiene video). Gasta 1 crédito IA. ¿Continuar?')) return null;
  let fotos = [];
  if (videoBlob) try { fotos = await fotosDeVideo(videoBlob); } catch (e) { fotos = []; }
  const r = await nube.api('POST', '/api/ia/serie', { datos, fotos });
  inf.ia = r.texto; inf.iaMeta = datos.meta1RMKg ?? null;
  try { await almacen.guardarInforme(inf); } catch (e) { /* nada */ }
  return r.texto;
}
async function entregarPDF(blob, nombre) {
  const f = new File([blob], nombre, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: nombre }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  descargarBlob(blob, nombre);
}
function textoTrayectoria(inf) {
  const t = inf.tray;
  return Number.isFinite(t.desvioMedio)
    ? `Desvío horizontal medio en la subida: ${fmt(t.desvioMedio, 1)} cm. ${t.desvioMedio < 4 ? 'Muy recta.' : t.desvioMedio < 8 ? 'Bastante recta.' : 'Se aleja bastante de la vertical: revisa la técnica o el ángulo de la cámara.'}`
      + (t.fuente === 'disco' ? '' : ' Para seguir la barra en sí, usa «Marcar el disco».')
    : t.vertical ? 'No se pudo medir el desvío en esta serie.' : inf.antiguo ? 'Esta serie no guardó la trayectoria.' : 'En este ejercicio el recorrido no es vertical: la trayectoria es solo informativa (no se mide desvío).';
}

// serie partida en dos lados (v2.26.0 piernas, v2.29.0 brazos): botones para ver el otro lado y corregir cual es cual
function pintarPierna(inf, desde) {
  const caja = $('r-pierna'); if (!caja) return;
  const p = ladoDe(inf.datos);
  if (!p || !inf.pareja) { caja.style.display = 'none'; return; }
  const otra = otroLado(p);
  caja.style.display = '';
  caja.innerHTML = `<span>${/brazo/.test(p) ? '💪' : '🦵'} Video con los dos lados · estás viendo: <b>${p}</b></span>
    <div class="r-pierna-bot"><button type="button" class="btn-sec" id="r-pierna-otra">Ver ${otra} →</button><button type="button" class="btn-sec" id="r-pierna-cambiar" title="Si la app los confundió">↔ Están al revés</button></div>`;
  $('r-pierna-otra').onclick = async () => {
    const o = await almacen.leerInforme(inf.pareja); if (!o) return alert('El otro lado ya no está guardado.');
    mostrarInforme(o, { video: await almacen.leerVideo(o.id), desde });
  };
  $('r-pierna-cambiar').onclick = async () => {
    const o = await almacen.leerInforme(inf.pareja); if (!o) return;
    for (const x of [inf, o]) {
      x.datos.lado = otroLado(ladoDe(x.datos)); delete x.datos.pierna;
      hist.actualizar(x.id, { lado: x.datos.lado, nombre: `${x.ej.nombre} · ${x.datos.lado}` });
      await almacen.guardarInforme(x);
    }
    nube.sincronizar && nube.sincronizar();
    mostrarInforme(inf, { video: videoActual, desde });
  };
}
function contarVideo(gratis) { // v2.64.0 el re-análisis gratis no se cuenta en el plan
  if (!gratis) { plan.contarAnalisis(); return; }
  gratisPara = null;
  // la serie que salió mal se puede borrar para que no quede repetida en el historial
  const malas = anteriores.filter((id) => hist.leer().some((x) => x.id === id)); anteriores = [];
  if (malas.length) setTimeout(() => {
    if (confirm('¿Borrar la serie anterior (la que salió mal)? Así no queda repetida en tu historial.')) malas.forEach((id) => { hist.borrar(id); almacen.borrarSerie(id); });
  }, 600);
}
function pintarReanalizar(id, puede) {
  const c = $(id); if (!c) return;
  const si = puede && archivo && archivo === ultimoAnalizado && !reanalizados.has(archivo);
  c.style.display = si ? '' : 'none'; if (!si) return;
  c.innerHTML = `<b>🔄 ¿Elegiste otro ejercicio o salió muy mal?</b>
    <p class="hint">Vuelve a analizar este mismo video: puedes cambiar el ejercicio, recortarlo o usar calidad Máxima.</p>
    <button type="button" class="btn-sec en-terminar" data-reanalizar>Analizar de nuevo · gratis</button>
    <p class="hint">1 vez gratis por video. El conteo y el peso se siguen corrigiendo sin volver a analizar.</p>`;
  c.querySelector('[data-reanalizar]').onclick = () => {
    if (!archivo || archivo !== ultimoAnalizado) { c.style.display = 'none'; return; }
    reanalizados.add(archivo); gratisPara = archivo;
    anteriores = id === 'r-reanalizar' && informeActual ? [informeActual.id, informeActual.pareja].filter(Boolean) : [];
    $('r-reanalizar').style.display = $('act-reanalizar').style.display = 'none';
    vista('v-form');
    aviso('🔄 El mismo video sigue cargado: cambia el ejercicio, recórtalo o la calidad y toca Analizar. Este análisis no se cuenta en tu plan.', true);
  };
}
function mostrarInforme(inf, { video = null, nuevo = false, desde = 'v-form' } = {}) {
  informeActual = inf; videoActual = video; vistaPrevia = desde;
  vista3d.preparar($('btn-3d'), inf.id);
  const { ej: e, s, datos: d } = inf, corporal = e.perfil === 'corporal';
  $('btn-nueva').textContent = nuevo ? '← Nueva serie' : '← Volver'; $('btn-nueva').dataset.nueva = nuevo ? '1' : ''; // v2.73.0 la marca no depende del idioma
  if (nuevo) fresco = true;
  pintarReanalizar('r-reanalizar', fresco && desde === 'v-form');
  $('r-guardado').textContent = nuevo ? '✓ Guardado en historial' : 'Serie del historial';
  $('r-titulo').textContent = `${e.nombre}${ladoDe(inf.datos) ? ` · ${ladoDe(inf.datos)}` : ''} · ${textoCarga(inf)} · ${new Date(inf.fecha || Date.now()).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' })}`;
  pintarPierna(inf, desde);
  if (s.rm) {
    if (corporal) {
      $('r-rm').innerHTML = s.rmLastre >= 0 ? `+${pk(s.rmLastre, 1)} <small>${UN()} de lastre</small>` : `${pk(-s.rmLastre, 1)} <small>${UN()} de asistencia</small>`;
      $('r-rm-sub').textContent = `para 1 repetición · masa total que moverías ≈ ${pk(s.rm)} ${UN()}`;
    } else {
      $('r-rm').innerHTML = `${pk(s.rm, 1)} <small>${UN()}</small>`;
      $('r-rm-sub').textContent = (s.rmMax && Math.round(s.rmMax - s.rmMin) >= 1 ? `rango ${pk(s.rmMin)}–${pk(s.rmMax)} ${UN()} · ` : '') + (s.pct ? `esta serie fue al ${fmt(s.pct)} % de tu 1RM` : '') +
        (e.perfil === 'riel' ? ` · en el riel equivale a ${pk(s.rm * Math.sin((d.alfa || 90) * Math.PI / 180))} ${UN()}` : '');
    }
  } else { $('r-rm').textContent = '--'; $('r-rm-sub').textContent = ''; }
  $('r-rpe').textContent = s.rpeTexto ?? '--'; $('r-rir').textContent = s.rirTexto ?? '--';
  $('r-reps').textContent = inf.corregida ? inf.corregida.real : inf.reps.length;
  $('r-reps-sub').textContent = inf.corregida ? 'corregido a mano' : s.validas < inf.reps.length ? `${inf.reps.length - s.validas} parcial(es)` : 'completas';
  $('r-vel').textContent = fmt(s.vMejor, 2);
  $('r-perd').textContent = fmt(s.perdida) + ' %'; $('r-fatiga').textContent = 'fatiga ' + (s.fatiga || '').toLowerCase();
  $('r-est').innerHTML = Number.isFinite(inf.estatico) ? `${pk(inf.estatico)} <small>${UN()}</small>` : '--';
  $('r-est-sub').textContent = e.perfil === 'riel' ? `en el riel a ${d.alfa}°` : corporal ? (e.asistido ? 'de tu cuerpo − asistencia' : 'de tu cuerpo + lastre') : 'carga vertical';
  $('r-fpico').textContent = pk(s.fPico); $('r-fpico-u').textContent = `${UN()} aplicados`; $('r-ppico').textContent = fmt(s.pPico);

  // video
  $('btn-rehacer').style.display = video && inf.corregida && !inf.videoCorregido ? '' : 'none';
  if (video) {
    $('sec-video').style.display = ''; $('r-sin-video').style.display = 'none';
    const url = URL.createObjectURL(video.blob);
    $('r-video').src = url;
    $('btn-descargar').href = url;
    $('btn-descargar').download = `fuerza_${e.id}_${new Date(inf.fecha || Date.now()).toISOString().slice(0, 16).replace(/[-:T]/g, '')}.${video.extension}`;
    const f = new File([video.blob], $('btn-descargar').download, { type: video.tipo });
    $('btn-compartir').style.display = navigator.canShare && navigator.canShare({ files: [f] }) ? '' : 'none';
    $('btn-compartir').onclick = () => navigator.share({ files: [f], title: 'FuerzaPro' }).catch(() => {});
    // publicar la serie con su video en la Comunidad (v2.25.0)
    $('btn-pub-com').onclick = () => comunidad.compartirAnalisis({ ref: 'serie:' + (inf.id || Date.now()), video: video.blob, datos: {
      v: 1, tipo: 'serie', ej: e.id, titulo: e.nombre, icono: e.icono || '🏋️', fecha: inf.fecha || new Date().toISOString(), carga: textoCarga(inf),
      reps: inf.corregida ? inf.corregida.real : inf.reps.length, vMejor: s.vMejor ?? null, perdida: s.perdida ?? null,
      rir: s.rirTexto ?? null, rpe: s.rpeTexto ?? null, rm: !corporal && s.rm ? Math.round(s.rm * 10) / 10 : null } });
  } else {
    $('sec-video').style.display = 'none';
    $('r-sin-video').style.display = nuevo ? 'none' : '';
    $('r-sin-video').textContent = inf.antiguo ? 'Esta serie se analizó con una versión anterior: el video no se guardó.'
      : `El video de esta serie ya no está guardado (se conservan los de las últimas ${almacen.MAX_VIDEOS} series).`;
  }

  // interpretacion
  $('r-etiquetas').innerHTML = [
    s.zona && `<span class="etiqueta naranja">${s.zona}</span>`,
    s.fatiga && `<span class="etiqueta azul">Fatiga ${s.fatiga.toLowerCase()}</span>`,
    s.recorridoCV <= 8 ? '<span class="etiqueta verde">Recorrido constante</span>' : '',
  ].filter(Boolean).join('');
  $('r-recom').innerHTML = notasInforme(inf).map((t) => `<li>${t}</li>`).join('');
  // v2.39.0 explicacion sencilla (sin internet) y boton de IA
  $('r-sencillo').innerHTML = resumenPesas(inf, textoCarga(inf)).map((t) => `<li>${t}</li>`).join('');
  $('r-pdf-op').style.display = 'none';
  $('r-meta-caja').style.display = esGrande(inf) && inf.ej.perfil !== 'corporal' ? '' : 'none'; if (metaRM(inf)) ponerKg('r-meta', metaRM(inf)); else $('r-meta').value = ''; pintarUnidadAnalisis();

  // tecnica
  $('r-tecnica').innerHTML = inf.tec.resumen.length
    ? `<ul class="tec-lista">${inf.tec.resumen.map((t) => `<li>⚠ ${esc(t)}</li>`).join('')}</ul><p class="hint">Avisos orientativos según los puntos de tu cuerpo; dependen del ángulo de la cámara.</p>`
    : '<p class="tec-ok" style="margin:0">✓ Sin alertas de técnica en esta serie.</p><p class="hint">Se revisan profundidad, cadera adelantada, balanceo y diferencia entre brazos cuando el ángulo de la cámara lo permite.</p>';
  // trayectoria
  $('sec-tray').style.display = inf.tray.caminos.length || !inf.antiguo ? '' : 'none';
  $('r-tray-fuente').textContent = inf.tray.fuente === 'disco' ? '· del disco' : `· de ${{ manos: 'las manos', hombros: 'los hombros', cadera: 'la cadera', pies: 'los pies' }[e.punto] || 'la carga'}`;
  $('r-tray-txt').textContent = textoTrayectoria(inf);

  // cargas sugeridas
  const paso = e.perfil === 'polea' ? 2.5 : e.carro === 0 && e.perfil === 'libre' ? 1 : 2.5;
  $('r-cargas').innerHTML = (s.tablaCargas || []).map((c) => `<tr><td>${c.reps} ${c.reps === 1 ? 'rep' : 'reps'}</td>
    <td><b>${corporal && c.carga >= 0 ? '+' : ''}${UA() === 'lb' ? fmt(redondear(U.desdeKg(Math.abs(c.carga), 'lb'), 5)) : fmt(redondear(Math.abs(c.carga), paso), paso < 1 ? 1 : paso % 1 ? 1 : 0)} ${UN()}</b>${corporal ? (c.carga >= 0 ? ' lastre' : ' asistencia') : ''}</td>
    <td>${fmt(100 / (1 + (c.reps === 1 ? 0 : c.reps) / 30))} %</td></tr>`).join('') || '<tr><td colspan="3">—</td></tr>';
  $('r-metodos').textContent = s.metodos && s.metodos.length ? 'Estimado con: ' + s.metodos.map((m) => `${m.metodo} → ${pk(m.valor, 1)} ${UN()}`).join(' · ') + '.' : '';

  // estadistica
  const st = inf.stats;
  const filaSt = (nombre, x, d2, u) => x ? `<tr><td>${nombre}</td><td>${fmt(x.media, d2)} ${u}</td><td>±${fmt(x.de, d2)}</td><td>${fmt(x.cv, 1)} %</td><td>${fmt(x.min, d2)}–${fmt(x.max, d2)}</td></tr>` : '';
  $('r-stats').innerHTML = st ? filaSt('Velocidad media', st.vars.v, 2, 'm/s') + filaSt('Velocidad pico', st.vars.vp, 2, 'm/s') + filaSt('Recorrido', st.vars.rec, 0, 'cm')
    + filaSt('Fuerza pico', st.vars.f && UA() === 'lb' ? { ...st.vars.f, media: U.desdeKg(st.vars.f.media, 'lb'), de: U.desdeKg(st.vars.f.de, 'lb'), min: U.desdeKg(st.vars.f.min, 'lb'), max: U.desdeKg(st.vars.f.max, 'lb') } : st.vars.f, 0, UN()) + filaSt('Potencia pico', st.vars.p, 0, 'W') + filaSt('Tiempo de subida', st.vars.ts, 2, 's') : '<tr><td colspan="5">—</td></tr>';
  $('r-stats-txt').innerHTML = st ? [
    `Reps usadas: <b>${st.n}</b>${st.parciales ? ` (+${st.parciales} parcial${st.parciales > 1 ? 'es' : ''} o atípica${st.parciales > 1 ? 's' : ''}, excluida${st.parciales > 1 ? 's' : ''})` : ''} · más rápida: rep <b>${st.mejor}</b> · más lenta: rep <b>${st.peor}</b>.`,
    st.pendiente === null ? '' : st.pendiente > -0.005 ? 'La velocidad se mantuvo estable de rep a rep (sin tendencia de caída).' : `La velocidad cayó <b>${fmt(-st.pendiente, 3)} m/s por rep</b> desde la más rápida (ajuste R² = ${fmt(st.r2, 2)}${st.r2 >= 0.7 ? ', tendencia clara' : ', tendencia irregular'}).`,
    st.fatiga3 !== null ? `Promedio de las últimas reps vs las primeras: <b>${st.fatiga3 >= 0 ? '−' : '+'}${fmt(Math.abs(st.fatiga3), 0)} %</b>.` : '',
    st.trabajo ? `Trabajo mecánico total ≈ <b>${fmt(st.trabajo / 1000, 1)} kJ</b> · tiempo bajo tensión ≈ <b>${fmt(st.tut, 0)} s</b>.` : '',
    'CV = coeficiente de variación (cuánto cambian las reps entre sí). Menos de 10 % es una serie muy consistente.',
  ].filter(Boolean).join('<br>') : '';

  // tabla de reps
  $('r-tabla').innerHTML = inf.reps.map((r) => `<tr><td><b>${r.n}</b>${r.lado ? ` <small>${r.lado === 'der' ? 'der.' : 'izq.'}</small>` : ''}${r.parcial ? ' <small>(parcial)</small>' : ''}${r.atipica ? ' <small>(atípica)</small>' : ''}</td>
    <td>${Number.isFinite(r.rec) ? fmt(r.rec) + ' cm' : '--'}</td><td class="${Math.round(r.perd) === 0 ? 'badge-fastest' : ''}">${fmt(r.v, 2)}</td>
    <td>${fmt(r.perd)} %</td><td>${Number.isFinite(r.f) ? pk(r.f) + ' ' + UN() : '--'}</td><td>${Number.isFinite(r.p) ? fmt(r.p) + ' W' : '--'}</td><td>${Number.isFinite(r.ts) ? fmt(r.ts, 1) + ' s' : '--'}</td>
    <td>${Number.isFinite(r.desvio) ? fmt(r.desvio, 1) + ' cm' : '--'}</td>
    <td class="tec">${(r.alertas || []).filter((t) => !t.startsWith('Rep parcial')).map(esc).join('<br>') || '✓'}</td></tr>`).join('');
  vista('v-resultados');
  graficaBarras($('g-vel'), inf.reps.map((r) => r.v), s.mvt || e.mvt, inf.reps.map((r) => r.parcial || r.atipica));
  graficaTrayectoria($('g-tray'), inf.tray.caminos);
}
$('btn-nueva').onclick = () => {
  if ($('btn-nueva').dataset.nueva === '1') { $('btn-quitar').click(); vista('v-form'); } else vista(vistaPrevia);
};
async function abrirSerie(id, desde) {
  const r = hist.leer().find((x) => x.id === id); if (!r) return;
  const inf = (await almacen.leerInforme(id)) || informeDesdeRegistro(r);
  inf.id = id; inf.fecha = r.fecha;
  const video = await almacen.leerVideo(id);
  fresco = false;
  mostrarInforme(inf, { video, desde });
}
$('btn-borrar-serie').onclick = () => {
  const id = informeActual && informeActual.id; if (!id) return;
  if (!borrarSerieHist(id)) return;
  informeActual = null;
  const destino = vistaPrevia && vistaPrevia !== 'v-progreso' ? vistaPrevia : 'v-form';
  if ($('btn-nueva').dataset.nueva === '1') $('btn-quitar').click();
  vista(destino);
  aviso('Serie borrada del historial.', true);
};
// ------------------------------------------------------------------ corregir el conteo y reportar fallos
// El usuario marca las reps que no fueron (acomodarse, sacar la barra) y dice cuantas hizo en total. Con los puntos del
// cuerpo guardados se vuelve a calcular todo (velocidades, RIR, 1RM) sin el video. Si acepta, el caso (solo puntos del
// cuerpo y su correccion, nunca el video) llega al equipo para mejorar la deteccion.
async function comprimirB64(texto) {
  const flujo = new Blob([texto]).stream().pipeThrough(new CompressionStream('gzip'));
  const buf = new Uint8Array(await new Response(flujo).arrayBuffer());
  let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}
async function enviarFallo(inf, pose, { real, excluidas, comentario }) {
  const r = (x) => Math.round(x * 10) / 10;
  const p = pose ? {
    W: pose.W, H: pose.H, dur: pose.dur, version: pose.version,
    frames: almacen.desempacarPose(pose).map((f) => [r(f.t * 100) / 100, f.puntos ? f.puntos.map((q) => [Math.round(q[0]), Math.round(q[1]), Math.round(q[2] * 100) / 100]) : null]),
  } : null;
  const cuerpo = {
    ejercicio: inf.ej.id, nombre: inf.ej.nombre, repsApp: inf.corregida ? inf.corregida.app : inf.reps.length, repsReal: real,
    excluidas, comentario: comentario || '', version: VERSION,
    datos: { ...inf.datos, reps: inf.reps.map((x) => ({ n: x.n, tope: x.tope, v: x.v, rec: x.rec })) },
    pose: p && typeof CompressionStream !== 'undefined' ? await comprimirB64(JSON.stringify(p)) : null,
  };
  return nube.api('POST', '/api/fallos', cuerpo);
}
function abrirCorreccion() {
  const inf = informeActual; if (!inf) return;
  const base = inf.corregida ? inf.corregida.repsOriginales : inf.reps;
  const fuera = new Set(inf.corregida ? inf.corregida.excluidas : []);
  let total = inf.corregida ? inf.corregida.real : inf.reps.length;
  const pinta = () => {
    const quedan = base.filter((x) => !fuera.has(x.tope)).length;
    if (total < quedan) total = quedan;
    $('corr-cuerpo').innerHTML = `<p class="corr-nota">La app contó <b>${base.length}</b> rep${base.length === 1 ? '' : 's'}. Desmarca las que <b>no</b> fueron reps (por ejemplo al acomodarte o al sacar la barra).</p>
      <ul class="corr-lista">${base.map((x) => `<li><label class="${fuera.has(x.tope) ? 'no' : ''}"><input type="checkbox" data-tope="${x.tope}"${fuera.has(x.tope) ? '' : ' checked'}>
        <span>Rep ${x.n}${Number.isFinite(x.tope) ? ` <small>· llega arriba a los ${fmt(x.tope, 1)} s</small>` : ''}<br><small>${fmt(x.v, 2)} m/s${Number.isFinite(x.rec) ? ` · ${fmt(x.rec)} cm` : ''}</small></span></label></li>`).join('')}</ul>
      <div class="corr-total"><span>¿Cuántas reps hiciste en total?</span><div class="corr-paso"><button type="button" id="corr-menos" aria-label="Una menos">−</button><output id="corr-n">${total}</output><button type="button" id="corr-mas" aria-label="Una más">+</button></div></div>
      ${total > quedan ? `<p class="corr-nota">La app no vio ${total - quedan} rep${total - quedan === 1 ? '' : 's'}: cuentan para el RIR y el 1RM, pero sin velocidad.</p>` : ''}
      <label for="corr-coment" class="corr-nota">¿Algo más que falló? (opcional)</label>
      <textarea id="corr-coment" maxlength="500" placeholder="Ej.: contó una rep cuando me acomodaba, la velocidad no cuadra…">${esc($('corr-coment')?.value || '')}</textarea>
      <label class="corr-envio"><input type="checkbox" id="corr-enviar" checked> <span>Enviar este caso al equipo de FuerzaPro para mejorar la detección. Solo se envían los puntos del cuerpo que detectó la IA y tu corrección, nunca el video.</span></label>
      <div class="corr-botones"><button type="button" class="btn-sec" id="corr-cancelar">Cancelar</button><button type="button" class="btn-primary" id="corr-guardar">Guardar corrección</button></div>`;
    $('corr-cuerpo').querySelectorAll('[data-tope]').forEach((c) => (c.onchange = () => {
      const t = parseFloat(c.dataset.tope);
      if (c.checked) fuera.delete(t); else fuera.add(t);
      if (!c.checked && total > base.filter((x) => !fuera.has(x.tope)).length) total--;
      if (c.checked) total++;
      pinta();
    }));
    $('corr-menos').onclick = () => { total = Math.max(quedan, total - 1); pinta(); };
    $('corr-mas').onclick = () => { total = Math.min(100, total + 1); pinta(); };
    $('corr-cancelar').onclick = () => { $('corregir').style.display = 'none'; };
    $('corr-guardar').onclick = () => guardarCorreccion(inf, base, [...fuera], total, $('corr-enviar').checked, $('corr-coment').value.trim());
  };
  pinta();
  $('corregir').style.display = 'flex';
}
async function guardarCorreccion(inf, base, excluidas, real, enviar, comentario) {
  const btn = $('corr-guardar'); btn.disabled = true; btn.textContent = 'Guardando…';
  const pose = inf.id ? await almacen.leerPose(inf.id) : null;
  const app = inf.corregida ? inf.corregida.app : base.length;
  const e = POR_ID[inf.ej.id];
  let nuevo = null;
  try {
    if (pose && e && inf.datos && inf.datos.altura) {
      const d = { ...inf.datos };
      const c = calcularSerie(almacen.desempacarPose(pose), pose.dur, e, d, { excluir: excluidas, repsTotal: real, idSerie: inf.id });
      nuevo = crearInforme({ res: c.res, s: c.serie, tray: c.tray, tec: c.tec, pcv: c.pcv, datos: inf.datos, fps: c.fps, e });
      nuevo.id = inf.id; nuevo.fecha = inf.fecha; if (inf.pareja) nuevo.pareja = inf.pareja;
      nuevo.s.notas = [`Conteo corregido a mano: la app contó ${app} y hiciste ${real}.`, ...nuevo.s.notas];
      hist.actualizar(inf.id, registroDe(e, d, c.res, c.serie, c.tray, c.tec, nuevo, inf.datos.origen || 'video'));
    } else { // serie sin puntos guardados (version anterior o ya borrados): solo se corrige el numero
      nuevo = { ...inf, s: { ...inf.s, notas: [`Conteo corregido a mano: la app contó ${app} y hiciste ${real}. Las velocidades y el 1RM no se recalcularon (esta serie no guardó los puntos del cuerpo).`, ...inf.s.notas.filter((t) => !t.startsWith('Conteo corregido'))] } };
      if (inf.id) hist.actualizar(inf.id, { reps: real });
    }
    nuevo.corregida = { app, real, excluidas, repsOriginales: base };
    if (nuevo.id) await almacen.guardarInforme(nuevo);
    nube.sincronizar && nube.sincronizar();
  } catch (err) {
    btn.disabled = false; btn.textContent = 'Guardar corrección';
    return alert('No se pudo recalcular la serie: ' + (err.message || err));
  }
  $('corregir').style.display = 'none';
  const tieneVideo = !!(videoActual || (nuevo.id && await almacen.leerVideo(nuevo.id)));
  nuevo.videoCorregido = false;
  if (nuevo.id) await almacen.guardarInforme(nuevo);
  if (tieneVideo && pose && archivosSesion.has(nuevo.id)) { await rehacerVideo(nuevo, archivosSesion.get(nuevo.id)); }
  else mostrarInforme(nuevo, { video: videoActual, desde: vistaPrevia });
  if (!enviar) return aviso('Corrección guardada.', true);
  if (!nube.conectado()) return aviso('Corrección guardada. Para enviar el caso al equipo, inicia sesión en Perfil.', true);
  try { await enviarFallo(nuevo, pose, { real, excluidas, comentario }); aviso('Corrección guardada y enviada. ¡Gracias! Con esto mejoramos la detección.', true); }
  catch (err) { aviso('Corrección guardada, pero no se pudo enviar el caso: ' + (err.message || err), true); }
}
$('btn-corregir').onclick = abrirCorreccion;

// v2.55.1 Peso equivocado (por ejemplo puso 20 y eran 40): se vuelve a calcular la serie con los puntos del cuerpo
// guardados, sin el video (fuerza, potencia, RIR, 1RM), y se corrige también la serie del entrenamiento.
// cargaNueva: lo que se mueve en total (discos + barra o carro), o el lastre en ejercicios con peso corporal.
async function recalcularConPeso(id, cargaNueva) {
  const r = hist.leer().find((x) => x.id === id); if (!r) return null;
  const inf = (await almacen.leerInforme(id)) || informeDesdeRegistro(r);
  const e = POR_ID[inf.ej && inf.ej.id], pose = await almacen.leerPose(id), d0 = inf.datos;
  if (!e || !pose || !d0 || !d0.altura) return null; // serie vieja sin puntos guardados: no se puede recalcular
  const corporal = e.perfil === 'corporal', carro = corporal ? 0 : Math.max(0, (d0.carga || 0) - (d0.peso || 0));
  const peso = corporal ? cargaNueva : cargaNueva - carro;
  if (!(peso >= 0) || (!corporal && !(cargaNueva > 0))) return null;
  const d = { ...d0, peso, carga: peso + carro, masa: corporal ? Math.max(5, d0.pc * (e.fraccion || 1) + (e.asistido ? -peso : peso)) : peso + carro };
  const k = inf.corregida;
  const c = calcularSerie(almacen.desempacarPose(pose), pose.dur, e, d, { excluir: k ? k.excluidas : [], repsTotal: k ? k.real : null, idSerie: id });
  const datos = { ...d0, peso: d.peso, carga: d.carga, masa: d.masa };
  const nuevo = crearInforme({ res: c.res, s: c.serie, tray: c.tray, tec: c.tec, pcv: c.pcv, datos, fps: c.fps, e });
  nuevo.id = id; nuevo.fecha = inf.fecha || r.fecha; if (inf.pareja) nuevo.pareja = inf.pareja;
  if (k) { nuevo.corregida = k; nuevo.s.notas = [`Conteo corregido a mano: la app contó ${k.app} y hiciste ${k.real}.`, ...nuevo.s.notas]; }
  const antes = corporal ? d0.peso : d0.carga;
  nuevo.s.notas = [`Peso corregido: ${pk(antes || 0, 1)} ${UN()} → ${pk(cargaNueva, 1)} ${UN()}. Todo se volvió a calcular; el video con telemetría muestra todavía el peso anterior.`, ...nuevo.s.notas];
  const reg = registroDe(e, d, c.res, c.serie, c.tray, c.tec, nuevo, d0.origen || 'video');
  await almacen.guardarInforme(nuevo);
  hist.actualizar(id, reg);
  nube.sincronizar && nube.sincronizar();
  return { inf: nuevo, reg };
}
$('btn-peso').onclick = async () => {
  const inf = informeActual; if (!inf || !inf.id || !inf.datos) return;
  const e = POR_ID[inf.ej && inf.ej.id]; if (!e) return;
  const corporal = e.perfil === 'corporal', antes = corporal ? inf.datos.peso || 0 : inf.datos.carga;
  const txt = prompt(corporal ? (e.asistido ? `¿Cuánta asistencia usaste? (${UN()})` : `¿Cuánto lastre usaste? (${UN()}; 0 si fue solo tu peso)`) : `¿Cuánto peso moviste en total? (${UN()}${(inf.datos.carga || 0) > (inf.datos.peso || 0) ? ', discos + barra o máquina' : ''})`, U.paraCampo(antes, UA()));
  if (txt == null) return;
  const kg = U.aKg(parseFloat(String(txt).replace(',', '.')), UA());
  if (!Number.isFinite(kg) || kg < 0 || kg > 1000 || (!corporal && kg === 0)) return alert(`Escribe el peso en ${UN()}, por ejemplo 40.`);
  if (Math.abs(kg - antes) < 0.01) return;
  if (kg === antes) return;
  let r = null;
  try { r = await recalcularConPeso(inf.id, kg); } catch (err) { return alert('No se pudo recalcular la serie: ' + (err.message || err)); }
  if (!r) return alert('Esta serie no guardó los puntos del cuerpo, así que no se puede recalcular. Analiza el video otra vez con el peso correcto.');
  entrenar.alCorregirPeso(inf.id, kg, r.reg);
  // video con los dos lados (o dos piernas): el otro lado se grabó con el mismo peso, se corrige igual
  if (inf.pareja) { const r2 = await recalcularConPeso(inf.pareja, kg).catch(() => null); if (r2) entrenar.alCorregirPeso(inf.pareja, kg, r2.reg); }
  mostrarInforme(r.inf, { video: videoActual, desde: vistaPrevia });
  aviso('Peso corregido: se recalculó la serie.', true);
};
$('corregir').addEventListener('click', (ev) => { if (ev.target.id === 'corregir') $('corregir').style.display = 'none'; });

// v2.39.2 el boton del PDF ofrece «simple» (sin IA) o «completo con análisis de IA»
$('btn-pdf').onclick = () => { const o = $('r-pdf-op'); o.style.display = o.style.display === 'none' ? '' : 'none'; };
$('r-pdf-simple').onclick = () => pdfSerie(false);
$('r-pdf-ia').onclick = () => pdfSerie(true);
$('r-meta').onchange = () => { if (informeActual) guardarMetaRM(informeActual.ej.id, kgDe('r-meta') || 0); }; // v2.69.0 la meta se guarda en kg
async function pdfSerie(conIA) {
  if (!informeActual) return;
  const b = $(conIA ? 'r-pdf-ia' : 'r-pdf-simple'), txt = b.textContent;
  b.disabled = true; b.textContent = conIA ? 'Analizando con IA…' : 'Generando PDF…';
  try {
    let ia = null;
    if (conIA) { ia = await pedirIA(informeActual, datosIASerie(informeActual), videoActual && videoActual.blob); if (!ia) return; b.textContent = 'Generando PDF…'; }
    const { crearPDF } = await import('./pdf.js');
    // serie partida en dos lados: un solo PDF con los dos (primero el lado que se hizo primero) y su comparacion
    const sinIA = (x) => (conIA ? x : { ...x, ia: null });
    let A = sinIA(informeActual), pareja = null;
    const o = informeActual.pareja ? await almacen.leerInforme(informeActual.pareja) : null;
    if (o && o.reps && o.reps.length) {
      const t0 = (x) => (x.reps[0] ? x.reps[0].tope : 0);
      let B = sinIA(o); if (t0(o) < t0(informeActual)) { const x = A; A = B; B = x; }
      pareja = { inf: B, notas: notasInforme(B), textoTrayectoria: textoTrayectoria(B), textoCarga: textoCarga(B) };
    }
    const { blob, nombre } = await crearPDF(A, { unidad: UA(), video: videoActual, pareja, graficas: { barras: graficaBarras, trayectoria: graficaTrayectoria }, notas: notasInforme(A),
      textoTrayectoria: textoTrayectoria(A), textoCarga: textoCarga(A), version: VERSION, muestra: !plan.permiso('pdf') });
    if (!plan.permiso('pdf')) setTimeout(() => plan.mostrarMejora('Con tu plan el PDF sale como muestra (con marca de agua). Desde Plus sale completo.'), 600);
    await entregarPDF(blob, nombre);
  } catch (e) { console.error(e); alert((conIA ? 'No pude crear el PDF con IA: ' : 'No pude crear el PDF: ') + (e.message || e)); }
  finally { b.disabled = false; b.textContent = txt; }
}

// ------------------------------------------------------------------ graficas (canvas)
function lienzo(c) {
  // en el PDF se dibuja en un lienzo fuera de pantalla con tamano fijo y fondo propio
  const fijo = c.dataset && c.dataset.ancho;
  const dpr = fijo ? 2 : window.devicePixelRatio || 1;
  const w = fijo ? +c.dataset.ancho : c.clientWidth || 340, h = fijo ? +c.dataset.alto : c.clientHeight || 190;
  c.width = w * dpr; c.height = h * dpr; const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  if (fijo) { ctx.fillStyle = '#141821'; ctx.fillRect(0, 0, w, h); }
  ctx.font = '11px system-ui, Roboto, sans-serif'; return { ctx, w, h };
}
function graficaBarras(c, vals, mvt, parcial) {
  const { ctx, w, h } = lienzo(c);
  const top = Math.max(...vals, mvt) * 1.15, x0 = 34, y0 = h - 22, alto = y0 - 10, ancho = (w - x0 - 6) / vals.length;
  ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'right';
  for (let k = 0; k <= 4; k++) { const v = top * k / 4, y = y0 - alto * v / top;
    ctx.fillText(v.toFixed(2), x0 - 6, y + 4); ctx.strokeStyle = '#262c3d'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(w, y); ctx.stroke(); }
  const mejor = Math.max(...vals.filter((v, i) => !parcial[i]), 0);
  vals.forEach((v, i) => {
    const bh = alto * v / top, x = x0 + i * ancho + ancho * 0.18;
    ctx.fillStyle = parcial[i] ? '#6b5a2a' : v === mejor ? '#5adc78' : '#5aa0ff';
    ctx.beginPath(); ctx.roundRect(x, y0 - bh, ancho * 0.64, bh, 4); ctx.fill();
    ctx.fillStyle = '#f0f2f5'; ctx.textAlign = 'center'; ctx.fillText(v.toFixed(2), x + ancho * 0.32, y0 - bh - 4);
    ctx.fillStyle = '#8e95a5'; ctx.fillText(String(i + 1), x + ancho * 0.32, h - 6);
  });
  const ym = y0 - alto * mvt / top; ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ff9628'; ctx.beginPath(); ctx.moveTo(x0, ym); ctx.lineTo(w, ym); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ff9628'; ctx.textAlign = 'left'; ctx.fillText('MVT', x0 + 4, ym - 4);
}
function graficaLinea(c, puntos, etiqueta) {
  const { ctx, w, h } = lienzo(c);
  if (puntos.length < 1) { ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'center'; ctx.fillText('Aún no hay series de este ejercicio', w / 2, h / 2); return; }
  const ys = puntos.map((p) => p.y), lo = Math.min(...ys) * 0.95, hi = Math.max(...ys) * 1.05 || 1;
  const x0 = 40, y0 = h - 22, ah = y0 - 12, aw = w - x0 - 10;
  const X = (i) => x0 + (puntos.length === 1 ? aw / 2 : aw * i / (puntos.length - 1)), Y = (v) => y0 - ah * (v - lo) / ((hi - lo) || 1);
  ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'right';
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3, y = Y(v); ctx.fillText(Math.round(v), x0 - 6, y + 4);
    ctx.strokeStyle = '#262c3d'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.strokeStyle = '#ff9628'; ctx.lineWidth = 2.5; ctx.beginPath();
  puntos.forEach((p, i) => (i ? ctx.lineTo(X(i), Y(p.y)) : ctx.moveTo(X(i), Y(p.y)))); ctx.stroke();
  ctx.fillStyle = '#ff9628'; puntos.forEach((p, i) => { ctx.beginPath(); ctx.arc(X(i), Y(p.y), 3.5, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'center';
  [0, puntos.length - 1].forEach((i) => ctx.fillText(puntos[i].x, X(i), h - 6));
  ctx.textAlign = 'left'; ctx.fillText(etiqueta, x0 + 4, 12);
}

function graficaTrayectoria(c, caminos) {
  const { ctx, w, h } = lienzo(c);
  const colores = ['#5adc78', '#5aa0ff', '#ff9628', '#ec48c8', '#ffd640', '#7fe0e0', '#c99bff', '#ff7b7b'];
  caminos = caminos || [];
  if (!caminos.length) { ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'center'; ctx.fillText('Sin datos de trayectoria', w / 2, h / 2); return; }
  const todos = caminos.flat();
  const ymin = Math.min(0, ...todos.map((p) => p[1])), ymax = Math.max(...todos.map((p) => p[1]));
  const xmax = Math.max(10, ...todos.map((p) => Math.abs(p[0])));
  const altoCm = ymax - ymin || 1, esc = Math.min((h - 30) / altoCm, (w / 2 - 30) / xmax);
  const cx = w / 2, by = h - 18 + ymin * esc;
  ctx.strokeStyle = '#262c3d'; ctx.lineWidth = 1;
  for (let x = -Math.floor(xmax / 5) * 5; x <= xmax; x += 5) { ctx.beginPath(); ctx.moveTo(cx + x * esc, 6); ctx.lineTo(cx + x * esc, h - 16); ctx.stroke(); }
  ctx.setLineDash([6, 5]); ctx.strokeStyle = '#8e95a5'; ctx.beginPath(); ctx.moveTo(cx, 6); ctx.lineTo(cx, h - 16); ctx.stroke(); ctx.setLineDash([]);
  caminos.forEach((pts, k) => {
    ctx.strokeStyle = colores[k % colores.length]; ctx.lineWidth = 2.5; ctx.beginPath();
    pts.forEach((p, j) => { const X = cx + p[0] * esc, Y = by - p[1] * esc; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
  });
  ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'center'; ctx.fillText('← cm horizontales · cada color es una rep →', cx, h - 3);
  ctx.textAlign = 'left'; ctx.fillText(`${Math.round(ymax)} cm`, 4, by - ymax * esc + 4);
}
function graficaPerfil(c, p, e) {
  const { ctx, w, h } = lienzo(c);
  if (!p || p.n < 1) { ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'center'; ctx.fillText('Aún no hay series de este ejercicio', w / 2, h / 2); return; }
  const vmax = Math.max(...p.vels, p.v0 && p.confianza !== 'baja' ? Math.min(p.v0, Math.max(...p.vels) * 1.6) : 0) * 1.1;
  const cmax = Math.max(...p.cargas, p.rm || 0) * 1.1;
  const x0 = 44, y0 = h - 26, aw = w - x0 - 10, ah = y0 - 12;
  const X = (v) => x0 + aw * v / vmax, Y = (c2) => y0 - ah * c2 / cmax;
  ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'right';
  for (let k = 0; k <= 4; k++) { const c2 = cmax * k / 4, y = Y(c2); ctx.fillText(Math.round(c2), x0 - 6, y + 4);
    ctx.strokeStyle = '#262c3d'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.textAlign = 'center';
  for (let k = 0; k <= 4; k++) { const v = vmax * k / 4; ctx.fillText(v.toFixed(2), X(v), h - 10); }
  ctx.fillText('velocidad de la rep más rápida (m/s) →', x0 + aw / 2, h - 0.5 + 0);
  if (p.a !== undefined) {
    ctx.strokeStyle = p.confianza === 'baja' ? '#6b5a2a' : '#ff9628'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(X(p.mvt), Y(p.a + p.b * p.mvt)); const vf = Math.min(vmax, p.v0); ctx.lineTo(X(vf), Y(Math.max(0, p.a + p.b * vf))); ctx.stroke();
  }
  ctx.fillStyle = '#5aa0ff'; p.cargas.forEach((c2, i) => { ctx.beginPath(); ctx.arc(X(p.vels[i]), Y(c2), 5, 0, 7); ctx.fill(); });
  ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ff7b7b'; ctx.beginPath(); ctx.moveTo(X(p.mvt), 8); ctx.lineTo(X(p.mvt), y0); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ff7b7b'; ctx.textAlign = 'left'; ctx.fillText(`MVT ${p.mvt.toFixed(2)}`, X(p.mvt) + 4, 16);
  if (p.rm && p.confianza !== 'baja') { ctx.fillStyle = '#5adc78'; ctx.beginPath(); ctx.arc(X(p.mvt), Y(p.rm), 6, 0, 7); ctx.fill();
    ctx.fillText(`1RM ≈ ${Math.round(p.rm)} kg`, X(p.mvt) + 8, Y(p.rm) + 4); }
  ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'left'; ctx.fillText(e.perfil === 'corporal' ? 'kg (cuerpo + lastre)' : 'kg', x0 + 4, 10);
}
function graficaSemanas(c, semanas) {
  const { ctx, w, h } = lienzo(c);
  const top = Math.max(1, ...semanas.map((s) => s.tonelaje)) * 1.15, x0 = 46, y0 = h - 22, alto = y0 - 10, ancho = (w - x0 - 6) / semanas.length;
  ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'right';
  for (let k = 0; k <= 3; k++) { const v = top * k / 3, y = y0 - alto * v / top;
    ctx.fillText(v >= 1000 ? (v / 1000).toFixed(1) + ' t' : Math.round(v), x0 - 6, y + 4); ctx.strokeStyle = '#262c3d'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(w, y); ctx.stroke(); }
  semanas.forEach((s, i) => {
    const bh = alto * s.tonelaje / top, x = x0 + i * ancho + ancho * 0.18;
    ctx.fillStyle = i === semanas.length - 1 ? '#5adc78' : '#5aa0ff';
    if (bh > 0) { ctx.beginPath(); ctx.roundRect(x, y0 - bh, ancho * 0.64, bh, 4); ctx.fill(); }
    ctx.fillStyle = '#8e95a5'; ctx.textAlign = 'center';
    ctx.fillText(s.ini.toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }).replace('.', ''), x + ancho * 0.32, h - 6);
  });
}

// ------------------------------------------------------------------ historial
let pestana = 'h-sesiones';
document.querySelectorAll('#h-pestanas .chip').forEach((b) => (b.onclick = () => {
  pestana = b.dataset.p;
  document.querySelectorAll('#h-pestanas .chip').forEach((x) => x.classList.toggle('active', x === b));
  document.querySelectorAll('.h-panel').forEach((x) => (x.style.display = x.id === pestana ? '' : 'none'));
  pintarHistorial();
}));
const nombreDe = (r) => (POR_ID[r.ejercicio] || {}).nombre || r.nombre || r.ejercicio;
// borra una serie analizada: registro, informe y video (y en la nube al sincronizar)
function borrarSerieHist(id) {
  if (!confirm('¿Borrar esta serie del historial? También se borran su informe y su video. No se puede deshacer.')) return false;
  hist.borrar(id); almacen.borrarSerie(id);
  return true;
}
function pintarHistorial() {
  const lista = hist.leer();
  if (pestana === 'h-actividades') {
    leerActs().then((acts) => {
    $('h-lista-act').innerHTML = acts.length ? acts.map((a) => `<div class="serie" data-act="${a.id}" role="button"><span>${a.icono || '🏃'} <b>${esc(a.nombre)}</b> · ${new Date(a.fecha).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })}</span>
      <span>${a.total} ${esc((a.contador || '').toLowerCase())}${a.ritmo ? ` · ${fmt(a.ritmo)} ${esc(a.unidad)}` : ''}${a.alertas.some((x) => x.nivel === 'aviso') ? ' · ⚠' : ''}</span></div>`).join('')
      : '<p class="vacio">Aún no analizas cardio, boxeo ni HIIT. En Analizar elige, por ejemplo, Correr en cinta, Bicicleta estática o Boxeo.</p>';
    $('h-lista-act').querySelectorAll('[data-act]').forEach((x) => (x.onclick = () => abrirActividad(x.dataset.act)));
    });
    return;
  }
  if (pestana === 'h-sesiones') {
    graficaSemanas($('g-semana'), tonelajeSemanal(lista));
    const ses = agruparSesiones(lista, POR_ID);
    $('h-lista-ses').innerHTML = ses.length ? ses.map((s) => `<div class="sesion">
      <div class="sesion-cab"><strong>${s.fecha.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
        <small>${s.series.length} series · ${s.reps} reps</small></div>
      <small>${pk(s.tonelaje)} ${UN()} movidos${s.rpeMedio ? ` · RPE medio ${fmt(s.rpeMedio, 1)}` : ''}${s.duracionMin >= 5 ? ` · ${Math.round(s.duracionMin)} min` : ''}</small>
      ${s.ejercicios.map((e) => `<div class="sesion-ej"><b>${esc(e.nombre)}</b>
        ${e.series.map((r, k) => `<div class="serie" data-abrir="${r.id}" role="button"><span>${k + 1}. ${e.perfil === 'corporal' ? (r.carga ? '+' + pk(r.carga, 1) + ' ' + UN() : 'corporal') : pk(r.carga, 1) + ' ' + UN()} × ${r.reps}</span>
          <span>${fmt(r.vMejor, 2)} m/s · −${fmt(r.perdida)} % · RPE ${r.rpe ?? '--'}${(r.alertas || []).length ? ' · ⚠' : ''}</span>
          <button type="button" class="serie-borrar" data-borrar="${r.id}" aria-label="Borrar serie">🗑️</button></div>`).join('')}
        ${e.fatiga !== null ? `<div class="fatiga">Tu rep más rápida cayó ${fmt(e.fatiga)} % de la 1.ª a la última serie${e.fatiga > 15 ? ': fatiga acumulada alta.' : '.'}</div>` : ''}
      </div>`).join('')}
    </div>`).join('') : '<p class="vacio">Todavía no hay sesiones. Analiza tu primer video y aparecerá aquí.</p>';
    $('h-lista-ses').querySelectorAll('[data-borrar]').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); if (borrarSerieHist(b.dataset.borrar)) pintarHistorial(); }));
    $('h-lista-ses').querySelectorAll('[data-abrir]').forEach((x) => (x.onclick = () => abrirSerie(x.dataset.abrir, 'v-historial')));
    return;
  }
  if (pestana === 'h-progreso') {
    const usados = [...new Set(lista.map((r) => r.ejercicio))].filter((id) => POR_ID[id]);
    const sel = $('h-ej'), previo = sel.value;
    sel.innerHTML = usados.length ? usados.map((id) => `<option value="${id}">${esc(POR_ID[id].nombre)}</option>`).join('') : '<option>Sin series todavía</option>';
    if (usados.includes(previo)) sel.value = previo; else if (usados.includes(ej.id)) sel.value = ej.id;
    const e = POR_ID[sel.value];
    const delEj = lista.filter((r) => e && r.ejercicio === e.id && r.rm);
    const corporal = e && e.perfil === 'corporal';
    graficaLinea($('g-hist'), delEj.map((r) => ({ x: new Date(r.fecha).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }),
      y: corporal ? r.rmLastre : r.rm })), corporal ? '1RM estimado (kg de lastre)' : '1RM estimado (kg)');
    const p = e ? perfilCargaVelocidad(lista, e) : null;
    graficaPerfil($('g-perfil'), p, e || ej);
    const ultimoRM = delEj.length ? (corporal ? delEj[delEj.length - 1].rm : delEj[delEj.length - 1].rm) : null;
    const cal = sugerirCalibracion(p && p.rm && p.confianza !== 'baja' ? p.rm : ultimoRM);
    const guia = cal ? `Para ${p && p.confianza === 'alta' ? 'mantenerlo al día' : 'calibrarlo'}: haz series de 2–3 reps <b>lo más rápido posible</b> con ${cal.map((c) => `${pk(c.carga, 1)} ${UN()} (~${c.pct} %)`).join(', ')}${corporal ? ' de masa total (cuerpo + lastre)' : ''}.` : 'Para calibrarlo: haz series de 2–3 reps lo más rápido posible con 3 pesos distintos (ligero, medio y pesado).';
    const mvtTxt = p ? (p.mvtPersonal ? `Tu velocidad mínima (MVT): <b>${fmt(p.mvt, 2)} m/s</b>, medida en ${p.nFinales} series llevadas cerca del fallo.`
      : `Velocidad mínima (MVT): ${fmt(p.mvt, 2)} m/s (valor promedio). Se personaliza cuando tengas 2 series llevadas cerca del fallo (≥30 % de pérdida y 4+ reps).`) : '';
    $('h-perfil').innerHTML = !p || p.n < 2
      ? `Necesitas series con al menos 2 pesos distintos de este ejercicio. ${guia}`
      : p.confianza === 'baja' ? `Perfil con confianza baja${p.motivo ? ': ' + p.motivo : '.'} ${guia}<br>${mvtTxt}`
      : `<b>1RM ≈ ${pk(p.rm, 1)} ${UN()}</b> · confianza <b>${p.confianza}</b> (${p.n} pesos${p.n >= 3 ? `, ajuste R² ${fmt(p.r2, 2)}` : ''}). Desde ahora tus series de este ejercicio usan este perfil para el 1RM y el RIR.<br>${mvtTxt}<br>${guia}`;
    return;
  }
  $('h-lista').innerHTML = lista.length ? [...lista].reverse().map((r) => {
    const x = POR_ID[r.ejercicio] || { nombre: nombreDe(r), perfil: r.perfil };
    return `<div class="historial-item" data-abrir="${r.id}" role="button"><div><strong>${esc(x.nombre)}</strong>
      <small class="ver">Toca para ver el análisis completo</small>
      <small>${new Date(r.fecha).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' })} · ${x.perfil === 'corporal' ? (r.carga ? '+' + pk(r.carga, 1) + ' ' + UN() : 'peso corporal') : pk(r.carga, 1) + ' ' + UN()} × ${r.reps} · RPE ${r.rpe ?? '--'}${r.origen === 'vivo' ? ' · en vivo' : ''}</small></div>
      <div class="der"><b>${r.rm ? pk(x.perfil === 'corporal' ? r.rmLastre : r.rm, 0) + ' ' + UN() : '--'}</b><small>1RM est.</small>
      <button type="button" class="btn-sec peligro" data-borrar="${r.id}" style="padding:5px 10px;margin-top:6px;font-size:12px">🗑️ Borrar</button></div></div>`;
  }).join('') : '<p class="vacio">Todavía no hay series. Analiza tu primer video y aparecerá aquí.</p>';
  $('h-lista').querySelectorAll('[data-borrar]').forEach((b) => (b.onclick = (ev) => {
    ev.stopPropagation();
    if (borrarSerieHist(b.dataset.borrar)) pintarHistorial();
  }));
  $('h-lista').querySelectorAll('[data-abrir]').forEach((x) => (x.onclick = () => abrirSerie(x.dataset.abrir, 'v-historial')));
}
$('h-ej').onchange = pintarHistorial;
function descargarBlob(blob, nombre) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
$('h-exportar').onclick = () => descargarBlob(hist.exportar(), `analizador-fuerza-respaldo-${new Date().toISOString().slice(0, 10)}.json`);
$('h-excel').onclick = async () => {
  if (!plan.permiso('excel')) return plan.mostrarMejora('Exportar a Excel es parte de Plus.');
  const lista = hist.leer();
  if (!lista.length) return alert('Todavía no hay series para exportar.');
  const nombre = `analizador-fuerza-${new Date().toISOString().slice(0, 10)}.xlsx`, blob = exportarExcel(lista, POR_ID);
  const f = new File([blob], nombre, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'FuerzaPro' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  descargarBlob(blob, nombre);
};
$('h-importar').onclick = () => $('h-archivo').click();
$('h-archivo').onchange = async () => {
  const f = $('h-archivo').files[0]; if (!f) return;
  try { const n = await hist.importar(f); alert(`Se restauraron ${n} series.`); pintarHistorial(); }
  catch (e) { alert('Ese archivo no es una copia de seguridad válida.'); }
  $('h-archivo').value = '';
};

// ------------------------------------------------------------------ modo en vivo
$('btn-vivo').onclick = async (e) => {
  e.stopPropagation();
  if (!(await salud.asegurar())) return; // v2.62.0
  const d = leerDatos(); if (!d) return;
  vista('v-vivo');
  vivo.abrir({ ej, datos: d, calidad: $('in-calidad').value, alTerminar: (archivoGrabado) => {
    vista('v-form');
    ponerArchivo(archivoGrabado);
    origen = 'vivo';
    analizarArchivo();
  } }).catch((err) => { vista('v-form'); alert(err.message || String(err)); });
};

// ------------------------------------------------------------------ enlace con la pestaña Entrenar
// Una serie del entrenamiento pide su analisis: se elige el ejercicio y se pone el peso (sin la barra).
function analizarDesdeEntreno({ ej: id, kg, serie, nombre }) {
  if (!POR_ID[id]) return;
  elegir(POR_ID[id]);
  if (kg > 0) {
    const carro = usaCarro() ? kgDe('in-carro') : 0;
    const peso = Math.round((kg - carro) * 100) / 100;
    ponerKg('in-peso', peso > 0 ? peso : kg); cargaTotal();
  }
  vista('v-form');
  aviso(`🎥 Serie ${serie} de ${nombre}${kg > 0 ? ` (${pk(kg, 1)} ${UN()} en total)` : ''}: graba o elige el video y pulsa Analizar. El resultado se guarda en tu entrenamiento.`, true);
}

// ------------------------------------------------------------------ inicio
(function iniciar() {
  if (leer('af_altura')) $('in-altura').value = leer('af_altura');
  ponerKg('in-pc', leer('af_pc') || 77.8); // sin peso guardado: 77,8 kg de ejemplo, convertido si la app está en libras
  // v2.59.0 una sola vez: quien tenía «Normal» (la de antes por defecto) pasa a «Automática»
  if (leer('af_calidad') === 'normal' && !leer('af_calidad_auto')) guardar('af_calidad', 'auto');
  guardar('af_calidad_auto', 1);
  if (leer('af_calidad')) $('in-calidad').value = leer('af_calidad');
  $('buscar-ej').oninput = pintarLista;
  $('buscar-ej').onfocus = () => { document.body.classList.add('buscando'); subirBuscador(); };
  $('buscar-ej').onblur = () => document.body.classList.remove('buscando');
  try { pintarElegido(); } catch (e) { console.error(e); }
  pintarLista(); ajustarCampos(); pintarEsqueleto();
  $('version').textContent = `Versión ${VERSION}`;
  nutricion.iniciar();
  vista3d.iniciar();
  atras.iniciar();
  guardia(false);
  try { $('in-estela').checked = localStorage.getItem('af_estela') === '1'; } catch (e) { /* nada */ }
  $('in-estela').onchange = () => { try { localStorage.setItem('af_estela', $('in-estela').checked ? '1' : '0'); } catch (e) { /* nada */ } };
  // v2.40.0 conteo anonimo de uso: una vez al dia, un identificador al azar del telefono (no es la cuenta)
  try {
    const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
    if (localStorage.getItem('af_visita') !== hoy) {
      let anon = localStorage.getItem('af_anon');
      if (!anon) { anon = crypto.randomUUID(); localStorage.setItem('af_anon', anon); }
      const plataforma = nube.esIOS() ? 'ios' : document.referrer.startsWith('android-app://') || 'getDigitalGoodsService' in window ? 'play' : 'web'; // v2.50.2 Safari en iPhone cuenta como web
      fetch('/api/visita', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ anon, plataforma, cuenta: nube.conectado() }) })
        .then((r) => { if (r.ok) try { localStorage.setItem('af_visita', hoy); } catch (e) { /* nada */ } }).catch(() => {});
    }
    // v2.65.0 con cuenta: desde dónde la usa (solo el tipo), una vez al día, para el panel de suscripciones
    if (nube.conectado() && localStorage.getItem('af_plat_dia') !== hoy) {
      const plataforma = nube.esIOS() ? 'ios' : document.referrer.startsWith('android-app://') || 'getDigitalGoodsService' in window ? 'play' : 'web';
      nube.api('POST', '/api/yo/plataforma', { plataforma }).then((r) => { if (r && r.ok) try { localStorage.setItem('af_plat_dia', hoy); } catch (e) { /* nada */ } }).catch(() => {});
    }
  } catch (e) { /* sin almacenamiento: no se cuenta */ }
  comunidad.iniciar({ vista, porId: POR_ID, guardarRutina: (n, ejs) => entrenar.guardarRutina(n, ejs) });
  perfil.iniciar({ vista, version: VERSION, porId: POR_ID, abrirProgreso: (e) => entrenar.abrirProgreso(e), abrirEstadisticas: (dias) => entrenar.abrirEstadisticas(dias), miniMusculos: (c) => entrenar.pintarMiniMusculos(c), abrirEjercicios: () => entrenar.abrirEjercicios(),
    abrirSerie: (id) => abrirSerie(id, 'v-perfil'), alias: () => comunidad.aliasPropio(), verPerfil: (a) => comunidad.verPerfil(a) });
  try { anual.iniciar({ porId: POR_ID, alias: () => comunidad.aliasPropio() }); } catch (e) { console.warn(e); } // v2.82.0
  document.querySelectorAll('[data-volver]').forEach((b) => (b.onclick = () => vista(b.dataset.volver)));
  entrenar.iniciar({ ejercicios: EJERCICIOS, porId: POR_ID, vista, analizar: analizarDesdeEntreno, abrirSerie: (id) => abrirSerie(id, 'v-entrenar'), recalcularPeso: recalcularConPeso, abrirActividad: (id) => abrirActividad(id, 'v-entrenar'), analizable: (id) => !!tipoActividad(POR_ID[id]), compartir: (en, recs, img) => comunidad.compartir(en, recs, img), compartido: (id) => comunidad.compartido(id), alias: () => comunidad.aliasPropio(), aviso }).then(() => {
    entrenar.alCambiarVista((document.querySelector('.view.active') || {}).id || 'v-entrenar'); // v2.82.0 al actualizar se vuelve a la pestaña en que estaba
    // nube: al recibir cambios de otro dispositivo se repinta lo que este a la vista
    nube.iniciar({
      alCambiar: async () => {
        await entrenar.recargar();
        nutricion.pintar(); perfil.pintar();
        if (leer('af_altura')) $('in-altura').value = leer('af_altura');
        if (leer('af_pc')) ponerKg('in-pc', leer('af_pc'));
        if ($('v-historial').classList.contains('active')) pintarHistorial();
      },
      alEstado: (e) => perfil.pintarNube(e),
    });
    // primera vez sin cuenta: pantalla de bienvenida (Google, correo o explorar sin cuenta)
    const repintar = () => { perfil.pintar(); if ($('v-comunidad').classList.contains('active')) comunidad.pintar(); };
    window.addEventListener('af-sesion', () => { repintar(); plan.actualizar().then(() => { perfil.pintar(); setTimeout(plan.avisos, 1500); }); });
    window.addEventListener('af-plan', () => perfil.pintar()); // compra con Google Play (v2.37.0)
    plan.actualizar().then(() => { perfil.pintar(); setTimeout(plan.avisos, 1500); }); // plan de suscripcion (v2.33.0); v2.60.0 avisos de planes y regalos
    bienvenida.iniciar({ alTerminar: () => { repintar(); setTimeout(() => tour.iniciar(), 400); } });
    // v2.41.0 tour de la app la primera vez (si la bienvenida está abierta, el tour sale al cerrarla)
    if ($('bienvenida').style.display !== 'flex') setTimeout(() => tour.iniciar(), 900);
  });
  // la app se mudo a Cloudflare: en la direccion vieja se indica como llevarse los datos
  if (location.hostname.endsWith('github.io')) {
    const a = $('aviso');
    a.innerHTML = '📦 <b>FuerzaPro se mudó a <a href="https://fuerzapro.pages.dev" style="color:inherit">fuerzapro.pages.dev</a></b>. Para llevar tus datos: aquí ve a Perfil → 💾 Guardar respaldo; luego abre la nueva dirección, instálala y usa Perfil → ♻️ Restaurar.';
    a.style.display = 'block'; a.classList.add('ok');
  }
  if (!('VideoEncoder' in window) && !('MediaRecorder' in window)) aviso('Tu navegador no puede crear el video con telemetría, pero sí el análisis. Usa Chrome actualizado.');
  const viendo = (id) => $(id).classList.contains('active');
  try { version.iniciar({ version: VERSION, vista, ocupado: () => viendo('v-progreso') || viendo('v-vivo') || (!!archivo && viendo('v-form')) }); versionLista = true; } catch (e) { console.warn(e); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
