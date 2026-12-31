# Fórmula Maestra de Shorts — Aprende Rápido (2026–2027)

Guía versionada para guionizar, diseñar, empaquetar y auditar los videos verticales (`9:16`, `1080×1920`, `30 fps`) de este repositorio.

---

## 1. Benchmark de referentes del nicho

Basado en el análisis real de 3 líderes del formato explicativo y el estudio de 750 shorts de Argo YTA:

| Referente | Escala observada | Patrón ganador clave | Qué adoptamos |
|---|---|---|---|
| **@Stupy_Doo** | 552K subs · 255M vistas | Escalada *"Ahora sí aguanta… HASTA QUE…"*, nombra el término técnico **al final** del paso (*"Ese es el faldón"*), `📚 Fuentes` en descripción y comentario fijado | Arquitectura B, analogía antes del tecnicismo y fuentes técnicas verificables |
| **@MildlyElsewhere** | 176K subs · 389M vistas (desde sep 2026) | Cortes transversales 3D, experimentos físicos con apuestas claras (*sótano inundado* 51M, *alberca 60 pies* 18M), portadas con **2–3 palabras gigantes**, solo **3 hashtags** exactos | Portadas ultra-limpias, stakes tempranos, 50%+ de cortes/rayos X y hashtags minimalistas |
| **@zackdfilms** | 30.1M subs · 85.9B vistas | Micro-misterios de **24–29 s** (*cuchara McFlurry* 167M, *armadura vs balas* 157M), cero relleno, cero spam de hashtags | Arquitectura C para temas de 1 sola capa física |
| **Argo YTA** (750 shorts / 22 canales) | Estudio comparativo | La retención depende de **cuándo se entrega la respuesta** (4–60% fracasa vs último tramo viral) y de evitar bloques planos ≥ 20 s | Escritura al revés, umbral **≥ 75%** y las 3 pruebas del cronómetro |

---

## 2. Pureza de nicho y tono

- **100% nicho técnico evergreen:** ingeniería, física cotidiana, aviación, arquitectura, tecnología, software y diseño oculto.
- **No mezclar life hacks / trucos caseros o de celular** (como *"enfriar una lata"* o *"atajo de la barra espaciadora"*): diluyen el perfil del espectador y bajan la interacción frente a los misterios técnicos.
- **Tono:** directo, curioso, seguro y con humor ligero/seco; cero relleno (*"Hola amigos"*, *"¿Sabías que...?"*, *"En este video veremos"*).
- **Fuentes técnicas:** cada video respalda sus afirmaciones con **2–3 fuentes reales** (manuales, normas, artículos o estudios) en `README.md` y `packaging.json`.

---

## 3. Las 3 arquitecturas narrativas

### Arquitectura A — Misterio de detalle raro (`45–60 s` | ~130–165 palabras)
1. **0–10% (`0–5 s`) | Gancho con pregunta abierta:** escena/detalle raro sin dar datos cerrados ni spoilear la respuesta.
2. **10–25% (`5–15 s`) | Stakes tempranos + descarte del mito:** qué está en juego si falla y por qué la explicación obvia no funciona.
3. **25–65% (`15–38 s`) | 2–3 giros cada 10–15 s:** capas internas reales con analogías cotidianas antes de nombrar el término técnico. Evitar listas planas (*"Primero…, segundo…, tercero…"*).
4. **65–75% (`38–44 s`) | La última puerta:** pregunta final de máxima tensión antes del desenlace.
5. **75–95% (`44–55 s`) | Respuesta / Payoff final:** revelación clara con demostración visual.
6. **95–100% (`55–58 s`) | Remate + hold limpio (`~1.5–1.85 s`).**

### Arquitectura B — Escalada *"Ahora sí aguanta… HASTA QUE…"* (`55–75 s`, hasta `90–130 s` en temas ricos)
- Ciclo cada 12–18 s: **solución intuitiva → fallo físico concreto → corrección con corte transversal → nombre técnico al final del paso → *"Ahora sí aguanta… HASTA QUE [crisis mayor]"***.
- El mecanismo definitivo que resuelve el problema principal llega en el **último tramo (≥ 75%)**.

### Arquitectura C — Micro-misterio exprés (`28–42 s` | ~75–115 palabras)
- Solo para temas con **1 sola capa física real**: no se infla a 60 s con relleno.
- Gancho visual (`0–4 s`) → mito obvio que falla (`4–12 s`) → mecanismo en corte (`12–24 s`) → payoff final (`75–95%`).

---

## 4. Escritura al revés y las 3 pruebas del cronómetro

