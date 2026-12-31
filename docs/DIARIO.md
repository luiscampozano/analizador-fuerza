# Diario de FuerzaPro

Bitácora de trabajo, de la más reciente a la más antigua. **Regla:** antes de empezar cualquier actividad, lee las
últimas entradas; al terminarla, agrega una entrada arriba con: fecha y hora (Ecuador), qué pidió Luis, qué se hizo,
versión publicada y qué quedó pendiente. Escribe en español sencillo.

---

## 2026-12-30

### 19:08 · v2.82.0 — «Tu año en FuerzaPro» y aviso de versión nueva
- **Pidió:** Luis: para el 31 de diciembre, un aviso a todos y en Perfil el resumen del año con tarjetas bonitas para
  compartir; aprobó el boceto («está súper genial») y pidió también el aviso para actualizar la app sin perder nada.
- **Hecho:** `js/anual.js`: 9 tarjetas (portada, constancia, kilos, ejercicio favorito con su 3D, músculos, pesos más altos,
  tiempo, análisis de video y todo en una), solo las que tienen datos; compartir una o todas, descargar; español, inglés y
  libras; todo se calcula en el teléfono. Sale solo del 31 de diciembre al 31 de enero (sirve para cada año): aviso al abrir
  la app (una vez) y botón en Perfil. `js/version.js`: barra «Hay una versión nueva · Actualizar» al volver a la app o cada
  30 min; no sale durante un análisis, la cámara en vivo o con un video elegido; vuelve a la misma pestaña y el
  entrenamiento sigue abierto. Recorridos nuevos `anual` y `version`.
- **Revisión del otro Claude:** encontró 8 puntos, todos corregidos (en libras el total salía sin convertir, las máquinas
  asistidas salían como récord, se podía escribir algo mientras se actualizaba, registros dañados, etc.).
- **Límites:** no es notificación push (falta permiso de cada persona y servidor de envío). Quien tenga abierta una versión
  anterior a esta debe cerrar y abrir la app una vez más; desde aquí ya sale la barra.
- **Pendiente:** notificaciones push si Luis las quiere; publicar las tarjetas del año en la Comunidad.

### 08:27 · v2.81.1 — Conteo: zancada, búlgara y encogimientos
- **Pidió:** Luis: arreglar el conteo en esos tres ejercicios («Si»), publicando solo si suben los aciertos.
- **Hecho:** (1) `js/ritmo.js`, el «árbitro»: mira hombros, cadera, muñecas, codos y rodillas; si 3 o más ven el mismo ritmo
  parejo y el contador normal vio menos del 60 % de la serie, manda el árbitro. (2) Búlgara con las dos piernas en el video:
  el ángulo de una sola rodilla ya no borra las reps de la otra, y la segunda pierna empieza en su primer fondo.
- **Medido (68 videos):** exactos 33 → 34, a 1 rep o menos 49 → 52, error total 110 → 85 reps; ningún video empeoró.
  Encogimientos 2 → 9 (real 9), zancada 2 → 13 (real 14), búlgara 10 → 17 (real 18). Muñecos 3359 → 3368 de 3570.
- **Se probó y se descartó:** que el árbitro agregue reps sueltas que faltan (acertaba en el hack contando el acomodo, y
  empeoraba a los muñecos). Ojo: las reglas se ajustaron mirando estos mismos videos; faltan videos nuevos para confirmarlo.
- **Revisión del otro Claude:** aprobado; se agregaron sus dos mejoras (si la cámara se mece y los tobillos también, el
  árbitro no interviene; tampoco en ejercicios a un brazo o una pierna).
- **Límites conocidos:** al final de la zancada, al acercarse a la cámara, las 2 últimas reps salen con velocidad y potencia
  imposibles (ya pasaba); rebotes chicos y parejos tras 2 reps pesadas pueden contarse; un muñeco de rumano empeoró (5→9).
- **Pendiente:** brazos tapados (aperturas, press y curl con mancuernas, remo en máquina) y extensión de cuádriceps.

### 07:43 · v2.81.0 — 9 deportes con animación real y diagnóstico del conteo
- **Pidió:** Luis: usar la librería de deportes que encontró (Booca All Sports) y revisar por qué falla el conteo («Haz
  ambas»); aprobó el boceto de los deportes («Si dale»), con revisión del otro Claude.
- **Hecho:** fútbol, básquet, vóley, tenis/pádel, boxeo al saco, patinaje, kayak, bicicleta y baile: animación que se repite
  en «Cómo se hace» y en la ficha, y miniatura en las listas. Dibujadas de cero con fondo oscuro y músculos en naranja
  (docs/3d/LEEME.md). 1,3 MB en total en la rama `datos-3d` (v1/img/dep-*). Sin internet queda el muñeco. Crédito en
  pantalla, en Perfil y en vendor/ejercicios3d/LICENCIA-booca.txt (CC BY 4.0). Recorrido `ver3d` ampliado.
- **Diagnóstico del conteo (sin cambiar la app):** 33 de 68 videos exactos, 49 con 1 rep o menos de diferencia, 110 reps de
  error: 40 por reps que se ven claras y no se cuentan (zancada 14→2, búlgara 18→10, encogimientos 9→2, extensión 11→7,
  hack, jalón), 33 por brazo tapado (aperturas, press y curl con mancuernas, remo en máquina), 23 por cuerpo perdido (hack
  de lejos, rack pull, dominadas), 8 por contar al empezar o dejar el peso, 6 otros. Se probó copiar el lado mejor visto
  sobre el otro en todos los ejercicios: arregla unos y daña otros (32 aciertos); descartado.
- **Pendiente:** arreglar el conteo empezando por zancada, búlgara y encogimientos (publicar solo si suben los aciertos).
  Quedan 19 ejercicios con el muñeco.

## 2026-12-29

### 23:20 · v2.80.0 — Imágenes del 3D en «Cómo se hace» y en las listas
- **Pidió:** Luis: que «Cómo se hace» (Analizar) use el 3D nuevo en lugar del muñeco; aprobó el boceto y también cambiar
  los dibujitos de las listas («que el otro Claude lo revise y apruebe y se publica, que no se dañe nada»).
- **Hecho:** 3 imágenes por ejercicio y cuerpo (inicio, final y miniatura; 5-25 KB) hechas con el mismo visor
  (docs/3d/imagenes.mjs y comprimir.py), en la rama `datos-3d` (v1/img, 10,5 MB). El final es el cuadro más distinto del
  inicio. Caché propia `af-3d-img-v1` en sw.js. Si una imagen no carga, sale el muñeco de siempre. Botón «Ver en
  movimiento (3D)». Los 28 ejercicios sin 3D no cambian. Siguen a hombre/mujer.
- **Pendiente:** ninguno.

### 22:00 · v2.79.0 — «Cómo se hace» en 3D real (172 ejercicios)
- **Pidió:** Luis: usar la colección de ejercicios en 3D que encontró en X; probó la muestra de 5 en su celular y aprobó
  («Se ve súper bien, hay que implementarlo de una»).
- **Hecho:** `js/ejercicios3d.js` + `js/datos3d.js` (generado con docs/3d/generar.py): cuerpo de hombre y mujer, músculos
  naranja/morado, 3 errores comunes con «Así no / Así sí», pausa, lento. Se descarga solo al tocar «Ver en 3D» (≈3 MB la
  primera vez) y queda sin internet en la caché `af-3d-v1` del service worker (no se borra al actualizar; tope 60 MB).
  Archivos en la rama `datos-3d` (99 MB) → se publican en /3d/v1 como archivos estáticos: no gastan peticiones de los
  workers que Luis comparte con DataLab Ec (por eso no se usó R2). Se revisó cada ejercicio con la vista. Sin internet o
  sin 3D queda el muñeco. Licencia MIT, créditos en Perfil y vendor/ejercicios3d. Recorrido e2e nuevo `ver3d`.
- **Pendiente:** 28 ejercicios siguen con el muñeco (boxeo, deportes, remo de riel, etc.); idea: unir los errores del
  analizador con el error en 3D; idea de Luis (Styrki): sustitutos si la máquina está ocupada. Google Play: volver a
  solicitar producción hacia el 9 de enero si los testers usan la app.

## 2026-12-26

### 10:52 · (sin cambio de versión web) — Android 1.0.1 enviada a la prueba cerrada de Google Play
- **Pidió:** Luis: subir la versión nueva de Android y que Claude lo hiciera desde su computadora.
- **Hecho:** paquete nuevo con PWABuilder (`com.fuerzapro.app`, versión 1.0.1.0, código 2, Standalone, notificaciones y
  Google Play Billing, llave propia de Luis; las contraseñas las puso él). Play Console aceptó el .aab. Prueba cerrada
  Alpha, 100 %, notas en es-419. Enviada a revisión con el visto bueno de Luis (Google: normalmente hasta 7 días).
- **Pendiente:** aprobación de Google; que los testers actualicen y usen la app desde Play antes de volver a solicitar
  producción. La próxima versión debe llevar código 3.

## 2026-12-11

### 18:10 · v2.78.0 — La IA de comida conoce los platos ecuatorianos y aprende de las correcciones
- **Pidió:** Luis: que la foto de comida reconozca todo tipo de platos, sobre todo los típicos ecuatorianos («Dale 1 y 2»).
- **Hecho:** (1) guía `PLATOS_EC` en _worker.js (unos 30 platos y acompañantes: cómo se ven + componentes con gramos de
  una porción típica; los macros los calcula la IA por componente), añadida a la instrucción de foto y de texto. No hay
  banco público de fotos de comida ecuatoriana (solo recetas en texto), por eso guía y no entrenamiento. Probada con
  Haiku: 4 fotos (Food-101: ceviches, arroz frito, bistec) y 4 frases; se corrigió que agregaba acompañantes no
  mencionados (guatita con arroz). (2) tabla D1 `aprendizaje_comida` (creada en producción) + `POST /api/ia/aprender`:
  si la persona cambia lo que propuso la IA, se guarda lo propuesto y lo guardado al final (nombres y gramos, sin foto) y
  sus correcciones escritas; tope 40/día; se borra con la cuenta. Privacidad es/en actualizada. Prueba
  `pruebas/servidor/aprender_test.mjs`. Luis pidió publicar sin esperar sus fotos.
- **Pendiente:** probar con fotos reales de Luis; revisar cada cierto tiempo `aprendizaje_comida` y ampliar la guía.

## 2026-12-02

### 18:30 · v2.77.1 — El conteo sigue el lado visible cuando se graba de lado
- **Pidió:** Luis: la parte 2 (usar el lado que se ve también para contar).
- **Hecho:** `ladoVisible()` en js/fisica.js: de lado se sigue el punto (y el ancla, salvo 'piso') del lado más visible
  en vez del promedio de los dos. El banco no estaba en ningún lado (el zip se perdió): se recuperaron las 60 etiquetas
  del artefacto «Banco de videos FuerzaPro» y se rehicieron las poses de los 60 videos del Drive («VIDEOS
  ENTRENAMIENTO») con MediaPipe en Python; ahora el banco vive en `pruebas/banco/datos` (solo coordenadas).
  Resultado: 27→28/59 exactas y 4→5/9 reportes de fallo (remo en riel), error total igual (110); empeoró curl con
  mancuernas (12→15, ya estaba mal). Se probó también un promedio pesado por visibilidad: 32/68, peor. Revisión de otro
  Claude sin problemas.
- **Pendiente:** la flecha y la trayectoria del video siguen dibujándose con el promedio de los dos lados (solo visual).

### 15:45 · v2.77.0 — Esqueleto del video según la cámara y la parte del cuerpo
- **Pidió:** Luis: dibujar solo el lado del cuerpo que da a la cámara cuando se graba de lado (completo en diagonal o de
  frente) y poder elegir qué parte del cuerpo se dibuja (p. ej. bíceps = tronco y brazos; prensa = cadera y piernas).
- **Hecho:** render.js detecta la vista una vez por video (separación de hombros y caderas frente al largo del tronco:
  < 0,3 = de lado; probado con 9 series reales: búlgara, remo en riel, sumo y sentadilla salen «de lado»; hack, dominadas,
  banca y remo en T «diagonal») y elige el lado más visible. Opción «Esqueleto en el video» en Ajustes avanzados,
  recordada por ejercicio. Solo cambia el dibujo. Luis aprobó el boceto (celular, computadora y antes/después).
- **Pendiente:** parte 2 — usar el lado visible también para contar (js/fisica.js usa el promedio de los dos lados);
  medir antes/después con el banco de pruebas antes de publicar.

## 2026-11-27

### 13:05 · (sin cambio de versión) — iPhone 1.2 enviada a revisión de Apple
- **Hecho:** Luis llenó la ficha en inglés (nombre y subtítulo por idioma, descripción sin emojis —Apple los rechaza—,
  notas al revisor con «Continue with email» y la línea NEW IN 1.2) y subió las capturas en inglés. La sección
  «iPhone con Dynamic Island (pantalla mediana)» pide 1206×2622 (se entregaron también 1284×2778 y 1320×2868).
  Nombre en español: «FuerzaPro: Entrenador con IA» / «Cuenta reps y mide velocidad».
- **Pendiente:** respuesta de Apple; Android: subir versión 1.0.1 a la prueba cerrada y mensaje a testers (8-dic).

## 2026-11-26

### 19:05 · v2.76.1 — Barra del entrenamiento flotante (se mueve)
- **Pidió:** Luis: la barra «Entrenamiento de la tarde · Volver» tapaba el botón Analizar; le sugirieron poder moverla.
- **Hecho:** se arrastra hacia arriba o abajo (agarradera ⠿) y recuerda la posición (af_barra_y); tocarla sin arrastrar
  vuelve al entrenamiento. Probado en celular y computadora (arrastrar, recargar, tocar); Luis aprobó con capturas.
- **Pendiente:** nada.

### 11:10 · v2.76.0 — Inglés, etapa 3 + capturas de la App Store en inglés
- **Pidió:** Luis: las imágenes de la tienda en inglés (eran parte de la etapa 4) y hacer también la etapa 3.
- **Hecho:** páginas legales en inglés (privacy, terms, guidelines, delete-account); las de español abren la de inglés
  si la app está en inglés (o el teléfono, sin idioma elegido; misma regla que js/idioma.js) y tienen enlace
  «English»/«Español». Tour de bienvenida y formulario de correo en inglés (el botón del video, en español, se oculta).
  Al hacer las capturas apareció la pantalla de resultados del análisis con mucho texto en español: se tradujo
  (completas, fatiga, zonas, re-analizar, técnica, trayectoria, estadísticas, «Estimado con», progreso «Detectando pose»,
  error de la IA de pose). 5 capturas 1320×2868 en inglés y libras entregadas a Luis.
- **Revisión (otro Claude):** traducciones fieles; se igualó la regla de idioma con la app (cualquier idioma que no sea
  español → inglés), «Español» se recuerda en la pestaña y sin conexión se abre la página aunque tenga ?lang=es.
- **Pendiente:** fuentes.html sigue en español (son referencias científicas). Luis: compilar 1.2 en Codemagic y enviar.

### 10:45 · (sin cambio de versión web) — iPhone 1.2, etapa 4: app en inglés y ficha en inglés
- **Pidió:** Luis: hacer la etapa 4 con Apple; la versión de Android para la prueba cerrada queda para el fin de semana.
- **Hecho:** codemagic.yaml declara español e inglés (CFBundleLocalizations es,en; `movil/idiomas/agregar_idiomas.rb`
  agrega los InfoPlist.strings con los textos de permisos en cada idioma y deja es como idioma base) y sube a
  MARKETING_VERSION 1.2. Con los dos idiomas declarados, la vista web recibe el idioma del iPhone. El script se probó
  sobre un proyecto generado con «cap add ios» (queda bien y se puede correr dos veces). Ficha en inglés para
  App Store Connect en `docs/IOS_FICHA_EN.md` (nombre, subtítulo, texto promocional, descripción, palabras clave,
  novedades en los dos idiomas).
- **Pendiente (Luis):** compilar en Codemagic, probar en TestFlight con el iPhone en inglés y en español, crear la
  versión 1.2 en App Store Connect, agregar English (U.S.), pegar la ficha y enviar. Pendiente (Claude): etapa 3
  (guía de bienvenida y páginas legales en inglés) antes de enviar; cámara nativa (0,5×, 60 fps).

## 2026-11-24

### 17:15 · v2.75.1 — Ejercicio nuevo: Press militar sentado (barra)
- **Pidió:** Luis notó que faltaba el press de hombro con barra sentado.
- **Hecho:** `press_militar_sentado` en el catálogo (Hombros, barra), con nombre en inglés, 3 pasos en los dos idiomas,
  muñeco sentado con respaldo y barra, músculos (hombros; tríceps y trapecios) y consejo de grabación. Las series de
  Hevy «Press de hombros sentado (barra)» que se importen desde ahora van a este ejercicio (las ya importadas no cambian).
- **Pendiente:** nada.

### 11:25 · (sin cambio de versión) — Google Play pide 14 días más de prueba cerrada
- **Pasó:** Google respondió (24-nov, 11:01) «More testing required»: testers poco activos y sin actualizaciones visibles
  (la TWA se actualiza por la web y el paquete de Play no cambió). Se puede volver a aplicar desde el 8-dic.
- **Hecho:** reclamo enviado por Play Console (la IA de soporte confirmó que no hay apelación, pero acepta explicar las
  mejoras por web en el formulario); mensaje a los 20 testers del grupo (instalar desde el enlace de Play, abrir 2-3
  veces, dejar comentario); Luis subirá versiones nuevas a la prueba cerrada con PWABuilder (código de versión mayor,
  misma llave que guarda él).
- **Pendiente:** 3-4 versiones en la prueba hasta el 8-dic; respuestas nuevas del formulario explicando las mejoras web.

## 2026-11-23

### 15:45 · v2.75.0 — Inglés, etapa 2b
- **Pidió:** Luis: seguir con la parte 2b.
- **Hecho:** «En palabras simples» (sencillo.js) en los dos idiomas; la IA responde en inglés (cabecera x-idioma
  desde nube.api; el servidor agrega la instrucción en llamarClaude; prueba en ia_test); notas del análisis, avisos
  de técnica, ~100 avisos del navegador y los mensajes de error del servidor en el diccionario.
- **Revisión (otro Claude):** la IA mantiene en español los valores fijos (desayuno/almuerzo, alta/media/baja, ids)
  para no romper comidas ni menús; avisos de cardio/deportes (cadencia, rebote, sillín…) y unidades de ritmo traducidos;
  borrar cuenta acepta DELETE o ELIMINAR; patrones de resumen más estrictos.

### 14:30 · v2.74.0 — Inglés, etapa 2a
- **Pidió:** Luis: seguir con la etapa 2 (y confirmó que se pueda buscar un ejercicio en inglés con la app en español: ya funciona).
- **Hecho:** nombres en inglés de los 199 ejercicios (js/ejercicios_en.js, también para el buscador) y sus 70 consejos;
  pasos en inglés (js/pasos_en.js); glosario en inglés; números y fechas en formato de EE. UU.; textos de lienzos
  (tarjetas, video con telemetría) y del PDF traducidos (traducirPDF). Probado el análisis completo en inglés.
- **Revisión (otro Claude):** se corrigió el lector de números (con libras en inglés los récords salían ×10), el
  buscador usa un campo aparte (nombreEn) para no afectar el importador de Hevy, más textos del PDF y del video,
  recorte de tarjetas ya traducido, y nombres/pasos/glosario en inglés más precisos.
- **Pendiente 2b:** «En palabras simples», respuestas de la IA en inglés y avisos con partes que cambian.

### 12:30 · v2.73.0 — Inglés, etapa 1 (motor de idiomas y pantallas principales)
- **Pidió:** Luis: empezar la versión 1.2 de iPhone (inglés + cámara). Aprobó el boceto del selector y las decisiones:
  idioma automático según el teléfono e inglés con libras por defecto.
- **Hecho:** js/idioma.js (af_idioma auto/es/en; traduce la página con un diccionario y un observador, también los
  textos que se crean después y los avisos alert/confirm; data-sin-traducir para excluir) y js/idioma_en.js (~600
  textos de menú, Analizar, resultados, Entrenar, Nutrición, Comunidad, Perfil, Ajustes, guía y bienvenida). Selector
  «🌐 Idioma · Language» en Ajustes y ES | EN en la bienvenida. Las pruebas e2e fijan español (af_idioma=es).
- **Revisión (otro Claude):** se corrigió «← Nueva serie» (dependía del texto), kilos elegidos que pasaban a libras
  (ahora se guarda 'kg'), usuarios actuales quedan en español, letras del calendario y de serie drop, textos de
  usuarios protegidos (comunidad, alimentos), «Cómo grabar» con frases completas y mejoras del inglés.
- **Pendiente:** etapa 2 (nombres de ejercicios, pasos, glosario, tarjetas, PDF, IA en inglés, formato de números),
  etapa 3 (guía/tour y páginas legales), etapa 4 (App Store en inglés) y cámara nativa.

### 10:06 · Google Play: solicitud de acceso a producción enviada
- **Pasó:** Luis completó la prueba cerrada (12+ testers, 14 días) y envió el formulario (respuestas en inglés,
  ≤300 caracteres, con datos reales de 30 días: 22 cuentas activas, 126 análisis, 213 comidas). Google responde en ~7 días.
