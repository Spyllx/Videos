# Video 10 — ¿Por qué un código QR sigue funcionando aunque le falte un pedazo?

- **Arquitectura:** C — Micro-misterio exprés (~38–44 s)
- **Categoría:** Software y matemáticas
- **Portada:** `assets/codigo-qr-roto-short-cover.jpg` (1080×1920, 100 % español)
- **Salida local (no versionada):** `out/codigo-qr-roto-short.mp4`

## Auditoría narrativa

- **Prueba 1 (Primera frase):** *"Arráncale casi un tercio a un código QR… y tu celular todavía abre el enlace exacto."* — Contradicción visual inmediata en 0–3 s sin mencionar Reed-Solomon. ✅
- **Prueba 2 (Cronómetro de respuesta):** Pendiente de actualizar con tiempos reales de `web/timeline.json` (estimado ~76 % en `cue_04`).
- **Prueba 3 (Tramos muertos):** 4 escenas con giro nuevo cada 6–14 s (cero bloques planos ≥ 20 s). ✅

## Fuentes técnicas

- ISO/IEC 18004 — Information technology — QR Code bar code symbology specification
- Reed, I. S. & Solomon, G. (1960) — Polynomial Codes over Certain Finite Fields (SIAM Journal)
