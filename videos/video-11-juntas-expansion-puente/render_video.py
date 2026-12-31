#!/usr/bin/env python3
"""
Deterministically renders all frames of the 1080x1920 30 fps web animation
using parallel Playwright Chromium workers via CDP Page.captureScreenshot,
then encodes the final H.264/AAC MP4 with FFmpeg and verifies with ffprobe.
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
OUTPUT_MP4 = OUT_DIR / "juntas-expansion-puente-short.mp4"


def _chrome_exec() -> str | None:
    p = Path("/usr/bin/google-chrome")
    return str(p) if p.is_file() else None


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
    exe = _chrome_exec()

    with sync_playwright() as p:
        launch_kwargs = {
            "headless": True,
            "args": [
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu-sandbox",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
                "--force-color-profile=srgb",
            ],
        }
        if exe:
            launch_kwargs["executable_path"] = exe
        browser = p.chromium.launch(**launch_kwargs)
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
    mk = timeline["markers"]
    return [
        ("01_s1_hook_rigid_bridge", 2.2),
        ("02_s2_thermal_gap", mk["t_expanden"] + 0.6),
        ("03_s3_comb_joint", mk["t_peine"] + 0.4),
        ("04_s4_winter_salt", mk["t_oxidar"] + 0.4),
        ("05_s5_elastomeric_reveal", mk["t_elastomero"] + 0.4),
        ("06_s5_subscribe_cta_hold", timeline["duration"] - 0.8),
    ]


def capture_preview_only(timeline: dict, port: int):
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    for old in PREVIEW_DIR.glob("*.png"):
        old.unlink()
    specs = keyframe_specs(timeline)
    url = f"http://127.0.0.1:{port}/index.html"
    exe = _chrome_exec()
    with sync_playwright() as p:
        launch_kwargs = {
            "headless": True,
            "args": ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
        }
        if exe:
            launch_kwargs["executable_path"] = exe
        browser = p.chromium.launch(**launch_kwargs)
        context = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page = context.new_page()
        page.on("pageerror", lambda err: print(f"[preview PAGEERROR] {err}", flush=True))
        page.goto(url, wait_until="load")
        page.wait_for_function("() => window.__stageReady === true", timeout=30000)
        cdp = context.new_cdp_session(page)
        for name, t in specs:
            t_clamped = max(0.0, min(timeline["duration"] - 0.05, t))
            page.evaluate("(ts) => window.renderFrame(ts)", t_clamped)
            shot = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
            out_path = PREVIEW_DIR / f"{name}.png"
            out_path.write_bytes(base64.b64decode(shot["data"]))
            print(f"  saved {out_path.name} @ {t_clamped:.2f}s")
        browser.close()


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
    print("[render] Encoding MP4...")
    subprocess.run(cmd, check=True)
    probe = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", str(OUTPUT_MP4)],
        check=True,
        capture_output=True,
        text=True,
    )
    info = json.loads(probe.stdout)
    v_stream = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    a_stream = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), {})
    print(
        f"[ffprobe] video={v_stream.get('codec_name')} {v_stream.get('width')}x{v_stream.get('height')} "
        f"fps={v_stream.get('r_frame_rate')} | audio={a_stream.get('codec_name')} "
        f"| size={OUTPUT_MP4.stat().st_size / (1024 * 1024):.2f} MB"
    )
    assert v_stream.get("codec_name") == "h264", f"Unexpected video codec: {v_stream.get('codec_name')}"
    assert v_stream.get("width") == 1080 and v_stream.get("height") == 1920, "Unexpected resolution"
    assert a_stream.get("codec_name") == "aac", f"Unexpected audio codec: {a_stream.get('codec_name')}"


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
        tasks = [
            (w, w * chunk_size, min(total_frames, (w + 1) * chunk_size), fps, port, str(FRAMES_DIR))
            for w in range(workers)
            if w * chunk_size < total_frames
        ]
        print(f"[render] Capturing {total_frames} frames @ {fps} fps with {len(tasks)} workers...")
        t0 = time.time()
        with multiprocessing.Pool(processes=len(tasks)) as pool:
            pool.map(render_chunk, tasks)
        print(f"[render] Frames captured in {time.time() - t0:.1f}s")
        encode_mp4(fps)
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
