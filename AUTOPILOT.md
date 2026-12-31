# Autopiloto Multirred 100% Gratuito — Aprende Rápido

Arquitectura híbrida **\$0/mes sin tarjeta de crédito y sin esperar auditorías** que cubre las 4 redes sociales desde un solo script (`--provider auto`):

| Proveedor gratuito | Redes asignadas | Límites gratis | Funciones incluidas |
|---|---|---|---|
| **Zernio Free** (`api.zernio.com`) | **YouTube Shorts + TikTok** | 2 cuentas gratis · **ilimitado** | Publicación directa, portadas personalizadas, primer comentario en YouTube, edición de los 4 Shorts ya publicados y analíticas |
| **Buffer Free** (`api.buffer.com` + `uploads.buffer.com`) | **Instagram Reels + Facebook Reels** | 3 canales gratis · **10 Reels en cola/canal** (se libera al publicarse) | API GraphQL + subida directa de video Tus (≤ 100 MB), programación automática en `Reels` |

> Con el monitor de cuota (`quota`) y el trigger diario (`AUTOPILOT_CONFIG.json`), mantenemos **2 videos diarios los 7 días de la semana** (`1:00 PM` y `9:00 PM VET`) sin pasar nunca de los **10 Reels en cola/canal** de Buffer Free (la cola se recarga sola conforme se van publicando).

---

## Activación única (2 pasos gratis, sin tarjeta)

