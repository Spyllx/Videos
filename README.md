# Videos — Shorts / Reels / TikTok

Repositorio modular de videos cortos explicativos en formato vertical `9:16` (`1080×1920`, `30 fps`) con modelos **3D PBR reales** (Three.js r170 MIT offline), voz humana comercial gratuita (`Kokoro-82M`, `es-419`), ping subliminal LATAM sin copyright y loop continuo.

## Índice de videos

| # | Video | Carpeta | Formato |
|---|-------|---------|---------|
| 3 | Por qué casi todos los aviones son blancos | [`videos/video-03-aviones-blancos/`](videos/video-03-aviones-blancos/) | `1080×1920`, 30 fps (~40 s) |
| 4 | ¿Para qué sirve el agujero de la ventana del avión? | [`videos/video-04-agujero-ventana-avion/`](videos/video-04-agujero-ventana-avion/) | `1080×1920`, 30 fps (~54 s) |
| 5 | La "trampa" en las barras de carga | [`videos/video-05-barras-de-carga/`](videos/video-05-barras-de-carga/) | `1080×1920`, 30 fps (~55 s) |
| 6 | ¿Para qué sirven las bolas naranjas en los cables de alta tensión? | [`videos/video-06-bolas-naranjas-cables/`](videos/video-06-bolas-naranjas-cables/) | `1080×1920`, 30 fps (~54 s) |
| 7 | ¿Cómo evitan los rascacielos caer con el viento? | [`videos/video-07-rascacielos-viento/`](videos/video-07-rascacielos-viento/) | `1080×1920`, 30 fps (~56 s) |
| 8 | ¿Por qué casi todas las tapas de alcantarilla son redondas? | [`videos/video-08-tapa-alcantarilla-redonda/`](videos/video-08-tapa-alcantarilla-redonda/) | `1080×1920`, 30 fps (~40 s) |
| 9 | ¿Por qué un tren de carga se frena solo si se rompe una manguera? | [`videos/video-09-frenos-tren-carga/`](videos/video-09-frenos-tren-carga/) | `1080×1920`, 30 fps (~55 s) |
| 10 | ¿Por qué un código QR sigue funcionando aunque le falte un pedazo? | [`videos/video-10-codigo-qr-roto/`](videos/video-10-codigo-qr-roto/) | `1080×1920`, 30 fps (~50 s) |
| 11 | ¿Por qué los puentes gigantes tienen huecos dentados en el asfalto? | [`videos/video-11-juntas-expansion-puente/`](videos/video-11-juntas-expansion-puente/) | `1080×1920`, 30 fps (~57 s · Arq. B) |
| 12 | ¿Por qué los aviones modernos doblan hacia arriba la punta de sus alas? | [`videos/video-12-alas-avion-hacia-arriba/`](videos/video-12-alas-avion-hacia-arriba/) | `1080×1920`, 30 fps (~53 s · Arq. A) |
| 13 | Por qué la puerta de tu microondas tiene esa rejilla llena de huecos | [`videos/video-13-vidrio-microondas-malla/`](videos/video-13-vidrio-microondas-malla/) | `1080×1920`, 30 fps (~50 s · **3D Three.js · Plantilla estándar v3**) |

## Estándares y herramientas

- [`branding/`](branding/) — Kit gráfico oficial en estilo blueprint oscuro: foto de perfil (`1080×1080`), banner de YouTube (`2560×1440`) y portada de Facebook (`1640×624`).
- [`FORMULA.md`](FORMULA.md) — Fórmula narrativa y técnica **v3 (3D + Retención + Loop + Drive organizado)**: 4 cortes rápidos iniciales, modelos 3D PBR offline, ping subliminal LATAM, CTA compartir + seguir, loop continuo al Frame `0`, 3 pruebas del cronómetro, `packaging.json` v2 y respaldo por carpetas en Google Drive (`Aprende Rápido/<video-XX-slug>/`).
- [`scripts/vendor/three.module.min.js`](scripts/vendor/three.module.min.js) — Motor **Three.js r170 (MIT)** empaquetado offline (`scripts/vendor/LICENSE-THREE.txt`), renderizable vía ANGLE/SwiftShader en Playwright sin internet.
- [`scripts/kokoro_tts.py`](scripts/kokoro_tts.py) — Síntesis de voz comercial gratuita (**Kokoro-82M ONNX**, Apache-2.0, `es-419`, `femenina_humana`, masterización `-14 LUFS`).
- [`scripts/sfx_retention.py`](scripts/sfx_retention.py) — Síntesis procedural original sin copyright de pings sutiles de notificación inspirados en Samsung One UI (LATAM #1).
- [`scripts/build_weekly_longform.py`](scripts/build_weekly_longform.py) — Compilador semanal horizontal `16:9` (`1920×1080`, domingos `17:00 VET`, YouTube vía Zernio Free).
- [`BRANDING_FIXES.md`](BRANDING_FIXES.md) — Guía lista para copiar con la unificación de handles, bios y correcciones manuales en YouTube, TikTok, Instagram y Facebook.
- [`AUTOPILOT.md`](AUTOPILOT.md) — Guía del autopiloto multirred **100% gratuito (`Zernio Free` + `Buffer Free`)**: YouTube + TikTok ilimitados en Zernio, Instagram + Facebook Reels en Buffer.
- [`scripts/autopilot_social.py`](scripts/autopilot_social.py) — CLI sin dependencias externas que integra `audit_packaging.py`, enrutamiento automático gratuito (`--provider auto`), recarga de colas y sincronización de cuotas.
- [`scripts/audit_packaging.py`](scripts/audit_packaging.py) — Validador automático de empaquetados v2 (anti-spoilers, anti-`"Hashtags:"`, pregunta para comentarios, fuentes y hashtags por plataforma).

```bash
python3 scripts/audit_packaging.py
```
