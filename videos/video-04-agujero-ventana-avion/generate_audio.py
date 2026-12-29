#!/usr/bin/env python3
"""
Synthesizes Spanish voiceover (edge-tts es-MX-DaliaNeural), computes exact
word/chunk timestamps for subtitles & visual beats, generates procedural SFX
and a subtle ambient tech bed, and mixes the final 48 kHz stereo master track.
"""

import asyncio
import json
import math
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
DEFAULT_RATE = "-2%"

# Verbatim Spanish script split into 9 semantic cues across 5 scenes.
# Subtitles are explicitly grouped into punchy 2-4 word phrases with highlights.
SCRIPT_CUES = [
    {
        "id": "cue_01",
        "scene": 1,
        "text": "En cada vuelo comercial, justo al lado de tu cara, hay una ventana con un agujero hecho a propósito.",
        "lead_in": 0.45,
        "pause_after": 0.45,
        "chunks": [
            [{"text": "EN CADA", "hl": None}, {"text": "VUELO COMERCIAL,", "hl": "cyan"}],
            [{"text": "JUSTO AL LADO", "hl": None}],
            [{"text": "DE TU", "hl": None}, {"text": "CARA,", "hl": None}],
            [{"text": "HAY UNA", "hl": None}, {"text": "VENTANA", "hl": "cyan"}],
            [{"text": "CON UN", "hl": None}, {"text": "AGUJERO", "hl": "amber"}],
            [{"text": "HECHO A", "hl": None}, {"text": "PROPÓSITO.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_02",
        "scene": 2,
        "text": "Y no es un defecto de fábrica.",
        "lead_in": 0.0,
        "pause_after": 0.30,
        "chunks": [
            [{"text": "Y NO ES UN", "hl": None}],
            [{"text": "DEFECTO", "hl": "coral"}, {"text": "DE FÁBRICA.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_03",
        "scene": 2,
        "text": (
            "A diez mil metros de altura, la presión afuera es tan baja que tu cuerpo "
            "no sobreviviría ni un minuto si el cristal fallara."
        ),
        "lead_in": 0.0,
        "pause_after": 0.48,
        "chunks": [
            [{"text": "A", "hl": None}, {"text": "DIEZ MIL METROS", "hl": "amber"}],
            [{"text": "DE ALTURA,", "hl": None}],
            [{"text": "LA", "hl": None}, {"text": "PRESIÓN", "hl": "cyan"}, {"text": "AFUERA", "hl": None}],
            [{"text": "ES TAN", "hl": None}, {"text": "BAJA", "hl": "coral"}],
            [{"text": "QUE TU CUERPO", "hl": None}],
            [{"text": "NO SOBREVIVIRÍA", "hl": "coral"}],
            [{"text": "NI UN", "hl": None}, {"text": "MINUTO", "hl": "coral"}],
            [{"text": "SI EL CRISTAL", "hl": None}, {"text": "FALLARA.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_04",
        "scene": 3,
        "text": (
            "Podrías pensar que ese agujero deja pasar aire para respirar, "
            "pero si así fuera, la cabina se congelaría al instante."
        ),
        "lead_in": 0.0,
        "pause_after": 0.38,
        "chunks": [
            [{"text": "PODRÍAS", "hl": None}, {"text": "PENSAR", "hl": None}],
            [{"text": "QUE ESE", "hl": None}, {"text": "AGUJERO", "hl": "amber"}],
            [{"text": "DEJA PASAR", "hl": None}, {"text": "AIRE", "hl": "cyan"}],
            [{"text": "PARA", "hl": None}, {"text": "RESPIRAR,", "hl": "cyan"}],
            [{"text": "PERO SI ASÍ", "hl": None}, {"text": "FUERA,", "hl": None}],
            [{"text": "LA CABINA SE", "hl": None}],
            [{"text": "CONGELARÍA", "hl": "coral"}, {"text": "AL INSTANTE.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_05",
        "scene": 3,
        "text": "En realidad, tu ventana no es una sola pieza: son tres paneles de acrílico separados.",
        "lead_in": 0.0,
        "pause_after": 0.48,
        "chunks": [
            [{"text": "EN REALIDAD,", "hl": None}, {"text": "TU VENTANA", "hl": "cyan"}],
            [{"text": "NO ES UNA", "hl": None}, {"text": "SOLA PIEZA:", "hl": "coral"}],
            [{"text": "SON", "hl": None}, {"text": "TRES PANELES", "hl": "cyan"}],
            [{"text": "DE", "hl": None}, {"text": "ACRÍLICO", "hl": "cyan"}, {"text": "SEPARADOS.", "hl": None}],
        ],
    },
    {
        "id": "cue_06",
        "scene": 4,
        "text": (
            "El panel que tú tocas es solo un protector contra arañazos. "
            "El verdadero escudo es el exterior, y el agujero está únicamente en el panel del medio."
        ),
        "lead_in": 0.0,
        "pause_after": 0.35,
        "chunks": [
            [{"text": "EL PANEL QUE", "hl": None}, {"text": "TÚ TOCAS", "hl": None}],
            [{"text": "ES SOLO", "hl": None}, {"text": "UN PROTECTOR", "hl": "cyan"}],
            [{"text": "CONTRA", "hl": None}, {"text": "ARAÑAZOS.", "hl": None}],
            [{"text": "EL VERDADERO", "hl": None}, {"text": "ESCUDO", "hl": "amber"}],
            [{"text": "ES EL", "hl": None}, {"text": "EXTERIOR,", "hl": "amber"}],
            [{"text": "Y EL", "hl": None}, {"text": "AGUJERO", "hl": "coral"}, {"text": "ESTÁ", "hl": None}],
            [{"text": "ÚNICAMENTE", "hl": None}, {"text": "EN EL PANEL", "hl": None}],
            [{"text": "DEL", "hl": None}, {"text": "MEDIO.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_07",
        "scene": 4,
        "text": "Pero si ese panel es el que tiene el hueco, ¿cómo evita que el cristal se rompa?",
        "lead_in": 0.0,
        "pause_after": 0.58,
        "chunks": [
            [{"text": "PERO SI ESE", "hl": None}, {"text": "PANEL", "hl": None}],
            [{"text": "ES EL QUE TIENE", "hl": None}],
            [{"text": "EL", "hl": None}, {"text": "HUECO,", "hl": "coral"}],
            [{"text": "¿CÓMO", "hl": "amber"}, {"text": "EVITA", "hl": "amber"}],
            [{"text": "QUE EL CRISTAL", "hl": None}],
            [{"text": "SE", "hl": None}, {"text": "ROMPA?", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_08",
        "scene": 5,
        "text": (
            "Ese agujero equilibra la presión para que la capa exterior reciba toda "
            "la carga y la central quede como respaldo;"
        ),
        "lead_in": 0.0,
        "pause_after": 0.32,
        "chunks": [
            [{"text": "ESE", "hl": None}, {"text": "AGUJERO", "hl": "cyan"}],
            [{"text": "EQUILIBRA LA", "hl": "cyan"}, {"text": "PRESIÓN", "hl": "cyan"}],
            [{"text": "PARA QUE LA", "hl": None}, {"text": "CAPA EXTERIOR", "hl": "amber"}],
            [{"text": "RECIBA", "hl": None}, {"text": "TODA LA CARGA", "hl": "amber"}],
            [{"text": "Y LA", "hl": None}, {"text": "CENTRAL", "hl": "cyan"}, {"text": "QUEDE", "hl": None}],
            [{"text": "COMO", "hl": None}, {"text": "RESPALDO;", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_09",
        "scene": 5,
        "text": (
            "en otras palabras, no es para dejar pasar aire: "
            "es el único fusible que evita que la ventana explote hacia afuera en pleno vuelo."
        ),
        "lead_in": 0.0,
        "pause_after": 1.85,
        "chunks": [
            [{"text": "EN OTRAS", "hl": None}, {"text": "PALABRAS,", "hl": None}],
            [{"text": "NO ES PARA", "hl": None}, {"text": "PASAR AIRE:", "hl": "coral"}],
            [{"text": "ES EL ÚNICO", "hl": None}, {"text": "FUSIBLE", "hl": "amber"}],
            [{"text": "QUE EVITA QUE", "hl": None}, {"text": "LA VENTANA", "hl": "cyan"}],
            [{"text": "EXPLOTE", "hl": "coral"}, {"text": "HACIA AFUERA", "hl": "coral"}],
            [{"text": "EN PLENO", "hl": None}, {"text": "VUELO.", "hl": "cyan"}],
        ],
    },
]

# Keywords we want exact timestamps for (normalized lowercase, accent-stripped).
KEY_MARKERS = {
    "t_cara": ("cue_01", "cara"),
    "t_agujero": ("cue_01", "agujero"),
    "t_proposito": ("cue_01", "proposito"),
    "t_defecto": ("cue_02", "defecto"),
    "t_diez": ("cue_03", "diez"),
    "t_presion": ("cue_03", "presion"),
    "t_minuto": ("cue_03", "minuto"),
    "t_fallara": ("cue_03", "fallara"),
    "t_respirar": ("cue_04", "respirar"),
    "t_congelaria": ("cue_04", "congelaria"),
    "t_una": ("cue_05", "una"),
    "t_tres": ("cue_05", "tres"),
    "t_acrilico": ("cue_05", "acrilico"),
    "t_aranazos": ("cue_06", "aranazos"),
    "t_escudo": ("cue_06", "escudo"),
    "t_exterior": ("cue_06", "exterior"),
    "t_medio": ("cue_06", "medio"),
    "t_hueco": ("cue_07", "hueco"),
    "t_como": ("cue_07", "como"),
    "t_rompa": ("cue_07", "rompa"),
    "t_equilibra": ("cue_08", "equilibra"),
    "t_carga": ("cue_08", "carga"),
    "t_respaldo": ("cue_08", "respaldo"),
    "t_aire": ("cue_09", "aire"),
    "t_fusible": ("cue_09", "fusible"),
    "t_explote": ("cue_09", "explote"),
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
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.12 * t)
    pulse = 0.82 + 0.18 * (0.5 + 0.5 * np.sin(2 * np.pi * 1.833 * t)) ** 2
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


def sfx_frost_shimmer(dur: float = 0.72) -> np.ndarray:
    rng = np.random.default_rng(19)
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    noise = rng.standard_normal(n).astype(np.float32)
    hiss = bandpass(noise, 3400.0, 9200.0)
    env = (1.0 - np.exp(-t * 60.0)) * np.exp(-t * 4.2)
    chime = (
        0.35 * np.sin(2 * np.pi * 2489.0 * t)
        + 0.25 * np.sin(2 * np.pi * 3136.0 * t)
    ) * np.exp(-t * 7.0)
    return ((hiss * 0.45 + chime * 0.55) * env * 0.58).astype(np.float32)


def sfx_switch_click(seed: int = 7) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(0.035 * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    click = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 240.0)
    return bandpass(click, 900.0, 5200.0) * 0.65


def sfx_myth_stamp() -> np.ndarray:
    return 0.75 * sfx_thud(145.0, 52.0, 0.26) + 0.25 * np.pad(sfx_alert_beep(280.0, 0.22), (0, int(0.04 * SAMPLE_RATE)))


def sfx_resolve_chord(dur: float = 1.9) -> np.ndarray:
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float32) / SAMPLE_RATE
    env = (1.0 - np.exp(-t * 24.0)) * np.exp(-t * 1.9)
    freqs = [293.66, 369.99, 440.00, 659.25]  # D major add9
    sig = sum(np.sin(2 * np.pi * f * t + i * 0.3) for i, f in enumerate(freqs)) / len(freqs)
    return (lowpass(sig, 2200.0) * env * 0.48).astype(np.float32)


def build_sfx_track(total_samples: int, scenes: dict, markers: dict) -> np.ndarray:
    buf = np.zeros((total_samples, 2), dtype=np.float32)

    # Scene 1: Atmospheric cabin shimmer + radar lock ping on bleed hole
    add_stereo(buf, 0.08, sfx_whoosh(0.68, 170.0, 920.0, seed=11), gain=0.22, pan=0.0)
    add_stereo(buf, markers["t_agujero"], sfx_radar_ping(1174.66, 0.36), gain=0.22, pan=0.0)
    add_stereo(buf, markers["t_proposito"], sfx_tick(1620.0, 0.045), gain=0.18, pan=0.12)

    # Scene 1 -> 2A myth stamp
    add_stereo(buf, scenes["s2_start"] - 0.10, sfx_whoosh(0.38, 300.0, 1700.0, seed=12), gain=0.26, pan=0.1)
    add_stereo(buf, markers["t_defecto"], sfx_myth_stamp(), gain=0.25, pan=0.0)

    # Scene 2A -> 2B altitude climb sweep + warning beeps
    add_stereo(buf, scenes["s2b_start"] - 0.08, sfx_whoosh(0.45, 240.0, 1450.0, seed=13), gain=0.22, pan=-0.12)
    add_stereo(buf, markers["t_diez"], sfx_chime(987.77, 0.38), gain=0.14, pan=-0.2)
    add_stereo(buf, markers["t_presion"], sfx_tick(1440.0, 0.05), gain=0.16, pan=0.15)
    add_stereo(buf, markers["t_minuto"], sfx_alert_beep(620.0, 0.18), gain=0.20, pan=0.2)
    add_stereo(buf, markers["t_fallara"], sfx_alert_beep(540.0, 0.20), gain=0.20, pan=-0.2)

    # Scene 2 -> 3A breathing myth + frost freeze burst
    add_stereo(buf, scenes["s3_start"] - 0.12, sfx_whoosh(0.38, 310.0, 1800.0, seed=14), gain=0.26, pan=-0.1)
    add_stereo(buf, markers["t_congelaria"] - 0.04, sfx_frost_shimmer(0.76), gain=0.26, pan=0.0)

    # Scene 3A -> 3B 3-layer separation clicks
    add_stereo(buf, scenes["s3b_start"] - 0.10, sfx_whoosh(0.36, 260.0, 1500.0, seed=15), gain=0.22, pan=0.0)
    for i in range(3):
        add_stereo(buf, markers["t_tres"] + i * 0.14, sfx_switch_click(seed=20 + i), gain=0.34, pan=-0.25 + i * 0.25)
        add_stereo(buf, markers["t_tres"] + i * 0.14, sfx_tick(1300.0 + i * 240.0, 0.04), gain=0.15, pan=-0.25 + i * 0.25)

    # Scene 3 -> 4A pane role spotlights
    add_stereo(buf, scenes["s4_start"] - 0.12, sfx_whoosh(0.36, 280.0, 1600.0, seed=16), gain=0.24, pan=0.1)
    add_stereo(buf, markers["t_aranazos"], sfx_tick(1720.0, 0.045), gain=0.19, pan=-0.3)
    add_stereo(buf, markers["t_escudo"], sfx_thud(135.0, 50.0, 0.24), gain=0.26, pan=0.28)
    add_stereo(buf, markers["t_medio"], sfx_radar_ping(1318.5, 0.34), gain=0.24, pan=0.0)

    # Scene 4B tension question pulse
    add_stereo(buf, scenes["s4b_start"] - 0.06, sfx_thud(92.0, 42.0, 0.32), gain=0.22, pan=0.0)
    add_stereo(buf, markers["t_como"], sfx_radar_ping(880.0, 0.38), gain=0.16, pan=0.0)
    add_stereo(buf, markers["t_rompa"], sfx_alert_beep(490.0, 0.18), gain=0.16, pan=0.0)

    # Scene 4 -> 5A equalization breakthrough
    add_stereo(buf, scenes["s5_start"] - 0.12, sfx_whoosh(0.46, 220.0, 1300.0, seed=17), gain=0.25, pan=0.0)
    add_stereo(buf, markers["t_equilibra"], sfx_chime(1046.5, 0.48), gain=0.20, pan=-0.2)
    add_stereo(buf, markers["t_carga"], sfx_tick(1480.0, 0.05), gain=0.16, pan=0.28)
    add_stereo(buf, markers["t_respaldo"], sfx_chime(1318.5, 0.52), gain=0.20, pan=0.0)

    # Scene 5B return to macro window + final resolution
    add_stereo(buf, scenes["s5b_start"] - 0.12, sfx_whoosh(0.42, 320.0, 1450.0, seed=18), gain=0.24, pan=0.0)
    add_stereo(buf, markers["t_aire"], sfx_tick(1120.0, 0.045), gain=0.16, pan=-0.15)
    add_stereo(buf, markers["t_fusible"], sfx_chime(1174.66, 0.52), gain=0.20, pan=0.12)
    add_stereo(buf, markers["t_explote"], sfx_resolve_chord(2.0), gain=0.28, pan=0.0)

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

    for cue in SCRIPT_CUES:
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
    s3b_start = round(cue_records["cue_05"]["start"] - 0.14, 3)
    s4_start = round(cue_records["cue_06"]["start"] - 0.16, 3)
    s4b_start = round(cue_records["cue_07"]["start"] - 0.12, 3)
    s5_start = round(cue_records["cue_08"]["start"] - 0.16, 3)
    s5b_start = round(cue_records["cue_09"]["start"] - 0.14, 3)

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

    reveal_pct = 100.0 * s5_start / max(0.01, total_dur)
    print(f"[audio] Wrote {master_wav} and {WEB_DIR / 'timeline.json'}")
    print(f"[audio] Reveal starts at {s5_start:.2f}s / {total_dur:.2f}s ({reveal_pct:.1f}%)")
    print(f"[audio] Scenes: {scenes}")
    print(f"[audio] Markers: {raw_markers}")
    return total_dur


def main():
    rate = DEFAULT_RATE
    total_dur = asyncio.run(build_all(rate))
    # Auto-tune rate lightly if outside [50.0, 55.0]s while keeping voice natural
    if total_dur < 50.0 or total_dur > 55.0:
        target = 52.5
        fixed_pauses = 5.4
        pct = int(round(((total_dur - fixed_pauses) / (target - fixed_pauses) - 1.0) * 100))
        pct = max(-8, min(10, pct))
        new_rate = f"{pct:+d}%"
        if new_rate != rate:
            print(f"[audio] Duration {total_dur:.2f}s outside [50.0, 55.0]s — re-running with rate={new_rate}")
            asyncio.run(build_all(new_rate))


if __name__ == "__main__":
    main()
