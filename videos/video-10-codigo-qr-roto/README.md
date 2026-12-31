# Video 10 — ¿Por qué un código QR sigue funcionando aunque le falte un pedazo?

- **Arquitectura:** C — Micro-misterio exprés (~38–44 s)
- **Categoría:** Software y matemáticas
- **Portada:** `assets/codigo-qr-roto-short-cover.jpg` (1080×1920, 100 % español)
- **Salida local (no versionada):** `out/codigo-qr-roto-short.mp4`

## Auditoría narrativa

- **Duración real:** `44.900 s` (1347 frames @ 30 fps · ElevenLabs Laura `FGY2WhTYpPnrIDTdsKH5`)
- **Prueba 1 (Primera frase):** *"Arráncale casi un tercio a un código QR… y tu celular todavía abre el enlace exacto."* (`0.35–5.97 s`) — Contradicción visual inmediata sin mencionar Reed-Solomon. ✅
- **Prueba 2 (Cronómetro de respuesta):** `cue_04` (corrección Reed-Solomon) inicia en **`32.57 s / 44.90 s = 72.5 %`**; el golpe clave `t_treinta` (*"treinta por ciento"*) cae en **`35.17 s = 78.3 %`** y `t_reconstruye` en **`41.28 s = 91.9 %`** (dentro del tramo óptimo 78–93 %). ✅
- **Prueba 3 (Tramos muertos):** `cue_01` (`5.62 s`) → `cue_02` (`12.00 s`) → `cue_03` (`13.38 s`) → `cue_04` (`10.47 s` + hold `1.85 s`). Cero bloques planos ≥ 20 s. ✅

## Fuentes técnicas

- ISO/IEC 18004 — Information technology — QR Code bar code symbology specification
- Reed, I. S. & Solomon, G. (1960) — Polynomial Codes over Certain Finite Fields (SIAM Journal)
