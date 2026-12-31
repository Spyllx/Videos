# Video 9 — ¿Qué pasa si se rompe la manguera de freno de un tren de carga?

- **Arquitectura:** A — Misterio de detalle raro (~55–62 s)
- **Categoría:** Ingeniería ferroviaria
- **Portada:** `assets/frenos-tren-carga-short-cover.jpg` (1080×1920, 100 % español)
- **Salida local (no versionada):** `out/frenos-tren-carga-short.mp4`

## Auditoría narrativa

- **Duración real:** `57.967 s` (1739 frames @ 30 fps · ElevenLabs Laura `FGY2WhTYpPnrIDTdsKH5`)
- **Prueba 1 (Primera frase):** *"¿Qué pasa si se rompe la manguera de freno en un tren de carga a ochenta por hora?"* (`0.35–4.48 s`) — Pregunta abierta concreta en 0–3 s, sin revelar la válvula triple ni el depósito auxiliar. ✅
- **Prueba 2 (Cronómetro de respuesta):** `cue_05` (reveal del tanque secreto y válvula triple) inicia en **`43.68 s / 57.97 s = 75.4 %`** (`t_valvula = 47.65 s = 82.2 %`, `t_bloquea = 51.02 s = 88.0 %`). ✅
- **Prueba 3 (Tramos muertos):** `cue_01` (`4.13 s`) → `cue_02` (`12.04 s`) → `cue_03` (`13.03 s`) → `cue_04` (`12.44 s`) → `cue_05` (`9.39 s`) → `cue_06` (`2.68 s` + hold `1.85 s`). Cero bloques planos ≥ 20 s. ✅

## Fuentes técnicas

- Association of American Railroads — Air Brake Fundamentals (Westinghouse Fail-Safe System)
- 49 CFR Part 232 — Brake System Safety Standards for Freight and Other Non-Passenger Trains (FRA)
