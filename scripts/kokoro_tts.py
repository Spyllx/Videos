#!/usr/bin/env python3
"""Unlimited, $0/month, Apache-2.0 commercial-licensed Spanish TTS using Kokoro-82M ONNX.

Downloads and caches the official Kokoro-82M v1.0 ONNX model files once into
~/.cache/kokoro-onnx (or $KOKORO_MODEL_DIR). Designed for scalable monetized
YouTube/TikTok/Reels narration without ElevenLabs Free's 10k char/mo cap or
non-commercial license restriction.
"""

from __future__ import annotations

import argparse
import json
import os
import urllib.request
from pathlib import Path
from typing import Any

MODEL_RELEASE_BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
MODEL_FILENAME = "kokoro-v1.0.onnx"
VOICES_FILENAME = "voices-v1.0.bin"


def get_model_dir() -> Path:
    override = os.environ.get("KOKORO_MODEL_DIR", "").strip()
    if override:
        return Path(override).expanduser()
    return Path.home() / ".cache" / "kokoro-onnx"


def _download_file(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".tmp")
    print(f"[kokoro] Downloading {dest.name} ...")
    req = urllib.request.Request(url, headers={"User-Agent": "AprendeRapido-KokoroTTS/1.0"})
    with urllib.request.urlopen(req, timeout=180) as resp, open(tmp, "wb") as out:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            out.write(chunk)
    tmp.replace(dest)
    size_mb = dest.stat().st_size / (1024 * 1024)
    print(f"[kokoro] Saved {dest} ({size_mb:.1f} MB)")


def ensure_models(model_dir: Path | None = None) -> tuple[Path, Path]:
    base = model_dir or get_model_dir()
    model_path = base / MODEL_FILENAME
    voices_path = base / VOICES_FILENAME
    if not model_path.is_file() or model_path.stat().st_size < 10_000_000:
        _download_file(f"{MODEL_RELEASE_BASE}/{MODEL_FILENAME}", model_path)
    if not voices_path.is_file() or voices_path.stat().st_size < 1_000_000:
        _download_file(f"{MODEL_RELEASE_BASE}/{VOICES_FILENAME}", voices_path)
    return model_path, voices_path


def synthesize_spanish_wav(
    text: str,
    out_wav: Path,
    voice: str = "ef_dora",
    speed: float = 1.0,
    lang: str = "es",
) -> dict[str, Any]:
    import numpy as np
    import soundfile as sf
    from kokoro_onnx import Kokoro

    clean_text = text.strip()
    if not clean_text:
        raise ValueError("El texto a sintetizar está vacío.")

    model_path, voices_path = ensure_models()
    kokoro = Kokoro(str(model_path), str(voices_path))
    samples, sample_rate = kokoro.create(clean_text, voice=voice, speed=float(speed), lang=lang)
    arr = np.asarray(samples, dtype=np.float32)
    duration = float(len(arr)) / float(sample_rate) if sample_rate > 0 else 0.0
    rms = float(np.sqrt(np.mean(np.square(arr)))) if len(arr) > 0 else 0.0
    peak = float(np.max(np.abs(arr))) if len(arr) > 0 else 0.0

    if duration <= 0.3 or rms <= 0.008:
        raise RuntimeError(
            f"Kokoro devolvió audio inválido o silencioso "
            f"(voice={voice}, duration={duration:.3f}s, rms={rms:.5f})."
        )

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), arr, sample_rate, subtype="PCM_16")
    return {
        "path": str(out_wav),
        "sample_rate": int(sample_rate),
        "duration": round(duration, 3),
        "rms": round(rms, 5),
        "peak": round(peak, 5),
        "voice": voice,
        "lang": lang,
        "speed": float(speed),
        "license": "Apache-2.0",
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Síntesis TTS en español ilimitada y comercial (Kokoro-82M Apache-2.0)"
    )
    parser.add_argument("--text", required=True, help="Texto en español a sintetizar")
    parser.add_argument("--out", required=True, help="Ruta de salida WAV")
    parser.add_argument("--voice", default="ef_dora", help="Voz Kokoro española (ej. ef_dora, em_alex)")
    parser.add_argument("--speed", type=float, default=1.05, help="Velocidad (ej. 1.0–1.15)")
    parser.add_argument("--lang", default="es", help="Código de idioma para espeak-ng")
    args = parser.parse_args()

    meta = synthesize_spanish_wav(
        text=args.text,
        out_wav=Path(args.out),
        voice=args.voice,
        speed=args.speed,
        lang=args.lang,
    )
    print(json.dumps(meta, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
