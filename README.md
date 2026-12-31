# Videos — Shorts / Reels / TikTok

Repositorio modular de videos cortos explicativos en formato vertical `9:16` (`1080×1920`, `30 fps`).

## Índice de videos

| # | Video | Carpeta | Formato |
|---|-------|---------|---------|
| 3 | Por qué casi todos los aviones son blancos | [`videos/video-03-aviones-blancos/`](videos/video-03-aviones-blancos/) | `1080×1920`, 30 fps (~40 s) |
| 4 | ¿Para qué sirve el agujero de la ventana del avión? | [`videos/video-04-agujero-ventana-avion/`](videos/video-04-agujero-ventana-avion/) | `1080×1920`, 30 fps (~54 s) |
| 5 | La "trampa" en las barras de carga | [`videos/video-05-barras-de-carga/`](videos/video-05-barras-de-carga/) | `1080×1920`, 30 fps (~55 s) |
| 11 | ¿Por qué los puentes gigantes tienen huecos dentados en el asfalto? | [`videos/video-11-juntas-expansion-puente/`](videos/video-11-juntas-expansion-puente/) | `1080×1920`, 30 fps (~58 s · Arq. B) |
| 12 | ¿Por qué los aviones modernos doblan hacia arriba la punta de sus alas? | [`videos/video-12-alas-avion-hacia-arriba/`](videos/video-12-alas-avion-hacia-arriba/) | `1080×1920`, 30 fps (~58 s · Arq. A) |

## Estándares y herramientas

- [`branding/`](branding/) — Kit gráfico oficial en estilo blueprint oscuro: foto de perfil (`1080×1080`), banner de YouTube (`2560×1440`) y portada de Facebook (`1640×624`).
- [`FORMULA.md`](FORMULA.md) — Fórmula narrativa y de producción v2 basada en el benchmark de **@Stupy_Doo**, **@MildlyElsewhere**, **@zackdfilms** y Argo YTA (3 arquitecturas, escritura al revés, 3 pruebas del cronómetro, portadas `9:16` y `packaging.json` v2).
- [`BRANDING_FIXES.md`](BRANDING_FIXES.md) — Guía lista para copiar con la unificación de handles, bios y correcciones manuales en YouTube, TikTok, Instagram y Facebook.
- [`AUTOPILOT.md`](AUTOPILOT.md) — Guía del autopiloto multirred **100% gratuito (`Zernio Free` + `Buffer Free`)**: YouTube + TikTok ilimitados en Zernio, Instagram + Facebook Reels en Buffer.
- [`scripts/autopilot_social.py`](scripts/autopilot_social.py) — CLI sin dependencias externas que integra `audit_packaging.py` y enrutamiento automático gratuito (`--provider auto`).
- [`.github/workflows/autopublish.yml`](.github/workflows/autopublish.yml) — Workflow manual de GitHub Actions que usa `secrets.ZERNIO_API_KEY` y `secrets.BUFFER_API_KEY`.
- [`scripts/audit_packaging.py`](scripts/audit_packaging.py) — Validador automático de empaquetados v2 (anti-spoilers de formato, anti-`"Hashtags:"`, pregunta para comentarios, fuentes y hashtags por plataforma).

```bash
python3 scripts/audit_packaging.py
```
