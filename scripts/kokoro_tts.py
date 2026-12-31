#!/usr/bin/env python3
"""Unlimited, $0/month, Apache-2.0 commercial-licensed Latin American Spanish TTS.

Uses Kokoro-82M v1.0 ONNX with:
  - es-419 (Latin American Spanish via espeak-ng, eliminating Castilian ceceo)
  - Weighted voice-style blending for warmer, more expressive human cadence
  - FFmpeg studio broadcast mastering (EQ, gentle compression, -14 LUFS loudnorm)
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
import urllib.request
from pathlib import Path
from typing import Any

MODEL_RELEASE_BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
MODEL_FILENAME = "kokoro-v1.0.onnx"
VOICES_FILENAME = "voices-v1.0.bin"

VOICE_PRESETS: dict[str, str] = {
    "femenina_humana": "ef_dora:0.72,af_heart:0.28",
    "masculina_documental": "em_alex:0.72,am_michael:0.28",
    "dora_pura": "ef_dora:1.0",
    "alex_puro": "em_alex:1.0",
}

MASTERING_AF = (
    "highpass=f=75,"
    "equalizer=f=185:width_type=q:width=1.2:g=2.4,"
    "equalizer=f=3200:width_type=q:width=1.4:g=1.6,"
    "lowpass=f=11200,"
    "acompressor=threshold=-18dB:ratio=2.4:attack=15:release=140:makeup=2,"
    "loudnorm=I=-14:TP=-1.5:LRA=8"
)


def get_model_dir() -> Path:
    override = os.environ.get("KOKORO_MODEL_DIR", "").strip()
    if override:
        return Path(override).expanduser()
    return Path.home() / ".cache" / "kokoro-onnx"


def _download_file(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".tmp")
    print(f"[kokoro] Downloading {dest.name} ...")
    req = urllib.request.Request(url, headers={"User-Agent": "AprendeRapido-KokoroTTS/1.1"})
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


def parse_voice_spec(spec: str) -> list[tuple[str, float]]:
    raw = (spec or "").strip()
    if not raw:
        raise ValueError("Especificación de voz vacía.")
    resolved = VOICE_PRESETS.get(raw, raw)
    parts = [p.strip() for p in resolved.split(",") if p.strip()]
    if not parts:
        raise ValueError(f"Especificación de voz inválida: {spec!r}")

    items: list[tuple[str, float]] = []
    for part in parts:
        if ":" in part:
            name, w_str = part.split(":", 1)
            name = name.strip()
            try:
                weight = float(w_str.strip())
            except ValueError as exc:
                raise ValueError(f"Peso inválido para voz {name!r}: {w_str!r}") from exc
        else:
            name, weight = part, 1.0
        if not name:
            raise ValueError(f"Nombre de voz vacío en {spec!r}")
        if weight <= 0:
            raise ValueError(f"El peso de la voz {name!r} debe ser > 0 (recibido: {weight})")
        items.append((name, weight))

    total = sum(w for _, w in items)
    return [(name, w / total) for name, w in items]


def resolve_voice_style(kokoro: Any, voice_spec: str) -> Any:
    import numpy as np

    components = parse_voice_spec(voice_spec)
    blended = None
    for name, weight in components:
        style = np.asarray(kokoro.get_voice_style(name), dtype=np.float32)
        blended = style * weight if blended is None else blended + (style * weight)
    return blended.astype(np.float32)


def apply_studio_mastering(raw_wav: Path, out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    suffix = out_path.suffix.lower()
    cmd = ["ffmpeg", "-y", "-i", str(raw_wav), "-af", MASTERING_AF, "-ar", "48000", "-ac", "1"]
    if suffix == ".mp3":
        cmd.extend(["-c:a", "libmp3lame", "-b:a", "192k"])
    else:
        cmd.extend(["-c:a", "pcm_s16le"])
    cmd.append(str(out_path))
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def synthesize_spanish_wav(
    text: str,
    out_wav: Path,
    voice: str = "femenina_humana",
    speed: float = 1.02,
    lang: str = "es-419",
    sentence_pause: float = 0.28,
    clause_pause: float = 0.11,
    master: bool = True,
) -> dict[str, Any]:
    import numpy as np
    import soundfile as sf
    from kokoro_onnx import Kokoro

    clean_text = text.strip()
    if not clean_text:
        raise ValueError("El texto a sintetizar está vacío.")

    model_path, voices_path = ensure_models()
    kokoro = Kokoro(str(model_path), str(voices_path))
    style = resolve_voice_style(kokoro, voice)
    samples, sample_rate = kokoro.create(
        clean_text,
        voice=style,
        speed=float(speed),
        lang=lang,
        sentence_pause=float(sentence_pause),
        clause_pause=float(clause_pause),
    )
    arr = np.asarray(samples, dtype=np.float32)
    duration = float(len(arr)) / float(sample_rate) if sample_rate > 0 else 0.0
    rms = float(np.sqrt(np.mean(np.square(arr)))) if len(arr) > 0 else 0.0
    peak = float(np.max(np.abs(arr))) if len(arr) > 0 else 0.0

    if duration <= 0.3 or rms <= 0.008:
        raise RuntimeError(
            f"Kokoro devolvió audio inválido o silencioso "
            f"(voice={voice}, lang={lang}, duration={duration:.3f}s, rms={rms:.5f})."
        )

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    if master:
        with tempfile.TemporaryDirectory() as tmpdir:
            raw_path = Path(tmpdir) / "raw.wav"
            sf.write(str(raw_path), arr, sample_rate, subtype="PCM_16")
            apply_studio_mastering(raw_path, out_wav)
        final_sr = 48000
    else:
        sf.write(str(out_wav), arr, sample_rate, subtype="PCM_16")
        final_sr = int(sample_rate)

    return {
        "path": str(out_wav),
        "sample_rate": final_sr,
        "duration": round(duration, 3),
        "rms": round(rms, 5),
        "peak": round(peak, 5),
        "voice": voice,
        "voice_blend": VOICE_PRESETS.get(voice, voice),
        "lang": lang,
        "speed": float(speed),
        "mastered": bool(master),
        "license": "Apache-2.0",
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Síntesis TTS en español latino ilimitada y comercial (Kokoro-82M Apache-2.0)"
    )
    parser.add_argument("--text", required=True, help="Texto en español a sintetizar")
    parser.add_argument("--out", required=True, help="Ruta de salida WAV o MP3")
    parser.add_argument(
        "--voice",
        default="femenina_humana",
        help="Preset (femenina_humana, masculina_documental, dora_pura, alex_puro) o mezcla 'v1:0.7,v2:0.3'",
    )
    parser.add_argument("--speed", type=float, default=1.02, help="Velocidad (ej. 0.95–1.15)")
    parser.add_argument("--lang", default="es-419", help="Código espeak-ng (default: es-419 latino)")
    parser.add_argument("--sentence-pause", type=float, default=0.28)
    parser.add_argument("--clause-pause", type=float, default=0.11)
    parser.add_argument("--no-master", action="store_true", help="Desactiva masterización FFmpeg")
    args = parser.parse_args()

    meta = synthesize_spanish_wav(
        text=args.text,
        out_wav=Path(args.out),
        voice=args.voice,
        speed=args.speed,
        lang=args.lang,
        sentence_pause=args.sentence_pause,
        clause_pause=args.clause_pause,
        master=not args.no_master,
    )
    print(json.dumps(meta, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
