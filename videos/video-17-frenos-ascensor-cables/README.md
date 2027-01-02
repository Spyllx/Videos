# Video 17 — ¿Por qué un ascensor no se estrella aunque se corten todos sus cables? *(Estándar v3 · 3D Three.js + Loop + Ping Sutil)*

Short vertical (`9:16`, `1080×1920`, `30 fps`) de **Aprende Rápido** construido sobre la plantilla canónica **3D Three.js r170 PBR offline** ([`videos/video-13-vidrio-microondas-malla/`](../video-13-vidrio-microondas-malla/)).

## Especificaciones v3
1. **Modelos 3D PBR reales (`scripts/vendor/three.module.min.js`, MIT, \$0/mes):**
   - Cubo de ascensor en corte transversal con rieles guía verticales en T, muros de concreto cortados, cabina de vidrio y acero cepillado, y amortiguadores de resorte en el foso inferior.
   - Conmutación entre 1 cable único y 6 cables independientes de acero con chispas animadas de ruptura, limitador de velocidad centrífugo superior con contrapesos que se abren al `115%` y cable testigo delgado.
   - Palanca inferior y cuñas progresivas de acero endurecido (`paracaídas progresivo`) que se clavan contra los rieles sin electricidad, con flechas 3D de compresión por gravedad.
   - Iluminación de estudio de 4 puntos, `ACESFilmicToneMapping`, piso blueprint `GridHelper`, `preserveDrawingBuffer: true` y render WebGL2 ANGLE/SwiftShader determinista.
2. **Ritmo rápido de apertura (`0–3.52 s`):**
   - 4 cortes visuales rápidos (`0.00`, `0.88`, `1.76`, `2.64 s`) con `#fx-flash` y SFX: héroe 3D → macro cables rompiéndose → rayos X cuñas inferiores → alerta de bloqueo.
3. **Ping subliminal LATAM (cero copyright):**
   - `scripts/sfx_retention.py` → `out/stem_pings.wav`: Ping #1 en `0.20 s` (`-17.5 dB`) y Ping #2 en `s4_start + 0.22 s` (`-19.5 dB`).
4. **CTA de compartir + seguir y loop continuo (`93–100%`):**
   - Cierre hablado: *"Envíaselo a quien le teme al ascensor, síguenos… y así ya sabes…"* → Inicio: *"Por qué un ascensor no se estrella aunque se corten todos sus cables."*
   - Píldora `🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO` y crossfade visual a Frame `0` vía `canvas#loop-anchor` en los últimos `~0.70 s`.

## Audio
- Motor: **Kokoro-82M v1.0 ONNX** (`Apache-2.0`, \$0/mes) vía `scripts/kokoro_tts.py`
- Voz: **`femenina_humana`** (`es-419`, speed `1.02`, `sentence_pause=0.28`, `clause_pause=0.11`, masterización `-14 LUFS`)

## Fuentes técnicas
- ASME A17.1 / CSA B44 — *Safety Code for Elevators and Escalators* (Overspeed Governor & Type B Progressive Safety)
- EN 81-20 — *Safety Rules for the Construction and Installation of Lifts* (≥ 115% Tripping Speed & Progressive Safety Gear)
- Elisha Graves Otis — *Crystal Palace Demonstration* (1854) & U.S. Patent 31,128 (*Improvement in Hoisting Apparatus*, Jan 15, 1861)

## Auditoría narrativa
- **Arquitectura:** **B-loop** — Escalada *"Ahora sí aguanta… HASTA QUE…"* (`~64–66 s` estimados, 178 palabras).
- **Categoría:** Ingeniería mecánica y seguridad.
- **Prueba 1 (Primera frase, 0–4 s):** *"Por qué un ascensor no se estrella aunque se corten todos sus cables."* — Pregunta clara desde el segundo 0 sin adelantar cuñas ni limitador de velocidad.
- **Prueba 2 (Cronómetro de respuesta):** La revelación (`cue_05`: palanca + cuñas progresivas apretadas por el propio peso) inicia en **~77.1%** del video (golpe clave **~84–88%**).
- **Prueba 3 (Tramos muertos > 20 s):** Todos los bloques duran `< 16 s`, escalando con un fallo físico distinto cada 13–15 s.
- **Respaldo privado en Google Drive:** `Aprende Rápido / video-17-frenos-ascensor-cables/`.
