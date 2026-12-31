# Fórmula Maestra v3 (3D + Retención + Loop) — Aprende Rápido (2026–2027)

Guía versionada para guionizar, modelar en 3D, empaquetar, respaldar en Drive y auditar los videos verticales (`9:16`, `1080×1920`, `30 fps`) de este repositorio.

---

## 1. Benchmark de referentes del nicho

Basado en el análisis real de 3 líderes del formato explicativo y el estudio de 750 shorts de Argo YTA:

| Referente | Escala observada | Patrón ganador clave | Qué adoptamos |
|---|---|---|---|
| **@Stupy_Doo** | 552K subs · 255M vistas | Escalada *"Ahora sí aguanta… HASTA QUE…"*, nombra el término técnico **al final** del paso (*"Ese es el faldón"*), `📚 Fuentes` en descripción y comentario fijado | Arquitectura B, analogía antes del tecnicismo y fuentes técnicas verificables |
| **@MildlyElsewhere** | 176K subs · 389M vistas (desde sep 2026) | Cortes transversales 3D, experimentos físicos con apuestas claras (*sótano inundado* 51M, *alberca 60 pies* 18M), portadas con **2–3 palabras gigantes**, solo **3 hashtags** exactos | Modelos 3D PBR reales, portadas ultra-limpias, stakes tempranos y hashtags minimalistas |
| **@zackdfilms** | 30.1M subs · 85.9B vistas | Micro-misterios de **24–29 s** (*cuchara McFlurry* 167M, *armadura vs balas* 157M), cero relleno, cero spam de hashtags | Arquitectura C para temas de 1 sola capa física |
| **Argo YTA** (750 shorts / 22 canales) | Estudio comparativo | La retención depende de **cuándo se entrega la respuesta** (4–60% fracasa vs último tramo viral) y de evitar bloques planos ≥ 20 s | Escritura al revés, umbral **≥ 75%** y las 3 pruebas del cronómetro |

---

## 2. Pureza de nicho y tono

- **100% nicho técnico evergreen:** ingeniería, física cotidiana, aviación, arquitectura, tecnología, software y diseño oculto.
- **No mezclar life hacks / trucos caseros o de celular** (como *"enfriar una lata"* o *"atajo de la barra espaciadora"*): diluyen el perfil del espectador y bajan la interacción frente a los misterios técnicos.
- **Tono:** directo, curioso, seguro y con humor ligero/seco; cero relleno (*"Hola amigos"*, *"¿Sabías que...?"*, *"En este video veremos"*).
- **Fuentes técnicas:** cada video respalda sus afirmaciones con **2–3 fuentes reales** (manuales, normas, artículos o estudios) en `README.md` y `packaging.json`.

---

## 3. Las 3 arquitecturas narrativas (con apertura de 4 cortes y loop continuo)

**Regla transversal para las 3 arquitecturas:**
- **Apertura rápida (`0–4 s`):** **4 cortes/transiciones visuales rápidos (~0.8–1.0 s c/u)** — p. ej. héroe 3D → macro 3D → rayos X / corte 3D → alerta/lock-on — con micro-SFX de corte y destello breve (`#fx-flash`).
- **Cierre viral en loop (`93–100%`):** micro-CTA hablado de **compartir con un amigo + seguir**, conectado gramaticalmente con la palabra 1 del gancho (costura de audio ≤ `0.25 s`), píldora visual **`🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO`** y crossfade visual al **Frame `0`** vía `canvas#loop-anchor` (~`0.7 s` finales).

### Arquitectura A — Misterio de detalle raro (`45–60 s` | ~130–165 palabras)
1. **0–10% (`0–4 s`) | Gancho con 4 cortes rápidos + pregunta abierta:** escena/detalle raro sin dar datos cerrados ni spoilear la respuesta.
2. **10–25% (`4–15 s`) | Stakes tempranos + descarte del mito:** qué está en juego si falla y por qué la explicación obvia no funciona.
3. **25–65% (`15–38 s`) | 2–3 giros cada 10–15 s:** capas internas reales con analogías cotidianas antes de nombrar el término técnico. Evitar listas planas (*"Primero…, segundo…, tercero…"*).
4. **65–75% (`38–44 s`) | La última puerta:** pregunta final de máxima tensión antes del desenlace.
5. **75–93% (`44–54 s`) | Respuesta / Payoff final:** revelación clara con demostración 3D contundente.
6. **93–100% (`54–58 s`) | Remate + compartir/seguir + loop visual al Frame `0`.**

