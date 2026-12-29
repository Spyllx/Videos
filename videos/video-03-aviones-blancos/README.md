# Video 3 · ¿Por qué casi todos los aviones son blancos?

Short vertical explicativo (`9:16`, `1080×1920`, `30 fps`, **37.3 s**) en estilo visual blueprint oscuro con voz en español (`es-MX-DaliaNeural`), subtítulos sincronizados por palabra y diseño sonoro procedural.

## Guion (verbatim)

> "¿Te has fijado en que casi todos los aviones comerciales son blancos? No es por falta de creatividad. Primero, el blanco refleja la radiación del sol y mantiene la cabina más fresca, lo que reduce el gasto en aire acondicionado. Segundo, pintar un avión entero de colores oscuros añade cientos de kilos extra y consume más combustible en cada vuelo. Tercero, sobre el blanco es mucho más fácil detectar grietas, abolladuras o fugas de aceite durante las inspecciones de seguridad. En aviación, el color literalmente ahorra dinero y salva vidas."

## Tabla de escenas

| Tiempo | Escena | Voz en off | Qué se ve / anima | Texto en pantalla |
|--------|--------|------------|-------------------|-------------------|
| `0.00–4.71 s` | Escena 1 · Gancho aéreo | *"¿Te has fijado en que casi todos los aviones comerciales son blancos?"* | Toma aérea épica IA de 7 aviones blancos alineados en pista al amanecer, zoom Ken Burns suave, destello solar y bracket radar sobre la flota. | `FLOTA COMERCIAL · ~90% BLANCOS` |
| `4.71–7.16 s` | Escena 2A · Mito | *"No es por falta de creatividad."* | Tarjeta minimalista desmitificadora con tachado rojo animado sobre *creatividad*. | `MITO COMÚN` · `✗ NO ES ESTÉTICA · ES FÍSICA` |
| `7.16–15.07 s` | Escena 2B · Radiación solar | *"Primero, el blanco refleja la radiación del sol y mantiene la cabina más fresca, lo que reduce el gasto en aire acondicionado."* | Comparación térmica animada: avión blanco reflejando rayos UV/IR (`22°C`, A/C bajo) frente a avión oscuro absorbiendo ondas de calor (`39°C`, A/C alto). | `RAZÓN 1/3 · RADIACIÓN SOLAR` · `REFLEJA ~85%` / `ABSORBE CALOR` |
| `15.07–22.62 s` | Escena 3 · Peso y combustible | *"Segundo, pintar un avión entero de colores oscuros añade cientos de kilos extra y consume más combustible en cada vuelo."* | 4 capas de pintura aplicándose sobre un avión; caen sobre una balanza virtual (`+550 kg`) conectada al dial y tanque de combustible en alerta. | `RAZÓN 2/3 · PESO Y COMBUSTIBLE` · `BALANZA VIRTUAL` / `COMBUSTIBLE` |
| `22.62–31.00 s` | Escena 4A · Inspección | *"Tercero, sobre el blanco es mucho más fácil detectar grietas, abolladuras o fugas de aceite durante las inspecciones de seguridad."* | Técnico con linterna barriendo un fuselaje blanco con luz rasante; retículas sincronizadas marcan `GRIETA`, `ABOLLADURA` y `FUGA DE ACEITE` + comparativa blanco vs oscuro. | `RAZÓN 3/3 · INSPECCIÓN DE SEGURIDAD` · `3 / 3 MARCAS` |
| `31.00–37.27 s` | Escena 4B · Cierre | *"En aviación, el color literalmente ahorra dinero y salva vidas."* | Resumen en 3 tarjetas escalonadas, avión ascendiendo sobre arco luminoso y veredicto final dual con hold de cierre (`1.85 s`). | `AHORRA DINERO` · `SALVA VIDAS` |

## Empaquetado

- **Título:** La verdadera razón por la que los aviones son blancos
- **Caption:** No es estética: son física, combustible y seguridad en cada vuelo.
- **Hashtags:** `#AprendeRapido #DatosCuriosos #Aviacion #SabiasQue #TikTokEducativo`

Metadatos estructurados en [`packaging.json`](packaging.json).

## Archivos del proyecto

- [`generate_audio.py`](generate_audio.py): Síntesis TTS (`edge-tts`), alineación exacta de subtítulos y marcadores, cama ambiental y micro-SFX en `out/audio_master.wav` + `web/timeline.json`.
- [`render_video.py`](render_video.py): Captura determinista de frames `1080×1920` con Playwright + Chrome (CDP `Page.captureScreenshot`) y codificación H.264/AAC con FFmpeg.
- [`web/`](web/): Escenario HTML/CSS/SVG modular (`index.html`, `styles.css`, `main.js`, `scenes/*.js`).
- [`assets/aviones-blancos-short-cover.jpg`](assets/aviones-blancos-short-cover.jpg): Portada vertical `9:16`.

## Cómo regenerar

```bash
python3 generate_audio.py
python3 render_video.py --workers 4
```

El render final se guarda en `out/aviones-blancos-short.mp4` (ignorado en Git).
