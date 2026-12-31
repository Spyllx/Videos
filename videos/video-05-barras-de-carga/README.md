# Video 5 · La "trampa" en las barras de carga

Short vertical explicativo (`9:16`, `1080×1920`, `30 fps`, **54.9 s**) en estilo visual blueprint oscuro con voz en español de ElevenLabs (**Laura**, `eleven_multilingual_v2`, plan gratuito), subtítulos sincronizados por palabra y diseño sonoro procedural.

## Guion (verbatim)

> "Muchas barras de carga en tu pantalla te están mintiendo en la cara y ni siquiera miden el progreso real. Los programadores descubrieron que si una barra avanza exactamente a la velocidad real de un archivo o descarga, millones de personas cierran la aplicación creyendo que se congeló. Por eso, en lugar de mostrarte el tiempo exacto, muchas apps usan animaciones con trucos visuales: arrancan rápido al inicio, añaden ondas o pulsos falsos y se frenan justo en el noventa y nueve por ciento. Lo más extraño es que el proceso dura exactamente lo mismo en ambos casos. Entonces, si no ahorra ni un segundo, ¿por qué los diseñadores se molestan en programar una mentira? Porque en diseño de software la espera no es solo tiempo, es percepción: tu cerebro tolera esperar un minuto si ve movimiento constante, pero abandona en segundos si la barra se detiene aunque falte lo mismo."

## Tabla de escenas

| Tiempo | Escena | Voz en off | Qué se ve / anima | Texto en pantalla |
|--------|--------|------------|-------------------|-------------------|
| `0.00–6.15 s` | Escena 1 · Gancho | *"Muchas barras de carga en tu pantalla te están mintiendo en la cara y ni siquiera miden el progreso real."* | Diálogo de sistema sobre pantalla macro oscura; la barra salta de golpe hasta frenarse en `99%`, retícula roja de fijación y panel Rayos X revelando `61%` real. | `¿TE MIENTEN LAS BARRAS DE CARGA?` · `DETENIDA 99%` · `DESFASE +38%` · `✗ NO MIDE EL PROGRESO REAL` |
| `6.15–12.79 s` | Escena 2A · Velocidad real | *"Los programadores descubrieron que si una barra avanza exactamente a la velocidad real de un archivo o descarga,"* | Gráfica de transferencia (`MB/s`) con pausa normal de descompresión de archivo mientras el servidor sigue en `ACTIVO ✓` y la barra honesta se estanca en `38%`. | `VELOCIDAD REAL DEL SERVIDOR` · `PAUSA REAL DEL ARCHIVO` · `● ACTIVO ✓` |
| `12.79–16.66 s` | Escena 2B · Abandono en 5 s | *"millones de personas cierran la aplicación creyendo que se congeló."* | Cronómetro `0.0 s → 5.0 s`, medidor de impaciencia llegando a `CRÍTICA`, toque animado sobre `✕ CERRAR APP` y sello `APP CERRADA`. | `PACIENCIA · ABANDONO EN 5 s` · `“¿SE CONGELÓ?”` · `MILLONES cierran la app antes de los 5 s` |
| `16.66–23.29 s` | Escena 3A · Lineal vs trucada | *"Por eso, en lugar de mostrarte el tiempo exacto, muchas apps usan animaciones con trucos visuales:"* | Comparativa simultánea de barra lineal (`v = constante`) frente a curva logarítmica trucada con franjas de brillo animadas. | `LINEAL VS TRUCADA` · `MISMA DURACIÓN` |
| `23.29–30.13 s` | Escena 3B · 3 trucos UX | *"arrancan rápido al inicio, añaden ondas o pulsos falsos y se frenan justo en el noventa y nueve por ciento."* | Foco secuencial en las 3 tarjetas numeradas (`01 Arranque rápido`, `02 Ondas y pulsos falsos`, `03 Freno en el 99%`) y etiqueta sobre la cota `99%` en la gráfica. | `3 TRUCOS VISUALES EN TU BARRA` · `FRENO EN 99%` |
| `30.13–34.61 s` | Escena 4A · 30.00 s idénticos | *"Lo más extraño es que el proceso dura exactamente lo mismo en ambos casos."* | Dos cronómetros gemelos (`PANTALLA A · REAL` vs `PANTALLA B · TRUCADA`) avanzando al unísono hasta `30.00 s` (`Δt = 0.00 s`). | `MISMO TIEMPO · 30.00 SEGUNDOS` · `SE SIENTE ETERNA ✗` / `SE SIENTE RÁPIDA ✓` |
| `34.61–40.61 s` | Escena 4B · La última puerta | *"Entonces, si no ahorra ni un segundo, ¿por qué los diseñadores se molestan en programar una mentira?"* | Tarjeta de misterio con anillos de pulso sutiles antes de revelar la respuesta psicológica. | `LA PREGUNTA CLAVE` · `AHORRO REAL: 0.0 SEGUNDOS` · `¿POR QUÉ PROGRAMAR UNA MENTIRA?` |
| `40.61–44.96 s` | Escena 5A · Regla UX | *"Porque en diseño de software la espera no es solo tiempo, es percepción:"* | Ecuación de diseño UX revelando `ESPERA ≠ TIEMPO REAL` → `ESPERA = PERCEPCIÓN`. | `DISEÑO UX · TIEMPO VS PERCEPCIÓN` · `ESPERA = PERCEPCIÓN` |
| `44.96–54.87 s` | Escena 5B · Desenlace cerebral | *"tu cerebro tolera esperar un minuto si ve movimiento constante, pero abandona en segundos si la barra se detiene aunque falte lo mismo."* | Comparativa EEG cerebral: onda suave verde (`TOLERA 60 s ✓`) frente a picos rojos (`ABANDONA < 5 s ✗`), rematando con franja final y hold de cierre (`1.85 s`). | `PERCEPCIÓN CEREBRAL · LA VERDAD` · `MOVIMIENTO = PACIENCIA · QUIETUD = ABANDONO` |

