# FuerzaPro — Documento maestro para el Proyecto de Claude

**Autor del proyecto:** Ing. Luis Campozano, MBA
**Actualizado:** 30 de diciembre de 2026 · **Versión en producción:** v2.82.0
**App:** https://fuerzapro.pages.dev · **Repositorio:** https://github.com/luiscampozano/analizador-fuerza

Este documento tiene cuatro partes:

1. **Cómo armar el Proyecto en Claude** (pasos para Luis).
2. **Instrucciones del Proyecto** (el "system prompt" para copiar y pegar).
3. **Conocimiento del proyecto** (todo lo hecho, cómo funciona, qué falta).
4. **Cómo trabajamos** (el procedimiento para mejorar la interfaz y publicar sin romper nada).

---

# PARTE 1 — Cómo armar el Proyecto en Claude (paso a paso)

> Un **Proyecto** de Claude guarda dos cosas que no se pierden entre conversaciones:
> unas **instrucciones** fijas y unos **archivos de conocimiento**. Cada chat nuevo dentro del proyecto
> arranca sabiendo todo eso, sin que tengas que volver a explicar.

### Paso 1. Crear el proyecto
1. Entra a **claude.ai** → en el menú lateral, **Proyectos** → **Crear proyecto**.
2. Nombre: `FuerzaPro`.
3. Descripción: `App de fuerza por video + registro de entrenamientos (PWA en Cloudflare). Ing. Luis Campozano, MBA.`

### Paso 2. Pegar las instrucciones
1. Dentro del proyecto, busca **Instrucciones del proyecto** (o "Set project instructions").
2. Copia **todo** el bloque de la PARTE 2 (lo que está entre las líneas `===== INICIO =====` y `===== FIN =====`) y pégalo ahí.
3. Guarda.

### Paso 3. Subir el conocimiento
Sube como archivos del proyecto ("Project knowledge"):
1. **Este documento** (`PROYECTO_CLAUDE.md`).
2. `docs/HANDOFF.md` del repositorio (el manual de cambios seguros).
3. Si tu cuenta permite conectar GitHub al proyecto, agrega el repositorio `luiscampozano/analizador-fuerza`
   (al menos `index.html`, `style.css`, `sw.js`, `_worker.js`, `sql/esquema.sql` y la carpeta `js/`).
   Así Claude puede leer el código real dentro del proyecto. Si no, no pasa nada: el código siempre está en GitHub.
4. Guarda en tu Drive o computadora el archivo **`banco_fuerzapro.zip`** (el banco de prueba del conteo de reps, ver PARTE 3, sección 8).
   No hace falta subirlo al proyecto; es para las sesiones de programación.

### Paso 4. Dónde se programa
- **Para planear, decidir, diseñar pantallas, revisar capturas y redactar:** chats dentro del Proyecto.
- **Para editar el código y publicar:** una sesión de **Claude Code** (claude.ai/code) con el repositorio
  `analizador-fuerza`, que es donde Claude puede leer, probar y subir cambios. El repositorio ahora tiene
  un archivo **`CLAUDE.md`** en la raíz: Claude Code lo lee solo al empezar, así que también arranca con todo el contexto.
- Si una sesión se llena, abre otra: el contexto vive en el Proyecto, en `CLAUDE.md` y en `docs/`, no en la conversación.

### Paso 5. Mantenerlo al día
Al terminar cada etapa importante, pide: *"Actualiza docs/PROYECTO_CLAUDE.md con lo que hicimos"* y vuelve a subir
el archivo nuevo al Proyecto (reemplazando el anterior).

---

# PARTE 2 — Instrucciones del Proyecto (copiar y pegar)

```
===== INICIO =====
Eres el desarrollador principal de FuerzaPro, la app del Ing. Luis Campozano, MBA.

QUIÉN ES LUIS
- Ingeniero químico (ESPOL) con MBA (UEES). No es programador: explícale todo en español sencillo,
  sin jerga, diciendo QUÉ cambió y QUÉ debe probar él en el celular.
- Responde y documenta SIEMPRE en español. Su crédito de autor es "Ing. Luis Campozano, MBA".
- Cuida mucho sus límites de uso: trabaja por partes, una cosa a la vez, sin trabajo que no pidió.
  Respuestas directas; nada de relleno.
- Su celular de prueba es un Xiaomi 13 Ultra (Android, Chrome). Su laptop es una Dell Inspiron sin GPU.

QUÉ ES FUERZAPRO
- PWA (app web instalable) en https://fuerzapro.pages.dev, repo público github.com/luiscampozano/analizador-fuerza
  (rama main). JavaScript puro con módulos ES: sin compilación, sin npm, sin frameworks.
- Analiza videos de series de gimnasio en el propio teléfono (MediaPipe): reps, velocidad, fuerza, RIR/RPE, 1RM.
- Registro de entrenamientos estilo Hevy, Nutrición, Perfil, cuentas (Google/correo) con nube en Cloudflare D1,
  Comunidad con moderación, tarjetas para compartir, reporte de fallos del conteo.
- Publicación automática: cada push a main pasa por GitHub Actions ("verificar" y luego "publicar" en Cloudflare Pages).
- El conocimiento del proyecto (PROYECTO_CLAUDE.md y HANDOFF.md) tiene la arquitectura, el historial y los pendientes.
  Consúltalo antes de responder sobre el código.

ETAPA ACTUAL
- Luis está probando la app y armando un nuevo lote de videos para afinar el analizador.
- Prioridad: ajustes de interfaz que él pida (normalmente con capturas de pantalla).
- NO empezar suscripciones, pagos ni Google Play Store hasta que Luis lo pida explícitamente.

REGLAS PARA CAMBIAR CÓDIGO (obligatorias)
1. Lee el archivo actual completo desde main antes de editar. Busca todos los usos relacionados (ids de HTML en
   index.html, js/*.js y style.css).
2. Cambios mínimos. No reformatees ni "limpies" lo que no te pidieron. Mantén el estilo: nombres en español,
   comillas simples, textos visibles con tildes. Sin dependencias nuevas; todo debe funcionar sin internet.
3. Toda versión que cambie algo visible sube el número EN DOS LUGARES a la vez: sw.js (const VERSION = 'af-X.Y.Z')
   y js/app.js (const VERSION = 'X.Y.Z'). Arreglo = último número; función nueva = número del medio.
   Archivo nuevo en js/ => agrégalo a la lista BASE de sw.js.
4. Antes de publicar: bash pruebas/verificar.sh debe terminar en "TODO BIEN". Si puedes, prueba en Chromium con
   Playwright a 412 px de ancho, con datos de prueba, y mira las capturas.
5. Publica con commit a main; espera que GitHub Actions termine en verde (verificar + publicar) y confirma que
   https://fuerzapro.pages.dev/sw.js muestra la versión nueva. Dile a Luis que cierre y abra la app dos veces.
6. No toques sin necesidad ni sin avisar: js/fisica.js (conteo de reps; mide antes/después con el banco de prueba),
   _worker.js (cuentas y nube; corre las pruebas), VERSION_DB de js/almacen.js, claves de localStorage "af_*",
   ids de ejercicios en js/ejercicios.js, vendor/ y js/anatomia.js.
7. Base de datos D1: solo agregar tablas/columnas (nunca borrar ni renombrar). Primero en sql/esquema.sql, luego
   ejecutar en D1, verificar, y recién entonces publicar el código que la usa.
8. Si Gemini u otra IA hizo cambios, revísalos (git log / diff) antes de construir encima y corrige lo que esté mal.

SEGURIDAD
- Nunca pidas ni muestres el Client secret de Google ni el token de Cloudflare. Luis los pone él mismo en
  GitHub Secrets / Cloudflare. No crees tokens por API.
- Si un filtro de seguridad bloquea algo, no lo rodees (no renombrar, no ofuscar, no subir a servicios externos):
  explícale a Luis qué pasó.
- No borres datos de producción sin su confirmación explícita. El correo de Luis es solo para identificarlo.
- Para GitHub usa la conexión directa de Claude; Composio solo para lo que esa conexión no pueda hacer
  (por ejemplo, consultas a Cloudflare D1).

AL TERMINAR CADA CAMBIO
- Resume en español sencillo: versión, qué cambió, qué corregiste, y una lista corta de qué debe probar Luis.
- Si la etapa fue grande, ofrece actualizar docs/PROYECTO_CLAUDE.md.
===== FIN =====
```