- **Decisión:** al aprobarse, publicar a producción la app actual (TWA, ya probada); la versión Capacitor (cámara,
  Health Connect, avisos, compras nativas, inglés) sale después como actualización normal, respetando suscripciones.

## 2026-11-22

### 14:45 · v2.72.0 — Muñeco etapa 3: 3 pasos por ejercicio
- **Pidió:** Luis: hacer la etapa 3.
- **Hecho:** js/pasos.js con 3 pasos cortos (posición, movimiento, clave) para los 198 ejercicios con muñeco
  (todos menos «Otro cardio»). Se muestran como «Cómo hacerlo» bajo el 3D, en la ficha de Analizar y en la de Entrenar.

## 2026-11-20

### 16:40 · v2.71.0 — Muñeco etapa 2: revisión de los 128 movimientos
- **Pidió:** Luis: empezar la etapa 2 (con capturas de tenis sin raqueta, boxeo tapado por el saco y fútbol).
- **Hecho:** hoja de inspección de todas las plantillas (2 vistas × inicio/fin + 3D). Vistas según los músculos
  principales: «De atrás» si están atrás (peso muerto, remos, dominadas, tríceps, pantorrilla), «Diagonal» en vez de
  «De lado» para las de frente (laterales, aperturas en polea) y diagonal desde arriba para los acostados; miniaturas
  y 3D arrancan desde atrás en esos casos. Músculos aproximados para potencia, cardio y deportes (antes salían sin
  color). Equipo nuevo: raqueta, cuerda de saltar, cuerdas de batalla. Boxeo en diagonal.
- **Pendiente:** etapa 3 (3 pasos por ejercicio).

### 15:20 · v2.70.2 — Regalar planes a cuentas con correo oculto de Apple
- **Pidió:** Luis no encontraba a Karen (iPhone) para regalarle un plan con su Gmail.
- **Causa:** entró con «Iniciar sesión con Apple» y ocultó su correo (la cuenta tiene un correo @privaterelay de
  Apple, sin alias); la lista de Moderación solo mostraba cuentas con plan y buscaba por alias/correo.
- **Hecho:** se le dio Pro Max por 120 días directo en D1 (pedido de Luis). Moderación → Suscripciones ahora lista
  todas las cuentas, busca por nombre, filtro «Sin plan», y «Regalar» acepta el id de la cuenta.

## 2026-11-19

### 12:15 · Apple aprobó FuerzaPro 1.1 (iPhone)
- **Pasó:** correo de App Store Connect: la revisión de la 1.1 (enviada el 18-nov) terminó y está lista para
  distribución. Funciones nativas: aviso de descanso, vibración, compartir y Apple Salud.
- **Pendiente:** si quedó en «lanzamiento manual», Luis toca «Publicar esta versión»; probar actualizando desde la App Store.

### 09:30 · v2.70.1 — Arreglos del muñeco que encontró Luis
- **Pidió:** Luis (con capturas): prensa a una pierna movía las 2 piernas; aductores en máquina se veía de pie;
  búlgara con el pie despegado del banco y la mancuerna atravesando la pierna; brazos perdidos en la sentadilla.
- **Hecho:** ejercicios a un brazo/una pierna dejan quieto el otro lado (y llevan el equipo solo en la mano que
  trabaja); aductores/abductores sentados abriendo y cerrando; búlgara con el pie fijo en el banco y mancuernas con
  agarre neutro; brazo cercano más claro en el 2D. Revisado por otro Claude (se corrigieron sus observaciones).

### 08:30 · v2.70.0 — Muñeco nuevo «Cómo se hace» (etapa 1)
- **Pidió:** Luis: cambiar la figurita morada por un muñeco tipo mapa de músculos, animado en 2D y 3D, para todos los
  ejercicios (aprobó el boceto: 3D quieto en los cuadritos, 2D moviéndose en Analizar y 3D grande en la ficha).
- **Hecho:** js/muneco.js dibuja el muñeco de piezas con los movimientos de figura.js y los músculos de tarjetas.js
  (principal naranja, secundario morado). 128 movimientos revisados en una hoja de prueba; miniaturas ~4 ms cada una.
- **Revisión (otro Claude):** sin errores en los 199 ejercicios; se corrigió: animación pausada debajo de la ficha 3D,
  limpieza de miniaturas al buscar, sin medir en cada cuadro, leyenda de colores en Analizar, foco y Escape en la ficha.
- **Pendiente:** etapa 2 (arreglar los raros: máquinas, poleas, acostados) y etapa 3 (3 pasos por ejercicio).

## 2026-11-18

### 22:45 · iPhone 1.1 enviada a revisión de Apple
- **Hecho (Luis):** versión 1.1 (compilación 7) enviada con novedades, palabras clave, notas para el revisor y
  privacidad (Salud y Forma física ya declaradas). Falta: esperar la respuesta de Apple (1-2 días).

### 21:45 · v2.69.0 — kg/lb en Analizar, video e informe PDF
- **Pidió:** Luis: poder elegir kilos o libras en Analizar y sacar el video y el informe en esa unidad.
- **Hecho:** selector «kg | lb» junto a «3. Datos»; video y PDF en la unidad elegida. Probado: análisis con lb
  (220,5 lb), peso corporal 77,8 kg → 171,5 lb, PDF con todos los pesos en lb.

### 20:00 · v2.68.0 — Libras en el analizador, el Perfil y la calculadora de discos
- **Pidió:** Luis: agregar la conversión a libras al analizador y al perfil, y también a la calculadora de discos.
- **Hecho:** ver PROYECTO_CLAUDE.md (v2.68.0). Probado: análisis en lb (220,5 lb = 100 kg; corrección a 50 lb guarda
  22,68 kg), Perfil 77,8 kg → 171,5 lb, calculadora 225 lb = barra 45 + 45 + 45 por lado.
- **Revisión (otro Claude):** peso corporal de ejemplo convertido si la app está en lb (antes podía guardar 35 kg);
  la corrección del peso propone el valor en la unidad elegida; lastre, asistencia y guía de calibración en lb.
- **Pendiente:** video con telemetría, PDF y gráficas de 1RM siguen en kg.

### 19:45 · v2.67.0 — Términos explicados, cómo grabarse y libras
- **Pidió:** usuarios vía Luis: (1) explicar términos (RPE…) a novatos; (2) el mejor ángulo para grabarse según el
  ejercicio; (3) libras, incluso por ejercicio en medio del entreno (mancuernas en lb y discos en kg) y preguntar al
  final en qué unidad ver el resumen. Luis aprobó los bocetos.
- **Hecho:** glosario ⓘ, tarjeta «📐 Cómo grabar» y unidades kg/lb (datos siempre en kg). Probado: banca 60 kg × 8 +
  mancuernas 45 lb × 10 → volumen 684 kg = 1.508 lb; tarjetas en lb.
- **Revisión (otro Claude):** récords en las tarjetas y el detalle pasados a lb; ejercicios sin id no comparten unidad;
  lectura de «1.100» corregida; ⚖️ según el entreno (kg, lb o kg/lb); solo cardio no pregunta; la edición también
  pregunta; «Anterior ⓘ» siempre visible; curl femoral tumbado y búlgaras en «Cómo grabar».
- **Pendiente:** libras también en el análisis de video, Perfil y estadísticas (siguen en kg).

### 16:40 · v2.66.1 — Botón «Terminar» visible en iPhone
- **Pidió:** Luis probó la 1.1 en TestFlight: todo funciona (aviso de descanso con pantalla apagada, Apple Salud,
  compartir), pero en el entrenamiento el botón «Terminar» no se veía (se salía a la derecha).
- **Hecho:** Descartar y Terminar agrupados (.en-cab-acc); en ≤ 440 px bajan juntos a una línea a lo ancho. El título
  «Anterior» ya no se monta sobre «kg». Es solo web: llega a la app de iPhone sin compilar de nuevo.

### 12:30 · Compilación 1.1 de iPhone y plan de la 1.2
- **Hecho:** Luis activó HealthKit, regeneró el perfil y compiló en Codemagic (build 7, versión 1.1, todo en verde).
  Aviso de Apple ITMS-90725 (Xcode 27 obligatorio desde abril 2027): solo aviso; codemagic usa `xcode: latest`.
- **Anotado para la 1.2 (semana del 23 nov):** inglés por etapas y cámara nativa (0,5×, 60 fps, pantalla encendida,
  enfoque/exposición). Ver PROYECTO_CLAUDE.md §9.
- **Pendiente (Luis):** probar la 1.1 en TestFlight; App Store Connect (privacidad Salud/Estado físico, palabras clave,
  novedades, notas para el revisor) y enviar a revisión.

### 12:30 · v2.66.0 — Versión 1.1 de iPhone: avisos de descanso, vibración, compartir y Apple Salud
- **Pidió:** Luis: hacer hoy toda la 1.1 (si se demora, en la noche o mañana). Aprobó el plan; boceto enviado.
- **Hecho:** complementos @capacitor/local-notifications, haptics, share y filesystem; complemento propio
  `movil/plugins/fuerza-salud` (Swift, HealthKit: entrenamiento de fuerza con kcal; último peso y estatura).
  `js/nativo.js` (en web/Android no hace nada). Ajustes: «📲 Conexiones del iPhone». Al terminar un entreno se guarda en
  Apple Salud (kcal: cardio por MET + fuerza a MET 5 con el peso). codemagic.yaml: textos de HealthKit, entitlement,
  idioma español, versión 1.1. privacidad.html: Apple Salud y avisos.
- **Pendiente (Luis):** HealthKit en el App ID + perfil regenerado en Codemagic (fuerzapro_perfil); compilar; probar en
  TestFlight; «Privacidad de la app» en App Store Connect (Salud y estado físico); palabras clave; enviar a revisión.

### 07:55 · v2.65.0 — Tipo de celular o web en la lista de usuarios (Moderación)
- **Pidió:** Luis: ver en la lista de suscripciones si cada persona usa la app de Android, la de iPhone o la web. Aprobó el boceto.
- **Hecho:** nueva tabla D1 `plataformas` (usuario, plataforma, actualizado), creada en producción y verificada antes de
  publicar; la app la envía 1 vez al día si hay sesión (solo el tipo). /api/mod/planes devuelve el resumen de todas las
  cuentas y la plataforma de cada persona con plan; se borra al eliminar la cuenta. Panel: 4 cajas (Android, iPhone, Web,
  Sin dato), filtros y etiqueta en cada fila. privacidad.html: nuevo punto «Desde dónde usas tu cuenta».
- **Pendiente:** las cuentas salen como «Sin dato» hasta que abran la versión nueva.

## 2026-11-17

### 18:20 · v2.64.0 — Intentar de nuevo y corregir en las funciones con IA; re-análisis gratis del video
- **Pidió:** Luis: un botón para reintentar cuando la IA falla o la persona se equivoca, sin gastar otro crédito; también
  cuando el análisis del video sale mal. Aprobó el boceto.
- **Hecho:** _worker.js: plato, texto, etiqueta y máquina no cobran si la IA no encontró nada (los errores técnicos ya no
  cobraban); nuevo /api/ia/corregir (lista anterior + corrección escrita; la 1.ª gratis con tope de 10 al día, después usa
  créditos). App: «🔄 Intentar de nuevo» (misma foto/texto) y «📷 Otra foto», aviso «✅ No se descontó tu crédito»,
  caja «✏️ ¿Algo está mal? Corrígelo» en foto del plato y comida escrita. Video: «Analizar de nuevo · gratis» bajo los
  resultados (fuerza y deportes): vuelve al formulario con el mismo video; ese análisis no cuenta en el plan; 1 vez por
  video (si se cierra la app o se elige otro video se pierde). Pruebas: servidor (ia_test) y recorrido analizar ampliados.
- **Revisión (otro Claude):** se corrigió: los resultados vacíos quedan anotados (":v") y pasado el tope de 20 al día se
  cobran; «¿Qué máquina es?» cobra si describe la máquina; la corrección gratis necesita un vale de un solo uso que da un
  resultado cobrado (fila n = 0 en uso_ia); se corrige solo lo marcado; tras el re-análisis gratis se ofrece borrar la serie anterior.

### 17:05 · v2.63.0 — Lista de usuarios con plan (Moderación)
- **Pidió:** Luis: la lista de planes regalados en una sola línea no servirá con más usuarios. Aprobó el boceto.
- **Hecho:** resumen por plan, buscador por @alias o correo, filtros (Pro Max, Pro, Plus, regalados, pagados, vencen en
  30 días; amarillo si vence en ≤ 30 días), 10 filas con «Ver más»; tocar a alguien llena el formulario «Regalar».
  _worker.js: /api/mod/planes devuelve hasta 5000 (antes 100). Revisión: tocar a alguien que paga pide confirmación;
  «Vencen» solo cuenta regalos; «Ver 20 más de N». Pendiente menor: un suscriptor que renovó pero no ha abierto la app
  sale como Gratis hasta que entre (la renovación se revisa al abrir).
- **Tarjetas lentas (~30 s, reporte de Luis):** medido en Chromium con CPU 4× más lenta: 1,3 s en total; esperas de red
  con tope de 4 s. Probable internet lento (2 kB/s en su captura) o la descarga de la versión nueva. Si se repite, medir por pasos.

### 11:55 · v2.62.0 — Permiso de datos de salud (LOPDP punto 5)
- **Pidió:** Luis aprobó el texto del aviso y la opción A (al retirar el permiso los datos se quedan, la app deja de usarlos).
- **Hecho:** nuevo `js/salud.js` con el aviso «❤️ Tus datos de salud» (Acepto / Ahora no). Se pide antes de: analizar un
  video, modo en vivo, empezar o repetir un entrenamiento o rutina, agregar comida, metas de nutrición, peso y medidas,
  y al guardar sexo/edad/estatura en el perfil. Botón «❤️ Retirar el permiso de datos de salud» en Perfil.
  privacidad.html: los datos de salud pasan a la base «consentimiento expreso» y se explica cómo retirarlo.
- **Pendiente:** revisión por un abogado de protección de datos.

### 11:45 · Política de privacidad — puntos de la LOPDP (sin cambio de versión de la app)
- **Pidió:** un amigo preguntó por la Ley Orgánica de Protección de Datos Personales; Luis pidió completar los puntos 1-4.
- **Hecho (privacidad.html, 17 nov):** base legal de cada uso (contrato, consentimiento, interés legítimo, obligación
  legal); transferencia internacional (proveedores en EE. UU./UE, cifrado, compromisos contractuales); cuánto tiempo se
  guardan los datos; lista completa de derechos de la LOPDP (información, acceso, rectificación, eliminación, oposición
  y suspensión, portabilidad, decisiones automatizadas, reclamo ante la Superintendencia de Protección de Datos).
- **Revisión (otro Claude, contra el código):** se corrigió: las compras y los reportes se borran con la cuenta (no se
  guardan por ley); el conteo de uso es seudónimo por teléfono y día (no solo totales); el resultado de la IA sí se
  guarda con tus datos (y Anthropic borra en ≤ 30 días); proveedores (jsDelivr, Open Food Facts sin contrato); portabilidad
  exacta; decisiones «única o parcialmente» automatizadas; derecho de consulta; plazo de 15 días; comentarios enviados.
- **Pendiente:** consentimiento explícito y separado para datos de salud (peso, medidas, alergias); revisión por un
  abogado de protección de datos.

### 11:25 · v2.61.0 — Pedir cuenta después de 1 análisis sin cuenta
- **Contexto:** planes activados hoy (11:15); App Store publicada (1.0, ~10:20); regalos a testers hechos por Luis.
- **Pidió:** que quien usa la app sin cuenta pueda analizar solo 1 video y luego deba crear su cuenta (y pagar si
  quiere más); en la web, mostrar que puede bajar la app (App Store, Google Play muy pronto).
- **Hecho:** con el modo «activo» (GET /api/planes ahora devuelve `modo`), sin sesión se permite 1 análisis de video al
  mes por teléfono (af_sin_cuenta); al segundo sale «👤 Crea tu cuenta gratis» con botones Crear cuenta (va a Perfil →
  Cuenta y nube), Ver planes y Ahora no; en el navegador agrega los enlaces de las tiendas. Sin internet o con límites
  apagados se deja analizar. Con cuenta aplica el plan de la cuenta (Gratis = 3 al mes).
- **Revisión (otro Claude):** el reinicio en modo Rápido ya no vuelve a revisar el cupo (podía quedar atascado en la
  pantalla de progreso), tiempo límite de 5 s al consultar el modo y en iPhone el texto dice «Apple o tu correo».

### 09:20 · v2.60.0 — Planes para el lanzamiento: más IA, avisos de planes y regalos
- **Pidió:** revisar los planes (más funciones de IA que antes), un aviso cuando se activen los planes, un aviso solo
  para quien recibe un plan de regalo (con sus días) y el enlace de la App Store para la gente de la web.
- **Costos (Haiku 5.5: USD 0,10 / 0,50 por millón de tokens):** 0,02-0,18 centavos por uso; peor caso 0,2 centavos.
- **Hecho:** créditos IA al mes Gratis 10, Plus 90, Pro 300, Pro Max 900 (antes 10/30/90/300); tope global de IA
  1.000 usos/día (antes 600). /api/plan devuelve `regalo.desde` (columna `actualizado` de planes). Avisos de una sola
  vez (af_regalo_visto, af_aviso_planes): regalo con días y fecha; llegada de los planes solo para Gratis, con enlaces a
  las tiendas en la web. Precios sin cambios. En modo «prueba» solo el administrador los ve.
- **Revisión (otro Claude):** se agregó un freno de 60 usos de IA por persona y día con los planes activos (para que
  nadie agote el tope de toda la app), el aviso espera si están abiertos el tour o la bienvenida, texto de la prueba de
  Pro mensual, regalo sin fecha de inicio y prueba de servidor para la fecha del regalo.
- **Pendiente:** Google Play en producción (cambiar PLAY_LISTA a true en js/plan.js).

## 2026-11-16

### 20:20 · v2.59.0 — Precisión «Automática»
- **Pidió:** una 4.ª opción en Precisión de la IA (eligió la idea A: que se adapte sola al celular).
- **Hecho:** «Automática · recomendada» queda por defecto. Empieza con la IA Normal; si dos estimaciones seguidas dicen
  que faltan más de 70 s (Luis subió el límite de 40 a 70 s, también para el botón manual), reinicia sola ese video en Rápida (mensaje «cambiando solo a modo Rápido») y al final avisa
  que se analizó en Rápida (un poquito menos preciso). La opción sigue en Automática para el próximo video. Quien tenía
  «Normal» guardada (la de antes por defecto) pasa una sola vez a Automática (clave nueva af_calidad_auto); Rápida y
  Máxima no se tocan. Normal sigue disponible («siempre la precisión completa»).

### 19:50 · v2.58.0 — Botón «Seguir en modo Rápido» para celulares lentos
- **Pidió:** probar la imagen pequeña y, si no garantiza la calidad, separar métodos: precisión normal por defecto y,
  si el análisis tarda más de 40 s, ofrecer la opción rápida avisando que es un poco menos precisa.
- **Prueba de la imagen de 960 px (MediaPipe en Python, mismo modelo, 5 videos con conteo real):** reps exactas 2/5 vs
  3/5 con la imagen normal; velocidad media hasta ±16 %; en el remo de 130 kg el RPE pasó de 5 a 10. Se descarta
  (LADO_POSE sigue en 0).
- **Hecho:** durante la detección, si el tiempo restante estimado pasa de 40 s y no está en «Rápida», aparece el aviso
  «🐢 Este análisis va a tardar…» con «⚡ Seguir en modo Rápido»: cancela y vuelve a empezar con la IA liviana (15 Hz),
  y deja «Rápida» elegida (se puede cambiar en Precisión de la IA). No se detecta el modelo del celular: se mide el
  tiempo real.

### 19:15 · v2.57.0 — Perfil: músculos de la semana y accesos arriba
- **Pidió:** subir «Información» (Estadísticas, Ejercicios, Medidas, Análisis de video) debajo del nombre y mostrar el
  cuerpo de los músculos trabajados en pequeño (idea de una usuaria que viene de Hevy).
- **Hecho:** tarjeta «💪 Músculos · últimos 7 días» debajo del nombre (misma cuenta que Estadísticas; al tocarla abre
  Estadísticas en 7 días) y la sección Información justo después. Nada más cambió de lugar.

### 19:30 · v2.56.0 — Músculos del entrenamiento (como Hevy) y análisis más rápido
- **Pidió:** una usuaria usa mucho la «distribución muscular» de Hevy durante el entrenamiento; además el análisis de
  un video de ~1 min tardaba 5-9 min en un Poco X8 Pro.
- **Hecho:** botón «💪 Músculos» en el entrenamiento en curso: cuerpo de frente y espalda coloreado (poco → mucho) y
  barras con las series hechas por músculo (principal = 1, secundario = ½; solo series ✓), con la misma cuenta que
  Estadísticas. Velocidad: si se recorta el video, la IA mira solo ese tramo más 3 s a cada lado (banco: 53 de 56
  casos con las mismas reps, aciertos 25 vs 24 antes). Sin recorte se analiza todo el video, como siempre.
  Imagen de 960 px para la IA: ≈3 veces más rápido, pero 1 de cada 10 puntos cambió bastante → queda apagada (LADO_POSE = 0).
