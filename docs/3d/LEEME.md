# Ejercicios en 3D
- `mapa.txt`: ejercicio de FuerzaPro → movimiento 3D. `etiquetas.txt`: errores comunes en inglés | español.
- `generar.py`: crea `js/datos3d.js`. `traer.py`: descarga los archivos necesarios (van a la rama `datos-3d`, carpeta `v1/`).
- `src/`: visor de TalktoFit 3D Exercises (MIT) con un cambio: músculos secundarios en morado. Para compilarlo:
  `npm i three@0.182.0 esbuild && npx esbuild src/index.ts --bundle --format=esm --minify --target=es2020 --legal-comments=none --outfile=vendor/ejercicios3d/visor3d-1.js`
- Agregar un ejercicio: línea en `mapa.txt`, traducir etiquetas nuevas, `generar.py`, subir los archivos a `datos-3d` y publicar.
  No cambiar archivos ya publicados en `v1/` (los teléfonos los guardan): usar `v2/` y cambiar `BASE` en js/ejercicios3d.js.
- El visor también se guarda para siempre: si cambia, subir el número del nombre (`visor3d-2.js`) y ajustar js/ejercicios3d.js.
- Imágenes: junto a `data/` y el visor (como `visor3d.js`), `node imagenes.mjs` y `python3 comprimir.py` crean `data/img` (→ `v1/img`).
- Deportes (v2.81.0): `v1/img/dep-<id>.webp` (animación) y `dep-<id>-m.webp` (miniatura). Se dibujan con el visor de Booca All
  Sports (copia de su carpeta `app/` con los rojos de `js/figur.js` cambiados a naranja): `deportes.cjs` saca los cuadros,
  `deportes_mini.cjs` los de miniatura y `deportes.py` los une. Las rutas de esos guiones son temporales: ajústalas.
  Para otro deporte: agregarlo a `DEPORTES` (js/ejercicios3d.js), a pruebas/datos3d.mjs y subir sus dos archivos a `datos-3d`.
