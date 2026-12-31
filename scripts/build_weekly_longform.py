#!/usr/bin/env python3
"""Weekly 16:9 YouTube documentary compiler ($0/month, Apache-2.0 Kokoro es-419).

Compiles 5-6 vertical (9:16) Shorts into a true horizontal 1920x1080 30fps
weekly documentary special designed to unlock YouTube Partner Program watch
hours (8,000 h / 365 days) and higher long-form RPM — without touching Buffer
Free's 10-post queue (published directly to YouTube via Zernio Free).

Pipeline:
  - Generates humanized Kokoro-82M es-419 narration for intro, natural mid-roll
    subscribe invitation (after chapter 2), and 12 s end-screen outro.
  - Renders crisp dark-blueprint 1920x1080 overlay frames (left 9:16 video
    viewport + right documentary panel with progress, technical sources, and
    subscribe pill) plus a 1280x720 Spanish YouTube thumbnail via Playwright.
  - Composites and concatenates all segments via FFmpeg (-14 LUFS) into
    out/<slug>-16x9.mp4.
  - Writes and audits 16:9 packaging.json with auto-generated YouTube Chapters
    starting at 00:00 and NO #Shorts hashtag.
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import audit_packaging  # noqa: E402
import kokoro_tts  # noqa: E402

MIDROLL_CTA_TEXT = (
    "Si te gusta descubrir cómo funcionan estas cosas por dentro, suscríbete a Aprende Rápido: "
    "publicamos misterios técnicos todos los días y un especial completo cada domingo."
)
OUTRO_CTA_TEXT = (
    "¿Cuál de estos misterios de ingeniería te sorprendió más? Cuéntamelo en los comentarios "
    "y suscríbete para no perderte el próximo especial del domingo. Aquí te dejo otro video "
    "para seguir aprendiendo."
)
DESCRIPTION_SUBSCRIBE_LINE = (
    "🔔 Suscríbete a Aprende Rápido para descubrir 2–3 misterios técnicos cada día "
    "y un especial largo cada domingo."
)
DEFAULT_LONGFORM_HASHTAGS = [
    "#Ingenieria",
    "#CienciaCotidiana",
    "#Tecnologia",
    "#Documental",
    "#AprendeRapido",
]


def format_timestamp(seconds: float) -> str:
    total = max(0, int(round(seconds)))
    hours = total // 3600
    mins = (total % 3600) // 60
    secs = total % 60
    if hours > 0:
        return f"{hours}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def build_longform_packaging(
    episode_id: str,
    title: str,
    chapters: list[dict[str, Any]],
    sources: list[str],
    comment_question: str = "¿Cuál de estos misterios de ingeniería te sorprendió más?",
) -> dict[str, Any]:
    dedup_sources: list[str] = []
    seen: set[str] = set()
    for src in sources:
        clean = str(src).strip()
        if clean and clean.lower() not in seen:
            seen.add(clean.lower())
            dedup_sources.append(clean)
    if not dedup_sources:
        dedup_sources.append("Aprende Rápido — Archivo de ingeniería y física cotidiana")

    chapter_lines = [f"{format_timestamp(ch['start'])} {ch['label']}" for ch in chapters]
    if not chapter_lines or not chapter_lines[0].startswith("00:00"):
        chapter_lines.insert(0, "00:00 Introducción")

    lead_caption = (
        f"{len([c for c in chapters if c.get('is_short')])} misterios reales de ingeniería, "
        "física y tecnología explicados por dentro paso a paso en este especial semanal."
    )
    sources_block = "\n".join(f"• {s}" for s in dedup_sources[:12])
    description = (
        f"{lead_caption}\n\n"
        f"{DESCRIPTION_SUBSCRIBE_LINE}\n\n"
        f"{comment_question}\n\n"
        "Capítulos:\n"
        + "\n".join(chapter_lines)
        + "\n\nFuentes técnicas:\n"
        + sources_block
    )

    return {
        "video_id": episode_id,
        "category": "Especial semanal de ingeniería",
        "title": title[:95],
        "caption": lead_caption,
        "comment_question": comment_question,
        "sources": dedup_sources[:12],
        "compiled_shorts": [c["video_id"] for c in chapters if c.get("is_short") and c.get("video_id")],
        "hashtags": list(DEFAULT_LONGFORM_HASHTAGS),
        "platforms": {
            "youtube": {
                "description": description,
                "hashtags": list(DEFAULT_LONGFORM_HASHTAGS),
            }
        },
        "format": {
            "aspect_ratio": "16:9",
            "width": 1920,
            "height": 1080,
            "fps": 30,
        },
    }


def _find_cover(video_dir: Path) -> Path | None:
    assets_dir = video_dir / "assets"
    if not assets_dir.is_dir():
        return None
    for pat in ("*-cover.jpg", "*-cover.jpeg", "*-cover.png"):
        matches = sorted(assets_dir.glob(pat))
        if matches:
            return matches[0]
    return None


def _find_mp4(video_dir: Path) -> Path | None:
    out_dir = video_dir / "out"
    if not out_dir.is_dir():
        return None
    mp4s = sorted(out_dir.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)
    return mp4s[0] if mp4s else None


def _probe_duration(media_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        text=True,
    ).strip()
    return float(out)


def _img_data_uri(path: Path | None) -> str:
    if not path or not path.is_file():
        return ""
    mime = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def _estimate_short_duration(video_dir: Path) -> float:
    mp4 = _find_mp4(video_dir)
    if mp4:
        try:
            return _probe_duration(mp4)
        except Exception:
            pass
    tl = video_dir / "web" / "timeline.json"
    if tl.is_file():
        try:
            return float(json.loads(tl.read_text(encoding="utf-8")).get("duration") or 52.0)
        except Exception:
            pass
    return 52.0


def _collect_shorts(raw_dirs: list[str]) -> list[dict[str, Any]]:
    collected: list[dict[str, Any]] = []
    for raw in raw_dirs:
        p = Path(raw)
        if not p.is_absolute():
            p = REPO_ROOT / p
        pkg_path = p / "packaging.json"
        if not pkg_path.is_file():
            raise FileNotFoundError(f"Falta packaging.json en {p}")
        pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
        collected.append(
            {
                "dir": p,
                "video_id": pkg.get("video_id") or p.name,
                "title": str(pkg.get("title") or p.name).strip(),
                "category": str(pkg.get("category") or "Ingeniería").strip(),
                "sources": list(pkg.get("sources") or []),
                "duration": _estimate_short_duration(p),
                "cover": _find_cover(p),
                "mp4": _find_mp4(p),
            }
        )
    return collected


def _compute_chapters(
    shorts: list[dict[str, Any]],
    intro_dur: float,
    midroll_dur: float,
    midroll_after: int = 2,
) -> list[dict[str, Any]]:
    chapters: list[dict[str, Any]] = [
        {"start": 0.0, "label": "Introducción", "is_short": False}
    ]
    cursor = intro_dur
    for idx, item in enumerate(shorts, start=1):
        chapters.append(
            {
                "start": cursor,
                "label": f"Capítulo {idx}: {item['title']}",
                "is_short": True,
                "video_id": item["video_id"],
            }
        )
        cursor += float(item["duration"])
        if idx == midroll_after and idx < len(shorts):
            cursor += midroll_dur
    chapters.append({"start": cursor, "label": "Conclusión y próximo especial", "is_short": False})
    return chapters


def _base_blueprint_css(width: int = 1920, height: int = 1080) -> str:
    return f"""
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    html, body {{
      width: {width}px; height: {height}px; overflow: hidden;
      background: transparent;
      font-family: "Inter Display", "Inter", "Liberation Sans", sans-serif;
      color: #f3f7fc;
    }}
    .bg-full {{
      position: absolute; inset: 0;
      background:
        radial-gradient(circle at 22% 20%, rgba(0,229,255,0.12), transparent 45%),
        radial-gradient(circle at 82% 80%, rgba(255,59,92,0.09), transparent 48%),
        #070b14;
    }}
    .grid-minor {{
      position: absolute; inset: 0;
      background-image:
        linear-gradient(to right, rgba(0,229,255,0.036) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(0,229,255,0.036) 1px, transparent 1px);
      background-size: 36px 36px;
    }}
    .grid-major {{
      position: absolute; inset: 0;
      background-image:
        linear-gradient(to right, rgba(0,229,255,0.08) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(0,229,255,0.08) 1px, transparent 1px);
      background-size: 180px 180px;
    }}
    .sub-pill {{
      display: inline-flex; align-items: center; gap: 14px;
      padding: 16px 34px; border-radius: 999px;
      background: rgba(12, 24, 42, 0.94);
      border: 2.5px solid #ff3b5c;
      box-shadow: 0 0 28px rgba(255,59,92,0.34);
      font-size: 24px; font-weight: 900; letter-spacing: 0.06em;
      text-transform: uppercase;
    }}
    """


def _render_html_png(page: Any, html: str, out_path: Path, transparent: bool = False, as_jpg: bool = False) -> None:
    tmp_html = out_path.parent / f"._{out_path.stem}.html"
    tmp_html.write_text(html, encoding="utf-8")
    page.goto(f"file://{tmp_html}", wait_until="load")
    page.wait_for_timeout(120)
    if as_jpg:
        from PIL import Image

        png = page.screenshot(type="png", omit_background=False)
        img = Image.open(io.BytesIO(png)).convert("RGB")
        img.save(out_path, format="JPEG", quality=92, optimize=True)
    else:
        page.screenshot(path=str(out_path), type="png", omit_background=transparent)
    tmp_html.unlink(missing_ok=True)


def _chrome_exec() -> str | None:
    p = Path("/usr/bin/google-chrome")
    return str(p) if p.is_file() else None


def _render_visual_assets(
    episode_dir: Path,
    slug: str,
    title: str,
    shorts: list[dict[str, Any]],
) -> dict[str, Path]:
    from playwright.sync_api import sync_playwright

    work_dir = episode_dir / "out" / "longform_assets"
    work_dir.mkdir(parents=True, exist_ok=True)
    thumb_path = episode_dir / "assets" / f"{slug}-thumb-16x9.jpg"
    thumb_path.parent.mkdir(parents=True, exist_ok=True)

    paths: dict[str, Path] = {"thumb": thumb_path}
    exe = _chrome_exec()

    with sync_playwright() as p:
        launch_kwargs: dict[str, Any] = {
            "headless": True,
            "args": ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
        }
        if exe:
            launch_kwargs["executable_path"] = exe
        browser = p.chromium.launch(**launch_kwargs)
        page_1080 = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)

        # 1. Intro card (mosaic of covers + title)
        mosaic_imgs = "".join(
            f'<img src="{_img_data_uri(s["cover"])}" style="width:100%;height:100%;object-fit:cover;border-radius:18px;border:2px solid rgba(0,229,255,0.4);opacity:0.92;"/>'
            for s in shorts[:4]
            if s["cover"]
        )
        intro_html = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"/><style>{_base_blueprint_css()}</style></head>
        <body><div class="bg-full"></div><div class="grid-minor"></div><div class="grid-major"></div>
        <div style="position:relative;width:1920px;height:1080px;display:flex;align-items:center;padding:80px 100px;gap:70px;">
          <div style="flex:1.1;">
            <div style="display:inline-block;padding:12px 26px;border-radius:999px;border:2px solid #00e5ff;color:#00e5ff;font-size:22px;font-weight:900;letter-spacing:0.12em;margin-bottom:28px;">ESPECIAL SEMANAL · APRENDE RÁPIDO</div>
            <div style="font-size:74px;font-weight:900;line-height:1.06;margin-bottom:28px;">{title}</div>
            <div style="font-size:30px;color:#9bb0cb;line-height:1.4;margin-bottom:44px;">{len(shorts)} misterios técnicos explicados por dentro con esquemas reales y fuentes verificables.</div>
            <div class="sub-pill">🔔 SUSCRÍBETE · NUEVOS MISTERIOS CADA DÍA</div>
          </div>
          <div style="flex:0.9;display:grid;grid-template-columns:1fr 1fr;gap:22px;height:820px;">{mosaic_imgs}</div>
        </div></body></html>"""
        intro_path = work_dir / "intro_card.png"
        _render_html_png(page_1080, intro_html, intro_path)
        paths["intro"] = intro_path

        # 2. Mid-roll subscribe card
        midroll_html = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"/><style>{_base_blueprint_css()}</style></head>
        <body><div class="bg-full"></div><div class="grid-minor"></div><div class="grid-major"></div>
        <div style="position:relative;width:1920px;height:1080px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:80px;">
          <div style="font-size:28px;color:#00e5ff;font-weight:900;letter-spacing:0.14em;margin-bottom:24px;">APRENDE RÁPIDO · INGENIERÍA Y CIENCIA</div>
          <div style="font-size:78px;font-weight:900;line-height:1.08;max-width:1300px;margin-bottom:36px;">¿Te gusta ver cómo funcionan <span style="color:#00e5ff;">estas cosas por dentro?</span></div>
          <div class="sub-pill" style="font-size:34px;padding:24px 58px;">🔔 SUSCRÍBETE AHORA · 2–3 VIDEOS DIARIOS + ESPECIAL DEL DOMINGO</div>
        </div></body></html>"""
        midroll_path = work_dir / "midroll_subscribe.png"
        _render_html_png(page_1080, midroll_html, midroll_path)
        paths["midroll"] = midroll_path

        # 3. End-screen outro (leaves dedicated YouTube End-Screen slots clean!)
        outro_html = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"/><style>{_base_blueprint_css()}</style></head>
        <body><div class="bg-full"></div><div class="grid-minor"></div><div class="grid-major"></div>
        <div style="position:relative;width:1920px;height:1080px;padding:90px 120px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="text-align:center;">
            <div style="font-size:26px;color:#00e5ff;font-weight:900;letter-spacing:0.14em;margin-bottom:14px;">GRACIAS POR VER · APRENDE RÁPIDO</div>
            <div style="font-size:62px;font-weight:900;">Sigue destapando secretos técnicos</div>
          </div>
          <div style="display:flex;justify-content:space-around;align-items:center;height:500px;">
            <div style="width:320px;height:320px;border-radius:50%;border:3px dashed rgba(255,59,92,0.75);display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,59,92,0.08);">
              <div style="font-size:52px;margin-bottom:10px;">🔔</div>
              <div style="font-size:26px;font-weight:900;color:#ff738b;">SUSCRÍBETE</div>
            </div>
            <div style="width:680px;height:382px;border-radius:24px;border:3px dashed rgba(0,229,255,0.72);display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,229,255,0.07);">
              <div style="font-size:24px;font-weight:900;color:#7ce8ff;letter-spacing:0.08em;">SIGUIENTE ESPECIAL</div>
              <div style="font-size:20px;color:#9bb0cb;margin-top:8px;">(Espacio reservado para Pantalla Final de YouTube)</div>
            </div>
          </div>
          <div style="text-align:center;font-size:28px;color:#9bb0cb;">Comenta cuál capítulo te sorprendió más 👇</div>
        </div></body></html>"""
        outro_path = work_dir / "endscreen_outro.png"
        _render_html_png(page_1080, outro_html, outro_path)
        paths["outro"] = outro_path

        # 4. Transparent overlay frame per chapter (left viewport x=86,y=36,w=568,h=1008)
        for idx, item in enumerate(shorts, start=1):
            checklist = "".join(
                f'<div style="display:flex;align-items:center;gap:14px;padding:12px 18px;border-radius:12px;'
                f'background:{"rgba(0,229,255,0.16)" if i == idx else "rgba(15,25,44,0.65)"};'
                f'border:1.5px solid {"#00e5ff" if i == idx else "rgba(148,179,219,0.22)"};'
                f'color:{"#ffffff" if i == idx else "#8fa6c2"};font-size:22px;font-weight:{"800" if i == idx else "600"};">'
                f'<span style="color:{"#00e5ff" if i == idx else ("#22e58a" if i < idx else "#5d7390")};">{"▶" if i == idx else ("✓" if i < idx else f"{i:02d}")}</span>'
                f'<span>{s["title"][:48]}</span></div>'
                for i, s in enumerate(shorts, start=1)
            )
            sources_html = "".join(
                f'<div style="font-size:19px;color:#9bb0cb;margin-top:8px;">• {src[:82]}</div>'
                for src in item["sources"][:2]
            )
            # Punch transparent hole at left viewport (86,36,568,1008) using clip-path/box positioning
            ch_html = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"/><style>{_base_blueprint_css()}</style></head>
            <body style="background:transparent;">
              <!-- Solid blueprint bands framing the transparent 9:16 hole at x=86,y=36,w=568,h=1008 -->
              <div style="position:absolute;left:0;top:0;width:86px;height:1080px;background:#070b14;"></div>
              <div style="position:absolute;left:86px;top:0;width:568px;height:36px;background:#070b14;"></div>
              <div style="position:absolute;left:86px;top:1044px;width:568px;height:36px;background:#070b14;"></div>
              <div style="position:absolute;left:654px;top:0;width:1266px;height:1080px;background:radial-gradient(circle at 80% 25%, rgba(0,229,255,0.10), transparent 48%),#070b14;">
                <div class="grid-minor"></div><div class="grid-major"></div>
              </div>
              <div style="position:absolute;left:82px;top:32px;width:576px;height:1016px;border:3px solid rgba(0,229,255,0.68);border-radius:16px;pointer-events:none;"></div>
              <div style="position:absolute;left:716px;top:70px;right:90px;bottom:64px;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div style="font-size:22px;font-weight:900;color:#00e5ff;letter-spacing:0.14em;margin-bottom:14px;">CAPÍTULO {idx} DE {len(shorts)} · {item["category"].upper()}</div>
                  <div style="font-size:50px;font-weight:900;line-height:1.10;margin-bottom:28px;">{item["title"]}</div>
                  <div style="display:flex;flex-direction:column;gap:12px;">{checklist}</div>
                </div>
                <div>
                  <div style="padding:18px 22px;border-radius:16px;background:rgba(12,22,38,0.88);border:1.5px solid rgba(148,179,219,0.28);margin-bottom:22px;">
                    <div style="font-size:18px;font-weight:900;color:#00e5ff;letter-spacing:0.1em;">FUENTES TÉCNICAS</div>
                    {sources_html}
                  </div>
                  <div class="sub-pill">🔔 SUSCRÍBETE · APRENDE RÁPIDO</div>
                </div>
              </div>
            </body></html>"""
            ch_path = work_dir / f"overlay_ch{idx:02d}.png"
            _render_html_png(page_1080, ch_html, ch_path, transparent=True)
            paths[f"ch{idx:02d}"] = ch_path

        # 5. 1280x720 high-contrast Spanish thumbnail
        page_720 = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
        thumb_imgs = "".join(
            f'<img src="{_img_data_uri(s["cover"])}" style="width:100%;height:100%;object-fit:cover;border-radius:14px;border:2px solid #00e5ff;"/>'
            for s in shorts[:3]
            if s["cover"]
        )
        thumb_html = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"/><style>{_base_blueprint_css(1280, 720)}</style></head>
        <body><div class="bg-full"></div><div class="grid-minor"></div><div class="grid-major"></div>
        <div style="position:relative;width:1280px;height:720px;display:flex;align-items:center;padding:42px 54px;gap:38px;">
          <div style="flex:1.05;">
            <div style="display:inline-block;padding:8px 20px;border-radius:999px;background:#ff3b5c;color:#fff;font-size:20px;font-weight:900;letter-spacing:0.08em;margin-bottom:20px;">ESPECIAL {len(shorts)} MISTERIOS</div>
            <div style="font-size:66px;font-weight:900;line-height:1.02;text-transform:uppercase;text-shadow:0 6px 24px rgba(0,0,0,0.85);">SECRETOS<br/><span style="color:#00e5ff;">DE INGENIERÍA</span></div>
          </div>
          <div style="flex:1.15;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;height:560px;">{thumb_imgs}</div>
        </div></body></html>"""
        _render_html_png(page_720, thumb_html, thumb_path, as_jpg=True)
        browser.close()

    return paths


