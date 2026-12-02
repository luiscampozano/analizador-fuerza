# Banco de prueba del conteo de reps (guardado en el repo desde v2.77.1)

- `kp/`: puntos de MediaPipe Pose (modelo full, 30 Hz, lado mayor 640 px) de los 60 videos de Luis
  (Drive «VIDEOS ENTRENAMIENTO»), extraídos con `extraer.py`. Solo coordenadas: sin imágenes ni video.
- `etiquetas.json`: ejercicio, reps reales y kg de cada video (las anotó Luis en el artefacto «Banco de videos FuerzaPro»).
- `fallos/`: reportes de fallo del conteo que mandó Luis desde la app (mismo formato) y sus etiquetas.

Uso (desde `pruebas/banco`):
```
KP=datos/kp APP=../../js node analizar.mjs datos/etiquetas.json
KP=datos/fallos APP=../../js node analizar.mjs datos/fallos/etiquetas.json
```
Para comparar con el comportamiento anterior al lado visible: agregar `FLAGS=sinlado`.
Regla: ningún cambio de `js/fisica.js` se publica si baja el total de aciertos.

Línea base (2-dic-2026, poses rehechas): sin lado visible 27/59 y 4/9; con lado visible 28/59 y 5/9
(error total en reps: 110 en ambos casos).
