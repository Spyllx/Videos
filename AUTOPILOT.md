# Autopiloto Multirred 100% Gratuito — Aprende Rápido

Arquitectura híbrida **\$0/mes sin tarjeta de crédito y sin esperar auditorías** que cubre las 4 redes sociales desde un solo script (`--provider auto`):

| Proveedor gratuito | Redes asignadas | Límites gratis | Funciones incluidas |
|---|---|---|---|
| **Zernio Free** (`api.zernio.com`) | **YouTube Shorts + TikTok** | 2 cuentas gratis · **ilimitado** | Publicación directa, portadas personalizadas, primer comentario en YouTube, edición de los 4 Shorts ya publicados y analíticas |
| **Buffer Free** (`api.buffer.com` + `uploads.buffer.com`) | **Instagram Reels + Facebook Reels** | 3 canales gratis · **10 Reels en cola/canal** (se libera al publicarse) | API GraphQL + subida directa de video Tus (≤ 100 MB), programación automática en `Reels` |

> Como subimos lotes de **5 videos a 1 diario**, la cola gratuita de Buffer (10/canal) se libera sola cada semana y nunca necesitas pagar.

---

## Activación única (2 pasos gratis, sin tarjeta)

1. **Zernio Free ([zernio.com](https://zernio.com)):** crea cuenta gratis, conecta **YouTube** + **TikTok** y guarda tu API Key como `ZERNIO_API_KEY` (en la tarjeta segura de Antigravity y/o GitHub Secrets).
2. **Buffer Free ([buffer.com](https://buffer.com)):** crea cuenta gratis, conecta **Instagram** (modo Creador/Profesional) + **Facebook Page**, genera una API Key en *API Settings* (con scopes de escritura/`assets:write` y `assets:read`) y guárdala como `BUFFER_API_KEY`.

> Nunca pegues API keys ni contraseñas en el chat ni en archivos del repositorio.

---

## Comandos (`scripts/autopilot_social.py`)

Todos los comandos validan primero `packaging.json` con [`scripts/audit_packaging.py`](scripts/audit_packaging.py) y aceptan `--dry-run`.

```bash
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

# Programar un lote de 5 videos a razón estricta de 1 por día
python3 scripts/autopilot_social.py schedule-batch \
  --provider auto \
  --video-dirs videos/video-06-* videos/video-07-* videos/video-08-* videos/video-09-* videos/video-10-* \
  --start-date 2027-01-02 \
  --time 18:00:00 \
  --timezone America/Caracas

# Leer métricas de YouTube y TikTok (últimos 30 días, vía Zernio Free)
python3 scripts/autopilot_social.py analytics --days 30
```

También puedes dispararlo desde GitHub Actions con [`.github/workflows/autopublish.yml`](.github/workflows/autopublish.yml).

---

## Pruebas locales

```bash
python3 scripts/audit_packaging.py
python3 -m unittest discover -s tests -v
```