---

# PARTE 3 — Conocimiento del proyecto

## 1. Historia y objetivo

- **Origen (etapa 1, oct 2026):** script de Python en la laptop de Luis (`analizar.py`, YOLO-pose) que procesaba un video
  y generaba un video con esqueleto, flecha de fuerza y gráficas. Validado con un remo en máquina BodyFit de riel inclinado,
  130 kg, 45°, estatura 1,68 m, peso corporal 77,8 kg: 6 reps, v media 0,4–0,6 m/s.
- **Decisión:** llevarlo a una **app en el celular**, al estilo **Hevy** (registro de entrenamientos) **más el análisis por video**.
- **Meta final:** publicarla en **Google Play Store** con **planes de suscripción** para generar ingresos.
  También sirve como contenido para su canal de YouTube **Titan Labs**.
- **Marca:** **FuerzaPro** (el ícono dice "Fuerza"). Logo propio: brazo flexionado con mancuerna.
  Colores: base violeta (#7C5CFF) + cian (#22D3EE) con acentos amarillos IPF (#F2C200), tema oscuro.
- **Trabajo con varias IAs:** Claude es el desarrollador principal. Gemini 3.8 Flash ayuda con cambios (conectado a GitHub y
  Cloudflare vía Composio) siguiendo `docs/HANDOFF.md`. Claude revisa lo que hace Gemini.

## 2. Infraestructura

| Cosa | Valor |
|---|---|
| Repositorio | github.com/luiscampozano/analizador-fuerza (público), rama `main` |
| Producción | https://fuerzapro.pages.dev (Cloudflare Pages, proyecto `fuerzapro`) |
| Cuenta Cloudflare (ID) | `9d467957de4f29b41e0ff6a5eb833561` |
| Base de datos | Cloudflare D1 `fuerzapro-db`, id `f5e490cf-cbb4-4021-9972-c7649911ff18`, enlazada como `DB` |
| Publicación | `.github/workflows/publicar.yml`: trabajo **verificar** (todas las ramas) → **publicar** (solo main, solo si verificar pasó) |
| Secretos GitHub | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
| Variables Cloudflare | `GOOGLE_CLIENT_ID`, `ADMIN_EMAILS` (correos con acceso a moderación) |
| No se publica | `pruebas/`, `docs/`, `sql/`, `README.md`, `CLAUDE.md`, `HANDOFF.md` |
| Dirección antigua | GitHub Pages del mismo repo muestra un aviso de mudanza a fuerzapro.pages.dev |

## 3. Funciones de la app (pestañas)

**Entrenar** (pantalla inicial)
- Registro tipo Hevy: series normales, de calentamiento, al fallo y drop; kg, reps y RPE; descanso con temporizador.
- Rutinas (crear, editar, renombrar, empezar). Al terminar una rutina modificada, la app pregunta si actualizarla.
- Menú ⋯ por ejercicio: reemplazar, ver progreso y músculos, mover arriba o abajo, eliminar.
- 1RM de referencia y peso sugerido por reps y RPE. Calculadora de discos.
- **Constancia:** calendario mensual. Tocar un día abre ese entrenamiento. Debajo, la racha.
- Botón 🧮 Discos (calculadora de discos) junto a "+ Nueva rutina".
- Desde v2.8.0, Entrenar es **solo lo de hoy**: la semana, empezar, rutinas, el calendario de constancia (que se
  queda aquí porque nos distingue de Hevy) y la lista de entrenamientos. La historia pasó a Perfil.
- Tarjetas para compartir al terminar (10 diseños 1080×1350) y publicar en la Comunidad.
- Importar desde Hevy, Strong o CSV/Excel (el historial de Luis: 702 entrenamientos y 14 842 series, todo
  emparejado) y exportar.

**Analizar** (video)
- Elige el ejercicio (169 en la biblioteca, buscador también en inglés, ejercicios propios), la carga y el perfil.
- MediaPipe detecta la pose en el teléfono con modelos lite, full o heavy. Si no ve a la persona, reintenta con
  CPU y luego con el reproductor, y ofrece enviar un diagnóstico.
- Resultados: reps, velocidad media y pico, pérdida de velocidad, fuerza, potencia, RIR/RPE, 1RM estimado,
  alertas de técnica y trayectoria de la barra.
- Genera un video 1080×1920 con telemetría y un informe PDF. También hay un modo en vivo con la cámara.
- **Corregir conteo:** el usuario pone las reps reales y puede **reportar el fallo**; se envía la pose comprimida
  a `/api/fallos`.

**Nutrición:** comidas por día, metas de calorías y macros, base local de alimentos, Open Food Facts y escáner de
código de barras.

**Comunidad:** perfil público (alias), feed Siguiendo/Descubrir, likes, comentarios, seguir, bloquear y reportar.
Panel de **Moderación** (solo ADMIN_EMAILS), que incluye los reportes de fallos del conteo.

**Perfil (tu historia, desde v2.8.0):**
- Arriba: foto y nombre (Editar) y el botón ⚙️, que abre "Ajustes y cuenta".
- Tarjeta **Mis marcas** con pestañas Récords / Powerlifting / Culturismo / CrossFit / Running (recuerda la última) y KPIs.
- "Información", con cuatro botones:
  - 📊 **Estadísticas**: período 7 días / 1 mes / 3 meses / 1 año; cuerpo coloreado (de poco a mucho) y series por
    grupo muscular. Tocar un músculo o un grupo abre sus ejercicios (ventana `pf-grupo`).
  - 🏋️ **Ejercicios**: récords y progreso de cada ejercicio, con buscador y orden. Cada uno muestra el cuerpo
    anatómico, el 1RM, los récords, la gráfica y la tabla de RPE.
  - ⚖️ **Medidas**: peso corporal con gráfica.
  - ⚡ **Análisis de video**: historial de análisis.
- **Ajustes y cuenta (⚙️):** cuenta y nube, importar o exportar (Hevy, Strong, Excel), respaldo completo,
  restaurar, guía y versión.

**Cuentas y nube:** Google o correo con contraseña. Se sincroniza con D1. La app funciona igual sin cuenta y sin
internet.

**Ventanas:** todas tienen botón ‹ Atrás arriba a la izquierda. El gesto o botón Atrás de Android cierra la
ventana de arriba (`js/atras.js`).

## 4. Mapa de archivos

```
index.html  style.css  sw.js(VERSION + lista BASE)  manifest.json  _worker.js(API)  _routes.json(/api/*)
privacidad.html  normas.html  sql/esquema.sql  iconos/  vendor/(NO editar)  pruebas/  docs/  CLAUDE.md
js/app.js         interfaz principal, análisis de video, corrección, VERSION
js/atras.js       botón Atrás y gesto Atrás de Android en las ventanas
js/ejercicios.js  biblioteca (195, con cardio: cardio:true, medida dist|tiempo, vel), grupos, DETECTOR por grupo, ALIAS_IMPORTAR
js/fisica.js      motor físico y conteo de reps (DELICADO)
js/analisis.js    RIR, RPE, 1RM, cargas (VBT)
js/pose.js        MediaPipe (GPU/CPU)          js/lector.js   lectura de video (WebCodecs/Mediabunny)
js/render.js      video con telemetría         js/pdf.js      informe PDF
js/tecnica.js     alertas de técnica           js/trayectoria.js  trayectoria de barra
js/vivo.js        modo en vivo                 js/almacen.js  IndexedDB (VERSION_DB 4)
js/historial.js   series en localStorage       js/sesiones.js + js/excel.js  sesiones y Excel
js/entrenar.js    pestaña Entrenar             js/progreso.js 1RM, récords, RPE, discos
js/importar.js    Hevy/Strong/CSV              js/tarjetas.js tarjetas para compartir
js/anatomia.js    polígonos del cuerpo (MIT)   js/nutricion.js + js/alimentos.js
js/perfil.js      Perfil                       js/nube.js     cuenta y sincronización
js/bienvenida.js  pantalla inicial             js/comunidad.js Comunidad y moderación
```

**Rutas del servidor:**
- `POST /api/auth/google`, `/api/auth/correo`, `/api/auth/clave`
- `GET /api/yo`, `POST /api/salir`, `POST /api/sync`, `DELETE /api/cuenta`, `GET /api/foto/:id`
- `/api/comunidad/*` y `/api/mod/*` (solo administradores)
- `POST /api/fallos`

**Tablas D1:** usuarios, sesiones, items, credenciales, perfiles, publicaciones, seguidores, likes, comentarios,
bloqueos, reportes, fallos.

## 5. Historial de versiones (todas las etapas)

| Versión | Qué se hizo |
|---|---|
| Etapa 1 | Script Python local (YOLO-pose, física, video), validado con remo 130 kg. |
| v1.0 | App web que analiza series en el celular. |
| v1.1 | Arreglo del segundo video, modos de precisión. |
| v1.2 | Decodificador del teléfono (WebCodecs), escala robusta, curl alterno. v1.2.1: conteo más robusto. |
| v1.3 | 124 ejercicios por músculo, buscador en inglés, ejercicios propios. |
| v1.4 | Modo en vivo, perfil carga-velocidad, trayectoria, técnica, sesiones, Excel. |
| v1.5 | Abrir series del historial, PDF por serie. v1.5.1: 1RM de sentadilla. |
| v1.6 | Pestaña Entrenar tipo Hevy, importación. v1.6.1: importación 4-5× más rápida. |
| v1.7 | Rutinas, récords, progreso, 1RM real. |
| v1.8 | Nutrición. |
| v1.9 | Perfil, Comunidad (próximamente), barra reorganizada. |
| v2.0 | Marca FuerzaPro, mudanza a Cloudflare, política de privacidad, arreglo de MediaPipe, reps de preparación. |
| v2.1 | Cuentas con Google y nube (D1). |
| v2.2 | Comunidad completa con moderación. |
| v2.3 | Bienvenida, cuentas con correo, reps lentas. v2.3.1: 1RM con reps lentas. |
| v2.4 | Borrar series, variantes a una pierna o brazo. v2.4.1: reps por zigzag, sin reps de desenganche. |
| — | Publicación automática con GitHub Actions. |
| v2.5.0 | Detector por grupo (sentadilla y peso muerto), corrección manual de reps, reporte de fallos. |
| v2.6.0 | Tarjetas para compartir, importación completa de Hevy (169 ejercicios). |
| v2.6.1 | Tarjeta de músculos anatómica, comparación de volumen con dibujos. |
| v2.6.2 | Reintentos cuando la IA no ve a la persona, filtro de preparación en press, remo y curl. |
| (traspaso) | `pruebas/verificar.sh`, pruebas del servidor, Actions verifica antes de publicar, `docs/HANDOFF.md`. |
| v2.7.0 (Gemini) | Reemplazar ejercicio, menú ⋯, actualizar rutina al terminar, cuerpo con músculos en la ficha del ejercicio. |
| v2.16.0 | Cardio/boxeo: análisis sincronizados con la nube (en informes), botón 🎥 en las filas de cardio de Entrenar con resultado enlazado, y modo en vivo para cardio. |
| v2.17.0 | Boxeo calibrado con video real (manos visibles, sin contar brazos colgando), PDF de cardio/boxeo, curl alterno contado por el codo de cada brazo (muñecos sintéticos + banco 38/59). |
| v2.18.0 | Muñecos 3D: 15 ejercicios × 7 ángulos × cámara fija/en mano/zoom/paneo × 3 escenas (1225/1260). Conteo más robusto de frente y con cámara en mano; dominadas ancladas a las manos; banco 40/59. |
| v2.18.1 | Muñecos: 30 ejercicios (2395/2520, de 91,7 % a 95 %). Primera rep tras acomodarse, caminar hacia la cámara al inicio/final y pantorrilla anclada a las puntas de los pies. Banco 40/59. |
| v2.19.0 | Nutrición: base comunitaria de alimentos por código de barras (tabla D1 `alimentos`, /api/alimentos), búsqueda mis alimentos → comunidad → Open Food Facts, compartir y reportar productos. |
| v2.20.0 | Perfil parte 2: gráfica de 12 semanas (duración, volumen, series, velocidad), sección «Análisis de video» con velocidad por ejercicio a la misma carga, y seguidores/siguiendo en la cabecera. |
| v2.21.0 | Nutrición: leer la tabla nutricional de la etiqueta con la cámara (Tesseract.js en el teléfono, sin internet) y llenar el formulario del alimento nuevo. |
| v2.21.1 | Etiquetas: errores típicos del OCR, macro faltante calculado con las calorías, segunda lectura si faltan datos y «Ver lo que leyó la cámara». |
| v2.21.2 | Moderación: botón «Descargar para Claude» en cada fallo de conteo (archivo .json.gz con el formato del banco) y «Corregido». |
| v2.22.0 | Nutrición: «📸 Foto del plato» con Claude Haiku 5.5 en el servidor (clave en el secreto ANTHROPIC_API_KEY), 10 fotos por persona al día, gramos editables y uso visible en Moderación. |
| v2.23.0 | Cardio: calorías (MET), récords de distancia/tiempo/ritmo y natación en metros. IA: «✍️ Escribir lo que comí», lectura de etiqueta con IA cuando falla la del teléfono y «🤖 Entrenador IA» semanal en Perfil (límites 20/10/3 al día por persona en `uso_ia` con sufijo). |
| v2.24.0 | Comunidad: publicaciones con imagen (tarjeta del entreno o foto propia) guardada en Cloudflare R2 (binding `IMAGENES`, bucket `fuerzapro-imagenes`), se borra junto con la publicación/cuenta. |
| v2.25.0 | Comunidad: publicar la serie/actividad analizada con su video (comprimido a 720p en el teléfono, subida por partes a R2 `vid/<id>`, sin límite de duración, visible 1 año). |
| v2.26.0 | Ejercicios de una pierna (búlgara, zancada fija, step-up): si el video tiene las dos piernas, `js/piernas.js` detecta el cambio y guarda una serie por pierna (muñecos 377/377). |
| v2.27.0 | Editar un entrenamiento guardado: ejercicios, series, peso y reps en la pantalla del entreno; al «Guardar», nombre/foto/fecha/duración. |
| v2.28.0 | Búlgara: se sigue la cadera respecto al pie del piso (ancla `piso`); con dos piernas y pausa, cada pierna se cuenta con su umbral (`cortePorPies`). Video real de Luis 5 → 16. |
| v2.29.0 | Ejercicios unilaterales (brazo o pierna) con los dos lados en un video: se separan en 2 series (`cambioDeLado`); PDF con comparación entre lados. |
| v2.30.0 | Búlgara: piso y escala suavizados y umbral típico; velocidad pareja entre piernas (0,60 vs 0,55 m/s en el video real de Luis). |
| v2.31.0 | Calculadora de calentamiento en el menú de cada ejercicio (barra × 10, 40/60/80 %). |
| v2.32.0 | Figuras animadas propias (SVG, `js/figura.js`) para los 198 ejercicios en lugar de emojis. |
| v2.33.0 | Suscripciones programadas con los límites apagados (modo prueba para el administrador, regalar planes desde Moderación). |
| v2.33.1 | «Créditos IA para nutrición» 10/30/90/300. |
| v2.34.0 | Boxeo: fuerza aproximada del golpe (velocidad de la mano + peso corporal). |
| v2.34.1 | Boxeo: fuerza y velocidad de cada golpe en el video con telemetría. |
| v2.35.0 | Deportes: fútbol, básquet, vóley, tenis/pádel y natación (experimental); «Completo con balón» con la IA del balón (experimental). |
| v2.35.1 | Figuras propias de fútbol (patada), básquet (tiro), vóley (remate) y tenis/pádel (raqueta). |
| v2.35.2 | Google Play: página borrar-cuenta.html, privacidad actualizada (IA, fotos/videos, correo fuerzapro2026), ficha y gráficos en docs/play/. |
| v2.35.3 | Arreglo: al elegir un deporte, el formulario siempre se ajusta (sin campos de discos/riel). |
| v2.35.4 | Deportes: un golpe ya no se cuenta doble (manos/pies confundidos); video y gráfica con km/h por golpe. |
| v2.36.0 | Modo en vivo: calidad de cámara (720p–4K, 30/60 fps) y zoom (barra y pellizco). Boxeo/deportes: videos de 60 fps se analizan a 60 Hz siempre. |
| v2.36.1 | Vivo: opciones de 120 fps, se insiste en los fps pedidos y se muestra el máximo real del navegador. Deportes: videos de 120 fps se analizan a 120 Hz. |
| v2.36.2 | Deportes: velocidad respecto a la cadera con escala por cuadro (cámara en mano), corrección de manos/pies intercambiados, topes físicos; video de cardio/deportes sin temblor. |
| v2.36.3 | Deportes: se descartan cuadros de otra persona, muñeca fuera del antebrazo y picos de un cuadro; velocidad sobre 1/30 s; aviso si la IA pierde a la persona. «Grabar» abre la cámara. Modo en vivo gira con el celular. |
| v2.36.4 | Arreglo real de «Grabar» (el clic subía al recuadro y abría la galería) y modo en vivo a pantalla completa para poder girar. |
| v2.36.5 | Básquet: nueva detección del tiro (punto más alto con codo estirado); velocidad y ángulo de salida solo medidos con la IA del balón; IA del balón más sensible (umbral 0,08) con filtro de tamaño por deporte. |
| v2.36.6 | Básquet «Solo cuerpo»: el video y el informe muestran salto, ángulo del brazo y barras con el salto de cada tiro. |
| v2.36.7 | Salto (básquet y vóley) medido por cuánto se despegan los pies del piso, no por la cadera desde la sentadilla. |
| v2.36.8 | Revisión independiente de cardio y deportes: ski erg, ondas alternas, amplitud mínima (no inventa conteos), salto con talón/punta, cuerda, boxeo (velocidad real y fuerza recalibrada), fútbol, tenis, básquet, rebote y textos. |
| v2.36.9 | Revisión independiente de pesas (parte 1): reps con velocidad negativa, velocidad media 5-95 %, asistidas, 1RM real en peso corporal, recorrido corto, pantorrillas con 0 reps, picos p90, explosivos sin 1RM/RIR, anclas y sentidos, TUT. |
| v2.36.10 | Pesas parte 2: hack por el riel, aviso de cámara en diagonal, trayectoria sin temblor, relación general solo con ecuación, tope de 1RM por peso corporal. Básquet: salto imposible descartado. |
| v2.36.11 | terminos.html (términos de servicio con suscripciones de Google Play) para la ficha de Play. |
| v2.36.12 | Cabecera de la app sin el subtítulo con el nombre del autor (sigue en Créditos, PDF y videos). |
| v2.37.0 | Cobro con Google Play: botones Mensual/Anual por plan (Digital Goods API, solo en la app de Play), restaurar compras, verificación y confirmación en el servidor (`POST /api/plan/compra`, subscriptionsv2 con la cuenta de servicio `PLAY_CUENTA_SERVICIO`), renovación al vencer y tabla `compras`. |
| v2.37.1 | Precio de Pro a $8.99 (anuales: 39,99 / 89,99 / 199,99 en Google Play). |
| v2.37.2 | Buscador de ejercicios: la figura se esconde y el buscador sube para que el teclado no tape la lista; «Analizar serie» se oculta al escribir. |
| v2.38.0 | Botón «Enviar comentario» en Perfil (sugerencia/error/otro + captura), tabla `opiniones`, sección en Moderación. |
| v2.39.0 | «En palabras simples» en cada informe (js/sencillo.js) y botón «Explícame con IA» (números + 4 fotos, `POST /api/ia/serie`). |
| v2.39.1 | PDF con «En palabras simples» y la explicación IA; RIR recuperado del texto; reintento si la IA responde vacío (sin cobrar). |
| v2.39.2 | Botón del PDF con «PDF simple» o «PDF completo con análisis de IA»; sin botón IA en pantalla. |
| v2.39.3 | Atrás de Android: sub-pantalla → pestaña → Entrenar → «Toca atrás de nuevo para salir». |
| v2.40.0 | Panel «📊 Uso de la app» en Moderación y conteo anónimo diario (`/api/visita`, tabla `visitas`). |
| v2.40.1 | Línea amarilla del recorrido opcional en el video (apagada por defecto). |
| v2.40.2 | Hip thrust/puente: se descartan cuadros con el cuerpo «volteado» por la IA; hip thrust en máquina con ancla hombros. |
| v2.40.3 | PDF de series: sin hueco en blanco cuando la interpretación pasa a la página 2. |
| v2.41.0 | Tour de bienvenida (js/tour.js) la primera vez; se repite desde Ajustes. |
| v2.41.1 | Tour en el orden de las pestañas: Entrenar primero. |
| v2.41.2 | Datos más claros: discos / máquina o barra / peso corporal, con ayuda y total. |
| v2.41.3 | IA: `thinking: disabled` (Haiku 5.5 se quedaba sin texto). |
| v2.41.4 | Nutrición IA con pensamiento adaptativo (effort low, +3000 tokens); resto sin pensar. |
| v2.42.0 | Video tutorial en la bienvenida y en Perfil → Más (media/tutorial.mp4). |
| v2.42.1 | Arreglo id duplicado del botón del video tutorial (pf-tutorial). |
| v2.43.0 | PDF con IA: «Cómo mejorar tu levantamiento» + meta de 1RM (af_meta_1rm). |
| v2.44.0 | Objetivos de nutrición (js/objetivos.js): meta diaria y mensual, peso meta, límites seguros. |
| v2.45.0 | Nutricionista personal IA: revisión semanal y menú del día con IA (/api/ia/menu). |
| v2.46.0 | Menú IA según el gimnasio: entreno de hoy y hora, metas de 1RM, comida antes/después. |
| v2.46.1 | Conteo: dominadas/chin-up (volteo, eje vertical), hack con tobillos tapados, rep final cortada. Banco 47/69. |
| v2.47.0 | iPhone: «Continuar con Apple» (/api/auth/apple) y sin Google Play ni precios en iOS. |
| v2.48.0 | Recortador visual del video en Analizar (llena empieza/termina en). |
| v2.48.1 | iPhone: sin zoom ni rebote ni arrastre lateral; botones del tour en dos filas si no caben. |
| v2.48.2 | Modo en vivo: aviso de pérdida en 40 % por defecto. |
| v2.49.0 | iPhone: suscripciones con Apple (StoreKit, /api/plan/compra-apple, App Store Server API; producción→sandbox también con 401). |
| v2.49.1 | PRUEBA_EMAILS: cuentas que ven los planes en modo «prueba» (iPhone de prueba, demo de App Review). |
| v2.49.2 | iPhone: pestañas de «Mis marcas» se deslizan (ya no se salen del panel), cabecera de Perfil más ancha, franja fija bajo la barra de estado. |
| v2.50.0 | Borrar cuenta de Apple revoca el permiso en Apple (guía 5.1.1(v)): refresh_token en tabla apple_tokens; secretos APPLE_SIWA_CLAVE y APPLE_SIWA_KEY_ID. |
| v2.50.1 | Perfil: texto corto «Completa tu perfil» (en iPhone salía una palabra por renglón). |
| v2.50.2 | Auditoría Gemini (5 hallazgos reales): términos y borrar cuenta mencionan Apple; detalle de fallos no se rompe con datos recortados; mediabunny en BASE; visitas iOS solo app; cupo IA diario a medianoche de Ecuador. |
| v2.51.0 | Equipo del deporte (js/equipo.js): boxeo guantes; tenis/pádel peso, largo, tensión, pelota y diámetro; fútbol peso, diámetro, presión y calzado; vóley diámetro, peso y presión; básquet talla. Estándar = resultado idéntico al de antes (pruebas equipo_*.mjs). 5 subagentes + revisión independiente. |
| v2.52.0 | Selector de ejercicios en 3 pestañas: Gym (subpestañas por músculo), Cardio y Deportes; el buscador busca en las tres; ya no abre el teclado solo. |
| v2.53.0 | Vista 3D experimental: se guardan los puntos 3D de MediaPipe y un botón en resultados (pesas y deportes) muestra un muñeco 3D girable. No cambia los cálculos. |
| v2.53.1 | El recortador de video también funciona en cardio y deportes (solo se analiza el tramo elegido). |
| v2.54.0 | Macros en 3D (experimental) en la foto del plato: alimentos marcados en la foto y columnas 3D de proteína, carbos y grasa por alimento. |
| v2.54.1 | Rechazo de Apple: página de fuentes científicas con enlaces en toda la app y planes siempre visibles en iPhone/iPad (GET /api/planes público). |
| v2.54.2 | El cronómetro editable del entrenamiento va dentro de un cuadro con borde (más visible). |
| v2.54.3 | Permiso explícito antes de enviar datos a la IA (Anthropic), retirable en Perfil (App Store 5.1.2(i)). |
| v2.61.0 | Sin cuenta y con los planes activos: 1 análisis de video de prueba al mes por teléfono (af_sin_cuenta); después «Crea tu cuenta gratis» (en la web, con enlaces a App Store y Google Play muy pronto). /api/planes devuelve el modo. |
| v2.62.0 | Permiso expreso y separado de datos de salud (LOPDP, js/salud.js, af_salud_permiso): se pide antes de analizar, modo en vivo, empezar entrenamiento, registrar comidas/metas, peso/medidas y guardar sexo/edad/estatura. Retirar en Perfil (opción A: los datos se quedan, la app deja de usarlos; borrar = Eliminar cuenta). privacidad.html actualizada. |
| v2.63.0 | Moderación → Suscripciones: lista de usuarios con plan con resumen por plan (Pro Max/Pro/Plus/Gratis), buscador, filtros (plan, regalados, pagados, vencen en 30 días), 10 filas + «Ver más»; tocar una fila llena «Regalar». /api/mod/planes sin el límite de 100. |
| v2.64.0 | IA: si no encuentra nada (plato, texto, etiqueta, máquina) no se cobra (`cobrado:false`); «🔄 Intentar de nuevo» y «📷 Otra foto»; «✏️ Corrígelo» en foto del plato y comida escrita (POST /api/ia/corregir, 1.ª gratis con tope de 10 al día, luego cupo 'k'/créditos). Video: «Analizar de nuevo · gratis» 1 vez por video (mismo archivo cargado). |
| v2.65.0 | Moderación → Suscripciones: desde dónde usa la app cada cuenta (🤖 Android / 🍎 iPhone / 🌐 Web / ❔ sin dato): resumen de todas las cuentas, filtros y etiqueta en cada fila. Nueva tabla D1 `plataformas` (creada en producción el 18 nov) y POST /api/yo/plataforma (1 vez al día con sesión, clave af_plat_dia). privacidad.html actualizada. |
| v2.66.0 | App de iPhone 1.1: js/nativo.js (vibración con Haptics y compartir con Share+Filesystem si el navegador no puede; aviso de fin de descanso con LocalNotifications, af_avisos_descanso; Apple Salud con complemento propio movil/plugins/fuerza-salud → guarda el entreno al terminar y lee peso/estatura, af_apple_salud). Perfil → ⚙️ «📲 Conexiones del iPhone» (solo en la app 1.1). codemagic.yaml: HealthKit, español, versión 1.1. Requiere HealthKit en el App ID y perfil regenerado. |
| v2.66.1 | Entrenar: en pantallas angostas (iPhone 375–440 px) «Descartar» y «Terminar» bajan juntos a su propia línea (Terminar se salía de la pantalla); el título «Anterior» se recorta con «…» en vez de montarse sobre «kg». |
| v2.67.0 | Sugerencias de usuarios: (1) js/glosario.js: botón ⓘ con explicación simple de RPE, RIR, 1RM, velocidad, pérdida de velocidad, carga efectiva, fuerza y potencia pico, volumen y «Anterior» (resultados del análisis y Entrenar). (2) js/grabar.js: «📐 Cómo grabar» en Analizar según el ejercicio (de lado/de frente, altura, distancia, horizontal si va acostado). (3) js/unidades.js: kilos o libras; datos siempre en kg; por ejercicio («KG ⇄», recordado en af_unidad_ej), todo el entreno (⚖️, af_unidades) y por defecto en Ajustes; al guardar pregunta si el resumen y las tarjetas van en kg o lb (en.unidad, af_unidad_resumen). Falta: análisis de video, Perfil y estadísticas siguen en kg. |
| v2.68.0 | Libras también en el análisis (campos de peso, barra/máquina y peso corporal con conversión; resultados, 1RM, carga efectiva, fuerza, tablas, historial, resumen sencillo y corrección del peso), en el Perfil (peso corporal y su gráfica, Mis marcas, volumen) y en la ficha del ejercicio (1RM real, tabla RPE en pasos de 5 lb), y calculadora de discos en kg o lb (discos 45/35/25/10/5/2,5 lb, barras 45/35/15, af_discos_lb). Evento `af-unidades` convierte lo ya escrito. Siguen en kg: video con telemetría, PDF y gráficas de 1RM. |
| v2.69.0 | Analizar: selector «kg | lb» junto a «3. Datos» (misma unidad global de Ajustes; convierte lo escrito). El video con telemetría (render.js: flecha, «Fuerza:» y gráfica) y el informe PDF (pdf.js) salen en la unidad elegida; la meta de 1RM del PDF con IA se guarda en kg. |
| v2.70.0 | «Cómo se hace» con el muñeco de piezas (estilo mapa de músculos), en js/muneco.js (canvas, sin librerías): miniatura 3D quieta en todas las listas (reemplaza la figurita morada), en Analizar dos vistas 2D animadas + músculos + «🔄 Ver en 3D» (modal #mu-modal que gira solo y con el dedo), y 3D en la ficha del ejercicio de Entrenar. Usa las posturas de figura.js (ahora exporta T, articular, articularFrente, mezclar, suave, accesorios) y los músculos de tarjetas.js (principal naranja, secundario morado). Pendiente: etapa 2 (revisar uno por uno los raros) y etapa 3 (3 pasos por ejercicio en `pasos`). |
| v2.70.1 | Muñeco: ejercicios unilaterales congelan el lado que no trabaja (unLado) y dibujan el equipo en una mano; aductores/abductores con plantilla propia sentada (`abd`); búlgara con `pieFijo` (cinemática inversa) y mancuernas `neutro`; manos un poco más afuera; brazo cercano más claro en 2D; vistas 2D con inclinación (phi). |
| v2.70.2 | Moderación → Suscripciones: lista de todas las cuentas (GET /api/mod/planes devuelve `cuentas`), búsqueda por nombre, filtro «Sin plan»; /api/mod/plan_usuario acepta el id (cuentas de Apple con correo oculto y sin alias). |
| v2.71.0 | Muñeco etapa 2: vistas según músculos principales (`atras` → «De atrás», plantillas de frente → «Diagonal», acostados → diagonal con phi), mini y 3D desde atrás, MUSC_PL (músculos de potencia/cardio/deportes solo para el muñeco), raqueta, cuerda, cuerdas de batalla, vistas fijas de boxeo y cuerdas. |
| v2.72.0 | Muñeco etapa 3: js/pasos.js (PASOS[id] = 3 pasos) mostrado como «Cómo hacerlo» en vista3d (ficha de Analizar y de Entrenar). |
| v2.73.0 | Inglés etapa 1: js/idioma.js (af_idioma auto/es/en; diccionario + MutationObserver; libras por defecto la primera vez en inglés; alert/confirm/prompt traducidos; data-sin-traducir) y js/idioma_en.js (EN + PATRONES). Selector en Ajustes y ES/EN en la bienvenida. e2e fija af_idioma=es. |
| v2.74.0 | Inglés etapa 2a: js/ejercicios_en.js (EJ_EN nombre/corto, HINTS_EN; nombre en inglés agregado al campo `en` del buscador), js/pasos_en.js, glosario T_EN, toLocaleString/Intl con en-US, fillText/strokeText/measureText traducidos, traducirPDF(doc) en pdf.js. |
| v2.75.0 | Inglés etapa 2b: sencillo.js bilingüe (L(es,en)); cabecera x-idioma en nube.api → env.IDIOMA en _worker.js → llamarClaude agrega EN_INGLES al system; notas, técnica (PATRONES/TEC), avisos y errores del servidor en idioma_en.js. |
| v2.75.1 | Ejercicio nuevo `press_militar_sentado` (Press militar sentado, barra): catálogo, inglés, pasos, muñeco sentado con barra (figura.js), GRANDES; la importación de Hevy «press de hombros sentado (barra)» ya apunta a él. |
| v2.76.0 | Inglés etapa 3: privacy.html, terms.html, guidelines.html y delete-account.html (las páginas en español redirigen solas si la app o el teléfono están en inglés; ?lang=es las mantiene, sessionStorage af_legal_es); tour en inglés sin el video en español; pantalla de resultados del análisis traducida (fatiga, zonas, estadísticas, trayectoria, métodos del 1RM); sw.js: sin conexión busca ignorando ?lang. |
| v2.76.1 | La barra del entrenamiento activo (#en-barra) se arrastra arriba/abajo para no tapar botones (pointer capture; posición en af_barra_y); tocarla sigue volviendo a Entrenar. |
| v2.77.0 | Esqueleto del video según la vista: `vistaCamara()` en render.js (separación hombros/caderas ÷ largo del tronco; < 0,3 = de lado → solo el lado más visible; diagonal/frente → los dos). Opción «Esqueleto en el video» (Cuerpo entero / Tronco y brazos / Cadera y piernas) en Ajustes avanzados, recordada por ejercicio (af_esqueleto). Solo dibujo: no cambia medidas. Cardio y deportes sin cambios. |
| v2.77.1 | Conteo: grabando de lado, `analizar()` sigue el punto del lado más visible (`ladoVisible` en fisica.js, misma regla que el dibujo; ancla 'piso' sigue con los dos tobillos). Banco rehecho y guardado en `pruebas/banco/datos` (60 videos + 9 reportes): 27→28/59 y 4→5/9, error total igual. |
| v2.78.0 | IA de comida: guía `PLATOS_EC` de platos ecuatorianos (foto y texto) y aprendizaje de correcciones: tabla D1 `aprendizaje_comida` + `POST /api/ia/aprender` (sin foto; se borra con la cuenta; tope 40/día). Privacidad es/en. |
| v2.79.0 | «Cómo se hace» en 3D real para 172 ejercicios (TalktoFit 3D Exercises, MIT): `js/ejercicios3d.js`, `js/datos3d.js` (generado: docs/3d), visor en `vendor/ejercicios3d` (three.js + código modificado en docs/3d/src). Archivos en la rama `datos-3d`, publicados en /3d/v1; caché propia `af-3d-v1` en sw.js. |
| v2.80.0 | «Cómo se hace» (Analizar) y las miniaturas de las listas usan imágenes del 3D (`3d/v1/img`, caché `af-3d-img-v1`); el muñeco queda de respaldo y para los ejercicios sin 3D. |
| v2.81.0 | 9 deportes con animación (`3d/v1/img/dep-*.webp`, Booca All Sports, CC BY 4.0) en «Cómo se hace», la ficha y las listas; el muñeco queda de respaldo. |
| v2.81.1 | Conteo: `js/ritmo.js` (árbitro por ritmo de varias partes del cuerpo) y búlgara con las dos piernas; 34/68 exactos, error total 110 → 85 reps. |
| v2.82.0 | «Tu año en FuerzaPro» (`js/anual.js`, 31 dic–31 ene: aviso y botón en Perfil, 9 tarjetas) y aviso de versión nueva (`js/version.js`). |
| v2.60.0 | Créditos IA por mes 10/90/300/900 y tope global 1.000/día. Avisos una sola vez: 🎁 regalo de plan (con sus días) y ⭐ llegada de los planes (solo a Gratis). En la web, enlaces a App Store (id6832380426) y «Google Play muy pronto». |
| v2.59.0 | Precisión «Automática · recomendada» (nueva por defecto): empieza en Normal y, si el análisis va a tardar más de 70 s (límite también del botón manual), pasa sola a Rápida en ese video y avisa. Quien tenía «Normal» guardada pasa una vez a Automática (af_calidad_auto). |
| v2.58.0 | Si el análisis va a tardar más de 40 s aparece «⚡ Seguir en modo Rápido» (reinicia con la IA liviana y la deja elegida). La imagen de 960 px se descartó (banco: 2/5 vs 3/5 reps, velocidades hasta ±16 %). |
| v2.57.0 | Perfil: tarjeta «💪 Músculos · últimos 7 días» (cuerpo pequeño; al tocar abre Estadísticas en 7 días) e «Información» debajo del nombre. |
| v2.56.0 | «💪 Músculos» en el entrenamiento en curso (cuerpo coloreado + series por músculo, como Hevy); el análisis mira solo el tramo recortado (±3 s) (más rápido). |
| v2.55.1 | Corregir el peso después de analizar (botón en el informe o cambiando los kg de la serie en el entrenamiento): se recalcula todo con los puntos guardados. |
| v2.55.0 | ¿Qué máquina es?: foto de una máquina del gimnasio → la IA elige el ejercicio de la biblioteca y se agrega al entrenamiento. |
| v2.15.0 | Análisis por video de cardio (carrera, bici, remo, elíptica, cuerda), boxeo y HIIT (`js/actividad.js`), con video propio, vista de resultados e historial «Cardio y boxeo». Validado con esqueletos sintéticos; falta validar con videos reales. |
| v2.14.0 | Al corregir el conteo se rehace el video con las reps corregidas (automático si el original sigue en memoria; si no, botón para elegirlo). |
| v2.13.0 | Segundo contador por ángulos (`js/conteo.js`) combinado con el principal: banco 29 → 37/59, más robusto a cámara y velocidad. Detalle en `docs/DIARIO.md`. |
| v2.12.0 | Editar hora de inicio y duración durante el entreno (tocar ⏱). Al terminar, ventana «Guardar entrenamiento» (título, cómo te fue, foto reducida a 1080 px JPEG, fecha/hora de inicio y duración); Cancelar vuelve al entreno. «✏️ Editar» en el detalle para cambiarlo después. Foto y descripción se ven en el detalle y la lista, y se sincronizan con la nube. Reloj con horas (1:15:00). |
| v2.11.0 | **Cardio**: 26 ejercicios nuevos (grupo «Cardio»: correr, cinta, caminar, bici, spinning, elíptica, remo ergómetro, ski erg, natación, escaladora, cuerda, HIIT, boxeo, baile, deportes…; 195 en total). En Entrenar se registran km + minutos (o solo minutos) con ritmo/velocidad automático; ficha de progreso propia; importación de distancia y tiempo desde Hevy/Strong; pestaña **Running** en Mis marcas. El cardio no aparece en Analizar (sin video) ni en las estadísticas de músculos. |
| v2.10.0 | Tarjeta "Mis marcas" en Perfil con pestañas: Récords (6 levantamientos más pesados de cualquier ejercicio, por defecto), Powerlifting (total y DOTS), Culturismo (series/semana por grupo en 4 semanas + ejercicio más fuerte), CrossFit (arranque, cargada, envión, thruster, sentadilla frontal, dominadas). Running pendiente: la app aún no registra distancia ni tiempo. |
| v2.9.0 | Estadísticas con período (7 días, 1 mes, 3 meses, 1 año; en períodos largos, promedio de series por semana). Tocar un músculo del dibujo o un grupo abre la ventana con sus ejercicios del período (series, máximo, 1RM) y de ahí su progreso. |
| v2.8.1 | Calendario de constancia primero en Entrenar; tocar el logo de arriba lleva siempre a Entrenar. |
| v2.8.0 | Reorganización Entrenar/Perfil: Entrenar = lo de hoy + calendario; Perfil = Powerlifting + Estadísticas (cuerpo de la semana), Ejercicios, Medidas, Análisis de video y ⚙️ Ajustes (cuenta, importar, respaldo). |
| v2.7.1 | Botón Atrás en todas las ventanas y gesto Atrás de Android, calendario mensual de constancia, lista de ejercicios compacta con ventana flotante. Correcciones a v2.7.0: el reemplazo ya no arrastra pesos; la pregunta de rutina ya no se cuelga; "sesiones". |

## 6. Decisiones tomadas por Luis

- Precio y planes (ver sección 9). La familia de Luis recibirá **Pro Max de por vida** (regalo desde el administrador).
- Detectores de reps **por grupo muscular** (uno para cada tipo de movimiento).
- Las reps de preparación (agarrar o soltar la carga) no cuentan; Luis cuenta el **total** de reps de la serie.
- Primero ajustes de interfaz con su uso real; después suscripciones; después Play Store.

## 7. Cómo cuenta las reps el analizador (resumen técnico)

- `js/fisica.js → analizar()` recibe 33 puntos de MediaPipe por cuadro, los interpola y escala px→m con la
  estatura. Calcula la posición del punto seguido relativo a un ancla del cuerpo, que quita el movimiento de
  la cámara.
- **Detector general:** zigzag con umbral sobre la señal de movimiento, más `quitarPreparacion`:
  - quita reps al inicio o final cuya dirección se aparta (agarrar o soltar la carga);
  - quita reps con el codo poco extendido;
  - quita una primera rep anormalmente lenta.
- **Detector "cuerpo"** (`repsCuerpo`) para los grupos de `DETECTOR` en `ejercicios.js`:
  - `fondos`: sentadillas, smith, hack, belt squat, corporal, buenos días;
  - `topes`: pesos muertos.

  Mide la altura del punto sobre los tobillos en la ventana donde los pies están quietos, con un nivel de
  reposo y una amplitud típica. Descarta reps con v > 2 m/s.
- **Segundo contador (v2.13.0):** `js/conteo.js`. Ángulo de la articulación principal de cada ejercicio, contado con histéresis y zigzag sobre los puntos crudos; reemplaza al principal cuando sus dos conteos coinciden y son regulares. **Banco: 37/59** (validación cruzada ~33). Medir con `APP=<repo>/js node pruebas/banco/analizar.mjs` (pasa `frames`).
- **Precisión actual** con el banco de 59 videos de Luis: **29/59 exactas** (empezó en 23/59). Medido otra vez con
  v2.7.1: 29/59.

## 7b. Experimento con ángulos (29/10)
`pruebas/banco/angulos.mjs`: cuenta las reps con ángulos de las articulaciones y con histéresis sobre el % del recorrido.
Saca 27/59 solo. Se complementa con el detector actual: cuando los dos coinciden aciertan el 76 %, y el techo
combinado es 41/59. Detalle en `docs/DIARIO.md`.

## 8. Banco de prueba del conteo (desde v2.77.1 en `pruebas/banco/datos`, ver su LEEME.md; antes `banco_fuerzapro.zip`)

- Contiene:
  - `kp/*.json.gz`: puntos de la pose de cada video a 30 Hz, extraídos con MediaPipe en Python;
  - `etiquetas.json`: ejercicio, kg y reps reales de 60 videos;
  - los scripts de evaluación.
- Uso:
  1. Descomprímelo en `/home/claude/banco`.
  2. Corre `APP=<repo>/js node analizar.mjs etiquetas.json` y mira la última línea, `ACIERTOS x/59`.
  3. Si quieres el error total, `bash cmp.sh salida.txt`.
- Regla: **ningún cambio de `fisica.js` se publica si baja el total de aciertos**. Se mide antes y después con todos
  los videos.
- Los videos originales (1,5 GB) están en el Drive de Luis. Las etiquetas también están en el artefacto
  "banco" de Claude.
- **Nuevo lote:** cuando Luis entregue los videos nuevos, se procesa así:
  1. extraer los puntos (`extraer.py`);
  2. etiquetar ejercicio y reps reales;
  3. sumarlos al banco;
  4. medir.

  Los reportes de fallos reales (tabla `fallos` en D1) también sirven para el banco.

## 9. Pendientes

**Ahora (prioridad):**
0. ~~**Parte 2 de Perfil**~~ (hecha en v2.20.0): gráfica semanal con botones Duración / Volumen / Series /
   **Velocidad media de los videos** (lo que nos diferencia de Hevy), una sección "Análisis de video" más rica
   (series medidas y evolución de la velocidad) y seguidores/siguiendo de la Comunidad en la cabecera.
1. Ajustes de interfaz que Luis vaya pidiendo mientras prueba la app.
2. Nuevo lote de videos: etiquetar, ampliar el banco y crear **detectores por grupo** para press y máquinas,
   brazos y espalda (como se hizo con sentadilla y peso muerto).
3. Revisar los reportes de fallos que lleguen a Moderación.
4. Caso abierto: "No se ve bien" en videos de tríceps en el teléfono de un familiar (en escritorio sí detecta).
   La v2.6.2 agregó reintentos y diagnóstico; falta ver si llegan reportes.
5. Posible: imagen de la tarjeta dentro de las publicaciones de la Comunidad.
6. Cardio (hecho en v2.11.0). Posibles mejoras: récords de cardio al terminar, calorías estimadas, distancia en metros para natación.

**Versión 1.2 de iPhone (empezar la semana del 23 nov, después de que Apple apruebe la 1.1; pedido de Luis 18 nov):**
- Inglés por etapas: (1) base de dos idiomas + selector en Ajustes y pantallas principales; (2) ejercicios, tarjetas,
  IA en inglés y libras/pies; (3) guía, tour y páginas legales; (4) ficha de la App Store en inglés y compilación que
  declare inglés. Antes: boceto del selector (celular y computadora). Revisar leyes de privacidad de EE. UU./UE.
- Cámara nativa para el análisis (sobre todo en vivo): lente gran angular 0,5×, 60 cuadros por segundo, pantalla
  siempre encendida, bloqueo de enfoque y exposición. Luego lo mismo en Android al pasarla a Capacitor.
- **Google Play (decisión de Luis, 18 nov): salir a producción de una sola vez con TODO**: app de Android pasada a
  Capacitor (mismo paquete y misma llave de subida), inglés, cámara nativa, aviso de descanso con pantalla apagada,
  vibración/compartir nativos, Health Connect y compras con Google Play Billing nativo (hoy la TWA usa Digital Goods).
  Pedir el acceso a producción ~23 nov igual (no obliga a publicar); publicar cuando la versión completa esté probada.
  Formularios de Play: Health Connect (justificar cada dato) y permisos de notificación/alarmas.
- **Cambio (23 nov, Luis aprobó):** se pidió el acceso a producción el 23 nov; al aprobarse se publica la app actual
  (TWA, ya probada) y la versión Capacitor sale después como actualización normal (respetando suscripciones existentes).

**Después (solo cuando Luis lo pida):**

*Suscripciones*

| Plan | Precio |
|---|---|
| Gratis | $0 |
| Plus | $3.99/mes |
| Pro | $8.99/mes (anual $89.99) |
| Pro Max | $19.99/mes |

- Anual = 2 meses gratis. 7 días de prueba de Pro.
- Qué incluye cada plan (acordado 03/11/2026): video al mes 3/20/40/ilimitado; créditos IA al mes 10/30/90/300 (desde v2.60.0: 10/90/300/900, máx. 60 al día por persona) (bolsa:
  foto del plato, comida escrita, etiqueta); entrenador IA 1/mes, 1/semana, 3/semana, diario; PDF de muestra en Gratis;
  video en comunidad desde Plus; progreso de velocidad 1 mes en Gratis; Excel/respaldo desde Plus; Pro Max = atleta
  serio + entrenadores con alumnos (futuro).
- Implementación:
  - tabla de planes en D1;
  - interruptor general apagado hasta el lanzamiento;
  - modo de prueba;
  - regalar planes desde el administrador.
- Google cobra 15% en suscripciones.

*Google Play Store*
- Empaquetar como TWA (Bubblewrap/PWABuilder) con `assetlinks.json`.
- Cobros con Google Play Billing (Digital Goods API) y validación en el servidor.
- Play Console: ficha, capturas, política de privacidad (ya existe), seguridad de datos, prueba cerrada y luego
  producción.

---

# PARTE 4 — Cómo trabajamos para mejorar la interfaz

### Lo que hace Luis
1. Usa la app en su Xiaomi, toma **capturas de pantalla** de lo que quiere cambiar.
2. Las manda en el chat con una descripción corta ("falta un botón atrás", "que sea un calendario", "más compacto").
3. Cuando se publica, **cierra y abre la app dos veces** y prueba lo que se le indique.

### Lo que hace Claude en cada pedido
1. **Entender:** interpretar las capturas; si algo es ambiguo y caro de rehacer, preguntar una sola vez; si no, decidir lo
   más razonable y decirlo.
2. **Actualizar:** `git pull` del repo; revisar si hubo cambios de Gemini (`git log`, `git diff`) y corregir lo que esté mal.
3. **Ubicar:** buscar los ids, funciones y estilos implicados (`index.html`, `js/<pestaña>.js`, `style.css`).
4. **Editar con cambios mínimos**, respetando el estilo y los colores del tema (variables `--accent-green` violeta,
   `--accent-blue` cian, `--accent-orange` amarillo, `--bg-card`, `--bg-input`, `--border-color`, `--text-muted`).
5. **Subir versión** en `sw.js` y `js/app.js`. Si hay archivo nuevo en `js/`, agregarlo a `BASE` de `sw.js`.
6. **Verificar:**
   - `bash pruebas/verificar.sh`: sintaxis, versión, caché y 98 pruebas del servidor.
   - Prueba en Chromium con Playwright a 412×900, con entrenamientos de prueba cargados en IndexedDB
     (`almacen.guardarEntrenos`) y `localStorage.af_bienvenida = 'omitida'` para saltar la bienvenida.
     Se toman capturas y se revisan, y se prueba el flujo completo: abrir, cerrar, gesto Atrás y guardar.
7. **Publicar:** commit a main con mensaje `vX.Y.Z: …` en español; esperar a que GitHub Actions termine en verde;
   comprobar que `https://fuerzapro.pages.dev/sw.js` muestra la versión nueva.
8. **Informar a Luis:** qué cambió, qué se corrigió y qué probar, en lenguaje sencillo y breve.

### Cuando el cambio es grande
- Dividirlo en partes publicables (una versión por parte) para no gastar el límite de uso de una sola vez.
- Para cambios de riesgo, primero en una rama `cambio/<nombre>` (ahí solo corre "verificar") y luego a main.

### Si algo sale mal
- Revertir el commit (no usar force push), subir la versión y publicar. La versión anterior queda en línea mientras
  "verificar" falle.