1. **Zernio Free ([zernio.com](https://zernio.com)):** crea cuenta gratis, conecta **YouTube** + **TikTok** y guarda tu API Key como `ZERNIO_API_KEY` (en GitHub Secrets).
2. **Buffer Free ([buffer.com](https://buffer.com)):** crea cuenta gratis, conecta **Instagram** (modo Creador/Profesional) + **Facebook Page**, genera una API Key en *API Settings* (con scopes de escritura/`assets:write` y `assets:read`) y guárdala como `BUFFER_API_KEY`.

> Nunca pegues API keys ni contraseñas en el chat ni en archivos del repositorio.

---

## Voz comercial humana e ilimitada (\$0/mes): Kokoro-82M (Apache-2.0, `es-419`)

El plan gratuito de ElevenLabs (10,000 caracteres/mes) **no incluye licencia comercial** para monetización y se agota en ~11 shorts. Para escalar a **2 videos/día + especial semanal largo** con voz cálida en **español latino (`es-419`, sin ceceo)**:

- Usa [`scripts/kokoro_tts.py`](scripts/kokoro_tts.py) (modelo local **Kokoro-82M v1.0 ONNX**, licencia **Apache-2.0**, mezcla de estilos + masterización de estudio FFmpeg `-14 LUFS`, **\$0/mes** e ilimitado).
- Presets disponibles: **`femenina_humana`** (`ef_dora:0.72,af_heart:0.28`, por defecto), **`masculina_documental`** (`em_alex:0.72,am_michael:0.28`), `dora_pura` y `alex_puro`.
- Ejemplo:

```bash
python3 scripts/kokoro_tts.py \
  --text "¿Qué pasa si se rompe la manguera de freno de un tren?" \
  --voice femenina_humana --lang es-419 --speed 1.02 --out /tmp/prueba.mp3
```

---

## Especial semanal largo para YouTube (`16:9`, 6–9 min)

Publicar 1 compilación semanal en horizontal (domingos **`17:00 VET`**) suma horas de reproducción para el YPP (8,000 h / 365 d) y no gasta cupo de Buffer Free (va directo por Zernio Free ilimitado a YouTube):

```bash
python3 scripts/build_weekly_longform.py \
  --episode-dir longform/ep-01-secretos-ingenieria \
  --title "5 secretos de ingeniería que ves todos los días" \
  --short-dirs videos/video-06-* videos/video-07-* videos/video-08-* videos/video-09-* videos/video-10-* \
  --voice femenina_humana --lang es-419
```

---

## Cadencia fija optimizada (`AUTOPILOT_CONFIG.json`)

- **Shorts diarios (las 4 redes):** **2 videos/día fijos** (`13:00` y `21:00 VET`, separación de `8 h` alineada a los picos de Latinoamérica y EE. UU. hispano).
- **Especial semanal largo (YouTube):** **domingos `17:00 VET`** (`16:9`, 6–9 min).

---

## Comandos (`scripts/autopilot_social.py`)

Todos los comandos validan primero `packaging.json` con [`scripts/audit_packaging.py`](scripts/audit_packaging.py) y aceptan `--dry-run`.

```bash
# Ver cuota en vivo (Buffer IG/FB X/10, Zernio ilimitado, ElevenLabs restante y próximos huecos)
python3 scripts/autopilot_social.py quota --provider auto --times 13:00:00,21:00:00 --timezone America/Caracas

# Ver cuentas conectadas en Zernio Free y Buffer Free
python3 scripts/autopilot_social.py accounts --provider auto

# Corregir las descripciones de los 4 Shorts ya publicados en YouTube (vía Zernio Free)
python3 scripts/autopilot_social.py fix-youtube-published

# Programar un video en las 4 redes gratis (YT+TT -> Zernio, IG+FB -> Buffer)
python3 scripts/autopilot_social.py publish \
  --provider auto \
  --video-dir videos/video-05-barras-de-carga \
  --video-url "https://drive.google.com/file/d/<ID>/view" \
  --schedule 2027-01-01T18:00:00 \
  --timezone America/Caracas

# Programar un lote a 2 videos diarios en horarios pico LATAM (separación de 8 h)
python3 scripts/autopilot_social.py schedule-batch \
  --provider auto \
  --video-dirs videos/video-11-* videos/video-12-* videos/video-13-* videos/video-14-* \
  --start-date 2027-01-01 \
  --times 13:00:00,21:00:00 \
  --timezone America/Caracas

# Leer métricas de YouTube y TikTok (últimos 30 días, vía Zernio Free)
python3 scripts/autopilot_social.py analytics --days 30
```

También puedes dispararlo desde GitHub Actions con [`.github/workflows/autopublish.yml`](.github/workflows/autopublish.yml) (`action=quota`, `action=publish`, etc.).

Para recargar la cola automáticamente sin trabas y a \$0/mes (arquitectura **cero-bloqueos**):
- **Shorts diarios ([`PUBLISH_QUEUE.json`](PUBLISH_QUEUE.json)):** la tarea diaria lee la cuota real de Buffer desde `PUBLISH_QUEUE.json` (sincronizada cada 6 h por [`.github/workflows/rolling-queue.yml`](.github/workflows/rolling-queue.yml) con `--sync-queue`), añade los nuevos videos en `"status": "pending"` y abre un PR en una rama `autopilot/*`.
- **Auto-fusión segura ([`.github/workflows/autopilot-automerge.yml`](.github/workflows/autopilot-automerge.yml)):** valida higiene (sin secretos, sin `out/` ni binarios, sin cambios a `.github/workflows/`), ejecuta `audit_packaging.py` + `unittest`, fusiona el PR en `main` automáticamente, borra la rama y dispara al instante el workflow correspondiente:
  - [`.github/workflows/rolling-queue.yml`](.github/workflows/rolling-queue.yml): sintetiza Kokoro-82M `es-419`, renderiza MP4s en `ubuntu-latest` (con caché de modelos y Playwright) y publica **por proveedor** (Zernio YT+TT → Buffer IG → Buffer FB) guardando cada ID en `PUBLISH_QUEUE.json` al instante para evitar duplicados si ocurre un fallo parcial.
  - [`.github/workflows/weekly-longform.yml`](.github/workflows/weekly-longform.yml): procesa [`LONGFORM_QUEUE.json`](LONGFORM_QUEUE.json) (`refill-longform --render-missing`), compila el especial horizontal `16:9` de los domingos (`17:00 VET`) y lo programa solo en YouTube vía Zernio Free.

---

## Pruebas locales

```bash
python3 scripts/audit_packaging.py
python3 -m unittest discover -s tests -v
```

<!-- pipeline verified 2026-12-31 -->
