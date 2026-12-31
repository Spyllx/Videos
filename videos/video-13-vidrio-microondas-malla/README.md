# Video 13 — ¿Por qué la puerta de tu microondas tiene esa rejilla llena de huecos? *(Prueba de Loop + Ping Sutil)*

Short vertical experimental (`9:16`, `1080×1920`, `30 fps`) de **Aprende Rápido** diseñado para validar 3 mejoras de retención y viralidad antes de aplicarlas al flujo automático:

1. **Sonido de notificación sutil (LATAM #1):**
   - Benchmark 2026 (Counterpoint / Omdia Q2 2026): **Android (~84%)** y **Samsung Galaxy (#1 con 38%–39% de cuota en Latinoamérica)**, cuyo tono estándar de fábrica en One UI es **`Spaceline` / `Brightline`**.
   - Para proteger la monetización (**cero riesgo de copyright**), el módulo [`scripts/sfx_retention.py`](../../scripts/sfx_retention.py) sintetiza por código un timbre cristalino ascendente original (`A5 → E6`, filtrado `320 Hz–7.8 kHz`), mezclado en un 4.º stem (`out/stem_pings.wav`):
     - Ping #1 al inicio (`0.20 s`, **`-17.5 dB`**)
     - Ping #2 en el giro central (`s4_start + 0.22 s`, **`-19.5 dB`**)
2. **CTA de compartir con un amigo + seguir:**
   - Micro-CTA hablado en el cierre + píldora visual **`🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO`**.
3. **Loop gramatical + visual continuo:**
   - Final: *"Envíaselo a ese amigo que pega la cara al vidrio, síguenos… y así ya sabes…"*
   - Inicio: *"Por qué la puerta de tu microondas tiene esa rejilla llena de huecos."*
   - En los últimos `0.70 s`, `web/main.js` hace un crossfade limpio de vuelta al estado exacto del Frame `0` (`s1`).

## Audio
- Motor: **Kokoro-82M v1.0 ONNX** (`Apache-2.0`, \$0/mes) vía `scripts/kokoro_tts.py`
- Voz: **`femenina_humana`** (`es-419`, speed `1.02`, masterización `-14 LUFS`)

## Fuentes técnicas
- FDA 21 CFR 1030.10 & IEEE C95.1 — Microwave Oven Leakage Safety Standard (`< 5 mW/cm²`)
- David M. Pozar — *Microwave Engineering* (`2.45 GHz`, `λ ≈ 12.24 cm`)
- IEC 60335-2-25 — Safety Requirements for Microwave Ovens (Door Attenuation & Shielding)

## Auditoría narrativa
- Arquitectura: **A-loop** (misterio de detalle raro + bucle infinito).
- Los tiempos reales medidos tras Kokoro quedan registrados en `web/timeline.json` (`audit`).
- Estado: **Prueba privada pendiente de aprobación** (no agregado aún a `PUBLISH_QUEUE.json`).