Antes de redactar, lista los **giros reales** (3–4 → Arquitectura A o B; 1–2 → Arquitectura C o descarta el tema). Después escribe **al revés**:
1. **Última frase primero:** la revelación/payoff.
2. **Primera frase después:** la escena/acción más rara que abre la pregunta (sin usar *"No es X, en realidad es Y"* en el segundo 1).
3. **Medio al final:** stakes tempranos, giros cada 10–15 s y última puerta.

Cada guion pasa estas **3 pruebas** al redactarse (~2.7 palabras/s) y otra vez tras generar `web/timeline.json`:
1. **Prueba 1 (Primera frase):** sin título ni portada, ¿abre una pregunta concreta en 0–3 s sin spoilear ni dar un dato cerrado?
2. **Prueba 2 (Cronómetro de respuesta):** ¿la respuesta principal empieza en **≥ 75%** del video (golpe clave **78–93%**)?
3. **Prueba 3 (Tramos muertos):** ¿hay un giro/fallo nuevo cada **10–15 s** (cero tramos planos ≥ 20 s)?

---

## 5. Reglas visuales y de portadas (`9:16`)

- **Video (`1080×1920`, `30 fps`):** fondo blueprint oscuro, primer plano macro en Escena 1, ≥ 50% cortes transversales / rayos X / esquemas animados, cambio visual cada **2–3 s**, subtítulos de 2–4 palabras sincronizados por palabra.
- **Portadas (`assets/*-cover.jpg`):**
  - **100% en español** (sin términos en inglés como `BLEED HOLE` ni unidades imperiales innecesarias).
  - Titular superior grande de **2–4 palabras** en 2 colores de alto contraste (blanco + neón rojo/rosa o cian).
  - Diagrama central limpio **sin micro-etiquetas ilegibles en pantalla de móvil** (máx. 2 etiquetas internas y solo si son grandes y legibles).
  - Píldora inferior de categoría (`AVIACIÓN`, `SOFTWARE`, `INGENIERÍA`, `FÍSICA`).

---

## 6. Esquema estándar `packaging.json` v2

Cada video debe separar los textos y hashtags por plataforma, **sin spoiler** en el caption, **con pregunta para comentarios** y **sin escribir nunca la palabra literal `"Hashtags:"`**:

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
      "description": "Caption sin spoiler + pregunta + fuentes",
      "hashtags": ["#Shorts", "#Tema1", "#Ingenieria", "#DatosCuriosos", "#AprendeRapido"]
    },
    "tiktok": {
      "caption": "Caption sin spoiler + pregunta",
      "hashtags": ["#Tema1", "#Ingenieria", "#DatosCuriosos", "#CienciaCotidiana", "#AprendeRapido"]
    },
    "instagram_facebook": {
      "caption": "Caption sin spoiler + pregunta",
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

## 7. Cadencia, suscripción, especial semanal largo y validación

- **Cadencia escalonada para monetizar sin bloqueo semilla:**
  - **Arranque (semana 1):** **2 Shorts/día** (`09:00` y `20:00 VET`, separación ≥ 10–11 h).
  - **Escala (desde semana 2):** **3 Shorts/día** (`08:00`, `14:00` y `20:00 VET`, separación ≥ 6 h). No subir 4–5 videos juntos el mismo minuto en un canal nuevo.
- **Invitación a suscribirse (sin dañar retención):**
  - En **Shorts (`9:16`):** prohibido pedir suscripción en el gancho o tramo medio (0–75 %). Solo al final (`95–100 %`, tras la respuesta): micro-CTA hablado de 4–6 palabras (≤ 1.8 s, ej. *"Suscríbete para el misterio de mañana."*), píldora visual `🔔 SUSCRÍBETE · NUEVO MISTERIO CADA DÍA` durante el cierre limpio y línea de suscripción en `platforms.youtube.description`.
  - En **Especial semanal largo (`16:9`):** invitación natural a mitad de video (tras el capítulo 2) y cierre de `12 s` con zonas reservadas para la Pantalla Final de YouTube.
- **Especial semanal largo (`16:9`, `1920×1080`, 6–9 min, domingos `17:00 VET`):** compila los 5–6 mejores Shorts recientes con `scripts/build_weekly_longform.py` (marco blueprint lateral sin barras negras, capítulos desde `00:00`, fuentes técnicas, miniatura `1280×720` y **sin `#Shorts`**). Va directo a YouTube vía Zernio Free ilimitado sin ocupar cola de Buffer Free.
- **Voz comercial humana y gratuita (\$0/mes):** **Kokoro-82M v1.0 ONNX (Apache-2.0)** vía `scripts/kokoro_tts.py` con español latinoamericano (`es-419`, sin ceceo), mezcla de estilos (`femenina_humana` o `masculina_documental`) y masterización de estudio FFmpeg (`-14 LUFS`).
- **Validar empaquetados (Shorts `9:16` y largos `16:9`) antes de entregar o hacer commit:**

```bash
python3 scripts/audit_packaging.py
```