- **Revisión (otro Claude):** sin esqueleto congelado fuera del tramo en el video con telemetría (fuerza y deportes), un
  recorte escrito mal analiza todo el video, color del encabezado y foco en «Cerrar». Pendiente menor: la vista 3D recorre
  todo el video aunque esté recortado.
- **Pendiente:** medir la imagen de 960 px con el conteo y las velocidades (¿cambia izquierda/derecha?) antes de activarla.

### 18:30 · v2.55.1 — Corregir el peso después de analizar
- **Pidió:** una usuaria puso 20 kg en vez de 40; cambió el peso pero el 1RM y la explicación siguieron con 20 kg.
- **Hecho:** botón «✏️ ¿Peso mal? Corregir» en la tarjeta Carga efectiva del informe; además, si se cambian los kg de
  una serie con análisis en el entrenamiento, se recalcula sola. Se usan los puntos del cuerpo guardados (sin video);
  se mantiene la corrección del conteo si la había. El recorrido E2E «analizar» ahora prueba la corrección (100 → 50 kg).
- **Revisión (otro Claude):** se corrige también el otro lado en videos con dos lados, la fila del entrenamiento muestra
  el 1RM nuevo sin cerrar el teclado, avisa si no se puede recalcular, texto correcto para asistidos y el RPE se actualiza.
- **Pendiente:** el análisis tarda mucho en celulares de gama media (video de ~1 min ≈ 5-9 min en un Poco X8 Pro):
  propuestas para Luis (analizar solo el tramo recortado, resolución de trabajo menor, aviso de «Rápida»).

### 14:10 · v2.55.0 publicada — Apple aprobó la versión 1.0 (6)
- **Pasó:** Apple aprobó FuerzaPro (correo del 16 nov, 13:41); queda «lista para distribuir» con publicación manual.
- **Hecho:** se publica «¿Qué máquina es?» (rama `maquina`) unida a v2.54.3; el aviso de permiso de IA y la privacidad
  ahora nombran también la foto de la máquina.
- **Pendiente:** día de lanzamiento (modo «activo», «Publicar esta versión», Play producción); fotos de ejercicios
  (free-exercise-db); versión 1.1 con funciones nativas y texto de cámara.

### 10:50 · v2.54.3 — Pre-revisión de Apple: permiso explícito para las funciones con IA (5.1.2(i))
- **Pidió:** revisar la app como un revisor de Apple antes de que vuelvan a rechazarla.
- **Hallazgo principal:** desde noviembre de 2025 Apple exige permiso explícito antes de enviar datos personales a una IA
  de terceros (guía 5.1.2(i)); FuerzaPro solo lo explicaba en la política de privacidad.
