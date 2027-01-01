# Video 14 — ¿Por qué esa tercera pata del enchufe es más larga? *(Estándar v3 · 3D Three.js + Loop + Ping Sutil)*

Short vertical (`9:16`, `1080×1920`, `30 fps`) de **Aprende Rápido** construido sobre la plantilla canónica **3D Three.js r170 PBR offline** ([`videos/video-13-vidrio-microondas-malla/`](../video-13-vidrio-microondas-malla/)).

## Especificaciones v3
1. **Modelos 3D PBR reales (`scripts/vendor/three.module.min.js`, MIT, \$0/mes):**
   - Enchufe NEMA 5-15P Tipo B con cuerpo moldeado, cable flexible, clavijas planas polarizadas y pata cilíndrica de tierra (`Ø 4.8 mm`, `+3.4 mm` más larga).
   - Tomacorriente translúcido en corte transversal con láminas de latón/cobre, barra de cobre enterrada bajo el piso blueprint, chasis metálico con falla interna, disyuntor animado y calibrador 3D de precisión.
   - Iluminación de estudio de 4 puntos, `ACESFilmicToneMapping`, `preserveDrawingBuffer: true` y render WebGL2 ANGLE/SwiftShader determinista.
2. **Ritmo rápido de apertura (`0–3.65 s`):**
   - 4 cortes visuales rápidos (`0.00`, `0.90`, `1.80`, `2.70 s`) con `#fx-flash` y SFX: héroe 3D → macro calibrador `+3.4 mm` → rayos X lateral → alerta de bloqueo.
3. **Ping subliminal LATAM (cero copyright):**
   - `scripts/sfx_retention.py` → `out/stem_pings.wav`: Ping #1 en `0.20 s` (`-17.5 dB`) y Ping #2 en `s4_start + 0.22 s` (`-19.5 dB`).
4. **CTA de compartir + seguir y loop continuo (`93–100%`):**
   - Cierre hablado: *"Envíaselo a quien le corta esa pata con pinzas, síguenos… y así ya sabes…"* → Inicio: *"Por qué esa tercera pata del enchufe es más larga."*
   - Píldora `🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO` y crossfade visual a Frame `0` vía `canvas#loop-anchor` en los últimos `~0.70 s`.

## Audio
- Motor: **Kokoro-82M v1.0 ONNX** (`Apache-2.0`, \$0/mes) vía `scripts/kokoro_tts.py`
- Voz: **`femenina_humana`** (`es-419`, speed `1.02`, `sentence_pause=0.28`, `clause_pause=0.11`, masterización `-14 LUFS`)

## Fuentes técnicas
- ANSI/NEMA WD 6 — *Wiring Devices: Dimensional Specifications* (NEMA 5-15P / 5-15R, Type B grounding pin)
- UL 498 — *Standard for Attachment Plugs and Receptacles* (First-Make, Last-Break Grounding)
- NFPA 70 (NEC) Article 250 — *Grounding and Bonding* (Effective Ground-Fault Current Path)

## Auditoría narrativa
- **Arquitectura:** **B-loop** — Escalada *"Ahora sí aguanta… HASTA QUE…"* (`~58–66 s`, 174 palabras).
- **Categoría:** Ingeniería eléctrica.
- **Prueba 1 (Primera frase, 0–3.5 s):** *"Por qué esa tercera pata del enchufe es más larga."* — Abre la pregunta exacta sin dar datos cerrados ni spoilear el principio.
- **Prueba 2 (Cronómetro de respuesta):** La revelación (`cue_05`: alargar ~3 mm para *"primero en conectar, último en desconectar"*) inicia en **~76.8%** del video (golpe clave **~84–88%**).
- **Prueba 3 (Tramos muertos > 20 s):** Todos los bloques duran `< 17.5 s`, con un fallo o giro físico nuevo cada 12–15 s.
- **Respaldo privado en Google Drive:** `Aprende Rápido / video-14-enchufe-tercera-pata/`.
