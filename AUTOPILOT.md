# Autopiloto Multirred — Aprende Rápido (Zernio API v2)

Sistema automatizado para publicar y programar videos verticales (`9:16`) en **YouTube Shorts, TikTok, Instagram Reels y Facebook Reels**, corregir descripciones ya publicadas en YouTube, sincronizar la marca de Facebook y leer métricas con un solo comando.

## Por qué Zernio API v2
- **2 cuentas gratis para siempre** (sin tarjeta, publicaciones ilimitadas).
- **4 redes completas por \$12/mes** (`YouTube` + `TikTok` gratis; `Instagram` + `Facebook` a \$6 c/u), frente a \$24/mes (Upload-Post) o \$29/mes (Postiz/Blotato).
- **Apps ya verificadas** por YouTube, TikTok y Meta (sin semanas de auditoría ni videos bloqueados en privado).
- Soporta **portadas personalizadas**, **primer comentario automático**, **programación con zona horaria**, **idempotencia**, **edición de Shorts ya publicados** y **analíticas**.

---

## Activación única (2 pasos)

1. Crea una cuenta en [zernio.com](https://zernio.com) y conecta tus redes por OAuth:
   - YouTube + TikTok (gratis).
   - Instagram (en modo Creador/Profesional) + Facebook Page (para cubrir las 4 redes).
2. Genera una **API Key** en el panel de Zernio y guárdala como:
   - Secreto seguro en Antigravity (`ZERNIO_API_KEY`), y/o
   - GitHub Secret `ZERNIO_API_KEY` en `Spyllx/Videos` para usar [`.github/workflows/autopublish.yml`](.github/workflows/autopublish.yml).

> Nunca pegues API keys ni contraseñas en el chat ni en archivos del repositorio.

---

## Comandos (`scripts/autopilot_social.py`)

Todos los comandos validan primero `packaging.json` con [`scripts/audit_packaging.py`](scripts/audit_packaging.py) y aceptan `--dry-run` para probar sin llamar a la red.

```bash
# Ver cuentas conectadas
python3 scripts/autopilot_social.py accounts

# Corregir las descripciones de los 4 Shorts ya publicados en YouTube
python3 scripts/autopilot_social.py fix-youtube-published

# Actualizar foto de perfil, portada y bio de la Página de Facebook
python3 scripts/autopilot_social.py sync-facebook-branding

# Programar un solo video (con archivo local o URL pública / Drive)
python3 scripts/autopilot_social.py publish \
  --video-dir videos/video-05-barras-de-carga \
  --video-url "https://drive.google.com/file/d/<ID>/view" \
  --schedule 2027-01-01T18:00:00 \
  --timezone America/Caracas

# Programar un lote de 5 videos a razón estricta de 1 por día
python3 scripts/autopilot_social.py schedule-batch \
  --video-dirs videos/video-06-* videos/video-07-* videos/video-08-* videos/video-09-* videos/video-10-* \
  --start-date 2027-01-02 \
  --time 18:00:00 \
  --timezone America/Caracas

# Leer métricas de cuentas y publicaciones (últimos 30 días)
python3 scripts/autopilot_social.py analytics --days 30
```

---

## Pruebas locales

```bash
python3 scripts/audit_packaging.py
python3 -m unittest discover -s tests -v
```
