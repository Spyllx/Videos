# Video 15 — ¿Por qué el fondo de tu lata está hundido? *(Estándar v3 · 3D Three.js + Loop + Ping Sutil)*

Short vertical (`9:16`, `1080×1920`, `30 fps`) de **Aprende Rápido** construido sobre la plantilla canónica **3D Three.js r170 PBR offline** ([`videos/video-13-vidrio-microondas-malla/`](../video-13-vidrio-microondas-malla/)).

## Especificaciones v3
1. **Modelos 3D PBR reales (`scripts/vendor/three.module.min.js`, MIT, \$0/mes):**
   - Lata de aluminio de `355 ml` (`LatheGeometry` de 64 segmentos) con corte transversal arquitectónico, borde de apoyo reforzado, tapa con anilla, burbujas de CO₂ animadas y flechas vectoriales 3D de presión interna (`≥ 6.2 bar`).
   - Variantes en escena: base plana que se abomba y bambolea bajo presión, versión de pared gruesa de alto costo (`PESO ↑`), calibrador 3D (`0.29 mm`) y bóveda de arco holográfica alineada con la cúpula invertida.
   - Iluminación de estudio de 4 puntos, `ACESFilmicToneMapping`, `preserveDrawingBuffer: true` y render WebGL2 ANGLE/SwiftShader determinista.
2. **Ritmo rápido de apertura (`0–3.45 s`):**
   - 4 cortes visuales rápidos (`0.00`, `0.85`, `1.70`, `2.55 s`) con `#fx-flash` y SFX: héroe 3D → macro bajo la cúpula → corte transversal rayos X → alerta de presión.
3. **Ping subliminal LATAM (cero copyright):**
   - `scripts/sfx_retention.py` → `out/stem_pings.wav`: Ping #1 en `0.20 s` (`-17.5 dB`) y Ping #2 en `s3_start + 0.22 s` (`-19.5 dB`).
4. **CTA de compartir + seguir y loop continuo (`93–100%`):**
   - Cierre hablado: *"Envíaselo a quien pensaba que era trampa, síguenos… y así ya sabes…"* → Inicio: *"Por qué el fondo de tu lata está hundido."*
   - Píldora `🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO` y crossfade visual a Frame `0` vía `canvas#loop-anchor` en los últimos `~0.70 s`.

## Audio
- Motor: **Kokoro-82M v1.0 ONNX** (`Apache-2.0`, \$0/mes) vía `scripts/kokoro_tts.py`
- Voz: **`femenina_humana`** (`es-419`, speed `1.02`, `sentence_pause=0.28`, `clause_pause=0.11`, masterización `-14 LUFS`)

## Fuentes técnicas
- Can Manufacturers Institute & AA3104-H19 Spec — *Two-Piece Beverage Can Dome Reversal Rating (`≥ 6.2 bar` / `90 PSI`)*
- William S. Hammack — *The Engineering of the Soda Can* (Univ. of Illinois / EngineerGuy, arch-in-compression dome & `0.1 mm` sidewall)
- W. F. Hosford & J. L. Duncan — *The Aluminum Beverage Can* (*Scientific American*, 1994)

## Auditoría narrativa
- **Arquitectura:** **C-loop** — Micro-misterio exprés (`~37–41 s`, 107 palabras).
- **Categoría:** Física e ingeniería.
- **Prueba 1 (Primera frase, 0–3.2 s):** *"Por qué el fondo de tu lata está hundido."* — Pregunta directa sin spoilear la bóveda ni dar datos cerrados.
- **Prueba 2 (Cronómetro de respuesta):** La revelación (`cue_05`: arco invertido / bóveda que redirige presión al borde grueso) inicia en **~75.7%** del video (golpe clave **~82–86%**).
- **Prueba 3 (Tramos muertos > 20 s):** Bloque máximo `~10–11 s` (`< 20 s`).
- **Respaldo privado en Google Drive:** `Aprende Rápido / video-15-fondo-lata-concavo/`.