### Arquitectura B — Escalada *"Ahora sí aguanta… HASTA QUE…"* (`55–75 s`, hasta `90–130 s` en temas ricos)
- Arranca con **4 cortes rápidos (`0–4 s`)** sobre el fallo principal.
- Ciclo cada 12–18 s: **solución intuitiva → fallo físico concreto → corrección con corte transversal 3D → nombre técnico al final del paso → *"Ahora sí aguanta… HASTA QUE [crisis mayor]"***.
- El mecanismo definitivo llega en el **último tramo (≥ 75%)**, cerrando con compartir + seguir + loop continuo al Frame `0` (`93–100%`).

### Arquitectura C — Micro-misterio exprés (`28–42 s` | ~75–115 palabras)
- Solo para temas con **1 sola capa física real**: no se infla a 60 s con relleno.
- 4 cortes rápidos (`0–3.5 s`) → mito obvio que falla (`3.5–12 s`) → mecanismo en corte 3D (`12–24 s`) → payoff final (`75–93%`) → compartir + seguir + loop al Frame `0` (`93–100%`).

---

## 4. Escritura al revés y las 3 pruebas del cronómetro

Antes de redactar, lista los **giros reales** (3–4 → Arquitectura A o B; 1–2 → Arquitectura C o descarta el tema). Después escribe **al revés**:
1. **Última frase primero:** la revelación/payoff + puente gramatical en loop hacia la primera palabra.
2. **Primera frase después:** la escena/acción más rara que abre la pregunta (sin usar *"No es X, en realidad es Y"* en el segundo 1).
3. **Medio al final:** stakes tempranos, giros cada 10–15 s y última puerta.

Cada guion pasa estas **3 pruebas** al redactarse (~2.7 palabras/s) y otra vez tras generar `web/timeline.json`:
1. **Prueba 1 (Primera frase):** sin título ni portada, ¿abre una pregunta concreta en 0–3 s sin spoilear ni dar un dato cerrado?
2. **Prueba 2 (Cronómetro de respuesta):** ¿la respuesta principal empieza en **≥ 75%** del video (golpe clave **78–93%**)?
3. **Prueba 3 (Tramos muertos):** ¿hay un giro/fallo nuevo cada **10–15 s** (cero tramos planos ≥ 20 s)?

---

## 5. Reglas visuales 3D PBR y de portadas (`9:16`)

- **Estándar 3D obligatorio (`1080×1920`, `30 fps`, \$0/mes):**
  - **Modelos 3D PBR sencillos y claros** en **Three.js r170 MIT offline** ([`scripts/vendor/three.module.min.js`](scripts/vendor/three.module.min.js), servido en `/vendor/three.module.min.js` desde `QuietHandler`, licencia en [`scripts/vendor/LICENSE-THREE.txt`](scripts/vendor/LICENSE-THREE.txt)). No usar únicamente gráficos 2D planos.
  - Iluminación de estudio de 4 puntos (`HemisphereLight`, `keyLight`, `frontFill`, luces de contorno cian/coral), `ACESFilmicToneMapping`, piso blueprint `GridHelper`, `preserveDrawingBuffer: true` y subtítulos flotantes mínimos (2–4 palabras sincronizadas).
  - **Loop visual perfecto:** `canvas#loop-anchor` captura el Frame `0` y hace crossfade en los últimos `~0.7 s`.
  - **Render determinista headless:** Playwright Chromium con ANGLE/SwiftShader (`--use-gl=angle`, `--use-angle=swiftshader`, `--enable-unsafe-swiftshader`, `--enable-webgl`, `--ignore-gpu-blocklist`), compatible 100% con GitHub Actions `ubuntu-latest`. Validar siempre `--preview-only` con `view_file` antes del render completo.
  - **Plantilla canónica:** [`videos/video-13-vidrio-microondas-malla/`](videos/video-13-vidrio-microondas-malla/).
- **Portadas (`assets/*-cover.jpg`):**
  - **100% en español** (sin términos en inglés como `BLEED HOLE` ni unidades imperiales innecesarias).
  - Titular superior grande de **2–4 palabras** en 2 colores de alto contraste (blanco + neón rojo/rosa o cian).
  - Diagrama central 3D limpio **sin micro-etiquetas ilegibles en pantalla de móvil** (máx. 2 y grandes).
  - Píldora inferior de categoría (`AVIACIÓN`, `SOFTWARE`, `INGENIERÍA`, `FÍSICA`).

---

## 6. Esquema estándar `packaging.json` v2

Cada video separa textos y hashtags por plataforma, **sin spoiler** en el caption, **con pregunta para comentarios** y **sin escribir nunca la palabra literal `"Hashtags:"`**:

