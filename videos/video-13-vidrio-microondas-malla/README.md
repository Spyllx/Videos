# Video 13 — ¿Por qué la puerta de tu microondas tiene esa rejilla llena de huecos? *(Plantilla estándar v3 · 3D Three.js + Loop + Ping Sutil)*

Short vertical (`9:16`, `1080×1920`, `30 fps`) de **Aprende Rápido** aprobado como **plantilla canónica v3** para todos los siguientes videos del canal:

1. **Modelos 3D PBR reales (Three.js r170 MIT offline, \$0/mes):**
   - Motor local en [`scripts/vendor/three.module.min.js`](../../scripts/vendor/three.module.min.js) servido en `/vendor/` por `render_video.py` (WebGL2 ANGLE/SwiftShader, 100% compatible con GitHub Actions).
   - Microondas 3D con plato giratorio, sopa emisiva, vapor, magnetrón de cobre en rayos X, puerta en sándwich explodable de 3 capas con huecos reales, placa macro 5×5 con calibrador `Ø ≈ 1.0 mm` y demostración 3D de la Jaula de Faraday (`luz` vs `12.2 cm`).
   - Iluminación de estudio de 4 puntos, `ACESFilmicToneMapping` y HUD minimalista flotante.
2. **Ritmo rápido de apertura (`0–4 s`):**
   - 4 cortes visuales rápidos (`0.00`, `0.92`, `1.88`, `2.84 s`) con destello sutil y SFX de corte: héroe 3D → macro 3D → rayos X 3D → lock-on de alerta.
3. **Sonido de notificación sutil (LATAM #1, cero copyright):**
   - Benchmark 2026 (Counterpoint / Omdia Q2 2026): **Android (~84%)** y **Samsung Galaxy (#1 con 38%–39% en Latinoamérica)**, tono estándar de fábrica en One UI **`Spaceline` / `Brightline`**.
   - [`scripts/sfx_retention.py`](../../scripts/sfx_retention.py) sintetiza un timbre cristalino ascendente original (`A5 → E6`, `320 Hz–7.8 kHz`) en `out/stem_pings.wav`:
     - Ping #1 al inicio (`0.20 s`, **`-17.5 dB`**)
     - Ping #2 en el giro central (`s4_start + 0.22 s`, **`-19.5 dB`**)
4. **CTA de compartir con un amigo + seguir y loop continuo:**
   - Final hablado: *"Envíaselo a ese amigo que pega la cara al vidrio, síguenos… y así ya sabes…"* → Inicio: *"Por qué la puerta de tu microondas tiene esa rejilla llena de huecos."*
   - Píldora visual **`🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO`** y crossfade visual al Frame `0` vía `canvas#loop-anchor` en los últimos `~0.7 s`.

## Audio
- Motor: **Kokoro-82M v1.0 ONNX** (`Apache-2.0`, \$0/mes) vía `scripts/kokoro_tts.py`
- Voz: **`femenina_humana`** (`es-419`, speed `1.02`, masterización `-14 LUFS`)

## Fuentes técnicas
- FDA 21 CFR 1030.10 & IEEE C95.1 — Microwave Oven Leakage Safety Standard (`< 5 mW/cm²`)
- David M. Pozar — *Microwave Engineering* (`2.45 GHz`, `λ ≈ 12.24 cm`)
- IEC 60335-2-25 — Safety Requirements for Microwave Ovens (Door Attenuation & Shielding)

## Auditoría narrativa y estado
- Arquitectura: **A-loop 3D** (misterio de detalle raro + 4 cortes iniciales + bucle infinito).
- Respaldo privado en Google Drive: `Aprende Rápido / video-13-vidrio-microondas-malla/`.
- Estado: **Aprobado como estándar v3 3D y encolado en `PUBLISH_QUEUE.json`**.