def _encode_still_segment(img_path: Path, wav_path: Path, out_mp4: Path, extra_pad: float = 0.8) -> None:
    dur = _probe_duration(wav_path) + extra_pad
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-loop", "1", "-t", f"{dur:.3f}", "-i", str(img_path),
            "-i", str(wav_path),
            "-filter_complex", f"[1:a]apad=whole_dur={dur:.3f},atrim=0:{dur:.3f},aresample=48000,aformat=channel_layouts=stereo[a]",
            "-map", "0:v", "-map", "[a]",
            "-vf", "scale=1920:1080,fps=30,format=yuv420p",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(out_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def _encode_chapter_segment(short_mp4: Path, overlay_png: Path, out_mp4: Path) -> None:
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(short_mp4),
            "-i", str(overlay_png),
            "-filter_complex",
            "[0:v]scale=568:1008:flags=lanczos,fps=30,pad=1920:1080:86:36:color=#070b14[base];"
            "[base][1:v]overlay=0:0,format=yuv420p[v];"
            "[0:a]loudnorm=I=-14:TP=-1.5:LRA=8,aresample=48000,aformat=channel_layouts=stereo[a]",
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-shortest",
            str(out_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Compilador semanal 16:9 para YouTube ($0/mes)")
    parser.add_argument("--episode-dir", required=True, help="Carpeta salida, ej. longform/ep-01-secretos-ingenieria")
    parser.add_argument("--title", required=True, help="Título en español del especial")
    parser.add_argument("--short-dirs", nargs="+", required=True, help="Carpetas videos/video-XX-* a compilar")
    parser.add_argument("--voice", default="femenina_humana")
    parser.add_argument("--lang", default="es-419")
    parser.add_argument("--render-missing", action="store_true", help="Renderiza Shorts sin MP4 local antes de compilar")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    episode_dir = Path(args.episode_dir)
    if not episode_dir.is_absolute():
        episode_dir = REPO_ROOT / episode_dir
    slug = episode_dir.name
    shorts = _collect_shorts(args.short_dirs)
    sources = [src for s in shorts for src in s["sources"]]

    if args.dry_run:
        chapters = _compute_chapters(shorts, intro_dur=10.0, midroll_dur=9.0, midroll_after=2)
        pkg = build_longform_packaging(slug, args.title, chapters, sources)
        est_total = sum(s["duration"] for s in shorts) + 10.0 + 9.0 + 12.0
        print(
            json.dumps(
                {
                    "dryRun": True,
                    "episodeDir": str(episode_dir),
                    "voice": args.voice,
                    "lang": args.lang,
                    "estimatedDurationSec": round(est_total, 2),
                    "shortCount": len(shorts),
                    "chapters": chapters,
                    "packaging": pkg,
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    for item in shorts:
        if not item["mp4"] and args.render_missing:
            vdir = item["dir"]
            if (vdir / "generate_audio.py").is_file():
                subprocess.run([sys.executable, "generate_audio.py"], cwd=vdir, check=True)
            if _find_mp4(vdir) is None and (vdir / "render_video.py").is_file():
                subprocess.run([sys.executable, "render_video.py", "--workers", "3"], cwd=vdir, check=True)
            item["mp4"] = _find_mp4(vdir)
            item["duration"] = _estimate_short_duration(vdir)
        if not item["mp4"]:
            raise FileNotFoundError(f"Falta MP4 renderizado en {item['dir'] / 'out'}")

    out_dir = episode_dir / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    work_dir = out_dir / "longform_work"
    work_dir.mkdir(parents=True, exist_ok=True)

    intro_text = (
        f"Bienvenidos a Aprende Rápido. En este especial reunimos {len(shorts)} misterios reales "
        "de ingeniería y tecnología explicados por dentro paso a paso."
    )
    intro_wav = work_dir / "intro.wav"
    midroll_wav = work_dir / "midroll.wav"
    outro_wav = work_dir / "outro.wav"

    intro_meta = kokoro_tts.synthesize_spanish_wav(intro_text, intro_wav, voice=args.voice, lang=args.lang)
    midroll_meta = kokoro_tts.synthesize_spanish_wav(MIDROLL_CTA_TEXT, midroll_wav, voice=args.voice, lang=args.lang)
    kokoro_tts.synthesize_spanish_wav(OUTRO_CTA_TEXT, outro_wav, voice=args.voice, lang=args.lang)

    assets = _render_visual_assets(episode_dir, slug, args.title, shorts)

    segments: list[Path] = []
    intro_mp4 = work_dir / "00_intro.mp4"
    _encode_still_segment(assets["intro"], intro_wav, intro_mp4, extra_pad=0.7)
    segments.append(intro_mp4)
    intro_dur = _probe_duration(intro_mp4)

    midroll_mp4 = work_dir / "midroll_sub.mp4"
    _encode_still_segment(assets["midroll"], midroll_wav, midroll_mp4, extra_pad=0.7)
    midroll_dur = _probe_duration(midroll_mp4)

    actual_chapters: list[dict[str, Any]] = [{"start": 0.0, "label": "Introducción", "is_short": False}]
    cursor = intro_dur
    for idx, item in enumerate(shorts, start=1):
        ch_mp4 = work_dir / f"ch_{idx:02d}.mp4"
        _encode_chapter_segment(item["mp4"], assets[f"ch{idx:02d}"], ch_mp4)
        ch_dur = _probe_duration(ch_mp4)
        actual_chapters.append(
            {
                "start": cursor,
                "label": f"Capítulo {idx}: {item['title']}",
                "is_short": True,
                "video_id": item["video_id"],
            }
        )
        segments.append(ch_mp4)
        cursor += ch_dur
        if idx == 2 and idx < len(shorts):
            segments.append(midroll_mp4)
            cursor += midroll_dur

    outro_mp4 = work_dir / "99_outro.mp4"
    _encode_still_segment(assets["outro"], outro_wav, outro_mp4, extra_pad=3.0)
    actual_chapters.append({"start": cursor, "label": "Conclusión y próximo especial", "is_short": False})
    segments.append(outro_mp4)

    concat_txt = work_dir / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.resolve()}'" for p in segments) + "\n", encoding="utf-8")
    final_mp4 = out_dir / f"{slug}-16x9.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-c:v", "copy", "-c:a", "copy", "-movflags", "+faststart", str(final_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    pkg = build_longform_packaging(slug, args.title, actual_chapters, sources)
    pkg_path = episode_dir / "packaging.json"
    pkg_path.write_text(json.dumps(pkg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    errors = audit_packaging.audit_file(pkg_path)
    if errors:
        raise RuntimeError("packaging.json 16:9 inválido: " + "; ".join(errors))

    total_dur = _probe_duration(final_mp4)
    print(
        json.dumps(
            {
                "outputMp4": str(final_mp4),
                "thumbnail": str(assets["thumb"]),
                "packaging": str(pkg_path),
                "durationSec": round(total_dur, 2),
                "chapters": actual_chapters,
                "voice": intro_meta["voice"],
                "lang": intro_meta["lang"],
                "midrollDurSec": round(midroll_meta["duration"], 2),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
