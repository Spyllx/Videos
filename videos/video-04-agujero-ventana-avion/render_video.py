#!/usr/bin/env python3
"""
Deterministically renders all frames of the 1080x1920 30 fps web animation
using parallel Playwright Chromium workers via CDP Page.captureScreenshot,
then encodes the final H.264/AAC MP4 with FFmpeg and extracts preview frames.
"""

import argparse
import base64
import functools
import http.server
import json
import math
import multiprocessing
import socketserver
import subprocess
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
WEB_DIR = ROOT / "web"
OUT_DIR = ROOT / "out"
FRAMES_DIR = OUT_DIR / "frames"
PREVIEW_DIR = OUT_DIR / "preview_frames"
AUDIO_PATH = OUT_DIR / "audio_master.wav"
OUTPUT_MP4 = OUT_DIR / "agujero-ventana-avion-short.mp4"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class ThreadedServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_server(directory: Path) -> tuple[ThreadedServer, int]:
    handler = functools.partial(QuietHandler, directory=str(directory))
    server = ThreadedServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def render_chunk(args: tuple[int, int, int, int, int, str]):
    worker_id, start_idx, end_idx, fps, port, frames_dir_str = args
    frames_dir = Path(frames_dir_str)
    url = f"http://127.0.0.1:{port}/index.html"
    t0 = time.time()
    count = end_idx - start_idx

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=[
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu-sandbox",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
                "--force-color-profile=srgb",
            ],
        )
        context = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page = context.new_page()
        page.on("pageerror", lambda err: print(f"[w{worker_id} PAGEERROR] {err}", flush=True))
        page.goto(url, wait_until="load")
        page.wait_for_function("() => window.__stageReady === true", timeout=30000)

        cdp = context.new_cdp_session(page)
        for idx in range(start_idx, end_idx):
            t = idx / float(fps)
            page.evaluate("(ts) => window.renderFrame(ts)", t)
            shot = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
            (frames_dir / f"frame_{idx:05d}.png").write_bytes(base64.b64decode(shot["data"]))

            done = idx - start_idx + 1
            if done % 60 == 0 or done == count:
                elapsed = time.time() - t0
                rate = done / max(0.001, elapsed)
                print(f"[w{worker_id}] {done}/{count} frames ({rate:.1f} fps)", flush=True)

        browser.close()
    return worker_id, count, time.time() - t0


def keyframe_specs(timeline: dict) -> list[tuple[str, float]]:
    sc = timeline["scenes"]
    mk = timeline["markers"]
    return [
        ("01_s1_hook_start", 1.2),
        ("02_s1_hole_loupe", mk["t_agujero"] + 0.55),
        ("03_s2a_not_defect", mk["t_defecto"] + 0.55),
        ("04_s2b_altitude_pressure", mk["t_presion"] + 0.9),
        ("05_s2b_lethal_warning", mk["t_minuto"] + 0.55),
        ("06_s3a_breathing_myth", mk["t_respirar"] + 0.35),
        ("07_s3a_freeze_stamp", mk["t_congelaria"] + 0.6),
        ("08_s3b_single_block", sc["s3b_start"] + 0.9),
        ("09_s3b_three_panes", mk["t_acrilico"] + 0.55),
        ("10_s4a_scratch_guard", mk["t_aranazos"] + 0.2),
        ("11_s4a_outer_shield", mk["t_exterior"] + 0.4),
        ("12_s4a_middle_hole", mk["t_medio"] + 0.15),
        ("13_s4b_tension_question", mk["t_como"] + 0.65),
        ("14_s5a_equalized_flow", mk["t_respaldo"] + 0.15),
        ("15_s5b_final_verdict", mk["t_explote"] + 0.8),
    ]


