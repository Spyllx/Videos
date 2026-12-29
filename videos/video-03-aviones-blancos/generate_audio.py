#!/usr/bin/env python3
"""
Synthesizes Spanish voiceover (edge-tts es-MX-DaliaNeural), computes exact
word/chunk timestamps for subtitles & visual beats, generates procedural SFX
and a subtle ambient tech bed, and mixes the final 48 kHz stereo master track.
"""

import asyncio
import json
import math
import os
import re
import subprocess
import unicodedata
from pathlib import Path

import edge_tts
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "out"
CUES_DIR = OUT_DIR / "cues"
WEB_DIR = ROOT / "web"

SAMPLE_RATE = 48000
FPS = 30
VOICE = "es-MX-DaliaNeural"
DEFAULT_RATE = "-4%"

# Verbatim Spanish script split into dramatic/semantic cues.
# Subtitles are explicitly grouped into punchy 2-4 word phrases with highlights.
SCRIPT_CUES = [
    {
        "id": "cue_01",
        "scene": 1,
        "text": "¿Te has fijado en que casi todos los aviones comerciales son blancos?",
        "lead_in": 0.55,
        "pause_after": 0.55,
        "chunks": [
            [{"text": "¿TE HAS", "hl": None}, {"text": "FIJADO", "hl": None}],
            [{"text": "QUE CASI", "hl": None}, {"text": "TODOS", "hl": None}],
            [{"text": "LOS AVIONES", "hl": None}, {"text": "COMERCIALES", "hl": None}],
            [{"text": "SON", "hl": None}, {"text": "BLANCOS?", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_02",
        "scene": 2,
        "text": "No es por falta de creatividad.",
        "lead_in": 0.0,
        "pause_after": 0.45,
        "chunks": [
            [{"text": "NO ES POR", "hl": None}, {"text": "FALTA", "hl": None}],
            [{"text": "DE", "hl": None}, {"text": "CREATIVIDAD", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_03",
        "scene": 2,
        "text": (
            "Primero, el blanco refleja la radiación del sol y mantiene la cabina "
            "más fresca, lo que reduce el gasto en aire acondicionado."
        ),
        "lead_in": 0.0,
        "pause_after": 0.65,
        "chunks": [
            [{"text": "PRIMERO:", "hl": "cyan"}],
            [{"text": "EL BLANCO", "hl": None}, {"text": "REFLEJA", "hl": "cyan"}],
            [{"text": "LA", "hl": None}, {"text": "RADIACIÓN", "hl": "amber"}, {"text": "DEL SOL", "hl": "amber"}],
            [{"text": "MANTIENE", "hl": None}, {"text": "LA CABINA", "hl": None}],
            [{"text": "MÁS", "hl": "cyan"}, {"text": "FRESCA", "hl": "cyan"}],
            [{"text": "Y REDUCE", "hl": None}, {"text": "EL GASTO", "hl": None}],
            [{"text": "EN", "hl": None}, {"text": "AIRE ACONDICIONADO", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_04",
        "scene": 3,
        "text": (
            "Segundo, pintar un avión entero de colores oscuros añade cientos "
            "de kilos extra y consume más combustible en cada vuelo."
        ),
        "lead_in": 0.0,
        "pause_after": 0.65,
        "chunks": [
            [{"text": "SEGUNDO:", "hl": "cyan"}],
            [{"text": "PINTAR", "hl": None}, {"text": "UN AVIÓN", "hl": None}],
            [{"text": "DE COLORES", "hl": "coral"}, {"text": "OSCUROS", "hl": "coral"}],
            [{"text": "AÑADE", "hl": None}, {"text": "CIENTOS DE", "hl": None}],
            [{"text": "KILOS", "hl": "coral"}, {"text": "EXTRA", "hl": "coral"}],
            [{"text": "Y CONSUME", "hl": None}, {"text": "MÁS", "hl": None}],
            [{"text": "COMBUSTIBLE", "hl": "amber"}],
            [{"text": "EN CADA", "hl": None}, {"text": "VUELO", "hl": None}],
        ],
    },
    {
        "id": "cue_05",
        "scene": 4,
        "text": (
            "Tercero, sobre el blanco es mucho más fácil detectar grietas, "
            "abolladuras o fugas de aceite durante las inspecciones de seguridad."
        ),
        "lead_in": 0.0,
        "pause_after": 0.65,
        "chunks": [
            [{"text": "TERCERO:", "hl": "cyan"}],
            [{"text": "SOBRE EL", "hl": None}, {"text": "BLANCO", "hl": "cyan"}],
            [{"text": "ES MÁS", "hl": None}, {"text": "FÁCIL", "hl": None}],
            [{"text": "DETECTAR", "hl": None}, {"text": "GRIETAS", "hl": "coral"}],
            [{"text": "ABOLLADURAS", "hl": "amber"}],
            [{"text": "O FUGAS DE", "hl": None}, {"text": "ACEITE", "hl": "coral"}],
            [{"text": "EN INSPECCIONES", "hl": None}],
            [{"text": "DE", "hl": None}, {"text": "SEGURIDAD", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_06",
        "scene": 4,
        "text": "En aviación, el color literalmente ahorra dinero y salva vidas.",
        "lead_in": 0.0,
        "pause_after": 1.85,
        "chunks": [
            [{"text": "EN", "hl": None}, {"text": "AVIACIÓN,", "hl": "cyan"}],
            [{"text": "EL COLOR", "hl": None}, {"text": "LITERALMENTE", "hl": None}],
            [{"text": "AHORRA", "hl": "cyan"}, {"text": "DINERO", "hl": "cyan"}],
            [{"text": "Y", "hl": None}, {"text": "SALVA VIDAS", "hl": "coral"}],
        ],
    },
]

# Keywords we want exact timestamps for (normalized lowercase, accent-stripped).
KEY_MARKERS = {
    "t_blancos_q": ("cue_01", "blancos"),
    "t_creatividad": ("cue_02", "creatividad"),
    "t_refleja": ("cue_03", "refleja"),
    "t_radiacion": ("cue_03", "radiacion"),
    "t_fresca": ("cue_03", "fresca"),
    "t_aire": ("cue_03", "aire"),
    "t_oscuros": ("cue_04", "oscuros"),
    "t_kilos": ("cue_04", "kilos"),
    "t_combustible": ("cue_04", "combustible"),
    "t_grietas": ("cue_05", "grietas"),
    "t_abolladuras": ("cue_05", "abolladuras"),
    "t_aceite": ("cue_05", "aceite"),
    "t_seguridad": ("cue_05", "seguridad"),
    "t_ahorra": ("cue_06", "ahorra"),
    "t_salva": ("cue_06", "salva"),
}


def norm_word(w: str) -> str:
    s = unicodedata.normalize("NFD", w.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def split_tokens(text: str) -> list[str]:
    return [t for t in re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+", text) if t]


async def synth_cue(cue: dict, rate: str, mp3_path: Path) -> list[dict]:
    """Synthesizes a cue MP3 with edge-tts and returns WordBoundary list."""
    comm = edge_tts.Communicate(cue["text"], VOICE, rate=rate, boundary="WordBoundary")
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

    # Envelope over 10 ms windows for trimming
    win = int(sr * 0.010)
    thresh = 10 ** (-45.0 / 20.0)
    abs_x = np.abs(x)
    idx = np.where(abs_x > thresh)[0]
    if len(idx) == 0:
        lead_idx, tail_idx = 0, len(x)
    else:
        pad = int(sr * 0.040)
        lead_idx = max(0, int(idx[0]) - pad)
        tail_idx = min(len(x), int(idx[-1]) + pad)

    trimmed = x[lead_idx:tail_idx]
    # Short anti-click fades
    fade = min(int(sr * 0.012), len(trimmed) // 4)
    if fade > 0:
        trimmed[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        trimmed[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

    wavfile.write(wav_path, sr, np.clip(trimmed * 32767.0, -32768, 32767).astype(np.int16))
    return trimmed, lead_idx / sr, len(trimmed) / sr


def build_fallback_words(text: str, duration: float) -> list[dict]:
    """Proportional word-length fallback if WordBoundary events are missing."""
    toks = split_tokens(text)
    weights = [max(2.0, len(t) + (1.5 if t.endswith((",", ".", "?")) else 0.0)) for t in toks]
    total_w = sum(weights)
    cursor = 0.0
    out = []
    for tok, w in zip(toks, weights):
        d = duration * (w / total_w)
        out.append({"text": tok, "norm": norm_word(tok), "start": cursor, "end": cursor + d})
        cursor += d
    return out


def align_chunks_to_words(chunks: list[list[dict]], cue_words: list[dict], cue_start: float, cue_end: float) -> list[dict]:
    """Maps subtitle chunk definitions onto exact word timestamps via monotonic matching."""
    cue_tokens_all = [norm_word(w["text"]) for w in cue_words]
    n_words = len(cue_words)
    n_chunks = len(chunks)

    # First flatten chunks into tokens per chunk
    chunk_token_counts = []
    chunk_plain_texts = []
    for ch in chunks:
        toks = []
        for seg in ch:
            toks.extend([norm_word(t) for t in split_tokens(seg["text"])])
        chunk_token_counts.append(toks)
        chunk_plain_texts.append(" ".join(seg["text"] for seg in ch))

    # Align each chunk sequentially against cue_words
    sub_entries = []
    w_cursor = 0
    for ci, ch in enumerate(chunks):
        toks = chunk_token_counts[ci]
        # Find starting word matching first token (within small lookahead)
        start_idx = w_cursor
        if toks:
            target = toks[0]
            for j in range(w_cursor, min(n_words, w_cursor + 5)):
                if cue_tokens_all[j] == target:
                    start_idx = j
                    break

        # Walk forward matching the rest of this chunk's tokens
        end_idx = start_idx
        scan = start_idx
        for ti, tok in enumerate(toks):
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

        # Dominant highlight for subtitle border tint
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

    # Smooth gaps so subtitles never flicker off mid-sentence
    for i in range(len(sub_entries) - 1):
        gap = sub_entries[i + 1]["start"] - sub_entries[i]["end"]
        if 0 < gap < 0.28:
            sub_entries[i]["end"] = sub_entries[i + 1]["start"]
        elif sub_entries[i]["end"] > sub_entries[i + 1]["start"]:
            sub_entries[i]["end"] = sub_entries[i + 1]["start"]

    # Ensure last subtitle holds nicely slightly past last word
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
    """Adds a mono SFX signal into a stereo buffer (N, 2) at start_s."""
    idx = int(start_s * SAMPLE_RATE)
    if idx >= buf.shape[0] or idx + len(mono) <= 0:
        return
    src_start = max(0, -idx)
    dst_start = max(0, idx)
    copy_len = min(len(mono) - src_start, buf.shape[0] - dst_start)
    if copy_len <= 0:
        return
    # Equal-power pan (-1..+1)
    angle = (pan + 1.0) * 0.25 * math.pi
    gl = math.cos(angle) * gain
    gr = math.sin(angle) * gain
    seg = mono[src_start : src_start + copy_len]
    buf[dst_start : dst_start + copy_len, 0] += seg * gl
    buf[dst_start : dst_start + copy_len, 1] += seg * gr


def synth_ambient_bed(total_samples: int, total_dur: float) -> np.ndarray:
    """Minimalist warm dark-tech ambient pulse pad that stays cleanly beneath voice."""
    t = np.arange(total_samples, dtype=np.float32) / SAMPLE_RATE
    # Gentle D-minor / D-sus2 harmonic drone + very soft pulse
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
    # Slow breathing LFO + subtle 110 bpm soft pulse
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.12 * t)
    pulse = 0.82 + 0.18 * (0.5 + 0.5 * np.sin(2 * np.pi * 1.833 * t)) ** 2
    env = lfo * pulse

    bed_l = lowpass(base_l, 320.0) * env
    bed_r = lowpass(base_r, 320.0) * env

    # Fade in/out
    fade_in = int(1.2 * SAMPLE_RATE)
    fade_out = int(1.8 * SAMPLE_RATE)
    env_io = np.ones(total_samples, dtype=np.float32)
    env_io[:fade_in] = np.linspace(0.0, 1.0, fade_in) ** 1.6
    env_io[-fade_out:] = np.linspace(1.0, 0.0, fade_out) ** 1.8

    stereo = np.stack([bed_l * env_io, bed_r * env_io], axis=1)
    # Target ~ -26 dBFS RMS bed level (subtle behind -14 LUFS voice)
    rms = np.sqrt(np.mean(stereo ** 2)) + 1e-8
    target_rms = 10 ** (-27.0 / 20.0)
    stereo *= target_rms / rms
    return stereo


def sfx_whoosh(dur: float = 0.36, f0: float = 280.0, f1: float = 1600.0) -> np.ndarray:
    rng = np.random.default_rng(42)
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, 1, n, dtype=np.float32)
    noise = rng.standard_normal(n).astype(np.float32)
    env = np.maximum(0.0, np.sin(np.pi * t)) ** 1.8
    # Sweep via split low/high mix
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


def sfx_switch_click() -> np.ndarray:
    rng = np.random.default_rng(7)
    n = int(0.035 * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    click = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 240.0)
    return bandpass(click, 900.0, 5200.0) * 0.65


def sfx_myth_stamp() -> np.ndarray:
    return 0.75 * sfx_thud(145.0, 52.0, 0.26) + 0.25 * np.pad(sfx_alert_beep(280.0, 0.22), (0, int(0.04 * SAMPLE_RATE)))


def sfx_resolve_chord(dur: float = 1.65) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = (1.0 - np.exp(-t * 24.0)) * np.exp(-t * 2.1)
    # Warm D major add9 chord (D4, F#4, A4, E5)
    freqs = [293.66, 369.99, 440.00, 659.25]
    sig = sum(np.sin(2 * np.pi * f * t + i * 0.3) for i, f in enumerate(freqs)) / len(freqs)
    return (lowpass(sig, 2200.0) * env * 0.45).astype(np.float32)


def build_sfx_track(total_samples: int, scenes: dict, markers: dict, cues_map: dict) -> np.ndarray:
    buf = np.zeros((total_samples, 2), dtype=np.float32)

    # Opening atmospheric jet shimmer
    add_stereo(buf, 0.12, sfx_whoosh(0.65, 180.0, 950.0), gain=0.22, pan=0.0)
    add_stereo(buf, 1.05, sfx_radar_ping(1046.5, 0.28), gain=0.14, pan=-0.2)

    # Scene 1 -> Scene 2 transition + myth stamp
    add_stereo(buf, scenes["s2_start"] - 0.10, sfx_whoosh(0.38, 300.0, 1800.0), gain=0.28, pan=0.15)
    add_stereo(buf, cues_map["cue_02"]["start"] + 0.12, sfx_myth_stamp(), gain=0.24, pan=0.0)

    # Scene 2B solar reflection chimes
    add_stereo(buf, cues_map["cue_03"]["start"] - 0.04, sfx_whoosh(0.32, 400.0, 1900.0), gain=0.20, pan=-0.1)
    add_stereo(buf, markers["t_refleja"], sfx_chime(1318.5, 0.40), gain=0.19, pan=-0.3)
    add_stereo(buf, markers["t_refleja"] + 0.16, sfx_chime(1568.0, 0.38), gain=0.15, pan=0.25)
    add_stereo(buf, markers["t_fresca"], sfx_chime(1046.5, 0.45), gain=0.16, pan=-0.15)
    add_stereo(buf, markers["t_aire"], sfx_tick(1480.0, 0.05), gain=0.18, pan=0.15)

    # Scene 2 -> Scene 3 transition + 4 paint coat drops onto virtual balance
    add_stereo(buf, scenes["s3_start"] - 0.12, sfx_whoosh(0.40, 260.0, 1500.0), gain=0.28, pan=-0.15)
    c4_s = cues_map["cue_04"]["start"]
    c4_e = cues_map["cue_04"]["end"]
    coat_span = max(1.6, markers["t_kilos"] - (c4_s + 0.4))
    for i in range(4):
        drop_t = c4_s + 0.45 + i * (coat_span / 3.6)
        add_stereo(buf, drop_t, sfx_thud(130.0 - i * 8, 44.0, 0.22), gain=0.26, pan=-0.35)
        add_stereo(buf, drop_t + 0.05, sfx_tick(1500.0 + i * 160, 0.04), gain=0.17, pan=-0.25)
    # Fuel burn redline alert on "combustible"
    add_stereo(buf, markers["t_combustible"], sfx_alert_beep(660.0, 0.18), gain=0.18, pan=0.35)
    add_stereo(buf, markers["t_combustible"] + 0.22, sfx_alert_beep(784.0, 0.18), gain=0.15, pan=0.35)

    # Scene 3 -> Scene 4 transition + technician flashlight click
    add_stereo(buf, scenes["s4_start"] - 0.12, sfx_whoosh(0.38, 320.0, 1750.0), gain=0.28, pan=0.1)
    add_stereo(buf, cues_map["cue_05"]["start"] + 0.18, sfx_switch_click(), gain=0.36, pan=-0.3)

    # 3 crisp inspection radar pings synced to spoken defects
    add_stereo(buf, markers["t_grietas"], sfx_radar_ping(1244.5, 0.34), gain=0.24, pan=-0.22)
    add_stereo(buf, markers["t_abolladuras"], sfx_radar_ping(1046.5, 0.34), gain=0.24, pan=0.22)
    add_stereo(buf, markers["t_aceite"], sfx_radar_ping(1480.0, 0.36), gain=0.24, pan=0.05)

    # Part 4B closing transition + warm resolving chord
    add_stereo(buf, scenes["s4b_start"] - 0.10, sfx_whoosh(0.36, 260.0, 1400.0), gain=0.25, pan=0.0)
    add_stereo(buf, markers["t_ahorra"], sfx_chime(1174.66, 0.48), gain=0.18, pan=-0.2)
    add_stereo(buf, markers["t_salva"], sfx_resolve_chord(1.85), gain=0.28, pan=0.0)

    # Prevent any SFX peak spikes
    peak = float(np.max(np.abs(buf)))
    if peak > 0.90:
        buf *= 0.90 / peak
    return buf


async def build_all(rate: str = DEFAULT_RATE):
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CUES_DIR.mkdir(parents=True, exist_ok=True)
    WEB_DIR.mkdir(parents=True, exist_ok=True)

    print(f"[audio] Synthesizing cues with {VOICE} (rate={rate})...")
    cursor = 0.0
    voice_segments = []
    cue_records = {}
    subtitles = []
    raw_markers = {}

    for idx, cue in enumerate(SCRIPT_CUES):
        mp3_path = CUES_DIR / f"{cue['id']}.mp3"
        wav_path = CUES_DIR / f"{cue['id']}.wav"
        words = await synth_cue(cue, rate, mp3_path)
        samples, trim_lead, dur = convert_to_wav_trim(mp3_path, wav_path)

        if words:
            adj_words = []
            for w in words:
                ws = max(0.0, w["start"] - trim_lead)
                we = min(dur, max(ws + 0.05, w["end"] - trim_lead))
                adj_words.append({"text": w["text"], "norm": w["norm"], "start": ws, "end": we})
        else:
            print(f"[audio] Warning: no WordBoundary for {cue['id']}, using proportional fallback")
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

    # Locate exact spoken key markers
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

    # Scene boundaries
    s1_start = 0.0
    s2_start = round(cue_records["cue_02"]["start"] - 0.14, 3)
    s2b_start = round(cue_records["cue_03"]["start"] - 0.10, 3)
    s3_start = round(cue_records["cue_04"]["start"] - 0.16, 3)
    s4_start = round(cue_records["cue_05"]["start"] - 0.16, 3)
    s4b_start = round(cue_records["cue_06"]["start"] - 0.16, 3)

    scenes = {
        "s1_start": s1_start,
        "s1_end": s2_start,
        "s2_start": s2_start,
        "s2b_start": s2b_start,
        "s2_end": s3_start,
        "s3_start": s3_start,
        "s3_end": s4_start,
        "s4_start": s4_start,
        "s4b_start": s4b_start,
        "s4_end": round(total_dur, 3),
    }

    # Assemble voice track
    voice_mono = np.zeros(total_samples, dtype=np.float32)
    for seg_start, seg_samples in voice_segments:
        i0 = int(round(seg_start * SAMPLE_RATE))
        i1 = min(total_samples, i0 + len(seg_samples))
        if i1 > i0:
            voice_mono[i0:i1] += seg_samples[: i1 - i0]

    # Normalize voice RMS slightly before mixing
    v_peak = float(np.max(np.abs(voice_mono))) + 1e-8
    voice_mono *= 0.85 / v_peak
    voice_stereo = np.stack([voice_mono, voice_mono], axis=1)

    # Save raw stems and mix cleanly through FFmpeg loudnorm
    voice_wav = OUT_DIR / "stem_voice.wav"
    bed_wav = OUT_DIR / "stem_bed.wav"
    sfx_wav = OUT_DIR / "stem_sfx.wav"
    master_wav = OUT_DIR / "audio_master.wav"

    bed_stereo = synth_ambient_bed(total_samples, total_dur)
    sfx_stereo = build_sfx_track(total_samples, scenes, raw_markers, cue_records)

    wavfile.write(voice_wav, SAMPLE_RATE, np.clip(np.nan_to_num(voice_stereo) * 32767.0, -32768, 32767).astype(np.int16))
    wavfile.write(bed_wav, SAMPLE_RATE, np.clip(np.nan_to_num(bed_stereo) * 32767.0, -32768, 32767).astype(np.int16))
    wavfile.write(sfx_wav, SAMPLE_RATE, np.clip(np.nan_to_num(sfx_stereo) * 32767.0, -32768, 32767).astype(np.int16))

    # Mix with soft sidechain-like clarity (voice centered, bed gentle, SFX crisp)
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

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "duration": round(total_dur, 3),
        "voice": VOICE,
        "rate": rate,
        "scenes": scenes,
        "markers": raw_markers,
        "cues": {k: {kk: vv for kk, vv in v.items() if kk != "words"} for k, v in cue_records.items()},
        "subtitles": subtitles,
    }
    (WEB_DIR / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"[audio] Wrote {master_wav} and {WEB_DIR / 'timeline.json'}")
    print(f"[audio] Scenes: {scenes}")
    print(f"[audio] Markers: {raw_markers}")
    return total_dur


def main():
    rate = DEFAULT_RATE
    total_dur = asyncio.run(build_all(rate))
    # Auto-tune rate lightly if far outside [37.0, 42.0]s while keeping voice natural
    if total_dur < 37.0 or total_dur > 42.0:
        target = 39.0
        pct = int(round(((total_dur - 4.5) / (target - 4.5) - 1.0) * 100))
        pct = max(-6, min(8, pct))
        new_rate = f"{pct:+d}%"
        if new_rate != rate:
            print(f"[audio] Duration {total_dur:.2f}s outside [37.0, 42.0]s — re-running with rate={new_rate}")
            asyncio.run(build_all(new_rate))


if __name__ == "__main__":
    main()