## Auditoría narrativa

- **Gancho inicial (Prueba 1):** *Ajustable* — *"Muchas barras de carga en tu pantalla te están mintiendo en la cara y ni siquiera miden el progreso real"* ya adelanta parte del veredicto; desde `video-06` abrir solo con la escena/contradicción sin adelantar la conclusión.
- **Momento de la respuesta (Prueba 2):** Empieza en `40.61 s` de `54.87 s` (**`74.0%`** del video; palabra clave *"percepción"* en `44.06 s` / `80.3%`).
- **Ritmo (Prueba 3):** Cambio visual o giro nuevo cada ~4–7 segundos (ningún tramo muerto ≥ 20 s).

## Empaquetado

- **Título:** La "trampa" en las barras de carga
- **Caption (sin spoiler):** ¿Por qué casi todas las barras de carga avanzan rápido al principio y se quedan clavadas en el 99%? No es culpa de tu internet… los programadores las diseñan así a propósito.
- **Pregunta para comentarios:** ¿En qué app o juego te ha desesperado más una barra congelada en el 99%?
- **YouTube:** `#Shorts #Programacion #Tecnologia #DatosCuriosos #AprendeRapido`
- **TikTok:** `#Programacion #Tecnologia #DisenoUX #DatosCuriosos #AprendeRapido`
- **Instagram / Facebook:** `#Programacion #Tecnologia #DisenoUX #SabiasQue #AprendeRapido`

Metadatos estructurados y validados en [`packaging.json`](packaging.json).

## Archivos del proyecto

- [`generate_audio.py`](generate_audio.py): Síntesis TTS vía ElevenLabs (`/with-timestamps`, ejecutada mediante el workflow reutilizable [`.github/workflows/generate-audio.yml`](../../.github/workflows/generate-audio.yml)) o fallback `edge-tts`, alineación exacta de subtítulos y marcadores, cama ambiental y micro-SFX en `out/audio_master.wav` + `web/timeline.json`.
- [`render_video.py`](render_video.py): Captura determinista de frames `1080×1920` con Playwright + Chrome (CDP `Page.captureScreenshot`) y codificación H.264/AAC con FFmpeg.
- [`web/`](web/): Escenario HTML/CSS/SVG modular (`index.html`, `styles.css`, `main.js`, `scenes/*.js`).
- [`web/assets/scene1_screen.png`](web/assets/scene1_screen.png): Fondo macro vertical `9:16` de pantalla de vidrio en estudio oscuro.
- [`assets/barras-de-carga-short-cover.jpg`](assets/barras-de-carga-short-cover.jpg): Portada vertical blueprint `9:16`.

## Cómo regenerar

```bash
python3 generate_audio.py
python3 render_video.py --workers 4
```

El render final se guarda en `out/barras-de-carga-short.mp4` (ignorado en Git).