def capture_preview_only(timeline: dict, port: int):
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    for old in PREVIEW_DIR.glob("*.png"):
        old.unlink()
    specs = keyframe_specs(timeline)
    url = f"http://127.0.0.1:{port}/index.html"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
        )
        context = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page = context.new_page()
        page.on("pageerror", lambda err: print(f"[preview PAGEERROR] {err}", flush=True))
        page.goto(url, wait_until="load")
        page.wait_for_function("() => window.__stageReady === true", timeout=30000)
        fonts_loaded = page.evaluate(
            "() => [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family}:${f.weight}`).slice(0, 30)"
        )
        print("[preview] Loaded fonts:", sorted(set(fonts_loaded)))
        cdp = context.new_cdp_session(page)
        for name, t in specs:
            t_clamped = max(0.0, min(timeline["duration"] - 0.05, t))
            page.evaluate("(ts) => window.renderFrame(ts)", t_clamped)
            shot = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
            out_path = PREVIEW_DIR / f"{name}.png"
            out_path.write_bytes(base64.b64decode(shot["data"]))
            print(f"  saved {out_path.name} @ {t_clamped:.2f}s")
        browser.close()


def extract_verification_frames(timeline: dict):
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    for old in PREVIEW_DIR.glob("*.png"):
        old.unlink()
    specs = keyframe_specs(timeline)
    for name, t in specs:
        t_clamped = max(0.0, min(timeline["duration"] - 0.05, t))
        out_png = PREVIEW_DIR / f"{name}.png"
        subprocess.run(
            [
                "ffmpeg", "-y", "-ss", f"{t_clamped:.3f}",
                "-i", str(OUTPUT_MP4),
                "-frames:v", "1", "-q:v", "2",
                str(out_png),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    print(f"[render] Extracted {len(specs)} keyframe PNGs to {PREVIEW_DIR}")


def encode_mp4(fps: int):
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(fps),
        "-i", str(FRAMES_DIR / "frame_%05d.png"),
        "-i", str(AUDIO_PATH),
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "48000",
        "-ac", "2",
        "-movflags", "+faststart",
        "-shortest",
        str(OUTPUT_MP4),
    ]
    print("[render] Encoding MP4:", " ".join(cmd))
    subprocess.run(cmd, check=True)
    size_mb = OUTPUT_MP4.stat().st_size / (1024 * 1024)
    print(f"[render] Done! {OUTPUT_MP4} ({size_mb:.2f} MB)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--preview-only", action="store_true")
    parser.add_argument("--encode-only", action="store_true")
    args = parser.parse_args()

    timeline = json.loads((WEB_DIR / "timeline.json").read_text(encoding="utf-8"))
    fps = timeline["fps"]
    total_frames = timeline["totalFrames"]

    if args.encode_only:
        encode_mp4(fps)
        extract_verification_frames(timeline)
        return

    server, port = start_server(WEB_DIR)
    try:
        if args.preview_only:
            capture_preview_only(timeline, port)
            return

        FRAMES_DIR.mkdir(parents=True, exist_ok=True)
        for old in FRAMES_DIR.glob("frame_*.png"):
            old.unlink()

        workers = max(1, min(args.workers, total_frames))
        chunk_size = math.ceil(total_frames / workers)
        tasks = []
        for w in range(workers):
            s = w * chunk_size
            e = min(total_frames, s + chunk_size)
            if s < e:
                tasks.append((w, s, e, fps, port, str(FRAMES_DIR)))

        print(f"[render] Capturing {total_frames} frames @ {fps} fps with {len(tasks)} workers...")
        t_start = time.time()
        with multiprocessing.Pool(processes=len(tasks)) as pool:
            results = pool.map(render_chunk, tasks)
        wall = time.time() - t_start
        print(f"[render] All {total_frames} frames captured in {wall:.1f}s ({total_frames / max(0.001, wall):.1f} eff fps)")
        for wid, cnt, dt in results:
            print(f"  worker {wid}: {cnt} frames in {dt:.1f}s")

        encode_mp4(fps)
        extract_verification_frames(timeline)
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