```json
{
  "video_id": "video-XX-slug",
  "category": "Ingeniería y aviación",
  "title": "Título intrigante sin spoilear",
  "caption": "1–2 frases que amplifiquen el misterio sin revelar la respuesta.",
  "comment_question": "¿Pregunta corta para disparar comentarios?",
  "sources": [
    "Fuente técnica 1",
    "Fuente técnica 2"
  ],
  "hashtags": ["#Tema1", "#Ingenieria", "#DatosCuriosos", "#CienciaCotidiana", "#AprendeRapido"],
  "platforms": {
    "youtube": {
      "description": "Caption sin spoiler + línea compartir/suscribirse + pregunta + fuentes",
      "hashtags": ["#Shorts", "#Tema1", "#Ingenieria", "#DatosCuriosos", "#AprendeRapido"]
    },
    "tiktok": {
      "caption": "Caption sin spoiler + línea compartir + pregunta",
      "hashtags": ["#Tema1", "#Ingenieria", "#DatosCuriosos", "#CienciaCotidiana", "#AprendeRapido"]
    },
    "instagram_facebook": {
      "caption": "Caption sin spoiler + línea compartir + pregunta",
      "hashtags": ["#Tema1", "#Ingenieria", "#DatosCuriosos", "#SabiasQue", "#AprendeRapido"]
    }
  },
  "format": {
    "aspect_ratio": "9:16",
    "width": 1080,
    "height": 1920,
    "fps": 30
  }
}
```

### Reglas anti-hashtags cruzados
- **YouTube (`platforms.youtube.hashtags`):** 3–5 hashtags, debe incluir `#Shorts`; prohibidos `#Reels`, `#TikTok`, `#TikTokEducativo`, `#FYP`, `#ParaTi`, `#InstaReels`.
- **TikTok (`platforms.tiktok.hashtags`):** 3–5 hashtags; prohibidos `#Shorts`, `#YouTubeShorts`, `#Reels`, `#InstaReels`.
- **Instagram / Facebook (`platforms.instagram_facebook.hashtags`):** 3–5 hashtags; prohibidos `#Shorts`, `#YouTubeShorts`, `#TikTok`, `#TikTokEducativo`, `#FYP`.

---

## 7. Cadencia, CTA de compartir/seguir, retención subliminal, especial largo y Drive

- **Cadencia fija optimizada (las 4 redes):** **2 Shorts/día** (`13:00` y `21:00 VET`, separación de `8 h` alineada a los picos de Latinoamérica y EE. UU. hispano).
- **CTA de compartir + seguir + loop (sin dañar retención):**
  - En **Shorts (`9:16`):** prohibido pedir seguir o compartir en `0–75%`. Solo al final (`93–100%`, tras el payoff): micro-CTA hablado conectado al gancho inicial (costura ≤ `0.25 s`), píldora visual **`🔔 SÍGUENOS · ✈️ ENVÍASELO A UN AMIGO`**, crossfade al Frame `0` y línea de compartir/suscripción en `platforms.youtube.description`.
  - En **Especial semanal largo (`16:9`):** invitación natural tras el capítulo 2 y cierre de `12 s` con zonas reservadas para la Pantalla Final de YouTube.
- **Audio comercial gratuito + ping subliminal LATAM (\$0/mes):**
  - Voz: **Kokoro-82M v1.0 ONNX (Apache-2.0)** vía [`scripts/kokoro_tts.py`](scripts/kokoro_tts.py) (`es-419`, `femenina_humana`, masterización `-14 LUFS`, 48 kHz estéreo).
  - Retención subliminal: [`scripts/sfx_retention.py`](scripts/sfx_retention.py) genera un timbre ascendente cristalino original (inspirado en el tono estándar de Samsung Galaxy One UI, #1 en LATAM, **cero copyright**) en un 4.º stem (`out/stem_pings.wav`): 1–2 pings por Short (`-17.5 dB` al inicio `~0.20 s` y `-19.5 dB` opcional en el giro central).
- **Especial semanal largo (`16:9`, `1920×1080`, 6–9 min, domingos `17:00 VET`):** compila 5–6 Shorts con [`scripts/build_weekly_longform.py`](scripts/build_weekly_longform.py) (marco blueprint lateral sin barras negras, capítulos desde `00:00`, miniatura `1280×720` y **sin `#Shorts`**). Va solo a YouTube vía Zernio Free.
- **Respaldo privado y ordenado en Google Drive:**
  - **Nunca** subir archivos sueltos a la raíz de Mi unidad (`0AIWIcmCk1PINUk9PVA`) ni hacerlos públicos (`gdrive mutate share` prohibido).
  - Todo se guarda dentro de la carpeta **`Aprende Rápido`** (`drive_backup_folder_id` en `AUTOPILOT_CONFIG.json`), con una subcarpeta propia por proyecto: `Aprende Rápido / video-XX-<slug>/` (Shorts), `Aprende Rápido / Especiales Semanales (16x9) / ep-XX-<slug>/` (especiales largos), `00 - Branding y Marca/` y `00 - Pruebas de Voz y Guiones/`.
- **Validar empaquetados antes de entregar o hacer commit:**

```bash
python3 scripts/audit_packaging.py
```
