# Video 11 — ¿Por qué los puentes gigantes tienen huecos dentados en el asfalto?

- **Arquitectura:** B — Escalada *"Ahora sí aguanta… HASTA QUE…"* (~56–62 s)
- **Categoría:** Ingeniería civil
- **Portada:** `assets/juntas-expansion-puente-short-cover.jpg` (1080×1920, 100 % español)
- **Voz:** Kokoro-82M v1.0 ONNX (`Apache-2.0`, `femenina_humana`, `es-419`, `-14 LUFS`, \$0/mes)
- **Salida local / CI (no versionada):** `out/juntas-expansion-puente-short.mp4`

## Guion (verbatim)

> "Si construyes un puente de un kilómetro sin dejar ni un solo hueco en el asfalto, el primer verano fuerte lo parte por la mitad. Con cuarenta grados al sol, el acero y el concreto se expanden decenas de centímetros. Dejas una rendija abierta de veinte centímetros… Ahora sí aguanta… hasta que llegan los camiones. A cien por hora, esa zanja destroza llantas, suspensiones y el borde de concreto. Así que entrelazas dos rieles metálicos como un peine para sostener las ruedas: esa es la junta de dilatación en peine. Ahora sí aguanta… hasta que el invierno abre los dientes y la lluvia con sal baja directo a oxidar los pilares. Si el puente se mueve siempre, ¿cómo no arranca las columnas? Debajo del asfalto hay un canal de drenaje y bloques de neopreno con acero y teflón: apoyos elastoméricos. El puente nunca está clavado: patina sobre cojines para no autodestruirse. Suscríbete: otro misterio mañana."

## Auditoría narrativa

- **Escritura al revés:** payoff primero (apoyos elastoméricos deslizantes + drenaje oculto), gancho después (puente continuo que se parte en verano), escalada en el medio con *"Ahora sí aguanta… hasta que…"*.
- **Prueba 1 (Primera frase):** *"Si construyes un puente de un kilómetro sin dejar ni un solo hueco en el asfalto, el primer verano fuerte lo parte por la mitad."* — Abre el fallo físico inmediato en 0–3 s sin revelar la junta en peine ni los apoyos elastoméricos.
- **Prueba 2 (Cronómetro de respuesta):** la solución definitiva (`cue_05`, apoyos elastoméricos deslizantes) inicia en **≥ 75 %** de la duración real medida en `web/timeline.json` (auditada automáticamente por `generate_audio.py`).
- **Prueba 3 (Tramos muertos):** 6 bloques dinámicos (~8.4 s, ~10.6 s, ~12.0 s, ~10.6 s, ~10.7 s, ~1.5 s + hold `2.05 s`). Cero tramos planos ≥ 20 s.
- **CTA de suscripción:** únicamente en el cierre (`95–100 %`): micro-CTA hablado de 4 palabras (≤ 1.8 s) + píldora visual animada `🔔 SUSCRÍBETE · NUEVO MISTERIO CADA DÍA` durante el hold final + línea en `platforms.youtube.description`.

## Fuentes técnicas

- AASHTO LRFD Bridge Design Specifications — Section 14: Joints and Bearings
- FHWA — Bridge Preservation Guide: Expansion Joints & Thermal Movement
- ASTM D4014 — Standard Specification for Plain and Steel-Laminated Elastomeric Bearings for Bridges

Metadatos validados en [`packaging.json`](packaging.json).
