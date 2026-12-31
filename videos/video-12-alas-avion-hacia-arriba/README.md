# Video 12 — ¿Por qué los aviones modernos doblan hacia arriba la punta de sus alas?

- **Arquitectura:** A — Misterio de detalle raro (~55–60 s)
- **Categoría:** Aviación y aerodinámica
- **Portada:** `assets/alas-avion-hacia-arriba-short-cover.jpg` (1080×1920, 100 % español)
- **Voz:** Kokoro-82M v1.0 ONNX (`Apache-2.0`, `femenina_humana`, `es-419`, `-14 LUFS`, \$0/mes)
- **Salida local / CI (no versionada):** `out/alas-avion-hacia-arriba-short.mp4`

## Guion (verbatim)

> "¿Por qué casi todos los aviones modernos doblan hacia arriba la punta de sus alas, aunque eso añada peso y frene el aire? No es estética ni un pararrayos para las nubes. De hecho, cada kilo extra en la punta cuesta miles de litros de combustible al año. El problema es invisible: abajo del ala hay alta presión y arriba baja presión. En el borde, el aire salta hacia arriba buscando equilibrio y arma un mini tornado llamado vórtice de punta de ala. Ese remolino jala el avión hacia atrás como un ancla. Alargar el ala lo evitaría… pero no cabría en las puertas del aeropuerto. ¿Cómo frenas un tornado sin ensanchar el ala? Con un winglet: una pared vertical en la punta. Bloquea la fuga de presión, encoge el tornado y devuelve empuje, ahorrando hasta cinco por ciento de combustible en cada vuelo. Suscríbete para ver más."

## Auditoría narrativa

- **Escritura al revés:** payoff primero (el *winglet* bloquea la fuga de presión, encoge el vórtice y ahorra hasta 5 % de combustible), gancho después (doblar la punta hacia arriba aunque añada peso y resistencia), cuerpo con stakes + presión diferencial + límite de puertas del aeropuerto.
- **Prueba 1 (Primera frase):** *"¿Por qué casi todos los aviones modernos doblan hacia arriba la punta de sus alas, aunque eso añada peso y frene el aire?"* — Pregunta abierta directa en 0–3 s sin mencionar *winglet* ni vórtice.
- **Prueba 2 (Cronómetro de respuesta):** la respuesta (`cue_05`, *winglet*) inicia en **≥ 75 %** de la duración real medida en `web/timeline.json` (auditada automáticamente por `generate_audio.py`).
- **Prueba 3 (Tramos muertos):** 6 bloques dinámicos (~8.3 s, ~9.0 s, ~13.0 s, ~10.5 s, ~10.9 s, ~1.5 s + hold `2.05 s`). Cero tramos planos ≥ 20 s.
- **CTA de suscripción:** únicamente en el cierre (`95–100 %`): micro-CTA hablado de 4 palabras (≤ 1.8 s) + píldora visual animada `🔔 SUSCRÍBETE · NUEVO MISTERIO CADA DÍA` durante el hold final + línea en `platforms.youtube.description`.

## Fuentes técnicas

- NASA Langley Research Center — Whitcomb, R. T. (1976), NASA TN D-8260: Wing-Tip Mounted Winglets
- Boeing Aero Magazine — Blended Winglets Performance Analysis (4–5% fuel burn reduction)
- ICAO Annex 14, Vol. I — Aerodrome Reference Code (Wingspan Gate Limits)

Metadatos validados en [`packaging.json`](packaging.json).
