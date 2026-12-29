#!/usr/bin/env python3
"""
Synthesizes Spanish voiceover via ElevenLabs (/with-timestamps) or edge-tts
fallback, computes exact word/chunk timestamps for subtitles & visual beats,
generates procedural SFX and a subtle ambient tech bed, and mixes the final
48 kHz stereo master track.
"""

import argparse
import asyncio
import base64
import json
import math
import os
import re
import subprocess
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "out"
CUES_DIR = OUT_DIR / "cues"
WEB_DIR = ROOT / "web"

SAMPLE_RATE = 48000
FPS = 30
EDGE_VOICE = "es-MX-DaliaNeural"
DEFAULT_RATE = "+0%"
DEFAULT_ELEVEN_MODEL = "eleven_multilingual_v2"
ELEVEN_API_BASE = "https://api.elevenlabs.io/v1"

# Verbatim Spanish script split into 9 semantic cues across 5 scenes.
# Subtitles are explicitly grouped into punchy 2-4 word phrases with highlights.
SCRIPT_CUES = [
    {
        "id": "cue_01",
        "scene": 1,
        "text": "Muchas barras de carga en tu pantalla te están mintiendo en la cara y ni siquiera miden el progreso real.",
        "lead_in": 0.40,
        "pause_after": 0.44,
        "chunks": [
            [{"text": "MUCHAS", "hl": None}, {"text": "BARRAS DE CARGA", "hl": "cyan"}],
            [{"text": "EN TU", "hl": None}, {"text": "PANTALLA", "hl": None}],
            [{"text": "TE ESTÁN", "hl": None}, {"text": "MINTIENDO", "hl": "coral"}],
            [{"text": "EN LA CARA", "hl": "coral"}],
            [{"text": "Y", "hl": None}, {"text": "NI SIQUIERA MIDEN", "hl": "amber"}],
            [{"text": "EL", "hl": None}, {"text": "PROGRESO REAL.", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_02",
        "scene": 2,
        "text": "Los programadores descubrieron que si una barra avanza exactamente a la velocidad real de un archivo o descarga,",
        "lead_in": 0.0,
        "pause_after": 0.24,
        "chunks": [
            [{"text": "LOS", "hl": None}, {"text": "PROGRAMADORES", "hl": "cyan"}],
            [{"text": "DESCUBRIERON QUE", "hl": None}],
            [{"text": "SI UNA BARRA", "hl": None}],
            [{"text": "AVANZA", "hl": None}, {"text": "EXACTAMENTE", "hl": "amber"}],
            [{"text": "A LA", "hl": None}, {"text": "VELOCIDAD REAL", "hl": "cyan"}],
            [{"text": "DE UN", "hl": None}, {"text": "ARCHIVO O DESCARGA,", "hl": "amber"}],
        ],
    },
    {
        "id": "cue_03",
        "scene": 2,
        "text": "millones de personas cierran la aplicación creyendo que se congeló.",
        "lead_in": 0.0,
        "pause_after": 0.46,
        "chunks": [
            [{"text": "MILLONES", "hl": "amber"}, {"text": "DE PERSONAS", "hl": None}],
            [{"text": "CIERRAN", "hl": "coral"}, {"text": "LA APLICACIÓN", "hl": "coral"}],
            [{"text": "CREYENDO QUE", "hl": None}],
            [{"text": "SE CONGELÓ.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_04",
        "scene": 3,
        "text": "Por eso, en lugar de mostrarte el tiempo exacto, muchas apps usan animaciones con trucos visuales:",
        "lead_in": 0.0,
        "pause_after": 0.28,
        "chunks": [
            [{"text": "POR ESO,", "hl": None}],
            [{"text": "EN LUGAR DE", "hl": None}],
            [{"text": "MOSTRARTE EL", "hl": None}, {"text": "TIEMPO EXACTO,", "hl": "cyan"}],
            [{"text": "MUCHAS APPS", "hl": None}],
            [{"text": "USAN ANIMACIONES", "hl": None}],
            [{"text": "CON", "hl": None}, {"text": "TRUCOS VISUALES:", "hl": "amber"}],
        ],
    },
    {
        "id": "cue_05",
        "scene": 3,
        "text": "arrancan rápido al inicio, añaden ondas o pulsos falsos y se frenan justo en el noventa y nueve por ciento.",
        "lead_in": 0.0,
        "pause_after": 0.46,
        "chunks": [
            [{"text": "ARRANCAN RÁPIDO", "hl": "cyan"}],
            [{"text": "AL INICIO,", "hl": None}],
            [{"text": "AÑADEN", "hl": None}, {"text": "ONDAS O PULSOS", "hl": "amber"}],
            [{"text": "FALSOS", "hl": "coral"}],
            [{"text": "Y", "hl": None}, {"text": "SE FRENAN", "hl": "coral"}, {"text": "JUSTO", "hl": None}],
            [{"text": "EN EL", "hl": None}, {"text": "NOVENTA Y NUEVE", "hl": "amber"}],
            [{"text": "POR CIENTO.", "hl": "amber"}],
        ],
    },
    {
        "id": "cue_06",
        "scene": 4,
        "text": "Lo más extraño es que el proceso dura exactamente lo mismo en ambos casos.",
        "lead_in": 0.0,
        "pause_after": 0.40,
        "chunks": [
            [{"text": "LO MÁS EXTRAÑO", "hl": "amber"}],
            [{"text": "ES QUE EL PROCESO", "hl": None}],
            [{"text": "DURA", "hl": None}, {"text": "EXACTAMENTE", "hl": "cyan"}],
            [{"text": "LO MISMO", "hl": "cyan"}],
            [{"text": "EN AMBOS CASOS.", "hl": None}],
        ],
    },
    {
        "id": "cue_07",
        "scene": 4,
        "text": "Entonces, si no ahorra ni un segundo, ¿por qué los diseñadores se molestan en programar una mentira?",
        "lead_in": 0.0,
        "pause_after": 0.58,
        "chunks": [
            [{"text": "ENTONCES,", "hl": None}],
            [{"text": "SI NO AHORRA", "hl": None}],
            [{"text": "NI UN SEGUNDO,", "hl": "coral"}],
            [{"text": "¿POR QUÉ", "hl": "amber"}, {"text": "LOS DISEÑADORES", "hl": None}],
            [{"text": "SE MOLESTAN EN", "hl": None}],
            [{"text": "PROGRAMAR", "hl": "cyan"}, {"text": "UNA MENTIRA?", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_08",
        "scene": 5,
        "text": "Porque en diseño de software la espera no es solo tiempo, es percepción:",
        "lead_in": 0.0,
        "pause_after": 0.30,
        "chunks": [
            [{"text": "PORQUE EN", "hl": None}],
            [{"text": "DISEÑO DE SOFTWARE", "hl": "cyan"}],
            [{"text": "LA ESPERA", "hl": None}],
            [{"text": "NO ES SOLO TIEMPO,", "hl": "amber"}],
            [{"text": "ES PERCEPCIÓN:", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_09",
        "scene": 5,
        "text": "tu cerebro tolera esperar un minuto si ve movimiento constante, pero abandona en segundos si la barra se detiene aunque falte lo mismo.",
        "lead_in": 0.0,
        "pause_after": 1.85,
        "chunks": [
            [{"text": "TU CEREBRO", "hl": "cyan"}],
            [{"text": "TOLERA ESPERAR", "hl": None}],
            [{"text": "UN MINUTO", "hl": "cyan"}],
            [{"text": "SI VE", "hl": None}, {"text": "MOVIMIENTO CONSTANTE,", "hl": "cyan"}],
            [{"text": "PERO", "hl": None}, {"text": "ABANDONA", "hl": "coral"}],
            [{"text": "EN SEGUNDOS", "hl": "coral"}],
            [{"text": "SI LA BARRA", "hl": None}],
            [{"text": "SE DETIENE", "hl": "coral"}],
            [{"text": "AUNQUE", "hl": None}, {"text": "FALTE LO MISMO.", "hl": "amber"}],
        ],
    },
]

# Keywords we want exact timestamps for (normalized lowercase, accent-stripped).
KEY_MARKERS = {
    "t_pantalla": ("cue_01", "pantalla"),
    "t_mintiendo": ("cue_01", "mintiendo"),
    "t_miden": ("cue_01", "miden"),
    "t_real": ("cue_01", "real"),
    "t_velocidad": ("cue_02", "velocidad"),
    "t_millones": ("cue_03", "millones"),
    "t_cierran": ("cue_03", "cierran"),
    "t_congelo": ("cue_03", "congelo"),
    "t_exacto": ("cue_04", "exacto"),
    "t_trucos": ("cue_04", "trucos"),
    "t_rapido": ("cue_05", "rapido"),
    "t_ondas": ("cue_05", "ondas"),
    "t_frenan": ("cue_05", "frenan"),
    "t_noventa": ("cue_05", "noventa"),
    "t_extrano": ("cue_06", "extrano"),
    "t_mismo_4": ("cue_06", "mismo"),
    "t_segundo": ("cue_07", "segundo"),
    "t_porque": ("cue_07", "que"),
    "t_mentira": ("cue_07", "mentira"),
    "t_tiempo": ("cue_08", "tiempo"),
    "t_percepcion": ("cue_08", "percepcion"),
    "t_cerebro": ("cue_09", "cerebro"),
    "t_minuto": ("cue_09", "minuto"),
    "t_movimiento": ("cue_09", "movimiento"),
    "t_abandona": ("cue_09", "abandona"),
    "t_detiene": ("cue_09", "detiene"),
    "t_mismo_5": ("cue_09", "mismo"),
}


def norm_word(w: str) -> str:
    s = unicodedata.normalize("NFD", w.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def split_tokens(text: str) -> list[str]:
    return [t for t in re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+", text) if t]


def _redact(text: str, secrets: list[str]) -> str:
    out = text
    for sec in secrets:
        if sec:
            out = out.replace(sec, "[REDACTED]")
    return out


def fetch_elevenlabs_voice_name(api_key: str, voice_id: str) -> str:
    """Best-effort fetch of voice display name; never logs or leaks secrets."""
    url = f"{ELEVEN_API_BASE}/voices/{voice_id}"
    for headers in (
        {"xi-api-key": api_key, "Accept": "application/json"},
        {"Accept": "application/json"},
    ):
        req = urllib.request.Request(url, headers=headers, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                name = (data.get("name") or "").strip()
                if name:
                    short_name = name.split(" - ")[0].strip()
                    return f"{short_name} (ElevenLabs)"
        except Exception:
            continue
    return "ElevenLabs (custom)"


def alignment_to_words(alignment: dict | None) -> list[dict]:
    """Converts ElevenLabs character-level alignment arrays into word timings."""
    if not alignment:
        return []
    chars = alignment.get("characters") or []
    starts = alignment.get("character_start_times_seconds") or []
    ends = alignment.get("character_end_times_seconds") or []
    n = min(len(chars), len(starts), len(ends))
    if n == 0:
        return []

    words = []
    cur_chars: list[str] = []
    cur_start: float | None = None
    cur_end: float = 0.0

    for i in range(n):
        ch = chars[i]
        s = float(starts[i])
        e = float(ends[i])
        if ch.isalnum():
            if not cur_chars:
                cur_start = s
                cur_end = e
            else:
                cur_end = max(cur_end, e)
            cur_chars.append(ch)
        else:
            if cur_chars and cur_start is not None:
                w = "".join(cur_chars)
                words.append(
                    {
                        "text": w,
                        "norm": norm_word(w),
                        "start": cur_start,
                        "end": max(cur_start + 0.03, cur_end),
                    }
                )
                cur_chars = []
                cur_start = None
                cur_end = 0.0

    if cur_chars and cur_start is not None:
        w = "".join(cur_chars)
        words.append(
            {
                "text": w,
                "norm": norm_word(w),
                "start": cur_start,
                "end": max(cur_start + 0.03, cur_end),
            }
        )
    return words


def synth_cue_elevenlabs(
    cue: dict,
    api_key: str,
    voice_id: str,
    model_id: str,
    speed: float,
    mp3_path: Path,
    prev_text: str | None = None,
    next_text: str | None = None,
) -> list[dict]:
    """Synthesizes a cue MP3 via ElevenLabs /with-timestamps and returns word timings."""
    url = f"{ELEVEN_API_BASE}/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128"
    payload: dict = {
        "text": cue["text"],
        "model_id": model_id,
    }
    # eleven_multilingual_v2 rejects language_code with HTTP 400; omit it there.
    if model_id != "eleven_multilingual_v2" and (
        model_id.startswith("eleven_flash_v2_5")
        or model_id.startswith("eleven_turbo_v2_5")
        or model_id.startswith("eleven_v3")
    ):
        payload["language_code"] = "es"
    if prev_text:
        payload["previous_text"] = prev_text
    if next_text:
        payload["next_text"] = next_text
    if abs(speed - 1.0) > 1e-3:
        payload["voice_settings"] = {"speed": round(float(speed), 3)}

    body = json.dumps(payload).encode("utf-8")
    headers = {
        "xi-api-key": api_key,
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

    backoffs = [2.0, 5.0]
    for attempt in range(3):
        req = urllib.request.Request(url, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            audio_b64 = data.get("audio_base64")
            if not audio_b64:
                raise RuntimeError(f"ElevenLabs response missing audio_base64 for {cue['id']}")
            mp3_path.write_bytes(base64.b64decode(audio_b64))
            alignment = data.get("alignment") or data.get("normalized_alignment")
            return alignment_to_words(alignment)
        except urllib.error.HTTPError as e:
            err_raw = e.read().decode("utf-8", errors="replace")[:500]
            err_clean = _redact(err_raw, [api_key, voice_id])
            if e.code in (429, 500, 502, 503, 504) and attempt < 2:
                wait = backoffs[attempt]
                print(f"[audio] ElevenLabs HTTP {e.code} on {cue['id']}, retrying in {wait:.0f}s...")
                time.sleep(wait)
                continue
            raise RuntimeError(
                f"ElevenLabs API error HTTP {e.code} on {cue['id']}: {err_clean}"
            ) from None
        except urllib.error.URLError as e:
            reason = _redact(str(e.reason), [api_key, voice_id])
            if attempt < 2:
                wait = backoffs[attempt]
                print(f"[audio] ElevenLabs network error on {cue['id']} ({reason}), retrying in {wait:.0f}s...")
                time.sleep(wait)
                continue
            raise RuntimeError(f"ElevenLabs network error on {cue['id']}: {reason}") from None

    raise RuntimeError(f"ElevenLabs synthesis exhausted retries for {cue['id']}")


async def synth_cue_edge(cue: dict, rate: str, mp3_path: Path) -> list[dict]:
    """Synthesizes a cue MP3 with edge-tts (lazy import) and returns WordBoundary list."""
    import edge_tts

    comm = edge_tts.Communicate(cue["text"], EDGE_VOICE, rate=rate, boundary="WordBoundary")
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append(
                    {
                        "text": chunk["text"],
                        "norm": norm_word(chunk["text"]),
                        "start": chunk["offset"] / 1e7,
                        "end": (chunk["offset"] + chunk["duration"]) / 1e7,
                    }
                )
    return words


def convert_to_wav_trim(mp3_path: Path, wav_path: Path) -> tuple[np.ndarray, float, float]:
    """
    Decodes MP3 to 48 kHz mono float32 WAV, trims leading/trailing silence below
    -45 dB with 40 ms clean safety padding, returns (samples, trim_lead_sec, duration_sec).
    """
    raw_wav = wav_path.with_suffix(".raw.wav")
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(mp3_path),
            "-ar", str(SAMPLE_RATE), "-ac", "1", "-c:a", "pcm_s16le",
            str(raw_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    sr, data = wavfile.read(raw_wav)
    raw_wav.unlink(missing_ok=True)
    x = data.astype(np.float32) / 32768.0

    thresh = 10 ** (-45.0 / 20.0)
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        lead_idx, tail_idx = 0, len(x)
    else:
        pad = int(sr * 0.040)
        lead_idx = max(0, int(idx[0]) - pad)
        tail_idx = min(len(x), int(idx[-1]) + pad)

    trimmed = x[lead_idx:tail_idx]
    fade = min(int(sr * 0.012), len(trimmed) // 4)
    if fade > 0:
        trimmed[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        trimmed[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

    wavfile.write(wav_path, sr, np.clip(trimmed * 32767.0, -32768, 32767).astype(np.int16))
    return trimmed, lead_idx / sr, len(trimmed) / sr


def build_fallback_words(text: str, duration: float) -> list[dict]:
    toks = split_tokens(text)
    weights = [max(2.0, len(t) + (1.5 if t.endswith((",", ".", "?", ";", ":")) else 0.0)) for t in toks]
    total_w = sum(weights)
    cursor = 0.0
    out = []
    for tok, w in zip(toks, weights):
        d = duration * (w / total_w)
        out.append({"text": tok, "norm": norm_word(tok), "start": cursor, "end": cursor + d})
        cursor += d
    return out


def align_chunks_to_words(chunks: list[list[dict]], cue_words: list[dict], cue_start: float, cue_end: float) -> list[dict]:
    cue_tokens_all = [norm_word(w["text"]) for w in cue_words]
    n_words = len(cue_words)
    n_chunks = len(chunks)

    chunk_token_counts = []
    chunk_plain_texts = []
    for ch in chunks:
        toks = []
        for seg in ch:
            toks.extend([norm_word(t) for t in split_tokens(seg["text"])])
        chunk_token_counts.append(toks)
        chunk_plain_texts.append(" ".join(seg["text"] for seg in ch))

    sub_entries = []
    w_cursor = 0
    for ci, ch in enumerate(chunks):
        toks = chunk_token_counts[ci]
        start_idx = w_cursor
        if toks:
            target = toks[0]
            for j in range(w_cursor, min(n_words, w_cursor + 5)):
                if cue_tokens_all[j] == target:
                    start_idx = j
                    break

        end_idx = start_idx
        scan = start_idx
        for tok in toks:
            found = None
            for j in range(scan, min(n_words, scan + 4)):
                if cue_tokens_all[j] == tok:
                    found = j
                    break
            if found is not None:
                end_idx = found
                scan = found + 1
            elif scan < n_words:
                end_idx = scan
                scan += 1

        if ci == n_chunks - 1:
            end_idx = n_words - 1

        start_idx = min(max(0, start_idx), max(0, n_words - 1))
        end_idx = min(max(start_idx, end_idx), max(0, n_words - 1))

        s_t = cue_start + cue_words[start_idx]["start"]
        e_t = cue_start + cue_words[end_idx]["end"]
        w_cursor = min(n_words - 1, end_idx + 1)

        hls = [seg["hl"] for seg in ch if seg["hl"]]
        accent = hls[-1] if hls else "default"

        sub_entries.append(
            {
                "text": chunk_plain_texts[ci],
                "segments": ch,
                "accent": accent,
                "start": round(s_t, 3),
                "end": round(e_t, 3),
            }
        )

    for i in range(len(sub_entries) - 1):
        gap = sub_entries[i + 1]["start"] - sub_entries[i]["end"]
        if 0 < gap < 0.28:
            sub_entries[i]["end"] = sub_entries[i + 1]["start"]
        elif sub_entries[i]["end"] > sub_entries[i + 1]["start"]:
            sub_entries[i]["end"] = sub_entries[i + 1]["start"]

    if sub_entries:
        sub_entries[0]["start"] = round(max(cue_start, sub_entries[0]["start"] - 0.04), 3)
        sub_entries[-1]["end"] = round(min(cue_end + 0.16, sub_entries[-1]["end"] + 0.14), 3)

    return sub_entries


def lowpass(sig: np.ndarray, cutoff: float, sr: int = SAMPLE_RATE, order: int = 2) -> np.ndarray:
    sos = butter(order, cutoff, btype="low", fs=sr, output="sos")
    return sosfilt(sos, sig).astype(np.float32)


def bandpass(sig: np.ndarray, low: float, high: float, sr: int = SAMPLE_RATE, order: int = 2) -> np.ndarray:
    sos = butter(order, [low, high], btype="band", fs=sr, output="sos")
    return sosfilt(sos, sig).astype(np.float32)


def add_stereo(buf: np.ndarray, start_s: float, mono: np.ndarray, gain: float = 1.0, pan: float = 0.0):
    idx = int(start_s * SAMPLE_RATE)
    if idx >= buf.shape[0] or idx + len(mono) <= 0:
        return
    src_start = max(0, -idx)
    dst_start = max(0, idx)
    copy_len = min(len(mono) - src_start, buf.shape[0] - dst_start)
    if copy_len <= 0:
        return
    angle = (pan + 1.0) * 0.25 * math.pi
    gl = math.cos(angle) * gain
    gr = math.sin(angle) * gain
    seg = mono[src_start : src_start + copy_len]
    buf[dst_start : dst_start + copy_len, 0] += seg * gl
    buf[dst_start : dst_start + copy_len, 1] += seg * gr


def synth_ambient_bed(total_samples: int) -> np.ndarray:
    t = np.arange(total_samples, dtype=np.float32) / SAMPLE_RATE
    base_l = (
        0.42 * np.sin(2 * np.pi * 73.42 * t)
        + 0.26 * np.sin(2 * np.pi * 110.00 * t + 0.3)
        + 0.14 * np.sin(2 * np.pi * 146.83 * t + 0.8)
        + 0.08 * np.sin(2 * np.pi * 220.00 * t + 1.4)
    )
    base_r = (
        0.42 * np.sin(2 * np.pi * 73.42 * t + 0.06)
        + 0.26 * np.sin(2 * np.pi * 110.00 * t + 0.35)
        + 0.14 * np.sin(2 * np.pi * 146.83 * t + 1.1)
        + 0.08 * np.sin(2 * np.pi * 164.81 * t + 0.5)
    )
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.11 * t)
    pulse = 0.84 + 0.16 * (0.5 + 0.5 * np.sin(2 * np.pi * 1.90 * t)) ** 2
    env = lfo * pulse

    bed_l = lowpass(base_l, 320.0) * env
    bed_r = lowpass(base_r, 320.0) * env

    fade_in = int(1.2 * SAMPLE_RATE)
    fade_out = int(1.8 * SAMPLE_RATE)
    env_io = np.ones(total_samples, dtype=np.float32)
    env_io[:fade_in] = np.linspace(0.0, 1.0, fade_in) ** 1.6
    env_io[-fade_out:] = np.linspace(1.0, 0.0, fade_out) ** 1.8

    stereo = np.stack([bed_l * env_io, bed_r * env_io], axis=1)
    rms = np.sqrt(np.mean(stereo ** 2)) + 1e-8
    target_rms = 10 ** (-27.0 / 20.0)
    stereo *= target_rms / rms
    return stereo


def sfx_whoosh(dur: float = 0.36, f0: float = 280.0, f1: float = 1600.0, seed: int = 42) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, 1, n, dtype=np.float32)
    noise = rng.standard_normal(n).astype(np.float32)
    env = np.maximum(0.0, np.sin(np.pi * t)) ** 1.8
    lo = bandpass(noise, max(80.0, f0 * 0.7), min(8000.0, f0 * 2.2))
    hi = bandpass(noise, max(120.0, f1 * 0.5), min(10000.0, f1 * 1.4))
    return ((lo * (1.0 - t) + hi * t) * env * 0.55).astype(np.float32)


def sfx_chime(freq: float = 1174.66, dur: float = 0.42) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = np.exp(-t * 9.5) * (1.0 - np.exp(-t * 280.0))
    sig = 0.65 * np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 1.5 * t)
    return (sig * env * 0.45).astype(np.float32)


def sfx_thud(freq_start: float = 120.0, freq_end: float = 46.0, dur: float = 0.22) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    freq = freq_start * ((freq_end / freq_start) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    env = np.exp(-t * 20.0) * (1.0 - np.exp(-t * 500.0))
    return (np.sin(phase) * env * 0.72).astype(np.float32)


def sfx_tick(freq: float = 1800.0, dur: float = 0.04) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = np.exp(-t * 95.0) * (1.0 - np.exp(-t * 1000.0))
    return (np.sin(2 * np.pi * freq * t) * env * 0.38).astype(np.float32)


def sfx_alert_beep(freq: float = 690.0, dur: float = 0.16) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = np.exp(-t * 12.0) * (1.0 - np.exp(-t * 350.0))
    sig = 0.7 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2.0 * t)
    return (lowpass(sig, 3500.0) * env * 0.42).astype(np.float32)


def sfx_radar_ping(freq: float = 1320.0, dur: float = 0.32) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = np.exp(-t * 11.0) * (1.0 - np.exp(-t * 450.0))
    sig = 0.75 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2.005 * t)
    return (sig * env * 0.44).astype(np.float32)


def sfx_shimmer_wave(dur: float = 0.65) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4
    sweep = 480.0 + 960.0 * (0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t))
    phase = 2 * np.pi * np.cumsum(sweep) / SAMPLE_RATE
    sig = 0.55 * np.sin(phase) + 0.45 * np.sin(2 * np.pi * 1568.0 * t) * np.exp(-t * 5.0)
    return (lowpass(sig, 3800.0) * env * 0.36).astype(np.float32)


def sfx_surge_rise(dur: float = 0.48) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    u = t / dur
    freq = 220.0 * (3.6 ** u)
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    env = np.sin(np.pi * u) ** 1.2
    return (lowpass(np.sin(phase) + 0.3 * np.sin(phase * 1.5), 3200.0) * env * 0.40).astype(np.float32)


def sfx_brake_drop(dur: float = 0.38) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    u = t / dur
    freq = 640.0 * (0.28 ** u)
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    env = np.exp(-t * 6.5) * (1.0 - np.exp(-t * 240.0))
    return (np.sin(phase) * env * 0.52).astype(np.float32)


def sfx_switch_click(seed: int = 7) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(0.035 * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    click = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 240.0)
    return bandpass(click, 900.0, 5200.0) * 0.65


def sfx_resolve_chord(dur: float = 1.95) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = (1.0 - np.exp(-t * 24.0)) * np.exp(-t * 1.85)
    freqs = [293.66, 369.99, 440.00, 659.25]  # D major add9
    sig = sum(np.sin(2 * np.pi * f * t + i * 0.3) for i, f in enumerate(freqs)) / len(freqs)
    return (lowpass(sig, 2200.0) * env * 0.48).astype(np.float32)


def build_sfx_track(total_samples: int, scenes: dict, markers: dict) -> np.ndarray:
    buf = np.zeros((total_samples, 2), dtype=np.float32)

    # Scene 1: Screen fade-in + erratic bar jumps + 99% brake lock + X-ray reveal
    add_stereo(buf, 0.06, sfx_whoosh(0.55, 190.0, 1020.0, seed=11), gain=0.22, pan=0.0)
    for i, dt in enumerate([0.45, 0.92, 1.48, 1.96]):
        add_stereo(buf, dt, sfx_tick(1150.0 + i * 240.0, 0.04), gain=0.20, pan=-0.1 + i * 0.08)
    add_stereo(buf, 2.38, sfx_brake_drop(0.32), gain=0.26, pan=0.0)
    add_stereo(buf, markers["t_mintiendo"], sfx_radar_ping(1174.66, 0.36), gain=0.24, pan=0.0)
    add_stereo(buf, markers["t_miden"], sfx_switch_click(seed=15), gain=0.30, pan=0.14)
    add_stereo(buf, markers["t_real"], sfx_alert_beep(520.0, 0.16), gain=0.18, pan=-0.12)

    # Scene 1 -> 2A: Real server speed + 5s countdown ticks + app close thud
    add_stereo(buf, scenes["s2_start"] - 0.10, sfx_whoosh(0.38, 300.0, 1650.0, seed=12), gain=0.25, pan=0.1)
    add_stereo(buf, markers["t_velocidad"], sfx_tick(1540.0, 0.045), gain=0.16, pan=-0.2)
    t_tick_start = scenes["s2b_start"] - 0.15
    for i in range(4):
        tt = t_tick_start + i * 0.55
        if tt < markers["t_cierran"]:
            add_stereo(buf, tt, sfx_tick(1320.0 + i * 110.0, 0.038), gain=0.17, pan=0.18)
    add_stereo(buf, markers["t_cierran"], sfx_thud(145.0, 48.0, 0.25), gain=0.30, pan=0.15)
    add_stereo(buf, markers["t_congelo"], sfx_alert_beep(460.0, 0.22), gain=0.22, pan=0.0)

    # Scene 2 -> 3A/3B: Side-by-side UX tricks
    add_stereo(buf, scenes["s3_start"] - 0.12, sfx_whoosh(0.38, 280.0, 1750.0, seed=14), gain=0.25, pan=-0.1)
    add_stereo(buf, markers["t_exacto"], sfx_tick(1420.0, 0.045), gain=0.16, pan=-0.22)
    add_stereo(buf, markers["t_trucos"], sfx_chime(987.77, 0.34), gain=0.16, pan=0.18)

    add_stereo(buf, markers["t_rapido"] - 0.06, sfx_surge_rise(0.46), gain=0.24, pan=-0.15)
    add_stereo(buf, markers["t_ondas"] - 0.04, sfx_shimmer_wave(0.62), gain=0.22, pan=0.0)
    add_stereo(buf, markers["t_frenan"], sfx_brake_drop(0.38), gain=0.26, pan=0.2)
    add_stereo(buf, markers["t_noventa"], sfx_radar_ping(1318.5, 0.30), gain=0.20, pan=0.2)

    # Scene 3 -> 4A: Twin 30.00s stopwatches lock chime
    add_stereo(buf, scenes["s4_start"] - 0.12, sfx_whoosh(0.36, 260.0, 1550.0, seed=16), gain=0.24, pan=0.0)
    add_stereo(buf, markers["t_extrano"], sfx_tick(1580.0, 0.045), gain=0.16, pan=-0.25)
    add_stereo(buf, markers["t_mismo_4"], sfx_chime(1046.5, 0.44), gain=0.22, pan=0.0)

    # Scene 4B: Tension mystery gate
    add_stereo(buf, scenes["s4b_start"] - 0.06, sfx_thud(94.0, 42.0, 0.32), gain=0.24, pan=0.0)
    add_stereo(buf, markers["t_segundo"], sfx_tick(1280.0, 0.04), gain=0.16, pan=-0.12)
    add_stereo(buf, markers["t_porque"], sfx_radar_ping(880.0, 0.38), gain=0.18, pan=0.0)
    add_stereo(buf, markers["t_mentira"], sfx_alert_beep(510.0, 0.20), gain=0.18, pan=0.0)

    # Scene 4 -> 5A: Software perception breakthrough
    add_stereo(buf, scenes["s5_start"] - 0.12, sfx_whoosh(0.46, 220.0, 1340.0, seed=17), gain=0.26, pan=0.0)
    add_stereo(buf, markers["t_tiempo"], sfx_tick(1360.0, 0.045), gain=0.16, pan=-0.15)
    add_stereo(buf, markers["t_percepcion"], sfx_chime(1174.66, 0.50), gain=0.22, pan=0.1)

    # Scene 5B: Brain comparison + final resolve chord
    add_stereo(buf, markers["t_cerebro"], sfx_switch_click(seed=22), gain=0.26, pan=0.0)
    add_stereo(buf, markers["t_minuto"], sfx_chime(1046.5, 0.46), gain=0.20, pan=-0.22)
    add_stereo(buf, markers["t_movimiento"], sfx_shimmer_wave(0.55), gain=0.18, pan=-0.22)
    add_stereo(buf, markers["t_abandona"], sfx_thud(130.0, 48.0, 0.24), gain=0.25, pan=0.24)
    add_stereo(buf, markers["t_detiene"], sfx_alert_beep(500.0, 0.18), gain=0.18, pan=0.24)
    add_stereo(buf, markers["t_mismo_5"], sfx_resolve_chord(2.05), gain=0.30, pan=0.0)

    peak = float(np.max(np.abs(buf)))
    if peak > 0.90:
        buf *= 0.90 / peak
    return buf


async def build_all(
    provider: str,
    model_id: str = DEFAULT_ELEVEN_MODEL,
    speed: float = 1.0,
    rate: str = DEFAULT_RATE,
    voice_id_override: str = "",
) -> float:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CUES_DIR.mkdir(parents=True, exist_ok=True)
    WEB_DIR.mkdir(parents=True, exist_ok=True)

    api_key = os.environ.get("ELEVEN_LABS_APIKEY", "").strip()
    voice_id = voice_id_override.strip() or os.environ.get("ELEVEN_LABS_VOICEID", "").strip()

    if provider == "elevenlabs":
        if not api_key or not voice_id:
            raise RuntimeError("Missing ELEVEN_LABS_APIKEY or ELEVEN_LABS_VOICEID environment variables.")
        voice_display_name = fetch_elevenlabs_voice_name(api_key, voice_id)
        print(
            f"[audio] Synthesizing cues with ElevenLabs "
            f"(voice={voice_display_name}, model={model_id}, speed={speed:.2f})..."
        )
    else:
        voice_display_name = EDGE_VOICE
        print(f"[audio] Synthesizing cues with edge-tts ({EDGE_VOICE}, rate={rate})...")

    cursor = 0.0
    voice_segments = []
    cue_records = {}
    subtitles = []
    raw_markers = {}

    for idx, cue in enumerate(SCRIPT_CUES):
        mp3_path = CUES_DIR / f"{cue['id']}.mp3"
        wav_path = CUES_DIR / f"{cue['id']}.wav"
        if provider == "elevenlabs":
            prev_text = SCRIPT_CUES[idx - 1]["text"] if idx > 0 else None
            next_text = SCRIPT_CUES[idx + 1]["text"] if idx + 1 < len(SCRIPT_CUES) else None
            words = synth_cue_elevenlabs(
                cue,
                api_key=api_key,
                voice_id=voice_id,
                model_id=model_id,
                speed=speed,
                mp3_path=mp3_path,
                prev_text=prev_text,
                next_text=next_text,
            )
            if idx + 1 < len(SCRIPT_CUES):
                time.sleep(0.2)
        else:
            words = await synth_cue_edge(cue, rate, mp3_path)

        samples, trim_lead, dur = convert_to_wav_trim(mp3_path, wav_path)

        if words:
            adj_words = []
            for w in words:
                ws = min(max(0.0, w["start"] - trim_lead), max(0.0, dur - 0.05))
                we = min(dur, max(ws + 0.05, w["end"] - trim_lead))
                adj_words.append({"text": w["text"], "norm": w["norm"], "start": ws, "end": we})
        else:
            print(f"[audio] Warning: no word timings for {cue['id']}, using proportional fallback")
            adj_words = build_fallback_words(cue["text"], dur)

        cursor += cue["lead_in"]
        cue_start = cursor
        cue_end = cursor + dur
        cursor = cue_end + cue["pause_after"]

        voice_segments.append((cue_start, samples))
        cue_records[cue["id"]] = {
            "id": cue["id"],
            "scene": cue["scene"],
            "text": cue["text"],
            "start": round(cue_start, 3),
            "end": round(cue_end, 3),
            "duration": round(dur, 3),
            "word_count": len(adj_words),
            "words": [
                {
                    "text": w["text"],
                    "norm": w["norm"],
                    "start": round(cue_start + w["start"], 3),
                    "end": round(cue_start + w["end"], 3),
                }
                for w in adj_words
            ],
        }

        sub_entries = align_chunks_to_words(cue["chunks"], adj_words, cue_start, cue_end)
        subtitles.extend(sub_entries)

        print(f"  {cue['id']}: {cue_start:6.2f}s -> {cue_end:6.2f}s ({dur:.2f}s, {len(adj_words)} words)")

    raw_total_dur = cursor
    total_frames = int(math.ceil(raw_total_dur * FPS))
    total_dur = total_frames / FPS
    total_samples = int(round(total_dur * SAMPLE_RATE))

    print(f"[audio] Total timeline duration: {total_dur:.3f}s ({total_frames} frames @ {FPS} fps)")

    for key, (cid, target_norm) in KEY_MARKERS.items():
        rec = cue_records[cid]
        found_t = None
        for w in rec["words"]:
            if w["norm"] == target_norm:
                found_t = w["start"]
                break
        if found_t is None:
            for w in rec["words"]:
                if target_norm in w["norm"] or w["norm"] in target_norm:
                    found_t = w["start"]
                    break
        if found_t is None:
            found_t = (rec["start"] + rec["end"]) * 0.5
            print(f"[audio] Warning: marker {key} not found in {cid}, using midpoint {found_t:.2f}s")
        raw_markers[key] = round(found_t, 3)

    s1_start = 0.0
    s2_start = round(cue_records["cue_02"]["start"] - 0.14, 3)
    s2b_start = round(cue_records["cue_03"]["start"] - 0.10, 3)
    s3_start = round(cue_records["cue_04"]["start"] - 0.16, 3)
    s3b_start = round(cue_records["cue_05"]["start"] - 0.12, 3)
    s4_start = round(cue_records["cue_06"]["start"] - 0.16, 3)
    s4b_start = round(cue_records["cue_07"]["start"] - 0.12, 3)
    s5_start = round(cue_records["cue_08"]["start"] - 0.16, 3)
    s5b_start = round(cue_records["cue_09"]["start"] - 0.12, 3)

    scenes = {
        "s1_start": s1_start,
        "s1_end": s2_start,
        "s2_start": s2_start,
        "s2b_start": s2b_start,
        "s2_end": s3_start,
        "s3_start": s3_start,
        "s3b_start": s3b_start,
        "s3_end": s4_start,
        "s4_start": s4_start,
        "s4b_start": s4b_start,
        "s4_end": s5_start,
        "s5_start": s5_start,
        "s5b_start": s5b_start,
        "s5_end": round(total_dur, 3),
    }

    voice_mono = np.zeros(total_samples, dtype=np.float32)
    for seg_start, seg_samples in voice_segments:
        i0 = int(round(seg_start * SAMPLE_RATE))
        i1 = min(total_samples, i0 + len(seg_samples))
        if i1 > i0:
            voice_mono[i0:i1] += seg_samples[: i1 - i0]

    v_peak = float(np.max(np.abs(voice_mono))) + 1e-8
    voice_mono *= 0.85 / v_peak
    voice_stereo = np.stack([voice_mono, voice_mono], axis=1)

    voice_wav = OUT_DIR / "stem_voice.wav"
    bed_wav = OUT_DIR / "stem_bed.wav"
    sfx_wav = OUT_DIR / "stem_sfx.wav"
    master_wav = OUT_DIR / "audio_master.wav"

    bed_stereo = synth_ambient_bed(total_samples)
    sfx_stereo = build_sfx_track(total_samples, scenes, raw_markers)

    wavfile.write(voice_wav, SAMPLE_RATE, np.clip(np.nan_to_num(voice_stereo) * 32767.0, -32768, 32767).astype(np.int16))
    wavfile.write(bed_wav, SAMPLE_RATE, np.clip(np.nan_to_num(bed_stereo) * 32767.0, -32768, 32767).astype(np.int16))
    wavfile.write(sfx_wav, SAMPLE_RATE, np.clip(np.nan_to_num(sfx_stereo) * 32767.0, -32768, 32767).astype(np.int16))

    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(voice_wav),
            "-i", str(bed_wav),
            "-i", str(sfx_wav),
            "-filter_complex",
            "[0:a]volume=1.0[v];[1:a]volume=0.80[b];[2:a]volume=0.58[s];"
            "[v][b][s]amix=inputs=3:duration=first:dropout_transition=0:normalize=0,"
            "loudnorm=I=-14:TP=-1.5:LRA=9,"
            f"apad=whole_dur={total_dur:.4f},atrim=0:{total_dur:.4f}",
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
            str(master_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    timeline: dict = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "duration": round(total_dur, 3),
        "provider": provider,
        "voice": voice_display_name,
        "scenes": scenes,
        "markers": raw_markers,
        "cues": {k: {kk: vv for kk, vv in v.items() if kk != "words"} for k, v in cue_records.items()},
        "subtitles": subtitles,
    }
    if provider == "elevenlabs":
        timeline["model"] = model_id
        timeline["speed"] = round(float(speed), 3)
    else:
        timeline["rate"] = rate

    (WEB_DIR / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")

    reveal_pct = 100.0 * s5_start / max(0.01, total_dur)
    print(f"[audio] Wrote {master_wav} and {WEB_DIR / 'timeline.json'}")
    print(f"[audio] Reveal starts at {s5_start:.2f}s / {total_dur:.2f}s ({reveal_pct:.1f}%)")
    print(f"[audio] Scenes: {scenes}")
    print(f"[audio] Markers: {raw_markers}")
    return total_dur


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--provider", choices=["auto", "elevenlabs", "edge"], default="auto")
    parser.add_argument("--model", default=DEFAULT_ELEVEN_MODEL)
    parser.add_argument("--speed", type=float, default=1.0)
    parser.add_argument("--rate", default=DEFAULT_RATE)
    parser.add_argument("--voice-id", default="")
    args = parser.parse_args()

    effective_voice_id = args.voice_id.strip() or os.environ.get("ELEVEN_LABS_VOICEID", "").strip()
    has_eleven = bool(os.environ.get("ELEVEN_LABS_APIKEY", "").strip() and effective_voice_id)
    provider = args.provider
    if provider == "auto":
        provider = "elevenlabs" if has_eleven else "edge"

    total_dur = asyncio.run(
        build_all(
            provider=provider,
            model_id=args.model,
            speed=args.speed,
            rate=args.rate,
            voice_id_override=args.voice_id,
        )
    )

    # Auto-tune rate lightly only for edge-tts (single-pass for ElevenLabs to save credits)
    if provider == "edge" and (total_dur < 53.0 or total_dur > 60.5):
        target = 57.0
        fixed_pauses = 5.01
        pct = int(round(((total_dur - fixed_pauses) / (target - fixed_pauses) - 1.0) * 100))
        pct = max(-8, min(10, pct))
        new_rate = f"{pct:+d}%"
        if new_rate != args.rate:
            print(f"[audio] Duration {total_dur:.2f}s outside [53.0, 60.5]s — re-running with rate={new_rate}")
            asyncio.run(build_all(provider="edge", model_id=args.model, speed=args.speed, rate=new_rate))


if __name__ == "__main__":
    main()