- **Hecho:** js/consentia.js: la primera vez que se usa cualquier función con IA (/api/ia/*, desde nube.api) aparece una
  ventana que dice qué se envía a Anthropic (Claude) y para qué, con «Acepto y continuar» / «Ahora no». Sin permiso no se
  envía nada. Perfil → «Retirar el permiso para enviar datos a la IA». Privacidad actualizada (permiso, menú IA, cámara).
- **Pendiente para la próxima compilación:** texto del permiso de cámara (mencionar la foto del plato con IA); funciones
  nativas (miércoles).

## 2026-11-12

### 18:45 · v2.55.0 — ¿Qué máquina es? (lista en la rama «maquina», se publica cuando Apple apruebe)
- **Pidió:** identificar máquinas del gimnasio con una foto y agregarlas solas al entrenamiento.
- **Hecho:** en el buscador de ejercicios del entrenamiento, botón «📷 ¿No sabes qué máquina es? Tómale una foto». La foto
  se achica en el teléfono y va a POST /api/ia/maquina junto con la lista de ejercicios de fuerza; Claude Haiku elige un id
  de esa lista (el servidor rechaza ids que no estén), con confianza, músculos, 3 consejos y hasta 3 opciones. Cupo diario
  propio (q: 10) y, con planes activos, gasta 1 crédito de IA. Pruebas del servidor nuevas en ia_test.mjs.
- **Pendiente:** publicar al aprobar Apple; probar con fotos reales de máquinas.

### 18:15 · v2.54.2 — Cronómetro del entrenamiento más visible
- **Pidió:** el editor del tiempo de entrenamiento era muy pequeño; resaltarlo y encerrarlo en un cuadro.
- **Hecho:** el botón ⏱ ahora tiene borde celeste, fondo suave, números un poco más grandes y el lápiz más visible.
  Solo estilo (style.css); la app sigue en revisión de Apple, por eso un cambio mínimo.
- **Pendiente:** identificador de máquinas con foto (maqueta primero).

### 10:50 · v2.54.1 — Respuesta al primer rechazo de Apple (1.4.1 y 2.1(b))
- **Pasó:** Apple rechazó la versión 1.0 (6): (1) información de salud sin citas; (2) el revisor (iPad Air) no encontró las
  compras dentro de la app.
- **Hecho:** nueva página fuentes.html con las referencias (Mifflin-St Jeor, FAO/OMS/UNU, ISSN, Morton, Helms, NHLBI, OMS,
  Hall, USDA FoodData Central, Open Food Facts, Compendio de actividades 2024, ACSM, González-Badillo, Sánchez-Medina,
  Zourdos, Epley/LeSuer) y enlaces «📚 Fuentes» en Perfil, Información, metas de Nutrición, lista de la IA de comida y
  resultados. En iPhone/iPad, Perfil siempre muestra «⭐ Planes FuerzaPro · Ver planes»; nuevo GET /api/planes público
  (solo la tabla fija de planes y precios) para ver la tabla sin sesión. Revisado y aprobado por otro Claude.
- **Pendiente:** Luis confirma que el Paid Apps Agreement esté activo, responde a Apple y reenvía.

### 06:40 · v2.54.0 — Macros en 3D a partir de la foto del plato
- **Pidió:** llevar a la app la maqueta de los macros en 3D.
- **Hecho:** al analizar la foto del plato aparece «🧊 Tus macros en 3D · Experimental»: la foto con cada alimento marcado
  (la IA ahora devuelve también la posición x, y de cada alimento), tres columnas 3D (proteína, carbos, grasa) divididas por
  color según el alimento, chips para ver solo un alimento, girar y gramos/kcal. Cambia en vivo con los gramos que se ajustan.
  En «escribir lo que comí» y en el menú del nutricionista sale cerrada (sin foto). No cambia lo que se guarda.
- **Revisión de otro Claude:** pidió cambios y se corrigieron: la animación seguía corriendo con la hoja cerrada (ahora solo
  dibuja cuando algo se mueve), las caras 3D se pintaban en orden inverso, las etiquetas se corrían en fotos verticales,
  más espacio de respuesta para la IA (1100), prueba del servidor para x/y, respeta «reducir movimiento».
- **Pendiente:** ver con fotos reales qué tan bien ubica la IA cada alimento.

## 2026-11-11

### 23:55 · v2.53.1 — Recortar el video también en cardio y deportes
- **Pidió:** la herramienta de recorte no funcionaba en boxeo; revisar todos los ejercicios, deportes incluidos.
- **Hecho:** el recortador estaba apagado a propósito para cardio y deportes (se analizaba todo el video). Ahora aparece en
  todos los ejercicios y en cardio/deportes solo se cuenta el tramo elegido; el video con telemetría sigue sincronizado.
  Prueba en boxeo: video completo 14 golpes, recortado 0–5 s 7 golpes. Revisado por otro Claude (corrigió que al cambiar a
  un deporte el recortador se ocultaba y el recorte se aplicaba sin verse).
- **Pendiente:** aviso más claro si el tramo elegido es demasiado corto.

### 23:30 · v2.53.0 — Vista 3D experimental del esqueleto
- **Pidió:** un botón para ver la serie en 3D (como experimental), revisado por otro Claude y publicado; y probar si el 3D cuenta las reps mejor.
- **Hecho:** la app ahora guarda también los puntos 3D que MediaPipe ya calculaba (en metros). En los resultados de pesas y de
  deportes aparece «🧊 Ver en 3D · Experimental»: muñeco que se gira con el dedo, vistas Frente/Lado/Diagonal/Arriba, girar solo,
  pausa y barra de tiempo. Solo es una vista: los cálculos no cambian. Solo sale en series nuevas (las viejas no tienen 3D).
  El recorrido E2E «analizar» ahora comprueba que el botón abre y dibuja el muñeco.
- **Revisión de otro Claude:** aprobado. Se corrigió: el botón podía mostrar la serie anterior si se cambiaba rápido de serie;
  se guardan solo los 19 puntos 3D que se dibujan (menos espacio en el teléfono) y la limpieza de poses viejas ya no hace esperar;
  la ventana es accesible (rol de diálogo, Escape para cerrar, botones con estado).
- **Prueba del conteo con 3D** (7 videos contados a mano, puntos 3D proyectados a una «cámara virtual» de frente al movimiento):
  aciertos exactos 2D 5/7 vs 3D 4/7 (error total 5 vs 8 reps; el 3D falló en el hack: 8 de 11). El 3D da velocidades
  10–40 % más altas y no sabemos cuál es la real. Conclusión: por ahora el 3D NO se usa en los cálculos.
- **Pruebas de calidad del 3D** (14 videos): los huesos varían de largo 2–12 % en 3D vs 3–38 % en 2D; la profundidad tiembla el
  doble; en el remo 130 kg el eje de las manos da 43° en 3D vs 29° en 2D (riel ~45°). Natación: mala en 2D y en 3D.
- **Pendiente:** videos en diagonal con velocidad conocida para decidir si el 3D mejora la velocidad; natación; idea de Luis:
  vista 3D/interactiva de los macros de la comida a partir de la foto.

### 11:50 · (sin versión nueva) — Recorridos automáticos de principio a fin (E2E)
- **Pidió:** pruebas E2E de los flujos centrales (analizar, registrar entrenamiento y comida) para mejorar la calidad.
- **Se hizo:** pruebas/e2e/ con 3 recorridos en Chromium a 412 px, sin cuenta y sin internet (solo se permite descargar
  la IA de pose de MediaPipe, como un usuario real): analizar.cjs (video sentadilla.mp4 de 12 s → 3 reps y guardado en
  historial), entrenar.cjs (Press de banca 80 × 8 → 640 kg, lista, calendario y persiste al recargar), comida.cjs (arroz
  1 taza → 205 kcal, persiste). correr.sh los corre; nuevo trabajo «recorridos» en GitHub Actions (instala Playwright
  1.63.0 + Chromium solo para pruebas) y «publicar» ahora espera a verificar y recorridos. CLAUDE.md regla 4 actualizada.
  Tarda ~3–4 min por push, en paralelo con verificar; no gasta tokens.

### 08:55 · v2.52.0 — Selector de ejercicios: pestañas Gym, Cardio y Deportes
- **Pidió:** rediseñar el selector (los deportes y el cardio estaban mezclados con los músculos).
- **Se hizo:** en Analizar → Cambiar, tres pestañas arriba: 🏋️ Gym (con las subpestañas por músculo y «Crear mi propio
  ejercicio»), 🏃 Cardio y ⚽ Deportes (boxeo, fútbol, básquet, vóley, tenis/pádel, natación; subtítulo «Deporte»). El
  buscador busca en las tres. Se abre en la pestaña del ejercicio actual y ya no abre el teclado solo (tapaba la lista).

### 07:30 · v2.51.0 — Equipo de cada deporte (opciones avanzadas)
- **Pidió:** poder cambiar el equipo en los deportes (peso de guantes, raqueta y tensión, peso/tamaño/presión de
  balones), puesto por defecto en los valores que ya usaba la física, para deportistas avanzados. Con subagentes por
  deporte, revisión mía y de otro Claude independiente, y autorización para publicar si ambos aprueban.
- **Se hizo:** js/equipo.js (campos por deporte, validación, guardado en af_equipo_<tipo>), bloque plegable «🎽 Equipo
  del deporte» en Analizar (solo en esos deportes), cfg.equipo en analizarActividad y aviso en el informe si se cambió algo.
  Boxeo: guantes (oz, Nakano/Walilko). Tenis/pádel: peso y largo de raqueta, tensión, peso y diámetro de pelota.
  Fútbol: peso, diámetro y presión del balón, peso del zapato. Vóley: diámetro, peso y presión. Básquet: talla (diámetro).
  Con los valores estándar el resultado es idéntico (comparado contra main en 28+ casos y pruebas). Corregido el texto
  de tenis «~1,5 veces» → «~2 veces» (el cálculo usa 2). Revisión independiente: APROBADO tras arreglos (foco al
  editar, aviso fuera de rango, datos dañados, masa del pie nunca negativa).
- **Pendiente:** nada. Apple sigue revisando la app 1.0.

## 2026-11-10

### 17:50 · v2.50.2 — Arreglos de la auditoría de Gemini (5 hallazgos, todos comprobados)
- **Pidió:** revisar el informe de Gemini (v2.50.1) y arreglar lo que fuera real.
- **Se hizo:** FP-02 términos (sección 5) y borrar-cuenta ahora explican cobro, renovación y cancelación en iPhone
  (Apple) + EULA estándar de Apple; FP-01 el detalle de un reporte de fallo ya no da error 500 si los datos están dañados
  y los datos de más de 20 000 caracteres se guardan como aviso válido; FP-03 vendor/mediabunny.min.mjs en BASE;
  FP-04 visitas: Safari en iPhone cuenta como web; FP-05 el cupo diario de IA cambia a medianoche de Ecuador.
  Prueba nueva en fallos_test.mjs.
- **Contexto:** la app 1.0 y las 6 suscripciones se enviaron a revisión de Apple hoy (12:30).

### 11:55 · v2.50.1 — Texto corto en la cabecera de Perfil + capturas de la App Store
- **Se hizo:** «Toca Editar para completar tu perfil» → «Completa tu perfil» (en iPhone quedaba una palabra por renglón).
  Ficha App Store: privacidad publicada, clasificación por edad 16+ (coincide con términos), 5 capturas 1320×2868 con
  títulos hechas con un análisis real de sentadilla (scratchpad/tienda).
- **Pendiente:** subir capturas, precio y disponibilidad, elegir compilación, cifrado «No», enviar a revisión.

### 08:57 · (sin versión nueva) — Cuenta demo para App Review
- **Se hizo:** Luis creó la cuenta de correo fuerzapro2026+revision@gmail.com para el revisor de Apple y la agregó a
  PRUEBA_EMAILS (Cloudflare). Se publica de nuevo para aplicar la variable. Ficha de la App Store: texto entregado,
  notas para el revisor en inglés.

### 08:45 · v2.50.0 — Borrar una cuenta de Apple también revoca el permiso en Apple (guía 5.1.1(v))
- **Pidió:** seguir con la hoja de ruta de iPhone; la auditoría de Gemini marcó esto como crítico (ya estaba pendiente).
- **Se hizo:** al entrar con Apple, la app manda el código de autorización; el servidor lo cambia por un refresh_token
  (firmado con la llave de Sign in with Apple) y lo guarda en la tabla nueva `apple_tokens`. Al borrar la cuenta se
  llama a appleid.apple.com/auth/revoke. Si Apple falla o no hay llave, igual se entra y se borra (solo queda en el registro).
  15 pruebas con Apple simulado. No necesita nueva compilación en Codemagic.
- **Luis:** creó la llave de Sign in with Apple; poner `APPLE_SIWA_CLAVE` y `APPLE_SIWA_KEY_ID` (Secret) en Cloudflare y
  ejecutar en D1 el CREATE TABLE de `apple_tokens` (sql/esquema.sql).
- **También ese día:** las 6 suscripciones ya tienen su captura de revisión (planes_1284x2778.png). Compra de prueba en
  TestFlight completa (Plan Pro). Auditoría de Gemini revisada: solo ERR-01 era urgente.

## 2026-11-09

### 21:58 · (sin versión nueva) — Republicar para aplicar PRUEBA_EMAILS
- **Causa de que no salieran los planes en el iPhone:** el modo de límites estaba en «apagado» y el correo de la cuenta
  del iPhone tiene una «i» de más (campozanoluis1i+iphone…). Luis corrige PRUEBA_EMAILS y pone el modo «prueba».
- **Se hizo:** se publica de nuevo (sin cambios de código) para que Cloudflare tome la variable; en Pages no aparece
  «Retry deployment» para producción.

### 21:45 · v2.49.2 — Arreglos de pantalla vistos en el iPhone
- **Pidió:** mandó 6 capturas del iPhone; en Perfil las letras de un panel se salían.
- **Se hizo:** las pestañas de «Mis marcas» (Récords…Running) ahora se deslizan de lado y la elegida queda centrada
  (la letra del iPhone es más ancha). La cabecera de Perfil da más espacio al nombre (foto más chica en pantallas
  angostas). En iPhone, una franja oscura fija debajo de la hora para que el contenido no se mezcle con la barra de estado.
- **Luis:** guardó PRUEBA_EMAILS en Cloudflare (se aplica con esta publicación).

### 21:40 · v2.49.1 — Cuentas de prueba que ven los planes (PRUEBA_EMAILS)
- **Pidió:** probar la compra en el iPhone prestado; no le aparecía dónde comprar.
- **Causa:** con los límites en «prueba» solo los administradores (cuentas Google de ADMIN_EMAILS) ven los planes; la
  cuenta del iPhone es de correo.
- **Se hizo:** nueva variable de Cloudflare PRUEBA_EMAILS (texto, separados por coma): esas cuentas también ven los
  planes en modo «prueba», sin permisos de administrador. Sirve también para la cuenta demo de App Review.
- **Luis:** agregar PRUEBA_EMAILS en Cloudflare con el correo de la cuenta del iPhone.

### 19:20 · v2.49.0 — iPhone: suscripciones con Apple (fase 3, parte 2) · rama `pagos-apple` (sin publicar)
- **Pidió:** cobrar los planes en iPhone con Apple (StoreKit). En App Store Connect ya están los 6 productos (mismos ids
  que Google, Pro mensual con 7 días gratis) y en Cloudflare los secretos APPLE_IAP_CLAVE, APPLE_IAP_KEY_ID y
  APPLE_ISSUER_ID.
- **Se hizo:**
  - Plugin nativo `@capgo/native-purchases` 7.19.3 (rama para Capacitor 7) en movil/package.json. codemagic.yaml: el
    plugin pide iOS 15, así que el primer «pod install» de `cap add ios` (plantilla iOS 14) puede fallar; se tolera y
    `cap sync ios` lo repite ya con iOS 15.
  - Servidor: `POST /api/plan/compra-apple {transactionId}`. JWT ES256 con la llave de compras (caché 50 min), consulta
    la App Store Server API en producción y, si no existe ahí, en sandbox (TestFlight). Revisa app, producto, reembolso,
    vencimiento y que la compra sea de esta cuenta (appAccountToken = UUID fijo derivado del id de la cuenta). Se guarda
    en `compras` como «apple:»+originalTransactionId (una sola cuenta por suscripción) y el plan con origen «apple».
    Al vencer, `planDe` pregunta a Apple (máximo cada 6 h): activa/gracia extiende, vencida/reembolsada no. Sin
    secretos responde 503. Borrar la cuenta borra también estas compras. Sin tablas ni columnas nuevas.
  - App (solo iPhone): precios del App Store en la moneda de cada persona, botones Mensual/Anual por plan, aviso de
    prueba gratis de Pro, «Restaurar compras», «Administrar suscripción» (hoja de Apple), texto de renovación
    automática y enlaces a Términos (EULA de Apple) y Privacidad (guía 3.1.2). Pide sesión antes de comprar; la compra
    se cierra en el iPhone solo cuando el servidor la confirma. Restauración automática al abrir con sesión. Android y
    web quedan iguales (comparado el HTML de la ventana antes/después).
  - privacidad.html: Apple y Google cobran las suscripciones. Prueba nueva `compras_apple_test.mjs` (30 casos).
- **Falta probar (solo en iPhone con TestFlight, cuenta sandbox):** compilar en Codemagic, comprar, restaurar,
  cancelar/renovar (en sandbox un mes dura 5 minutos).
- **Pendientes:** notificaciones de Apple (App Store Server Notifications v2) para reembolsos al instante; una cuenta
  de correo borrada no puede pasar su suscripción de Apple a otra cuenta (la compra queda ligada a la cuenta vieja).

- **Verificación (subagente independiente):** API de Apple, seguridad, plugin y guía 3.1.2 OK. Corregido: Apple da 401 en
  producción hasta la primera versión publicada → ahora sigue con sandbox (si no, App Review no podía comprar). También:
  la restauración en iPhone ya no frena el arranque e incluye el periodo de gracia. Publicado (merge a main).
- **Pendiente:** después del lanzamiento, aceptar compras sandbox solo para la cuenta de revisión/admin (hoy cualquier
  tester de TestFlight obtiene el plan gratis); notificaciones de Apple al servidor (reembolsos); evento transactionUpdated.

### 16:25 · v2.48.2 — Modo en vivo: «Avisar al perder» en 40 % por defecto
- **Pidió:** dejar el aviso de pérdida de velocidad del modo en vivo en 40 % por defecto (antes 20 %).

### 08:55 · v2.48.1 — iPhone: que no se mueva la pantalla como página web
- **Pidió:** en el iPhone (TestFlight) «sale como página web, puedo mover la pantalla».
- **Se hizo:** solo en la app de iPhone (user agent FuerzaProiOS): viewport sin zoom (iOS hacía zoom al tocar campos y
  luego la página se podía arrastrar de lado), sin rebote (overscroll-behavior: none) ni desplazamiento lateral.
  Tour: los botones de la bienvenida pasan a otra fila si no caben (en iPhone «Empezar» se salía).
- **Nota:** «Continuar con Apple» necesita una compilación nueva en Codemagic (el plugin es código nativo).

### 08:00 · v2.48.0 — Recortador visual del video en Analizar
- **Pidió:** (sugerencia de un usuario) cortar el video al subirlo para que no cuente cuando uno se acomoda.
- **Se hizo:** al elegir/grabar el video aparece vista previa con barra y dos manijas (arrastrables con el dedo),
  «▶️», «Empezar aquí», «Terminar aquí» y «Todo». No re-procesa el archivo: llena «La serie empieza en / Termina en»
  (in-ini/in-fin, ahora con pasos de 0,1 s), que el análisis ya usaba. El video con telemetría sigue saliendo completo.
  No se muestra en cardio/deportes (analizan todo el video). Si la marca del disco queda fuera del tramo, se borra.
- **Verificación (subagente):** análisis real con MediaPipe: video completo 5 reps, recortado 3; arrastre táctil sin
  abrir la galería. Corregido: la fila de botones se salía a 360 px (ensanchaba toda la app) y el recortador aparecía
  en cardio, donde no aplica.

## 2026-11-08

### 21:10 · v2.47.0 — iPhone: «Continuar con Apple» y sin Google Play (fase 3, parte 1)
- **Pidió:** seguir con la fase 3 del iPhone (Luis activó el banco en Apple).
- **Se hizo:** `POST /api/auth/apple` verifica el identityToken con las claves públicas de Apple (sin secretos);
  cuentas «a_»+sub, no admin. En la app de iPhone (user agent «FuerzaProiOS») el botón de Google se cambia por
  «Continuar con Apple» (plugin @capacitor-community/apple-sign-in 7.1, entitlement en codemagic.yaml) y se ocultan
  precios y menciones de Google Play. Privacidad y borrar-cuenta mencionan Apple. Prueba nueva apple_test.mjs.
- **Verificación (subagente):** seguridad del token OK; corregidos logo de Apple en el botón, textos (Google→Apple),
  foto de Google en comunidad, plataforma «ios» en comentarios, clave no RSA.
- **Pendiente antes de revisión de Apple:** revocar el token de Apple al borrar cuenta (5.1.1(v): llave .p8 de Sign in
  with Apple como secreto + columna nueva); cobros con Apple (suscripciones en App Store Connect + llave de compras);
  usuarios de Google no pueden entrar en iPhone (pensar vincular cuentas); límites en «apagado/prueba» durante la
  revisión; riesgo guía 4.2.

### 20:15 · iPhone: primera compilación en TestFlight (sin cambio de versión)
- **Luis hizo:** acuerdo de apps de pago, banco (en revisión), W-8BEN (activo), DSA (no comerciante UE), App ID
  com.fuerzapro.app (In-App Purchase + Sign in with Apple), app en App Store Connect (6832380426), llave de API en
  Codemagic «FuerzaPro ASC», certificado y perfil.
- **Se hizo:** codemagic.yaml con APP_STORE_APPLE_ID y firma por nombre de referencia. Build 3 en verde y publicado.
- **Pendiente:** probador interno en TestFlight; fase 3 de la hoja de ruta iOS.

### 19:10 · v2.46.1 — Conteo: arreglos con los primeros reportes de testers
- **Pidió:** revisar los 6 primeros «fallos de conteo» de testers (sin videos, solo puntos del esqueleto).
- **Se hizo (análisis con subagente, banco antes/después):** banco 44/69 → 47/69, ningún video que pasaba cambió.
  - Dominadas y chin-up (mismo video, 1 y 6 → 3): la IA volteaba el cuerpo en ráfagas; `volteo: true` + nuevo
    `eje: 'vertical'` (la dirección no gira con una mano mal vista) + regla general: la última rep cortada por el fin
    del video con < 75 % del recorrido no cuenta.
  - Hack (11 → 7): plataforma tapa los tobillos y la IA los mueve con el cuerpo; si visibilidad < 0,7 y correlación con
    los hombros > 0,6, el piso se toma fijo.
  - No arreglables (mala grabación): hack fallo_5d3936fe (sin persona en 61 % de cuadros) y remo riel / sumo
    fallo_b45b2d6d / c72552ee (no hay remo; persona pequeña, cámara en diagonal, esqueleto al revés).
- **Pendiente:** aviso de calidad cuando > 40 % de cuadros no tiene persona; `dominadas_asistidas` sin medir.

### 18:20 · v2.46.0 — El menú del nutricionista IA se arma según tu gimnasio
- **Pidió:** que el menú recomiende qué comer en función de su meta de gym (sin costar más).
- **Se hizo:** la hoja del menú pregunta «¿Entrenas hoy?» (se marca sola si ya registraste un entreno hoy, con su hora)
  y envía días de entreno por semana y metas de 1RM. La IA ubica la comida antes (1–3 h, carbos fáciles) y después
  (proteína + carbos) del entreno; en descanso, menos carbos con las mismas kcal. Devuelve «porque» (una frase) que se
  muestra arriba del menú. Mismo costo (1 crédito). menu_test.mjs: prueba nueva del contexto.

### 17:30 · v2.45.0 — Nutricionista personal IA (etapa 3 de 3)
- **Pidió:** plan de comidas según objetivos; llamarlo «nutricionista personal IA».
- **Se hizo:** tarjeta «🤖 Nutricionista personal IA» en Nutrición (después de las comidas del día):
  - Revisión semanal sin IA (`ajusteSemanal` en js/objetivos.js): tendencia del peso (mínimos cuadrados, 21 días o desde
    el último ajuste, mínimo 10 días) y sugerencia de +150/−100 kcal según el objetivo, sin bajar del mínimo seguro;
    tras aplicar un ajuste espera 7 días (af_nutri_ajuste).
  - Menú del día con IA (`POST /api/ia/menu`, cupo 'm' 5/día, pensamiento adaptativo): comida de Ecuador que cumple
    kcal y proteína, respeta lo que no come; cada comida se agrega a hoy con un toque (reusa listaIA). af_nutri_menu,
    af_nutri_gustos. Bloqueado para menores de 18 y con embarazo/lactancia/enfermedad (se guarda `salud` en el perfil).
  - Prueba nueva: pruebas/servidor/menu_test.mjs.
- **Verificación (subagente):** encontró que se podía bajar calorías varias veces seguidas, la fecha interna se
  desfasaba al volver del menú, el registro de peso desordenado, menús guardados dañados, comida nula del servidor y
  textos/diseño: todo corregido.
- **Pendiente:** probar con la IA real (Luis).

### 16:45 · v2.44.0 — Objetivos en Nutrición con meta diaria y mensual (etapa 2 de 3)
- **Pidió:** nutricionista personal según objetivos (fuerza, bajar grasa, subir/bajar peso); meta mensual y diaria.
- **Se hizo:** `js/objetivos.js` (calcularPlan): 4 objetivos, ritmo suave/moderado, peso meta → kg por semana, meta del
  mes (kg en 30 días) y semanas para llegar. Límites: sin cálculo para menores de 18, embarazo/lactancia o enfermedad;
  déficit máx. ~1 %/semana; piso de calorías (máx(TMB, 1200 mujer / 1500 hombre)) y nunca sobre el mantenimiento;
  no se sugiere bajar con IMC < 18,5; proteína y grasa sobre peso de referencia (IMC 25) con sobrepeso; siempre quedan
  carbohidratos. Bajo los anillos: objetivo, cuánto falta, meta del mes y lo que llevas en 30 días (af_peso_log), y
  metas de 1RM si el objetivo es fuerza.
- **Verificación (subagente):** encontró 3 casos inseguros (piso sobre mantenimiento, proteína con obesidad, déficit con
  IMC bajo), menús cortados a 412 px, actividad no recordada y textos: todo corregido.
- **Pendiente:** etapa 3 (plan de comidas con IA y ajuste semanal).

### 16:15 · v2.43.0 — PDF con IA: «Cómo mejorar tu levantamiento» y meta de 1RM (etapa 1 de 3)
- **Pidió:** que el PDF diga qué hacer para llegar a sus RM (idea de una amiga fitness); hacerlo por etapas con subagentes
  que verifiquen.
- **Se hizo:** 25 levantamientos grandes (sentadillas, banca, militar, muertos, hip thrust, remos, halterofilia,
  dominadas, fondos). Casilla «🎯 Tu meta de 1RM» en las opciones del PDF (no en corporales), guardada en
  `af_meta_1rm` (se sincroniza). La IA agrega punto a mejorar, 3 accesorios con series×reps y progresión hacia la meta;
  va en su propia caja del PDF. Si cambia la meta se vuelve a pedir a la IA; si no, se reusa el texto.
- **Verificación (subagente):** código, pruebas y PDF real en Chromium. Encontró que los KPIs y la foto se cortaban al
  pie de la página: ahora pasan a la siguiente si no caben (series y deportes).
- **Pendiente:** etapa 2 (objetivo y metas en Nutrición) y etapa 3 (plan de comidas con IA y ajuste semanal).

### 13:45 · v2.42.1 — Arreglo: el botón «Ver el video tutorial» de Perfil no hacía nada
- **Causa:** usé el id `pf-video`, que ya existía (sección de videos del perfil); el clic iba al otro elemento.
- **Se hizo:** el botón ahora es `pf-tutorial`.

### 13:20 · v2.42.0 — Video tutorial dentro de la app
- **Pidió:** el video tutorial en Perfil y en la bienvenida de usuarios nuevos, con opción de omitir.
- **Se hizo:** `media/tutorial.mp4` (720p, 3,4 MB) + `media/tutorial.jpg`. Bienvenida del tour: «Omitir», «▶ Video» y
  «Empezar»; al cerrar el video vuelve a la bienvenida. Perfil → Más → «🎬 Ver el video tutorial». El service worker no
  guarda /media/ (el video se pide por partes a la red).
- **Pendiente:** si se rehace el video, reemplazar media/tutorial.mp4.

### 12:50 · iPhone, fase 1 y comienzo de fase 2 (sin cambio de versión)
- **Pidió:** empezar el proyecto iPhone paso a paso.
- **Luis hizo:** cuenta de Apple con dos factores, pagó Apple Developer (en activación), cuenta de Codemagic conectada
  solo a este repositorio.
- **Se hizo:** `movil/` (Capacitor 7 que abre la web) y `codemagic.yaml` (compila y sube a TestFlight). Probado en
  Linux que el proyecto iOS se genera. El flujo de publicación web excluye `movil/` y `codemagic.yaml`.
- **Pendiente:** activación de Apple → parte 4 (app en App Store Connect + llave en Codemagic) → primera compilación.

### 10:40 · v2.41.4 — Nutrición con IA que «piensa» (esfuerzo bajo)
- **Pidió:** rapidez y calidad; que la IA de nutrición piense.
- **Se hizo:** foto del plato y «Escribir lo que comí» usan pensamiento adaptativo con esfuerzo bajo y 3000 tokens extra
  de espacio. Explicación del PDF, entrenador y etiquetas siguen sin pensar (más rápidos). Si pensando falla o sale
  vacío, el servidor reintenta solo sin pensar. Se registran tiempo y tokens en el log del worker.
- **Costo estimado:** ~$0,001 por foto; 300 usuarios ≈ $5–15/mes. Topes por plan y tope diario 600 sin cambios.
- **Pendiente:** Luis prueba con la foto del desayuno; medir tiempos reales.

### 10:20 · v2.41.3 — Arreglo: la IA de nutrición daba «La IA respondió algo que no entendí»
- **Pidió:** la foto del plato y «Escribir lo que comí» fallaban con ese error.
- **Causa:** Claude Haiku 5.5 «piensa» por defecto y ese pensamiento consume el límite de palabras de la respuesta;
  a veces no quedaba espacio para el JSON con los alimentos (también explica la explicación de IA vacía de antes).
- **Se hizo:** el servidor pide la respuesta sin pensamiento (`thinking: disabled`). Aplica a nutrición, etiquetas,
  explicación de series y entrenador.
- **Pendiente:** confirmar en el celular.

### 08:10 · v2.41.2 — Datos más claros: discos, máquina y peso corporal
- **Pidió:** los testers se confunden con los pesos en las máquinas; separar discos, peso de la máquina y peso corporal.
- **Se hizo:** nombres nuevos («Discos que pusiste», «Discos (sin la barra)», «Peso de la máquina»), una línea de ayuda
  bajo cada campo y la frase «Mueves en total: X kg (discos + máquina/barra). Tu peso corporal no se suma.»
  No cambia ningún cálculo.
- **Pendiente:** nada nuevo.

## 2026-11-07

### 14:45 · v2.41.1 — Tour y video tutorial en el orden de las pestañas
- **Pidió:** que el tutorial empiece por Entrenar (la primera pestaña que se ve) y siga en orden: Analizar, Nutrición, Comunidad.
- **Se hizo:** el tour de la app ahora recorre Entrenar → Analizar → Nutrición → Comunidad → Perfil. Video tutorial rehecho
  en ese orden (nuevas tomas: empezar entrenamiento, elegir ejercicios, anotar series, Comunidad).
- **Pendiente:** nada nuevo.

### 14:10 · v2.41.0 — Tour de la app + video tutorial
- **Pidió:** un tutorial de cómo se usa la app (eligió tour dentro de la app + video armado por Claude).
- **Hecho:** js/tour.js: la primera vez (después de la bienvenida) burbujas que iluminan cada pestaña (Analizar, Entrenar,
  Nutrición, Comunidad, Perfil) con su explicación; «Saltar» y «Siguiente»; se recuerda en `af_tour`. Se vuelve a ver en
  Perfil → ⚙️ Ajustes → «🧭 Ver el tour de la app». Video tutorial de 73 s con capturas reales (fuera del repo).
- **Otros videos del día (fuera del repo):** 5 reels de ~25 s (boxeo, tenis, natación, nutrición, fatiga en pesas).

### 09:15 · v2.40.3 — PDF: sin página casi en blanco
- **Pidió:** el PDF dejaba una página casi vacía.
- **Hecho (js/pdf.js):** cuando la interpretación pasaba a la página 2, el resto seguía debajo del espacio que ocupaba la
  foto en la página 1 y las gráficas saltaban a la página 3. Ahora, si cambió de página, sigue justo debajo del texto.

### 09:10 · v2.40.2 — Hip thrust en máquina: 2 → 10 reps
- **Pidió:** arreglar el conteo del hip thrust en máquina (y en general todo tipo de fallas).
- **Hecho (js/fisica.js, js/ejercicios.js, js/app.js):** `quitarVolteos(frames)`: descarta los cuadros en que la IA
  «voltea» el cuerpo (dirección cadera→hombros a más de 90° de la media del video; si pasa en más del 30 % no se toca).
  Solo para ejercicios con `volteo: true` (hip thrust, hip thrust en máquina, a una pierna y puente de glúteo), que además
  usan el umbral típico (subirse a la máquina es más grande que las reps). Hip thrust en máquina: ancla `hombros` (quedan
  fijos en el respaldo; los tobillos los tapa la plataforma). Hip thrust con barra sigue con tobillos (con hombros empeoraba).
- **Medición:** banco 44/62 igual (el resto sin cambios) + video de Luis 2 → 10 reps (Luis dijo 9; en el video se ven
  10 subidas completas: 12,5 s y 34,9 s también llegan arriba — por confirmar). Muñecos 3366/3570, piernas 551/551.

### 08:20 · v2.40.1 — Línea amarilla del recorrido opcional + diagnóstico del hip thrust en máquina
- **Pidió:** que la línea amarilla que sigue la carga en el video sea opcional; y el hip thrust en máquina contó 2 de 9.
- **Hecho:** casilla «Dibujar el recorrido de la carga (línea amarilla)» en Opciones avanzadas (apagada por defecto,
  se recuerda en `af_estela`); el desvío se sigue midiendo en el informe y el PDF.
- **Diagnóstico hip thrust (sin cambiar fisica.js todavía):** en la parte alta (cuerpo casi horizontal) la IA de pose
  «voltea» a la persona (hombros, rodillas y tobillos saltan al otro lado) y los tobillos casi no se ven (tapados por la
  plataforma): el ancla tobillos queda con ruido. La cadera sola muestra las 9 reps claras. Pruebas hechas: filtro de
  volteos global (banco 44→42, descartado), anclas piso/hombros/rodillas/ninguna y umbral típico: ninguna da 9 todavía.
  Video agregado al banco como `Hip_thrust_maquina_Luis` (9 reps).
- **Pendiente:** arreglo específico para hip thrust (filtro de volteos solo en ese ejercicio + revisar por qué se pierden
  las primeras reps con la cadera limpia), midiendo el banco antes y después.

### 07:30 · v2.40.0 — Panel «📊 Uso de la app» en Moderación + conteo anónimo
- **Pidió:** saber cuántas personas usan la app, con cuenta y sin cuenta, dentro de la app.
- **Hecho:** cada teléfono manda una vez al día `POST /api/visita` (identificador al azar `af_anon`, plataforma
  play/web/ios y si tiene sesión; sin correo ni cuenta) → tabla nueva `visitas`. `GET /api/mod/uso`: personas hoy / 7 /
  30 días, por plataforma, sin cuenta, barras de 14 días; cuentas totales, nuevas y activas (`usuarios.visto`); análisis,
  entrenamientos, comidas y comentarios de la semana. Privacidad actualizada. Pruebas: `pruebas/servidor/uso_test.mjs`.
- **Pendiente (Luis):** correr la tabla `visitas` en D1; en Play Console → Seguridad de los datos agregar
  «ID del dispositivo u otros IDs» (Análisis, no compartido, obligatorio).

## 2026-11-06

### 19:10 · Hoja de ruta de iPhone (sin cambio de versión)
- **Pidió:** guardar la hoja de ruta para sacar FuerzaPro en iPhone usando compilación en la nube.
- **Hecho:** `docs/IOS_HOJA_DE_RUTA.md` (Apple Developer $99/año, Codemagic para compilar sin Mac, Capacitor, StoreKit,
  Iniciar sesión con Apple, TestFlight; unas 3 a 5 semanas). No se empieza hasta que Luis lo pida.

### 14:10 · v2.39.3 — Botón Atrás: volver a Entrenar y «Toca atrás de nuevo para salir»
- **Pidió:** que Atrás no cierre la app de golpe: de una sub-pantalla a su pestaña, de otra pestaña a Entrenar y en
  Entrenar avisar «Toca atrás de nuevo para salir».
- **Hecho:** entradas «guardia» en el historial (app.js) conectadas a js/atras.js (que ya manejaba las ventanas). Resultados
  y actividad usan su propio botón Volver; Historial/Guía su `data-volver`; mientras se analiza no se sale. Aviso flotante
  (`.tostada`). La guardia se repone al primer toque porque Chrome se salta entradas creadas sin toque.
- **Pendiente:** probarlo en la app de Play (gesto Atrás de Android).

### 12:45 · v2.39.2 — La IA vive en el PDF: «PDF simple» o «PDF completo con análisis de IA»
- **Pidió:** centralizar la explicación en el informe PDF con dos opciones; dejar en pantalla solo «En palabras simples».
- **Hecho:** el botón del PDF (series y cardio/deportes) despliega «📄 PDF simple» (sin IA) y «🤖 PDF completo con
  análisis de IA» (aviso, números + 4 fotos, 1 crédito; si ya se pidió antes, no vuelve a cobrar). Se quitó el botón
  «Explícame con IA» de la pantalla. Costo estimado: ~0,1 centavo de dólar por análisis (Claude Haiku 5.5).

### 12:35 · v2.39.1 — PDF en palabras simples y arreglos de la explicación
- **Pidió:** la explicación con IA no mostraba nada (solo «Te quedan 9 créditos») y el PDF seguía muy técnico.
- **Hecho:** el PDF de series y de cardio/deportes empieza con un recuadro «EN PALABRAS SIMPLES» y, si se pidió, la
  «EXPLICACIÓN DEL ENTRENADOR IA». Las series del historial no traían el RIR como número: se recupera del texto (faltaban
  las líneas de esfuerzo y «Próxima vez»). Servidor: si la IA responde vacío se reintenta sin fotos y, si sigue vacío,
  avisa y no cobra el crédito; se registra el motivo en los logs. Emojis quitados bien del PDF.
- **Pendiente:** que Luis vuelva a probar «Explícame con IA»; si falla, revisar los logs del Worker en Cloudflare.

### 12:30 · v2.39.0 — Informes en palabras simples + «Explícame con IA»
- **Pidió:** que los informes (pesas, cardio y deportes) se entiendan por la persona común, como el análisis que le dio
  Meta AI de su video de natación, manteniendo las gráficas. Eligió las dos opciones y enviar números + fotos a la IA.
- **Hecho:** tarjeta «🗣️ En palabras simples» arriba de cada informe (js/sencillo.js, sin internet): reps, cuántas le
  quedaban, cansancio, peso máximo, técnica y qué hacer la próxima vez; en cardio/deportes ritmo de inicio vs final,
  golpe más fuerte, lo que hace bien y qué mejorar. Botón «🤖 Explícame con IA»: con aviso, envía los números y 4 fotos
  del video con telemetría a `POST /api/ia/serie` (Claude Haiku, 1 crédito IA; sin planes 10 al día). La respuesta se
  guarda en el informe. Privacidad y ficha de Play actualizadas (las fotos no se guardan). Créditos IA ahora «nutrición
  y explicaciones». Pruebas: `pruebas/servidor/ia_serie_test.mjs`.
- **Pendiente:** probar en el celular una explicación real con IA (natación y una serie de pesas).

### 11:40 · v2.38.0 — Botón «Enviar comentario»
- **Pidió:** una forma de que los testers manden comentarios y recolectarlos.
- **Hecho:** Perfil → Más → «💬 Enviar comentario o sugerencia»: tipo (sugerencia / algo falla / otro), texto y captura
  opcional (JPEG reducida en el teléfono). Requiere sesión (sin sesión muestra el correo fuerzapro2026@gmail.com).
  Servidor: `POST /api/opiniones` (máx. 20 al día por persona), tabla nueva `opiniones`; en Moderación, sección
  «💬 Comentarios de usuarios» con ver captura, Leído y Resuelto. Borrar la cuenta borra sus comentarios.
  Pruebas: `pruebas/servidor/opiniones_test.mjs`. También: video promocional para testers (fuera del repo), Grupo de
  Google `testers-fuerzapro` como lista de testers de la prueba cerrada y formulario de inscripción.
- **Pendiente (Luis):** correr en D1 la tabla `opiniones` (sql/esquema.sql). Hasta entonces el botón avisa que no está listo.

## 2026-11-05

### 18:40 · v2.37.2 — Buscador de ejercicios visible con el teclado
- **Pidió:** al tocar «Cambiar» el teclado tapaba la lista de ejercicios. **Primera compra de prueba con Google Play OK**
  (Pro mensual con tarjeta de prueba: el plan se activó en la app).
- **Hecho:** al abrir el buscador se esconde la figura del ejercicio, el buscador sube arriba de la pantalla y el botón
  «Analizar serie» se oculta mientras se escribe. Al elegir un ejercicio todo vuelve a la normalidad.
- **Pendiente:** 12 testers con Android por 14 días → acceso a producción → límites «activo» y regalo de Pro.

### 18:15 · Configuración de pagos lista (sin cambio de versión)
- **Hecho por Luis:** 6 suscripciones activas en Play (`plus_mensual`, `plus_anual`, `pro_mensual` con oferta `prueba7`
  de 7 días, `pro_anual`, `promax_mensual`, `promax_anual`); API de Google Play habilitada en Google Cloud; cuenta de
  servicio `fuerzapro-pagos@fuerzapro-512814.iam.gserviceaccount.com` invitada en Play Console (ver datos financieros,
  administrar pedidos y suscripciones); secreto `PLAY_CUENTA_SERVICIO` en Cloudflare. Este commit vuelve a publicar
  para que el servidor tome el secreto.
- **Pendiente:** probadores con licencia (Settings → License testing) y compra de prueba desde la app de Play.

### 14:42 · v2.37.1 — Precio de Pro: 8,99
- **Decidió Luis:** precios finales de Google Play: Plus 3,99 / 39,99 al año; Pro 8,99 / 89,99; Pro Max 19,99 / 199,99
  (anual ≈ 2 meses gratis). Se cambió Pro a 8,99 en la tabla de planes del servidor.
- **Avance en Play Console:** tabla `compras` creada en D1; perfil de pagos y cuenta bancaria listos; prueba cerrada
  aprobada (enlace para testers habilitado); creando las suscripciones (`pro_mensual` hecha).

### 13:24 · v2.37.0 — Cobro de suscripciones con Google Play
- **Pidió:** dejar listas las suscripciones para el lanzamiento («Si dale ya»).
- **Hecho:** en «Mejora tu plan», dentro de la app instalada desde Play, botones Mensual y Anual de Plus, Pro y Pro Max
  con el precio de Google Play, «Restaurar compras» y «Administrar suscripción». Al abrir la app con sesión se vinculan
  solas las compras activas. El servidor (`POST /api/plan/compra`) verifica cada compra con Google (subscriptionsv2),
  la confirma (si no, Google la reembolsa a los 3 días), activa el plan hasta el vencimiento y, al vencer, pregunta a
  Google si se renovó. Una compra pertenece a una sola cuenta; borrar la cuenta la libera. No pisa un regalo mejor.
  Productos de Play: `plus_mensual`, `plus_anual`, `pro_mensual`, `pro_anual`, `promax_mensual`, `promax_anual` (un
  solo plan base cada uno; prueba de 7 días como oferta en `pro_mensual`). Pruebas: `pruebas/servidor/compras_test.mjs`.
- **Pendiente (Luis):** correr en D1 la tabla `compras` (sql/esquema.sql); crear los 6 productos en Play Console;
  cuenta de servicio de Google Cloud con acceso en Play Console y su JSON como secreto `PLAY_CUENTA_SERVICIO` en
  Cloudflare (lo pega él, nunca en el chat); probadores con licencia. Después: modo de límites «activo» y regalo de Pro.
  Más adelante: notificaciones en tiempo real de Play (reembolsos y cancelaciones al instante).

### 12:57 · (sin cambio de versión) — Huella de la firma de Google en assetlinks.json
- **Hecho:** se agregó la huella SHA-256 del «App signing key certificate» de Play (la que firma lo que se instala desde
  Google Play) junto a la de la llave de subida. Prueba cerrada enviada a revisión por Luis.

### 12:47 · v2.36.12 — Cabecera sin el nombre del autor
- **Pidió:** quitar «Ing. Luis Campozano, MBA» debajo de «FuerzaPro» en la cabecera de la app (ya aparece en el
  historial de versiones / créditos). Se mantiene en Perfil → Créditos, en los PDF y en la marca de los videos.
- **Play Console:** Luis enviando la prueba cerrada a revisión (4 probadores por ahora, Ecuador).

### 11:46 · v2.36.11 — Términos de servicio
- **Contexto:** Play Console (estado de comerciante de la app: «sí aplica», porque habrá suscripciones) pide un enlace a
  los términos de servicio.
- **Hecho:** `terminos.html` (servicio, cuenta 16+, salud: estimaciones orientativas, comunidad, suscripciones con
  Google Play: renovación automática, cancelación, prueba gratis, reembolsos; uso aceptable; ley de Ecuador). Enlazada
  desde la política de privacidad y en la lista del service worker.

### 10:51 · (sin cambio de versión) — borrar-cuenta.html: borrar solo algunos datos
- **Contexto:** Play Console (Seguridad de datos) pide un enlace para borrar datos sin eliminar la cuenta. Luis decidió
  declarar desde ya las compras dentro de la app (suscripciones) para no repetir formularios.
- **Hecho:** sección `#datos` en borrar-cuenta.html (entrenamientos, series, análisis, comidas, publicaciones, dejar la
  comunidad y pedido por correo). URL para Play: https://fuerzapro.pages.dev/borrar-cuenta.html#datos

## 2026-11-04

### 12:08 · (sin cambio de versión) — assetlinks.json para la app de Android
- **Contexto:** Luis verificó identidad y teléfono en Play Console (cuenta personal, declarada «trader»), creó la app
  `com.fuerzapro.app` y generó el paquete con PWABuilder (Standalone, notificaciones y Google Play Billing activados,
  llave nueva: la guarda él, nunca en el chat).
- **Hecho:** `.well-known/assetlinks.json` con la huella SHA-256 de la llave de subida (relación handle_all_urls para
  `com.fuerzapro.app`). Así la app abre la web a pantalla completa sin barra de Chrome.
- **Pendiente:** después de subir el .aab, copiar la huella SHA-256 de la «llave de firma de apps» de Google (Play
  Console → Prueba y lanzamiento → Configuración → Integridad de la app) y agregarla al mismo archivo.

## 2026-11-03

### 21:00 · v2.36.10 — Pesas (parte 2) y salto de básquet imposible
- **Pidió:** seguir con la parte 2; en su último video de básquet el último salto salió 231 cm.
- **Básquet:** el tercer tiro, lejos y con la cámara moviéndose: la IA perdió los pies. `saltoCm` usa solo puntos del
  pie con visibilidad ≥ 0,5 y descarta más de 80 cm.
- **Pesas (banco 44/62 igual; muñecos 3366; PIERNAS 551/551):**
  - Hack/péndulo (riel con detector del cuerpo): altura vertical ÷ sen α = recorrido por el riel (antes −21 %).
  - Cámara en diagonal: `anchoHombros` (ancho de hombros / torso) y `acostado` en fisica.js; aviso «📐 grabaste en
    diagonal» con 0,38-0,6 de pie o 0,38-1,3 acostado, salvo ejercicios que se graban de frente (muñecos: 90° 0,1;
    60° 0,4; 45° 0,5-0,7; 0° 0,77). En el banco avisa en 20/62 (muchos videos de Luis son en diagonal).
  - Trayectoria: desvío = percentil 85 (no el máximo).
  - RIR por «zona pesada»/relación general solo con ecuación validada o MVT personal (6 curls iguales a 0,53 m/s
    daban RIR 0,5; ahora ≥ 5).
  - Tope del 1RM por peso corporal para todos los métodos (3,5× o el de la ecuación).
- **No se tocó (riesgo para el conteo, probado antes):** zancada con cadera/piso (empeora muñecos alternos), step-up.

### 20:48 · v2.36.9 — Revisión independiente del analizador de pesas (parte 1)
- **Pidió:** incluir pesas en la revisión independiente.
- **Hecho (medido con el banco: 44/62 igual; muñecos 3364 → 3366; PIERNAS 551/551):**
  - **fisica.js:** contador por ángulos: primero el tope y luego el despegue (antes reps de 0 cm y velocidad
    negativa); `marcarReps` marca parcial toda rep que no sube; `v_media` = velocidad entre el 5 y el 95 % del
    recorrido (con quietud o deriva antes/después daba pérdidas de 20-60 % falsas; en muñecos de reps idénticas,
    series con pérdida ≥ 20 %: 39 → 15) con respaldo a la media completa si el recorrido ocurre «de golpe»;
    `v_total` (media completa) para el filtro de 2 m/s; picos de fuerza y potencia = percentil 90 (videos reales con
    picos imposibles 15 → 8); bajada de la última rep acotada; `MP.puntas`.
  - **analisis.js:** asistidas: lastre/asistencia con peso corporal × fracción (antes «+45 kg de lastre» con 30 kg de
    ayuda; ahora «14,7 kg de asistencia»), también en la tabla de cargas y el PDF; 1RM real de Entrenar en peso corporal
    = lastre + cuerpo (antes «287 % de tu máximo»); recorrido corto (`rcorto`: pantorrillas, encogimientos, curl de
    muñeca) sin zona pesada ni MVT de tabla (antes RIR 0/RPE 10 siempre); explosivos (`balistico`: saltos,
    olímpicos, swing, lanzamiento) sin RIR ni 1RM.
  - **ejercicios.js:** pantorrilla sentado (ancla puntas), en prensa y en máquina (punto puntas, ancla tobillos): antes 0
    reps; crunch máquina/declinado sentido «arriba»; fondos, fondos en banco y muscle up con ancla manos; pistol y
    rumano a una pierna con ancla piso; abdominales, elevaciones de piernas, hiperextensión, superman y crunch como
    aproximados (fuerza/potencia).
- **Pendiente (parte 2):** hack medido en vertical (−21 %), aviso de cámara en diagonal, trayectoria relativa al ancla,
  step-up y zancada, velocidad propulsiva y relación general en ejercicios sin ecuación, tope de 1RM en singles.

### 20:32 · v2.36.8 — Revisión independiente de cardio y deportes (js/actividad.js)
- **Pidió:** revisar todos los ejercicios con un Claude independiente, uno por uno, para no tener más errores como el
  del salto. (El de pesas sigue en revisión.)
- **Hallazgos y arreglos:**
  1. **Ski erg se caía** (no tenía análisis): ahora cuenta tirones con los brazos.
  2. **Salto (vóley/básquet):** el tobillo sube 8-9 cm de más con el pie en punta → punto más bajo de talón/punta
     (pruebas: 10/30/50 cm reales → 10/30/50).
  3. **Boxeo:** la velocidad estaba tan suavizada que todos los golpes salían iguales (medía el largo del brazo):
     suavizado 0,02 s, relativa a la cadera con escala por cuadro; masa efectiva recalibrada a aficionado (2,2 % del
     peso en rectos, 1,9 % otros). Video real: mano 4,8 m/s, golpe fuerte 94 kg (antes 149 por errores compensados).
     El video usa el mismo criterio que la tarjeta («Más fuerte»).
  4. **Cuerdas de batalla alternas:** las dos manos se cancelaban (154/min en vez de 120): señal por brazo.
  5. **Persona quieta:** el temblor de la IA se contaba como 40-130 repeticiones con elogios: `pivotes()` exige
     amplitud mínima (0,08 torsos, 10° en ángulos, 0,03 en cuerda) y avisa «No detecté el movimiento».
  6. **Cuerda:** altura con el punto más bajo del pie (6,2 → 2,9 cm reales 3); conteo sigue con tobillos.
  7. **Fútbol:** pie respecto al tobillo de apoyo (antes la cadera restaba la carrera, −18 %).
  8. **Tenis/pádel:** cabeza 2× la mano, masa 0,3 kg; ×1,2 a 30 fps (vóley también); mano dominante única.
  9. **Básquet:** sin «Fuerza de empuje» (inestable); ángulo de salida del balón corrigiendo la gravedad; escala
     local en el seguimiento del balón.
  10. **Carrera:** rebote respecto al pie de apoyo (cámara en mano daba falso «rebotas mucho»).
  11. Textos con «null»/«0» y elogios sin movimiento; natación con índices por tiempo.
- **Pruebas:** sintéticos de carrera con el pie de apoyo en el piso; todas las pruebas del revisor pasan (en el
  scratchpad, no en el repositorio).

### 19:48 · v2.36.7 — El salto de básquet salía el doble
- **Pidió:** ¿de verdad saltó 32 cm?
- **Revisión:** no. Se medía la subida de la cadera desde la flexión previa al salto (sentadilla): 28-32 cm. Los pies
  solo se despegaron ~10 cm (tobillo de 715 a 693 px con ~0,0043 m/px).
- **Hecho:** `saltoCm` = pie más bajo en el vuelo (±0,35 s) respecto al piso antes y después (mediana de 0,4-1 s
  antes y después), con la escala de ese cuadro. Su tiro: 11 cm. Vóley sintético sigue en 39-40 cm.

### 19:27 · v2.36.6 — Básquet: el video no mostraba estadísticas
- **Pidió:** ya detecta los tiros (incluso el 3.º) pero abajo en el video no salía ninguna estadística.
- **Causa:** desde 2.36.5 la velocidad del balón solo sale con la IA del balón; con «Solo cuerpo» el panel quedaba vacío.
- **Hecho:** cada tiro guarda `salto` y `brazo`. Video: arriba a la derecha «Salto X cm», debajo «Brazo al soltar Y°» y
  «Mejor salto»; gráfica «Altura del salto en cada tiro (cm)» (si la IA del balón mide, sigue la de km/h). Informe:
  la misma gráfica de barras.

### 19:07 · v2.36.5 — Básquet: no contaba tiros y la IA del balón no lo veía
- **Pidió:** en básquet (video de noche, cámara en mano siguiéndolo, 3 tiros) contó 0 y en «Completo con balón» no
  reconoció el balón.
- **Causas:** (1) se exigía el codo estirado justo en el instante de mayor velocidad de la mano (en un tiro real ahí
  todavía está doblado); (2) la velocidad de salida viene del golpe de muñeca final y la IA del cuerpo no la ve (salía
  2-3 m/s); (3) el detector de balón con umbral 0,2 lo encontraba en 1 de cada 6 cuadros.
- **Hecho (js/actividad.js):** tiro = muñeca en su punto más alto (±0,3 s) sobre la cabeza con el codo ≥135°, cabeza
  sobre los hombros, que subió ≥0,5 torsos en los 0,8 s anteriores (con la mano que mejor se vea) y la otra mano
  también arriba (el balón va con las dos). «Solo cuerpo»: tiros, salto y ángulo del brazo; velocidad, ángulo de
  salida y fuerza solo cuando la IA del balón lo sigue (ajuste de su vuelo; ángulo medido). js/pose.js: umbral del
  detector 0,08; filtro de tamaño de balón por deporte (fútbol 11 cm, básquet 12, vóley 10,5, tenis 3,3 de radio) en
  el seguimiento y en el círculo del video.
- **Resultado con su video:** 2 de 3 tiros (el tercero, muy lejos, no); con la IA del balón (probada en Chromium sobre
  sus cuadros): 6 m/s y 53° de salida.

### 18:39 · v2.36.4 — «Grabar» abría la galería; el modo en vivo no giraba
- **Pidió:** con 2.36.3 seguía igual: «Grabar» abría la galería y el modo en vivo no giraba.
- **Causa real de Grabar:** los campos de archivo están dentro del recuadro del video; el clic que la app hace en el
  campo de la cámara «subía» al recuadro, cuyo clic abre la galería, y esa ventana tapaba a la cámara.
  **Arreglo:** el recuadro ignora los clics que vienen de los campos (probado en Chromium: Grabar → solo
  `input-grabar`, Galería → solo `input-video`).
- **Giro:** Android solo deja cambiar la orientación en pantalla completa: el modo en vivo pide pantalla completa al
  abrir y luego `orientation.lock('any')`; al salir sale de pantalla completa y desbloquea.

### 17:50 · v2.36.3 — Tenis cámara en mano (original 4K 60 fps), botón Grabar y giro en vivo
- **Pidió:** con 2.36.2 su video sin trípode dio 1 golpe a 145 km/h (fueron 4); «Grabar» y «Galería» abren lo mismo
  (la galería); en el modo en vivo la imagen debe girar al rotar el celular.
- **Diagnóstico (video original):** jugadora lejos y pequeña en 4K vertical; la IA salta por momentos a OTRA persona
  (torso de otro tamaño, cadera 200 px más abajo) y pone la muñeca en la raqueta: velocidades de 30-40 m/s falsas.
  Solo ~35 % de los cuadros son confiables.
- **Hecho (js/actividad.js, deportes):** seguimiento de la persona principal (se descartan cuadros donde el torso
  cambia >35 % o la cadera salta >0,6 torsos por 1/30 s; se re-engancha tras 0,4 s); muñeca/tobillo descartados si el
  antebrazo/pierna mide fuera de 0,45-1,35 veces lo normal; picos de un cuadro corregidos (2 pasadas); velocidad medida
  sobre ~1/30 s también a 60/120 fps; aviso si menos del 60 % del video es usable. Resultado en el original: 2 golpes
  claros detectados (3,6 s y 8,0 s), los otros con la persona perdida.
- **Grabar:** campo propio `input-grabar` con `capture="environment"` fijo en el HTML (Xiaomi ignoraba el capture
  puesto al momento). **Vivo:** `screen.orientation.lock('any')` al abrir y vuelve a vertical al salir; pantalla
  más alta en horizontal.
- **Recomendación a Luis:** trípode, más cerca (la persona que ocupe al menos 1/3 del alto) y sin gente detrás.

### 17:28 · v2.36.2 — Tenis con cámara en mano: velocidades irreales (323 km/h) y golpes de más
- **Pidió:** video de una jugadora semi-pro (50 kg, 1,52 m), cámara en mano: 4 golpes, contó más y la pelota salió a
  323 km/h. Con trípode, velocidades razonables pero también contó de más.
- **Causas:** (1) la velocidad de la mano se medía en la imagen: al mover la cámara se sumaba su movimiento; (2) la IA
  intercambia izquierda/derecha y la mano «salta» al otro lado del cuerpo; (3) en tenis el impulso hacia atrás se
  contaba como otro golpe; (4) el video con telemetría de cardio/deportes seguía a la persona cuadro a cuadro sin
  suavizar (temblaba).
- **Hecho (js/actividad.js):** en deportes, copia de los puntos con izquierda/derecha corregidas cuando cruzarlas
  mueve todo mucho menos; velocidad del pie/mano respecto al centro de la cadera, en metros con la escala de cada
  cuadro (torso = 30 % de la estatura, mediana de 1 s); se descartan cuadros con cambio de escala >20 % en 0,2 s o
  movimiento brusco de cámara, y velocidades imposibles (mano >25 m/s, pie >32 m/s); umbral de golpe con el
  percentil 98; en tenis un golpe por cada 1,5 s. Video: encuadre suavizado (1,5 s).
- **Pendiente:** los videos ORIGINALES (no los de telemetría) de la jugadora, con trípode y en mano, para calibrar.
  No se guardan sus datos en el repositorio (es menor de edad).

### 17:00 · v2.36.1 — Modo en vivo: 120 fps y fps reales
- **Pidió:** eligió 1080p · 60 fps y la cámara seguía en 30 fps; agregar 120 fps. (El zoom ya le funciona.)
- **Hecho:** opciones 720p/1080p · 120 fps; si la cámara abre con menos fps de los pedidos y su máximo lo permite se
  exige con `applyConstraints`; si no, la línea dice el máximo que da el navegador y sugiere grabar con la cámara del
  celular. En boxeo/deportes, archivos de 100 fps o más se analizan a 120 Hz.
- **Nota:** Chrome en Android muchas veces limita la cámara web a 30 fps; la cámara nativa sí graba 60/120.

### 16:48 · v2.36.0 — 60 fps automático en deportes + cámara del modo en vivo
- **Pidió:** graba en 4K a 60 fps pero el análisis decía «menos de 60 fps»; en el modo en vivo quiere zoom y elegir
  calidad y fps.
- **Causa:** el análisis toma cuadros según la precisión (Rápida 15, Normal 30, Máxima 60 por segundo); con «Normal» un
  video de 60 fps se leía a 30. (El video con telemetría que se descarga siempre es de 30 fps.)
- **Hecho:**
  - `js/lector.js`: lee los fps reales del video (`computePacketStats`). `js/app.js`: en boxeo y deportes con balón,
    si el video es de 50 fps o más se analiza a 60 Hz aunque la precisión sea Normal. Avisos de fps actualizados.
  - Modo en vivo (`js/vivo.js`, index.html, style.css): selector «Calidad de cámara» (720p/1080p/4K a 30 o 60 fps,
    guardado en `af_vivo_res`), línea con la resolución y fps reales que entrega la cámara, zoom con barra y pellizco
    (si Chrome y la cámara lo permiten; se pide `zoom: true`), grabación con más bits según la calidad (6–52 Mbps).

### 16:28 · v2.35.4 — Tenis: contaba el doble; video de deportes más claro
- **Pidió:** en su video de tenis (2 golpes de derecha, 5 s a 30 fps) contó 4 y el video no mostraba lo esperado
  («1800 por minuto», «Balón» en vez de pelota).
- **Causa:** de lado la IA confunde la mano izquierda con la derecha: el mismo golpe salía en las dos manos (0,03 s
  aparte). Además saltos de un solo cuadro inflaban la velocidad.
- **Hecho (js/actividad.js):** `unir()` deja un golpe por movimiento entre las dos manos/pies (0,9 s tenis, 1,2 s vóley,
  1 s fútbol); velocidad con mediana de 3 cuadros (básquet sin mediana: la mano frena al soltar). Video: arriba a la
  derecha la velocidad del pie/mano (no el ritmo), «Pelota» en tenis/pádel y gráfica de barras con los km/h de cada
  golpe (celeste si la midió la IA del balón). Informe (app.js): la misma gráfica de barras.
- **Prueba nueva:** `tenis_real.json.gz` (puntos del video de Luis) → 2 golpes, dentro de deportes.mjs.

### 16:19 · v2.35.3 — Arreglo del formulario al elegir Tenis/pádel
- **Pidió:** en Tenis salían «Peso de discos», «Peso de la barra» e «Inclinación del riel» (del ejercicio anterior) y no
  salían los botones «Solo cuerpo / Completo».
- **Causa probable:** la página (index.html) vieja en el celular con el código nuevo: al no encontrar los botones nuevos
  fallaba y ya no se ajustaban los campos. En Chromium con la versión actual funciona bien.
- **Hecho:** `pintarModoDep` no falla si faltan los botones y `elegir`/inicio ajustan los campos aunque falle el dibujo
  de la ficha.

### 16:01 · v2.35.2 — Preparación para Google Play (cuenta personal, app gratis)
- **Pidió:** publicar con cuenta personal (la SAS queda para cuando se cobre; Google permite transferir la app).
  Su verificación de identidad está en revisión; el teléfono se verifica después.
- **Hecho:**
  - `borrar-cuenta.html`: cómo eliminar la cuenta desde la app o la web (Perfil → 🗑️ Eliminar cuenta) o por correo a
    fuerzapro2026@gmail.com (30 días); qué se borra y qué se conserva (alimentos sin autor, copias de D1 ≤30 días).
  - `privacidad.html`: IA de nutrición y entrenador (Anthropic), fotos/videos de la comunidad en R2 (videos 1 año),
    plan y uso, enlace a borrar-cuenta. Correo de contacto público ahora fuerzapro2026@gmail.com (también en
    normas.html y en «olvidé mi contraseña»).
  - `docs/play/`: FICHA_PLAY_STORE.md (nombre, descripciones, categoría, políticas, clasificación, seguridad de datos,
    prueba cerrada), icono-512.png e imagen-destacada-1024x500.png.
- **Pendiente:** aprobación de identidad → teléfono → PWABuilder (.aab; la llave la guarda Luis) → assetlinks.json →
  prueba cerrada con 12+ probadores 14 días → producción. Herramienta de moderación para borrar cuentas pedidas por correo.

### 13:55 · v2.35.1 — Figuras de los deportes
- **Pidió:** las figuras de los deportes no eran correctas (fútbol, básquet y tenis tenían la misma; vóley, emoji).
- **Hecho (js/figura.js):** plantillas nuevas `patada` (con el balón en el piso), `tiro` (salta y lanza con el balón en la
  mano), `remate` (salta y golpea el balón arriba) y `raqueta` (golpe de derecha con raqueta dibujada: mango + cabeza
  en la dirección del antebrazo). Natación muestra la brazada de lado. La caja del dibujo ahora incluye el balón.

### 13:47 · v2.35.0 — Deportes en el analizador + IA del balón (experimental)
- **Pidió:** analizar fútbol, básquet, vóley, pádel y natación (esta solo grabando desde fuera de la piscina), con dos
  opciones: «Solo cuerpo» (modelo actual) y «Análisis completo» con la IA del balón, con etiqueta «Experimental».
- **Hecho (js/actividad.js):**
  - Fútbol: patadas = pico de velocidad del pie con el otro pie apoyado y la rodilla casi estirada (no cuenta correr).
    Balón estimado por choque pie-balón (masa efectiva 2,8 % del peso, rebote 0,5 → ~1,25× el pie); fuerza media =
    0,43 kg · v / 9 ms.
  - Vóley: remates/saques con la mano sobre los hombros (mano 4 % del peso, balón 270 g, 12 ms) + altura de salto.
  - Tenis/pádel: golpes; cabeza de la raqueta ~1,5× la mano; pelota 58 g, 5 ms. Cuenta los «por arriba».
  - Básquet: tiro = la mano sube sobre los hombros con el codo estirado; velocidad y ángulo de salida (45-55° ideal),
    salto y fuerza de empuje.
  - Natación 🧪: ciclos de brazada del brazo visible, ritmo, velocidad (avance de la cadera, celular fijo), ritmo por
    100 m y avance por ciclo.
  - Nuevo ejercicio `voley`. Telemetría: «Balón ~X km/h · Y kg» y «Máx.» debajo del ritmo; círculo cian en el balón.
- **IA del balón:** `cargarDetectorBalon()` en js/pose.js (EfficientDet-Lite0 de MediaPipe, clase «sports ball», ~7 MB).
  Corre sobre los mismos cuadros que la pose; tras cada contacto sigue el balón 0,4 s y mide su velocidad (ajuste
  lineal). Si lo ve, reemplaza la estimación («medida con la IA del balón»). Selector en el formulario (`af_modo_dep`).
- **Pruebas:** `pruebas/actividad/deportes.mjs` (esqueletos de velocidad conocida + balón sintético a 90 km/h) en
  verificar.sh. Detector probado en Chromium con un balón dibujado.
- **Pendiente:** videos reales de Luis (patada, tiro, remate, pádel, natación) para calibrar; prueba vertical de salto.

### 13:24 · v2.34.1 — Fuerza del golpe en el video con telemetría
- **Pidió:** la fuerza salía en el informe pero no en el video; ponerla debajo de la velocidad (ritmo).
- **Hecho:** cada golpe guarda su velocidad (`v`). En el video, debajo de «golpes/min»: «Golpe ~X kg · Y m/s» del último
  golpe (amarillo) y «Máx. ~Z kg» hasta ese momento. Sin peso corporal solo muestra la velocidad.
- **Idea de Luis (pendiente, por fases):** en deportes con balón y natación, dos opciones: «Solo cuerpo» (modelo actual)
  y «Análisis completo» con la IA del balón, con etiqueta «Experimental».

### 13:13 · v2.34.0 — Boxeo: fuerza aproximada del golpe
- **Pidió:** que el boxeo calcule la fuerza del golpe con la velocidad, el peso y la altura. La IA que sigue el balón
  queda solo para deportes con pelota (fútbol, básquet, pádel, vóley) y con aviso de que tarda más; pesas no la necesitan.
- **Hecho:** en `js/actividad.js` cada golpe lleva `fuerza` (kg) = 129 · masa efectiva · velocidad / 9,81, con masa
  efectiva 4 % del peso corporal en rectos y 3,5 % en ganchos/uppercuts (calibrado con boxeadores olímpicos, Walilko
  2005: 2,9 kg, 9,1 m/s, 3427 N). La altura ya entra en la escala (m por píxel). KPI «Golpe más fuerte» (kg, N y típico,
  ±35 %) y nota de que es la fuerza si impacta un saco. app.js y vivo.js pasan el peso corporal. Video real de prueba:
  149 kg el más fuerte (sombra, 30 fps).
- **Pendiente:** videos de Luis golpeando un saco, de lado, a 60 fps (y en cámara lenta) para validar; soporte de videos
  en cámara lenta; fuerza en patada, remate y lanzamiento (fase siguiente).

### 11:25 · v2.33.1 — «Créditos IA para nutrición» 10 / 30 / 90 / 300
- **Pidió:** que los créditos digan «para nutrición» (no confundir con el analizador) y subirlos a 10 / 30 / 90 / 300.
- **Hecho:** `PLANES.ia` = 10 / 30 / 90 / 300; textos «Créditos IA para nutrición» en la ventana de planes, «créditos IA de
  nutrición» en Perfil y en el aviso de límite. Tablas de D1 ya creadas por Luis (v2.33.0 publicada).

### 11:13 · v2.33.0 — Suscripciones programadas (límites apagados)
- **Pidió:** programar los planes con el cobro apagado; no ponerlo a él en Pro Max (quiere probar cada plan).
- **Luis corre en D1:** tablas `planes`, `uso_plan`, `ajustes_app` (+ `limites = apagado`). Están en sql/esquema.sql.
- **Hecho:**
  - Servidor: `PLANES` (Gratis/Plus/Pro/Pro Max con video 3/20/40/∞ al mes, créditos IA 9/27/81/243 al mes, entrenador
    1/mes, 1/semana, 3/semana, 1/día; PDF, video en comunidad y Excel desde Plus; historial de velocidad 30 días en
    Gratis). Modo `ajustes_app.limites`: **apagado** (nadie, como antes), **prueba** (solo administradores) o **activo**
    (todos con cuenta). `GET /api/plan`, `POST /api/plan/usar` (análisis de video). La IA usa la bolsa mensual cuando el
    plan aplica (si no, los límites diarios de antes). Video en la comunidad bloqueado en Gratis. Periodos en hora de
    Ecuador. Moderación: `GET/POST /api/mod/planes` (modo) y `POST /api/mod/plan_usuario` (regalar por @alias o correo,
    con días; «yo» para probar, reinicia contadores). Borrar la cuenta borra su plan y su uso. Prueba `planes_test` (18).
  - App: `js/plan.js` (estado en `af_plan`, revisar antes de analizar y descontar al terminar, ventana «⭐ Mejora tu plan»
    con la tabla de planes; cualquier 429/403 de límite la abre). Tarjeta «⭐ Plan …» en Perfil con el uso. PDF con marca
    de agua «MUESTRA» en Gratis. Excel bloqueado en Gratis (el respaldo sigue libre: son los datos de la persona).
    Historial de velocidad de 30 días en Gratis. Moderación: sección «💳 Suscripciones».
- **Pendiente:** cobro con Google Play (Play Store); qué hacer con quienes usan la app sin cuenta cuando se active.

### 10:40 · v2.32.0 — Figuras animadas propias para los 198 ejercicios
- **Pidió:** reemplazar los emojis por una imagen de cada ejercicio (opción 1: animaciones propias; después, poco a
  poco, videos suyos).
- **Hecho:** `js/figura.js` (nuevo): una persona estilizada dibujada en SVG desde los ángulos de cada segmento
  (vista de lado o de frente), con equipo (barra vista de punta, mancuernas, kettlebell, cables con su anclaje) y
  accesorios (banco, banco inclinado, barra fija, paralelas, asientos, bici, remo...). ~70 plantillas de movimiento
  cubren los 198 ejercicios (`MAPA`). `miniatura(id)` = cuadro fijo (~0,8 KB) para listas; `animacion(id)` = SVG
  animado con SMIL (~4 KB, sin JavaScript). Sin archivos nuevos que descargar: se generan en el teléfono.
  - Dónde se ven: selector de ejercicios y tarjetas del entreno, «Progreso y músculos» (animada, arriba), elegir
    ejercicio en Analizar (animada), Mis marcas y Análisis de video en Perfil. Los ejercicios creados por el usuario
    siguen con emoji.
- **Pendiente:** afinar algunas figuras (hack, prensa, step-up, escaladores); suscripciones (siguiente paso).

### 10:24 · v2.31.0 — Calculadora de calentamiento + plan de suscripciones acordado
- **Pidió:** igualar a Hevy/Lyfta: calculadora de calentamiento y fotos/videos de demostración de cada ejercicio (no
  emojis). Acordó los planes (ver abajo).
- **Hecho:** en el menú «⋯» de cada ejercicio, «🔥 Calcular calentamiento»: con el peso de trabajo arma barra sola × 10,
  40 % × 5, 60 % × 3 y 80 % × 2 (menos pasos con pesos livianos), redondeado a 2,5 kg; barra 20 kg (Barra Z 10, sin
  barra en mancuernas/máquinas). Reemplaza los calentamientos no hechos y los pone al inicio. `seriesCalentamiento()`.
- **Planes acordados (cobro apagado hasta que Luis diga):** Gratis / Plus $3,99 / Pro $9,99 / Pro Max $19,99.
  Video al mes 3 / 20 / 40 / ilimitado. Bolsa de créditos IA al mes (foto del plato, comida escrita, etiqueta)
  9 / 27 / 81 / 243. Entrenador IA 1 al mes / 1 por semana / 3 por semana / diario. PDF: muestra en Gratis, completo
  desde Plus. Comunidad con video desde Plus. Progreso de velocidad: último mes en Gratis. Excel/respaldo desde Plus.
  Pro Max: atleta serio + entrenadores con alumnos (función futura). Anual = 2 meses gratis; 7 días de prueba de Pro.
- **Pendiente decidir:** de dónde salen las fotos/animaciones de los ejercicios (derechos de uso).

### 10:04 · v2.30.0 — Búlgara: velocidad pareja entre piernas; reporte de sentadilla revisado
- **Pidió:** arreglar la velocidad distinta entre piernas de la búlgara y revisar su reporte de sentadilla (11 vs 12).
- **Causa (búlgara):** la IA confundía a ratos los tobillos (la mancuerna tapa el pie de adelante), así que el «piso»
  saltaba con cada rep; y con las piernas abiertas la escala por cuadro cambiaba ±15 % con la postura. Una pierna
  salía con ~60 cm de recorrido y la otra con ~30.
- **Hecho (solo ancla `piso`, búlgara):** el piso es la mediana de 2 s del tobillo más bajo; la escala, la mediana de
  4 s; el umbral del conteo usa el recorrido típico de las oscilaciones (`umbralTipico`), así acomodarse en el banco no
  tapa las reps.
- **Resultado:** su búlgara 0,60 vs 0,55 m/s por pierna (antes ~0,8 vs ~0,35), 16 reps, 8 + 8. Banco real 44/62 (+ el
  otro video de búlgara de 18 reps ahora exacto; el de 8 da 7; + su sentadilla). Muñecos 3374 → 3364 (búlgara con
  zoom/caminar y «acomodarse» pierde 10 tomas; se prefirió acertar los videos reales). Mínimo de verificar.sh: 3350.
  La prueba `bulgara_real.mjs` exige además que las dos piernas no difieran más de 30 % en velocidad.
- **Sentadilla (fallo df8ff1a8):** la versión actual ya cuenta 12 (la 2.25 contaba 11); agregada al banco.
- **Pendientes:** definir con Luis qué incluye cada plan de suscripción.

## 2026-11-02

### 15:08 · v2.29.0 — Dos lados en un video para todos los ejercicios unilaterales + PDF con comparación
- **Pidió:** el informe de la búlgara salía con 8 reps (una pierna); quiere un PDF con las dos y aplicarlo a todos los
  ejercicios unilaterales.
- **Hecho:**
  - **PDF de dos lados** (`crearPDF(..., { pareja })` en js/pdf.js): página 1 con la comparación (reps, mejor velocidad,
    velocidad media, pérdida, fuerza y potencia pico, 1RM; diferencia en %) y una frase de qué lado fue más rápido
    (> 10 % = lado débil); luego el detalle completo de cada lado. Se arma solo si la serie tiene pareja.
  - **Ejercicios a un brazo o a una pierna** (`ej.unilateral`: remo con mancuerna, curl concentrado, prensa a una
    pierna, extensión a una pierna...): `cambioDeLado` (js/fisica.js) mide cuánto se mueve cada mano/pie en ventanas
    de 1 s; si un lado domina ≥ 3 s y después el otro, cuenta cada lado con su punto y en su parte del video
    (`res.cambioLado`) y la app guarda 2 series («brazo derecho/izquierdo» o «pierna …»).
  - Las series guardan `datos.lado` (texto); las de v2.26–2.28 con `datos.pierna` siguen funcionando.
  - Pistas de los ejercicios: ya no dicen «analiza cada lado en un video aparte».
  - Muñeco nuevo `remo_mancuerna@2brazos`: 92/105 bien contados y el cambio de lado exacto en todos.
    Muñecos 3374/3570 (los anteriores sin cambios: 3282); banco real 42/61 sin cambios.
- **Ojo:** en la búlgara de Luis la velocidad sale muy distinta entre piernas (posible error de medición); el PDF lo
  marcará como lado débil hasta que se revise la escala con las piernas separadas.
- **Pendientes:** que Luis pruebe el PDF y un remo a un brazo con los dos lados.

### 13:56 · v2.28.0 — Búlgara real con las dos piernas: 5 → 16 reps
- **Pidió:** su búlgara de 16 reps (8 por pierna, en un video) salió con 5; mandó el reporte (fallo baba227e).
- **Causa:** se seguían los hombros respecto al promedio de los tobillos. Luis se inclina mucho (agarrado del rack): los
  hombros casi no bajan; y al cambiar de pierna el pie de atrás baja/sube del banco, un movimiento enorme que subía el
  umbral del conteo y tapaba las reps de la segunda pierna.
- **Hecho:**
  - Búlgara (mancuernas, barra, Smith): se sigue la **cadera** respecto al **pie apoyado en el piso** (ancla nueva
    `piso` = tobillo más bajo).
  - `cortePorPies` (js/piernas.js): detecta en qué cuadros cambia la postura de los pies; si hay pausa (≥ 1 s) cada
    pierna se cuenta con su propio umbral y sus bordes se limpian por separado (`analizar` en js/fisica.js).
  - En búlgara/zancada se tolera 35° (antes 25°) de dirección en las reps de los bordes (la última rep al bajarse).
  - Prueba nueva `pruebas/piernas/bulgara_real.mjs` (16 reps, cambio en 8) en `verificar.sh`.
- **Resultado:** su video 16/16 y 8 + 8. Banco real 42/61 (se sumó su video; el otro de búlgara pasó de 2 a 9 con real 8).
  Muñecos 3275 → 3282; búlgara de una pierna 94 → 102 de 105.
- **Ojo:** la velocidad medida sale distinta entre piernas en su video (≈0,8 vs ≈0,35 m/s); falta revisar la escala
  con las piernas separadas. Zancadas y step-up siguen con hombros (con alternas empeoraba).
- **Pendientes:** que Luis vuelva a analizar el video original; revisar su reporte de sentadilla (11 vs 12).

### 13:10 · v2.27.0 — Editar un entrenamiento guardado por completo
- **Pidió (con captura):** al editar un entreno solo dejaba cambiar nombre/foto/fecha/duración; quiere editar primero
  ejercicios, series y reps, y al final esa ventana.
- **Hecho:** «✏️ Editar» abre el entreno en la misma pantalla del entreno en curso (modo `editando`): agregar, quitar o
  cambiar ejercicios y series. Botones «Cancelar» (vuelve al detalle sin cambios) y «Guardar» (abre la ventana de
  nombre, foto, fecha y duración y guarda sobre el mismo entreno). Los récords se recalculan. Sin reloj de descanso
  ni cronómetro en este modo. Si hay un entreno en curso, pide terminarlo primero.
- **Pendientes:** que Luis lo pruebe en el celular.

### 12:54 · v2.26.0 — Búlgara/zancada/step-up: las dos piernas en un mismo video
- **Pidió:** que el analizador detecte el cambio de pierna cuando se graban las dos piernas seguidas y lo parta en dos series.
- **Hecho:**
  - `js/piernas.js` (nuevo): en el fondo de cada rep mide la postura de las piernas (rodilla y tobillo izquierdos respecto
    a los derechos, en largos de muslo). Busca el punto donde la postura cambia claramente (dos grupos de 2+ reps,
    diferencia > ½ muslo y > 2,5 veces lo que varía dentro de cada grupo). Si alterna rep a rep, no parte.
    Qué pierna es cuál: la que trabaja tiene la rodilla más alta en el fondo (estimado; hay botón «↔ Están al revés»).
  - Ejercicios: búlgara (mancuernas, barra, Smith), zancada fija/barra/atrás/curtsy y step-up.
  - App: se guardan 2 series (historial «… · pierna izquierda/derecha»), cada una con sus reps, velocidad, RIR y 1RM
    (se reusan las reps del video completo excluyendo las de la otra pierna, también al corregir el conteo).
    Un solo video con telemetría para las dos. En Resultados: «Ver pierna X →». En un entreno, la 2.ª pierna va a la
    serie siguiente (se crea si falta).
  - Muñecos: 377/377 tomas bien (0 falsos cambios en una pierna ni en zancada alterna; cambio exacto en las de 2 piernas);
    `verificar.sh` lo revisa. Conteo total de muñecos sin cambios (3275).
- **Ojo:** los 3 videos reales de búlgara/zancada del banco ya fallaban en el conteo (no sirven para validar esto).
- **Pendientes:** que Luis grabe una búlgara con las dos piernas y la reporte si sale mal.

### 11:07 · v2.25.0 — Comunidad: publicar la serie analizada con su video
- **Pidió:** poder publicar el video del analizador en la comunidad, sin límite de duración (los límites irán en las
  suscripciones), y que el video se borre de la comunidad al año.
- **Hecho:**
  - Botón «📣 Publicar en la comunidad» bajo el video de una serie y de una actividad (boxeo, cardio). La publicación
    muestra el video y los datos (reps, velocidad, RIR, 1RM, pérdida; o los indicadores de la actividad).
  - El teléfono comprime el video a 720p con Mediabunny (ya estaba en vendor/): 2,5 Mbps hasta 1 min, 1,6 hasta 5 min,
    1 Mbps más largo (prueba: 30 s de 30 MB → 9,3 MB en ~20 s). Si no puede comprimir, sube el original.
  - Subida por partes de 8 MB (multipart de R2, reintenta cada parte 2 veces): sin tope por el límite de 100 MB por
    petición de Cloudflare. Servidor: `POST …/video/inicio`, `PUT …/video/parte`, `POST …/video/fin`, `…/cancelar`,
    `DELETE …/video`; `GET /api/vid/pub/<id>` con rangos (para adelantar). Se guarda como `vid/<id>`; `datos.video.t`.
  - Al año el servidor deja de entregarlo y la app muestra «el video ya no está disponible»; para liberar el espacio,
    Luis debe crear en el bucket una regla de ciclo de vida (prefijo `vid/`, borrar a los 365 días).
  - Se borra con la publicación, la cuenta, al dejar la comunidad o desde Moderación. Editar conserva el video.
  - `nube.api` acepta un Blob como cuerpo (partes del video). Pruebas: `com_test` pasa de 53 a 60.
- **Pendientes:** regla de ciclo de vida en R2 (Luis); probar publicar una serie real desde el celular.

## 2026-11-01

### 23:24 · v2.24.0 — Comunidad: publicaciones con imagen (Cloudflare R2)
- **Pidió:** guardar imágenes en la comunidad; Luis activó R2, creó el bucket `fuerzapro-imagenes` y la conexión
  `IMAGENES` en Cloudflare Pages (Settings → Bindings).
- **Hecho:**
  - Al compartir desde las tarjetas, la tarjeta que se estaba viendo acompaña la publicación; también se puede poner
    una foto propia o quitarla. La app la convierte a JPEG de máximo 1350 px (~100–500 KB).
  - Servidor: `PUT/DELETE /api/comunidad/publicaciones/<id>/imagen` (solo el dueño, solo JPEG, máx. ~500 KB) y
    `GET /api/img/pub/<id>` (pública, no se sirve si la publicación está oculta). Se guarda como `pub/<id>.jpg`;
    `datos.img` = hora de subida (sin cambios en D1). Editar el texto conserva la imagen.
  - Borrar la publicación, dejar la comunidad, eliminar la cuenta o borrar desde Moderación borra también la imagen.
  - Pruebas: `com_test` pasa de 44 a 53.
- **Pendientes:** que Luis publique un entreno con tarjeta y otro con foto desde el celular.

### 22:56 · v2.23.0 — Cardio (calorías, récords, natación en metros) y 3 funciones más con IA
- **Pidió:** seguir con 1 (mejoras de cardio) y 2 (más usos de la IA), y saber el costo de guardar imágenes en la comunidad.
- **Hecho (cardio):**
  - Calorías estimadas por ejercicio de cardio (tabla MET del ACSM; correr/caminar según el ritmo, bici según la
    velocidad) con el peso corporal más reciente; se ven al registrar y en el detalle del entrenamiento.
  - Récords de cardio: distancia más larga, más tiempo y mejor ritmo/velocidad.
  - Natación se registra en metros y el ritmo en min/100 m.
- **Hecho (IA, Claude Haiku 5.5 en el servidor, cada una con su propio límite diario por persona):**
  - «✍️ Escribir lo que comí» (`POST /api/ia/texto`, 20 al día): lista editable igual que la foto del plato.
  - «🤖 Leerla con IA» en el formulario de producto cuando la lectura del teléfono queda incompleta
    (`POST /api/ia/etiqueta`, 10 al día; foto de 1280 px).
  - «🤖 Entrenador IA» en Perfil (`POST /api/ia/entrenador`, 3 al día): la app arma un resumen de las últimas 4 semanas
    (entrenos, mejores series, velocidad con video, cardio, nutrición de 7 días, peso), sin nombre ni correo; el último
    análisis queda guardado en el teléfono (`af_pf_coach`).
  - Sin cambios en la base de datos: `uso_ia` guarda cada función con un sufijo en el día (`:t`, `:e`, `:c`); el tope
    general de 600 al día cuenta todas. Moderación muestra el uso por función.
  - Pruebas: `ia_test` pasa de 9 a 15.
- **Costo de imágenes en la comunidad (solo respuesta, nada hecho):** casi cero con Cloudflare R2 (10 GB gratis).
- **Pendientes:** que Luis pruebe las 3 funciones de IA y el cardio en el celular.

## 2026-10-31

### 23:21 · v2.22.0 — Nutrición: foto del plato con IA (Claude Haiku 5.5)
- **Pidió:** foto del plato con Haiku, usando los créditos de API de su plan Max (USD 100 al mes).
- **Luis configuró:**
  - la clave de la Console, guardada como secreto `ANTHROPIC_API_KEY` en Cloudflare Pages (fuerzapro → Production);
  - Claude nunca vio la clave.
- **Hecho:**
  - **Servidor** (`_worker.js`): `POST /api/ia/plato` (con sesión).
    - La app manda la foto reducida en el teléfono (768 px, JPEG 0,75, ~80 KB en base64; así el servidor casi no
      gasta CPU del plan gratis).
    - El servidor llama a `claude-haiku-5-5` con un prompt en español: alimentos, gramos y macros por porción, y
      confianza.
    - Valida y limpia la respuesta.
    - Límite: 10 fotos por persona al día y 600 al día en total (tabla `uso_ia`); los errores no cuentan.
    - Sin la clave responde «disponible muy pronto».
    - Moderación: `GET /api/mod/ia` muestra el uso de los últimos 7 días.
  - **App** (`js/nutricion.js`):
    - botón «📸 Foto del plato (IA, aproximado)» en Agregar alimento;
    - muestra la lista con checkbox, gramos editables y 🟢🟡🔴 según la confianza en la porción, y los totales en
      vivo;
    - avisa del margen de error de ±40 % según los estudios;
    - se guarda cada alimento con `fuente: 'ia'`.
  - **Pruebas:** `pruebas/servidor/ia_test.mjs` (9 OK, con la respuesta de Claude simulada). UI probada en Chromium.
- **Costo estimado:** ~USD 0,0004 por foto (unos USD 1,1 al mes con 30 usuarios × 3 fotos al día).
- Luis creó la tabla `uso_ia` en la consola de D1 (23:24) y se publicó.

## 2026-10-30

### 21:56 · Fallo de press banca revisado (sin cambio de versión)
- Luis descargó el fallo desde Moderación y lo adjuntó en el chat.
  - Se agregó al banco como `fallo_bd375cc2` (real 10).
  - El banco vive fuera del repo público: son puntos del cuerpo de Luis.
- **La versión actual ya lo cuenta bien:** 10 reps, la primera a los 8,9 s. Los 2 movimientos de acomodarse (3,9 s y
  6,2 s) ya no cuentan; los mejoró `quitarPreparacion` después de la v2.6.1.
- Banco: 41/60. Luis puede marcarlo «✓ Corregido» en Moderación (desde aquí no se escribe en D1 de producción).

### 21:51 · v2.21.2 — Moderación: descargar los fallos reportados para Claude
- **Pidió:** seguir con la hoja de ruta.
- **Revisado** (D1, solo lectura): hay 1 fallo reportado.
  - Press de banca, v2.6.1, la app contó 12 y eran 10; la persona excluyó las reps de 3,93 s y 6,23 s.
  - Comentario: «Me contó mientras me acomodaba en la máquina».
  - Traer sus puntos (165 KB) a través del chat no es práctico.
- **Hecho:** en Comunidad → 🛡️ Moderación, cada fallo tiene dos botones nuevos (`js/comunidad.js`):
  - «⬇️ Descargar para Claude»: baja `fallo_<ejercicio>_real<N>_app<M>_<id>.json.gz` con el formato del banco
    (W, H, dur, hz, frames) más los datos del fallo (reps reales, excluidas, comentario, versión);
  - «✓ Corregido».
  - Probado en Chromium con datos simulados: el archivo se descomprime con el formato correcto.
- **Siguiente:** Luis descarga el fallo de press banca y lo adjunta en el chat; se agrega al banco y se corrige.

### 21:42 · v2.21.1 — Lectura de etiquetas: mejoras con la primera etiqueta real
- **Luis probó** con una funda de fideos: plástico arrugado y con reflejos.
  - 1.er intento: solo leyó la porción.
  - 2.º intento: porción 70, proteína 9 y carbohidratos 53; faltaron calorías y grasa, y quedó «por 100 g» por error.
- **Hecho** (`js/etiqueta.js`, `js/nutricion.js`):
  - Errores del OCR que ahora se reconocen:
    - «Calorías» leída como «Calonon»/«Calo-»: vale cualquier fila con kcal/kJ (no la de «calorías de grasa»);
    - «kca)», «k)» y «kcah» se toman como kcal/kJ;
    - «totalig» = «total 1 g» y «saturadaog» = «0 g».
  - Si hay calorías y 2 macros, el 3.º se **calcula** (4·P + 4·C + 9·G) y se marca en amarillo; si faltan las
    calorías y están los 3 macros, se calculan las calorías.
  - «Por 100 g» solo se elige si la etiqueta trae esa columna (con porción y una sola columna, los datos son por
    porción).
  - Foto a 2000 px de lado (antes 1600). Si falta algún dato, se hace una segunda lectura con la tabla como un solo
    bloque (psm 6) y se completan los datos.
  - «Ver lo que leyó la cámara» muestra el texto del OCR, para mandar captura cuando falle.
  - Prueba nueva con el texto de la etiqueta real (fideos: 260 kcal, P 9, C 53, grasa calculada 1,3; la etiqueta
    dice 1 g).

### 21:29 · v2.21.0 — Nutrición: leer la tabla de la etiqueta con la cámara
- **Pidió:** la foto de la etiqueta para que el formulario del producto nuevo se llene solo.
- **Hecho:**
  - `vendor/tesseract/` (~10 MB, licencia Apache 2.0):
    - Tesseract.js 6.0.1 con su motor 6.0.0 (versiones con SIMD y sin SIMD);
    - el idioma español en versión «best_int»;
    - todo funciona en el teléfono y sin internet. Se descarga solo la primera vez que se usa (el service worker lo
      guarda; no va en la lista BASE).
  - `js/etiqueta.js`:
    - `leerEtiqueta(foto)`: pasa la foto a gris con más contraste, la escala a ~1600 px y hace el OCR;
    - `interpretar(texto)` saca porción, kcal (convierte kJ si no hay kcal), grasa, carbohidratos y proteína;
    - detecta la columna «por 100 g/ml»;
    - corrige errores típicos del OCR: «g» leída como «9» («6 g» → «69»), comas perdidas («6,4 g» → «649»),
      «og» = «0 g» y «mi» = «ml»;
    - cuando hay duda, elige la combinación cuyas kcal (4·P + 4·C + 9·G) cuadran con la etiqueta.
  - **Formulario de alimento nuevo:** botón «📷 Leer la tabla de la etiqueta con la cámara». Llena los campos y los
    marca en violeta; el usuario los revisa antes de guardar.
  - Prueba nueva en `verificar.sh`: `pruebas/etiqueta/interpretar.mjs` (5 etiquetas, incluidos textos reales del OCR).
  - Probado de punta a punta en Chromium con 2 fotos sintéticas (borrosas, giradas y con ruido): 4 de 4 datos
    correctos en ~2 s.
- **Pendiente:** probar con etiquetas reales ecuatorianas en el Xiaomi. Foto del plato: decidir (requiere IA de
  visión con costo).

### 21:20 · v2.20.0 — Perfil parte 2: últimas 12 semanas, análisis de video y seguidores
- **Pidió:** hacer la parte 2 del Perfil (estaba aprobada en la hoja de ruta).
- **Hecho** (`js/perfil.js`, `index.html`, `style.css`):
  - **Cabecera:** seguidores · siguiendo · publicados de la Comunidad.
    - Se leen de `/api/comunidad/u/<alias>`, solo con sesión y perfil público.
    - Se recuerdan en `af_pf_social` para verlos sin internet.
    - Al tocarlos se abre el perfil público (`comunidad.verPerfil`, nuevo export).
  - **Últimas 12 semanas:** gráfica con botones Duración (h; máx. 4 h por entreno si se olvidó terminar), Volumen (t),
    Series y ⚡ Velocidad (promedio de la mejor rep de las series con video, en línea). Recuerda la elegida en
    `af_pf_sem`.
  - **⚡ Análisis de video:**
    - totales: series medidas, últimos 30 días y m/s promedio con cambio % frente a los 30 días anteriores;
    - los 5 ejercicios más analizados, cada uno con minigráfica de su velocidad y la comparación **con la misma
      carga** (la que más usa): ▲/▼ % entre su primera y su última serie con ese peso;
    - al tocar un ejercicio se abre su última serie.
  - Nuevos deps de perfil en `app.js`: `abrirSerie`, `alias`, `verPerfil`.
- **Probado:** en Chromium a 412 px con 30 entrenos y 25 series de prueba; sin errores.

### 16:29 · Muñecos: zancadas reales, cambio de pierna y series cortas (sin cambio de versión)
- **Pidió:** volver a hacer los muñecos para seguir refinando el analizador; y qué sigue en la hoja de ruta.
- **Hecho** (`pruebas/munecos/munecos.mjs`): 3 variantes basadas en los fallos del banco real.
  - Zancada alternada con paso adelante y regreso (`zancada@alterna`).
  - Zancadas caminando (avanzan 0,6 m por rep y la cámara las sigue).
  - Búlgara con cambio de pierna a mitad del video (`bulgara_mancuernas@2piernas`; el banco tiene uno de 9+9).
  - Escena nueva «pocas reps» (2 reps con acomodarse antes y después).
  - El guion pasa a cada muñeco la rep en curso (`k`), su avance (`u`) y las reps hechas.
- **Resultado:** 3275/3465 tomas exactas (94,5 %). De los 190 errores, 127 son de zoom/caminar con el celular.
- **Probado y descartado** (no mejoraron o empeoraron muñecos/banco):
  - no dejar que los ángulos quiten la mitad de las reps;
  - recortar la 1.ª rep larga después de caminar;
  - aviso de «cámara se acercó/alejó»: en el banco real el tamaño cambia hasta 2× por la postura (sentadillas),
    así que daría falsos avisos.
- **Conclusión:** el código actual ya está en su límite con muñecos. Lo que falta se gana con videos reales nuevos
  (zancadas, búlgaras con 2 piernas, series de 1-2 reps) y con los reportes de «Corregir conteo».
- Mínimo de muñecos en `verificar.sh`: 3270. Banco real: 40/59.

## 2026-10-29

### 19:28 · v2.19.0 — Base de alimentos de la comunidad por código de barras
- **Pidió:** qué hacer cuando el código de barras no encuentra el alimento; que haya una base nacional de códigos.
  Luego: foto del plato para calcular calorías.
- **Investigado:** no hay una base pública y gratuita de códigos de Ecuador con datos nutricionales.
  - GS1 Ecuador registra los códigos, pero sin tabla nutricional y solo para sus socios.
  - Open Food Facts tiene pocos productos ecuatorianos.
  - USDA FoodData Central (dominio público) es de productos de EE. UU. y pide clave.
  - Solución: base propia que crece con los usuarios.
- **Hecho:**
  - Tabla `alimentos` en D1 (`sql/esquema.sql`).
  - Endpoints:
    - `GET /api/alimentos/:codigo` y `GET /api/alimentos?q=` (públicos);
    - `POST /api/alimentos` (con sesión; valida que las kcal cuadren con los macros; 50 por día; no se pisa el de
      otra persona);
    - `POST /api/alimentos/:codigo/reportar` (3 reportes = oculto);
    - moderación: ver, ocultar o borrar alimentos reportados.
  - Al borrar una cuenta, sus productos quedan sin autor.
  - **App** (`js/nutricion.js`):
    - el escaneo busca en este orden: mis alimentos (ahora también por código, antes no) → comunidad FuerzaPro →
      Open Food Facts → crear con la etiqueta;
    - el formulario tiene campo de marca y «Compartir con la comunidad» (marcado si hay sesión);
    - «Buscar en internet» muestra primero la comunidad;
    - botón «⚠️ ¿Datos incorrectos?».
  - Pruebas: `pruebas/servidor/alimentos_test.mjs` (21 OK). UI probada en Chromium a 412 px.
- **D1:** el filtro de seguridad no dejó crear la tabla desde aquí; Luis corrió el SQL
  en el panel de Cloudflare (19:31). Publicado y verificado: /api/alimentos responde en producción.
- **Pendientes:** foto de la etiqueta (OCR) para llenar el formulario solo; foto del
  plato (necesita una IA de visión con costo por uso: decidir).

### 16:40 · v2.18.1 — Muñecos: 30 ejercicios y menos errores
- **Pidió:** agregar las familias que faltaban y seguir bajando el error lo más posible. Después: nutrición (alimentos
  que el código de barras no encuentra, base nacional de códigos) y foto del plato para calorías.
- **Hecho (muñecos):**
  - 15 ejercicios nuevos en `pruebas/munecos/munecos.mjs`: zancada, búlgara, prensa 45°, curl femoral sentado, remo en
    polea, face pull, cruce de poleas, cargada, push press, abdominales, elevación de piernas colgado, pantorrilla de
    pie, encogimientos, fondos y remo con mancuerna;
  - total: 30 ejercicios × 84 tomas = 2520;
  - cada toma tiene su propia semilla fija (se puede repetir una sola para revisarla).
- **Resultado:** de 2310/2520 a 2395/2520 (91,7 % → 95,0 %); las tomas con error bajaron de 210 a 125. Banco real
  sin cambios: 40/59. Mínimo en `verificar.sh`: 2390.
- **Arreglos en `js/fisica.js`:**
  - **Primera rep después de acomodarse:** «sacar la barra» se mide con el tiempo de subida desde el 10 % del
    recorrido (`ts10`). Antes el temblor en reposo alargaba esa rep y se borraba.
  - **Caminar hacia la cámara al inicio o al final:**
    - si la persona se ve >35 % más grande o más chica, ese tramo se congela (`congelarAcercamiento`, no en alternos);
    - en sentadilla/peso muerto, la altura que sigue subiendo al final se corta;
    - una subida que sigue de largo (la última rep unida con caminar) se corta al nivel de los demás topes.
- **Arreglos en `js/ejercicios.js`:**
  - pantorrilla (de pie, Smith, unilateral): ahora sigue tobillos respecto a las puntas de los pies (`ancla: 'puntas'`).
    Antes seguía los hombros sin ancla, y con la cámara en mano no contaba;
  - en los muñecos de pantorrilla pasó de 41 a 76 de 84 tomas exactas.
- **Probado y descartado:**
  - escala más libre (±40 % / ±70 %) y corrección lenta de zoom: mejoran los muñecos, pero bajan el banco real
    (40 → 36–38);
  - ventana para el fondo de cada rep: empeoró todo.
- **Pendientes (límites conocidos):**
  - zoom fuerte / caminar con el celular a mitad de la serie (~80 de los 125 errores);
  - face pull y curl femoral filmados de frente (el movimiento va hacia la cámara);
  - remo con mancuerna con el brazo que trabaja del lado lejano (tapado);
  - encogimientos (recorrido de 7 cm).
- **Siguiente:** nutrición.

### 15:32 · v2.18.0 — Muñecos 3D desde todos los ángulos y con cámara en movimiento
- **Preguntó:** dónde quedan las series analizadas y si Claude puede revisar los videos en la nube.
  - **Respuesta:** en Cloudflare D1 solo se guardan los resultados (números), no los videos.
  - Los reportes de «Corregir conteo» sí traen el esqueleto: con eso Claude puede reproducir y arreglar errores.
- **Pidió:** seguir afinando el analizador de cada ejercicio con muñecos, desde todos los ángulos posibles y con
  movimiento de cámara.
- **Hecho:** `pruebas/munecos/munecos.mjs` (en `verificar.sh`; mínimo 1220 tomas):
  - 15 ejercicios en 3D: sentadilla, peso muerto, rumano, curl, martillo, tríceps polea, press militar, laterales,
    remo, banca, jalón, hip thrust, dominadas, flexiones y extensión de cuádriceps;
  - 7 ángulos de cámara: lateral, 60°, 45°, 20°, frente, diagonal de atrás y lado contrario;
  - 3 alturas de cámara;
  - 4 movimientos de cámara: fija, en mano, zoom/caminar y paneo;
  - 3 escenas: limpia, ritmo irregular (fatiga, pausas, profundidad variable) y acomodarse (caminar, movimientos
    chicos y alejarse al final);
  - la mano o pierna del lado lejano sale tapada (poca visibilidad y más ruido), como en los videos reales.
- **Resultado:** de 1197/1260 a 1225/1260 tomas exactas; las tomas con error bajaron de 63 a 35. El banco real pasa
  de 38 a 40/59.
- **Arreglos:**
  - **Contador por ángulos** (`js/conteo.js`, `js/fisica.js`) — ya no reemplaza al principal cuando:
    - el ángulo casi no cambia en la imagen (menos de 40°);
    - cuenta menos de 2 reps;
    - le quitaría reps a un conteo con reps parejas.
  - **Hip thrust / puente:** cuenta con el ángulo de cadera, no con el de rodilla.
  - **Filtro de «preparación»:** si el torso se ve muy corto (de frente o acostado hacia la cámara), no se compara
    su ángulo ni su largo, que cambian con cualquier movimiento de cámara.
  - **Sentadilla y peso muerto** (detector de cuerpo completo): caminar = pies que se mueven rápido. Un paneo lento
    o el temblor ya no cortan la serie.
  - **Dominadas, chin-up y asistidas:** se miden respecto a las manos (la barra no se mueve), no a la imagen. Así el
    temblor de la cámara no cambia el conteo.
- **Probado y descartado:** calcular la escala con la pierna cercana cuando la lejana no se ve. Mejoraba los
  muñecos con zoom (+7), pero empeoraba un video real (press francés 9→10).
- **Pendientes:**
  - zoom fuerte / caminar con el celular (la escala no sigue el zoom si el lado lejano no se ve);
  - acomodarse antes de la 1.ª rep (a veces se pierde la 1.ª);
  - siguientes familias: zancadas, prensa, polea, olímpicos, core.

### 15:09 · v2.17.0 — Boxeo calibrado con video real, PDF de cardio/boxeo y curl alterno por codos
- **Pidió:** el boxeo no contó todos los golpes y contó a destiempo; reporte PDF de la serie analizada; usar
  «muñecos» (esqueletos sintéticos) para arreglar el curl alterno; explicar la idea de imágenes en Comunidad.
- **Hecho:**
  - **Boxeo** (`js/actividad.js`), calibrado con su video (golpes marcados a mano cuadro por cuadro):
    - antes: 15 golpes, 8 de 20 bien y 6 falsos (3 al caminar hacia la cámara con los brazos colgando);
    - ahora: 20 golpes, 20 de 21 bien, 0 al caminar;
    - solo usa los puntos de la mano que la IA ve bien (la mano lejana suele quedar tapada);
    - un golpe cuenta solo con la muñeca a la altura del torso (brazo colgando no cuenta);
    - el largo del brazo se mide con la mano arriba; umbrales más finos (zigzag 0,10, pico 0,62);
    - el primer golpe del video ya cuenta;
    - guardia baja: solo con manos visibles y el brazo recogido (antes 82 % por la mano tapada; ahora 20 %).
  - **PDF de cardio/boxeo/HIIT:**
    - botón «📄 Informe PDF» en el resultado (`crearPDFActividad` en `js/pdf.js`);
    - contenido: datos clave, cuadro del video, técnica, gráfica de ritmo y tabla de cada golpe/paso (tiempo, mano, tipo).
  - **Curl alterno** (`contarAlterno` en `js/conteo.js` y `analizarAlterno` en `js/fisica.js`):
    - cada brazo se cuenta por su ángulo de codo, solo con cuadros donde la IA ve ese brazo;
    - si la IA pierde el brazo >0,4 s, no se unen los tramos;
    - una rep del codo debe coincidir con una subida real de la mano;
    - si la IA casi no ve un brazo, se cuenta como antes.
  - **Pruebas nuevas** (en `verificar.sh`):
    - `pruebas/alterno/sinteticos.mjs`: 4 muñecos (limpio, cámara en mano, pausas largas, mano tapada); todos OK;
    - `pruebas/actividad/boxeo_real.mjs`: con los puntos del esqueleto de su video, sin imagen.
    - Antes el curl alterno real del banco daba 12 (real 6) y ahora da 6; el banco pasa de 37 a 38/59.
- **Explicado:** imágenes en Comunidad (guardarlas en el servidor tiene costo; decide Luis).
- **Pendientes:**
  - más videos reales de boxeo (de frente, con las dos manos visibles) y de otros cardios;
  - botón para bajar los reportes de fallos de D1 al banco.

### 16:05 · v2.16.0 — Pendientes de cardio: nube, Entrenar y modo en vivo
- **Pidió:** hacer todos los pendientes mientras graba videos de boxeo.
- **Hecho:**
  - **Nube:** los análisis de cardio, boxeo y HIIT se guardan en el almacén de informes (`actividad: true`). Así se
    sincronizan con la nube y entran al respaldo sin cambiar el servidor. Los de la v2.15.0 (`af_actividades`) se
    mudan solos una vez. El historial «Cardio y boxeo» los lee de ahí. Los videos siguen solo en el teléfono.
  - **Entrenar:**
    - las filas de cardio analizables tienen botón 🎥, que abre Analizar con el aviso de la serie;
    - el resultado queda pegado a la fila («⚡ 172 pasos/min · 344 pasos · ver análisis») y llena los minutos con la
      duración del clip si estaban vacíos;
    - «Volver» regresa al entrenamiento y el detalle del entrenamiento muestra el enlace ⚡.
  - **Modo en vivo para cardio:**
    - muestra el total (pasos, golpes, saltos…), el ritmo por minuto y el tiempo; cada 30 s dice el ritmo en voz alta;
    - sin aviso de pérdida de velocidad. Al terminar se analiza el video completo como siempre.
  - Arreglo: si no hay movimientos, el ritmo se muestra «--» en vez de 0.
  - Prueba: `pruebas/actividad/act2_e2e.js` en Chromium con la IA real y cámara simulada (todo OK).
- **Revisión de reportes de fallos (D1):** hay 1, de press de banca (v2.6.1, la app contó 12 y eran 10; comentario:
  «me contó mientras me acomodaba en la máquina»). Ese caso es justo el que corrigió el filtro de preparación de la
  v2.6.2. Traer la pose (165 KB) por Composio se corta en el camino; hace falta una herramienta de descarga directa
  (por ejemplo, una ruta de administrador `/api/mod/fallos/:id` que la app ya tiene, usada desde el panel de
  Moderación con un botón «Descargar para el banco»).
- **Pendiente:**
  - Videos reales de boxeo (Luis los está grabando) para calibrar el detector de golpes.
  - Pendientes anteriores: conteo propio para los ejercicios alternos, llevar los reportes de fallos de D1 al banco
    e imagen de la tarjeta en la Comunidad.


### 15:40 · v2.15.0 — Análisis por video de cardio, boxeo y HIIT
- **Pidió:** usar el analizador en cardio (correr, bici, etc.), boxeo y expandirlo («hazlo todo»).
- **Hecho:**
  - Nuevo `js/actividad.js`; se elige en Analizar como cualquier ejercicio.
  - **Carrera y caminata** (cinta, correr, intervalos, caminar, cinta inclinada, senderismo):
    - cadencia (pasos/min), pasos, rebote vertical (cm), pie al pisar (cm delante de la cadera), inclinación del
      tronco y asimetría entre piernas;
    - alertas: cadencia < 155, rebote > 10 cm, sobrezancada > 35 cm, tronco > 20° o hacia atrás.
  - **Bici** (estática, spinning, exterior, de aire): RPM y ángulo de rodilla abajo (sillín: ideal 140-150°; < 135
    bajo, > 155 alto). También cierre de cadera arriba y alerta de cadencia < 60.
  - **Remo ergómetro:**
    - remadas/min y relación recuperación : empuje (ideal 2 : 1);
    - codo al 80 % del empuje de piernas (secuencia piernas → espalda → brazos) e inclinación al final (10-30°).
  - **Ski erg, elíptica y escaladora:** ritmo y postura del tronco.
  - **Saltar la cuerda:** saltos, saltos/min y altura del salto (alerta > 8 cm).
  - **Boxeo (saco):**
    - golpes por mano, golpes/min, velocidad de la mano (m/s, aprox.) y tipos (recto / gancho / uppercut, aprox.);
    - % de tiempo con la guardia baja; alertas de guardia, de usar una sola mano y de grabar a menos de 60 fps.
  - **HIIT:**
    - nuevos ejercicios burpees, jumping jacks y escaladores (mountain climbers); biblioteca: 198;
    - cuentan reps y ritmo, junto con cuerdas de batalla y HIIT genérico.
  - Video con telemetría propio (esqueleto, contador, ritmo en vivo, gráfica, destello en cada golpe y alertas).
  - Vista de resultados `v-actividad` y pestaña **«Cardio y boxeo»** en Perfil → Análisis de video.
  - Se guarda en `localStorage af_actividades`: no se sincroniza con la nube todavía.
  - En Analizar se ocultan los campos de peso y el modo en vivo para estas actividades, y se muestra un consejo de
    cómo grabar cada una.
- **Pruebas:**
  - `pruebas/actividad/sinteticos.mjs`: esqueletos sintéticos con valores conocidos. Los 6 casos dan lo esperado:
    170 pasos/min, rebote de 8 cm, tronco de 8°, 90 RPM, rodilla, 24 remadas/min con relación 1,9 : 1,
    120 saltos/min de 3,8 cm, 28/30 golpes rectos y 15 burpees/min.
  - `pruebas/actividad/act_e2e.js`: cadena completa en Chromium con la IA real (analizar → video → resultado →
    historial).
  - **Falta validar con videos reales** de cada actividad: 2-3 clips de 20-60 s de lado.
- **Pendiente:**
  - Videos reales para calibrar umbrales.
  - Sincronizar `af_actividades` con la nube.
  - Botón 🎥 en las filas de cardio de Entrenar para analizar desde ahí.
  - Modo en vivo para cardio.


### 15:10 · v2.14.0 — El video se corrige al corregir el conteo
- **Pidió:**
  - Que al corregir el conteo también se corrija el video del analizador.
  - Preguntó cómo llegan las actualizaciones si la app está en Play Store.
- **Hecho:**
  - Al guardar la corrección se vuelve a calcular la serie con los puntos guardados y se **rehace el video**
    (esqueleto, gráficas y contador «Reps») con las reps corregidas.
  - Si el video original sigue en memoria (se analizó en esta sesión; se recuerdan los últimos 5), lo hace solo.
  - Si no, aparece el botón **«🎬 Actualizar el video con el conteo corregido»**, que pide elegir el video original y
    avisa si la duración no coincide.
  - Si corriges a **más** reps de las detectadas, el contador del video muestra tu total al final de la serie.
  - Nuevas funciones en `js/app.js`: `crearVideoSerie`, `rehacerVideo` y `archivosSesion`; opción `repsTotal` en
    `js/render.js`.
  - Prueba completa en Chromium con la IA real (sentadilla de 5 reps → corregida a 4 → el video se rehízo y muestra
    «Reps: 4»).
- **Respuesta a Luis:** con la app en Play Store empaquetada como TWA, los cambios de la web le llegan a todos solos.
  Solo hay que subir una versión nueva a Play cuando cambia el "envoltorio" Android (nombre, ícono, permisos, nivel
  de API que exige Google cada año).


### 14:40 · v2.13.0 — Segundo contador de reps por ángulos (todos los ejercicios)
- **Pidió:** aplicar todas las mejoras al analizador, que funcionen con todo tipo de ejercicio y sin depender de muchos videos.
- **Hecho:**
  - Nuevo `js/conteo.js`. Cuenta las reps con el ángulo de la articulación que mueve cada ejercicio (codo, hombro,
    cadera, rodilla, tobillo), con la distancia entre manos (aperturas, pec deck, pájaro), con la distancia entre
    rodillas (abductores) o con la altura de los hombros (encogimientos). Asigna la señal automáticamente a los 169
    ejercicios de fuerza y a los creados por el usuario.
  - Cuenta con % del recorrido e histéresis (30 %/70 %) y con un segundo zigzag sobre la misma señal.
  - Usa los puntos crudos de la IA (sin interpolar). Así se validó, e interpolando la mejora desaparecía.
  - **Regla:** si el contador principal y el de ángulos no coinciden, gana el de ángulos solo cuando sus dos
    conteos coinciden entre sí y sus reps son regulares (variación de duración < 55 %).
  - **Validación** (banco de 59 videos, sin videos nuevos):
    - **29 → 37 exactos**; error total 103 → 84 reps. Mejoran 11 videos y empeoran 2 (un jalón de 8 → 7 y un
      rack pull de 6 → 2).
    - Validación cruzada (40 repeticiones de 5 partes): ~33 de 59 con videos que la regla no vio.
  - **Robustez:** variaciones sintéticas de los mismos videos (cámara girada 8°, 60 % más lejos, temblor de 4 px,
    paneo, video 25 % más rápido o 20 % más lento). El contador nuevo gana en todas (34-37/59 contra 22-29/59) y casi
    no le afecta la velocidad del video.
  - El modo en vivo y los ejercicios alternos (curl alterno) siguen con el contador principal.
  - `res.conteo` indica qué contador se usó.
  - Herramientas en `pruebas/banco/`: `tabla_app.mjs`, `cv_app.py`, `robustez.mjs` y `analizar.mjs`, que ahora
    pasa los puntos crudos.
- **Pendiente:**
  - Señal propia para los alternos.
  - Llevar los reportes de fallos de D1 al banco (ya traen los puntos y la versión).
  - Probar con el lote nuevo de videos de Luis cuando lo tenga.
  - Mejorar los 22 videos que siguen fallando: extensión de cuádriceps, búlgaras, zancada, remo en máquina,
    press con mancuernas y aperturas.


### 13:20 · Análisis: cómo mejorar el analizador sin depender de muchos videos de Luis
- **Pidió:** que el analizador falle menos sin tener que grabar tantos videos. Mandó capturas de un reel de
  @juvebobadillo3 que cuenta perfecto el cierre de manerales en una pec deck.
- **Por qué el del reel no falla:** mide **un solo ejercicio** en **una sola máquina**, con cámara fija de frente.
  Su señal es la distancia entre las manos convertida a **% del recorrido** (0 % abierto, 100 % cerrado) y cuenta
  una rep cuando pasa el umbral de cierre y vuelve a abrir (histéresis). Nuestra app intenta 169 ejercicios, con
  cámara en mano y desde cualquier ángulo.
- **Prueba hecha** (`pruebas/banco/angulos.mjs`, sobre el banco de 59 videos ya etiquetados, sin videos nuevos):
  contar con **ángulos de las articulaciones** (codo, rodilla, cadera…) y con distancias medidas en "torsos". Estas
  señales no cambian si la cámara se mueve o se acerca. Se usa % del recorrido y umbrales 30 %/70 %.
  - Con la señal elegida según el ejercicio: **27/59** exactos. El analizador actual saca **29/59**.
  - Cuando los dos métodos dan el mismo número (21 videos), aciertan 16 (76 %).
  - Si en cada video se eligiera bien entre los dos métodos, el techo sería **41/59**.
  - Los métodos se complementan: el de ángulos acierta donde el actual falla (curl martillo, jalón, press de hombro,
    pájaro, sentadillas de 1-3 reps) y viceversa (press francés, tríceps, rack pull).
  - Fallas del método de ángulos: cuenta doble cuando el recorrido es corto y la señal tiene ruido (press francés
    18 en vez de 9). Un intento de fusionar reps más juntas que medio período empeoró (24/59); queda descartado.
- **Pendiente (propuesto a Luis):**
  1. Combinar los dos métodos con una regla de confianza y validarla con validación cruzada para no
     "aprenderse" el banco.
  2. Señal propia por ejercicio para máquinas como la pec deck y las aperturas (distancia entre manos en % del recorrido).
  3. Probar la robustez con variaciones sintéticas de los videos que ya tenemos (rotar, escalar, agregar ruido,
     acelerar).
  4. Usar los reportes de fallos de los usuarios como banco que crece solo.
  5. Opcional: bases de datos públicas de conteo de repeticiones para investigación (RepCount, Countix), si la red
     lo permite y Luis está de acuerdo.

### 13:16 · Diario
- **Pidió:** escribir todo lo que se hace en un documento tipo diario y leerlo antes de cada actividad.
- **Hecho:** se creó este `docs/DIARIO.md` y se agregó la regla en `CLAUDE.md`.

### 12:07 · v2.12.0 — Editar hora y duración, ventana «Guardar entrenamiento»
- **Pidió:** poder editar la hora y la fecha durante y después del entreno; al terminar, poner foto, nota, etc. (como Hevy).
- **Hecho:**
  - Al tocar ⏱ se pueden cambiar la duración o la hora de inicio.
  - Al terminar aparece la ventana con título, «¿cómo te fue?», foto (reducida a 1080 px), fecha y duración.
    Cancelar vuelve al entreno.
  - Botón ✏️ Editar en el detalle. La foto se ve en el detalle y en la lista.
  - El reloj muestra horas (1:15:00).
- **No incluido:** gimnasio, visibilidad, Health Connect (este último requiere la app de Play Store).

### 11:52 · v2.11.0 — Cardio
- **Pidió:** registro de cardio con todo tipo de cardio en la biblioteca.
- **Hecho:**
  - 26 ejercicios de cardio; la biblioteca queda en 195.
  - Se registran km y minutos, con ritmo, km/h, /500 m o /100 m según el ejercicio.
  - Ficha propia por ejercicio de cardio.
  - Importa distancia y tiempo desde Hevy y Strong.
  - Pestaña Running en Mis marcas.
  - El cardio no aparece en Analizar.
- **Para Luis:** volver a importar el CSV de Hevy agrega 5 sesiones de cardio antiguas (sin duplicar).

### 11:45 · v2.10.0 — Mis marcas
- **Pidió:** que la tarjeta de powerlifting sirva para cualquier persona, con pestañas por disciplina.
- **Hecho:** pestañas Récords (por defecto), Powerlifting, Culturismo y CrossFit.

### 11:40 · v2.9.0 — Estadísticas por período
- **Hecho:**
  - Períodos de 7 días, 1 mes, 3 meses y 1 año.
  - Tocar un músculo del dibujo o un grupo abre sus ejercicios. El toque tolera bordes.

### 11:27 · v2.8.1
- **Hecho:** el calendario de constancia va primero en Entrenar; tocar el logo lleva a Entrenar.

### 11:18 · v2.8.0 — Reorganización Entrenar / Perfil
- **Hecho:**
  - Entrenar queda con lo de hoy y el calendario.
  - Perfil queda con Powerlifting, Estadísticas (cuerpo de la semana), Ejercicios, Medidas, Análisis de video y
    ⚙️ Ajustes (cuenta, importar, respaldo).

### 10:32 · Documentación para no perder memoria
- **Hecho:** `CLAUDE.md` en el repo (instrucciones que Claude lee al abrir el repo) y `docs/PROYECTO_CLAUDE.md` (documento
  maestro). `banco_fuerzapro.zip` entregado a Luis para que lo guarde.
- **Decisión de Luis:** seguir trabajando en estos chats con espacio de trabajo (no hace falta un Proyecto de claude.ai).

### 10:23 · v2.7.1 — Botón Atrás, calendario mensual, ejercicios compactos
- **Hecho:**
  - Botón ‹ en todas las ventanas y gesto Atrás de Android.
  - Calendario mensual de constancia.
  - Lista de ejercicios con ventana flotante.
- **Revisión de los cambios de Gemini (v2.7.0):**
  - El reemplazo de ejercicio ya no arrastra pesos.
  - La pregunta de la rutina ya no se cuelga.
  - Se corrigió «sesiónes».

## 2026-10-27
- **22:01 · v2.7.0 (Gemini):** reemplazar ejercicio, menú ⋯, actualizar rutina al terminar, músculos en la ficha.
- **21:35 · Traspaso:** `docs/HANDOFF.md`, `pruebas/verificar.sh` y Actions que verifica antes de publicar.
- **12:37 · v2.6.2:** reintentos cuando la IA no ve a la persona; filtro de preparación en press, remo y curl.
- **00:08 · v2.6.1:** tarjeta de músculos anatómica.

## Antes (resumen)
El historial completo, de la v1.0 a la v2.6.0, está en `docs/PROYECTO_CLAUDE.md` (sección "Historial de versiones").
