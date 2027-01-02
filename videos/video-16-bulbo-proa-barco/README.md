# Video 16 — ¿Por qué los barcos gigantes esconden un bulto redondo bajo el agua? *(Estándar v3 · 3D Three.js + Loop + Ping Sutil)*

Short vertical (`9:16`, `1080×1920`, `30 fps`) de **Aprende Rápido** construido sobre la plantilla canónica **3D Three.js r170 PBR offline** ([`videos/video-13-vidrio-microondas-malla/`](../video-13-vidrio-microondas-malla/)).

## Especificaciones v3
1. **Modelos 3D PBR reales (`scripts/vendor/three.module.min.js`, MIT, \$0/mes):**
   - Buque portacontenedores 3D con casco naval, línea de flotación roja, contenedores apilados, puente, anclas, y tres configuraciones de proa conmutables (proa vertical, proa afilada y bulbo de proa sumergido).
   - Cubo de agua translúcido con malla de superficie animada por superposición real de olas, tubos 3D luminosos de fase (`DynamicWaveTube`: cresta ámbar, contra-ola cian y onda resultante plana esmeralda).
   - Iluminación de estudio de 4 puntos, `ACESFilmicToneMapping`, piso blueprint `GridHelper`, `preserveDrawingBuffer: true` y render WebGL2 ANGLE/SwiftShader determinista.
2. **Ritmo rápido de apertura (`0–3.60 s`):**
   - 4 cortes visuales rápidos (`0.00`, `0.90`, `1.80`, `2.70 s`) con `#fx-flash` y SFX: héroe 3D → macro submarino al bulbo → corte transversal en línea de agua → alerta frontal.
3. **Ping subliminal LATAM (cero copyright):**
   - `scripts/sfx_retention.py` → `out/stem_pings.wav`: Ping #1 en `0.20 s` (`-17.5 dB`) y Ping #2 en `s4_start + 0.22 s` (`-19.5 dB`).
4. **CTA de compartir + seguir y loop continuo (`93–100%`):**
   - Cierre hablado: *"Envíaselo a ese amigo que ama la ingeniería, síguenos… y así ya sabes…"* → Inicio: *"Por qué los barcos gigantes esconden un bulto redondo bajo el agua."*
   - Píldora `🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO` y crossfade visual a Frame `0` vía `canvas#loop-anchor` en los últimos `~0.70 s`.

## Audio
- Motor: **Kokoro-82M v1.0 ONNX** (`Apache-2.0`, \$0/mes) vía `scripts/kokoro_tts.py`
- Voz: **`femenina_humana`** (`es-419`, speed `1.02`, `sentence_pause=0.28`, `clause_pause=0.11`, masterización `-14 LUFS`)

## Fuentes técnicas
- Takao Inui — *Wave-Making Resistance of Ships* (SNAME Transactions, Vol. 70, 1962)
- A. F. Molland, S. R. Turnock & D. A. Hudson — *Ship Resistance and Propulsion* (Cambridge University Press, 2011/2017)
- ITTC — *Recommended Procedures and Guidelines: Resistance Tests & Bulbous Bow Hydrodynamics*

## Auditoría narrativa
- **Arquitectura:** **A-loop** — Misterio de detalle raro (`~59–61 s` estimados, 163 palabras).
- **Categoría:** Ingeniería naval y física de fluidos.
- **Prueba 1 (Primera frase, 0–4 s):** *"Por qué los barcos gigantes esconden un bulto redondo bajo el agua."* — Abre la pregunta visual exacta sin dar cifras cerradas ni revelar la interferencia destructiva.
- **Prueba 2 (Cronómetro de respuesta):** La revelación (`cue_05`: ola adelantada + interferencia destructiva que aplana el mar) inicia en **~76.7%** del video (golpe clave **~84–87%**).
- **Prueba 3 (Tramos muertos > 20 s):** Todos los bloques duran `< 15 s`, con un giro físico nuevo cada 11–14 s.
- **Respaldo privado en Google Drive:** `Aprende Rápido / video-16-bulbo-proa-barco/`.
