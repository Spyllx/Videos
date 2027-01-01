#!/usr/bin/env python3
"""
Synthesizes unlimited, $0/month Apache-2.0 Latin American Spanish (es-419)
voiceover via scripts/kokoro_tts.py (Kokoro-82M ONNX + studio mastering at
-14 LUFS), mixes a seamless-loop ambient bed, procedural SFX, and a dedicated
4th stem of subtle LATAM phone notification pings (scripts/sfx_retention.py),
audits stopwatch & loop metrics, and writes out/audio_master.wav + web/timeline.json.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent
REPO_ROOT = ROOT.parent.parent
if str(REPO_ROOT / "scripts") not in sys.path:
    sys.path.insert(0, str(REPO_ROOT / "scripts"))

from kokoro_tts import synthesize_spanish_wav  # noqa: E402
from sfx_retention import (  # noqa: E402
    DEFAULT_PING_GAIN_DB,
    SECONDARY_PING_GAIN_DB,
    mix_subliminal_pings,
)

OUT_DIR = ROOT / "out"
CUES_DIR = OUT_DIR / "cues"
WEB_DIR = ROOT / "web"

SAMPLE_RATE = 48000
FPS = 30

SCRIPT_CUES = [
    {
        "id": "cue_01",
        "scene": 1,
        "text": "Por qué esa tercera pata del enchufe es más larga.",
        "lead_in": 0.06,
        "pause_after": 0.24,
        "chunks": [
            [{"text": "POR QUÉ ESA", "hl": "cyan"}, {"text": "TERCERA PATA", "hl": "amber"}],
            [{"text": "DEL ENCHUFE", "hl": None}, {"text": "ES MÁS LARGA.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_02",
        "scene": 2,
        "text": "Si usas solo dos patas, la corriente entra por una y vuelve por la otra. Funciona perfecto… hasta que un cable suelto toca el metal y te espera para descargarse por tu mano.",
        "lead_in": 0.0,
        "pause_after": 0.26,
        "chunks": [
            [{"text": "SI USAS SOLO", "hl": None}, {"text": "DOS PATAS,", "hl": "cyan"}],
            [{"text": "LA CORRIENTE ENTRA", "hl": None}, {"text": "Y VUELVE.", "hl": "cyan"}],
            [{"text": "FUNCIONA PERFECTO…", "hl": "emerald"}],
            [{"text": "HASTA QUE", "hl": "coral"}, {"text": "UN CABLE SUELTO", "hl": "coral"}],
            [{"text": "TOCA EL METAL", "hl": "amber"}],
            [{"text": "Y SE DESCARGA", "hl": "coral"}, {"text": "POR TU MANO.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_03",
        "scene": 3,
        "text": "Por eso añaden un tercer cable pegado al chasis que baja directo a una varilla enterrada bajo tierra. Si hay fuga, la corriente toma ese atajo y dispara el interruptor: es la puesta a tierra. Ahora sí aguanta… hasta que el enchufe queda a medias.",
        "lead_in": 0.0,
        "pause_after": 0.26,
        "chunks": [
            [{"text": "AÑADEN UN", "hl": None}, {"text": "TERCER CABLE", "hl": "emerald"}],
            [{"text": "PEGADO AL CHASIS", "hl": "emerald"}],
            [{"text": "HASTA UNA VARILLA", "hl": "cyan"}, {"text": "BAJO TIERRA.", "hl": "emerald"}],
            [{"text": "SI HAY FUGA,", "hl": "amber"}, {"text": "TOMA ESE ATAJO", "hl": "emerald"}],
            [{"text": "Y DISPARA", "hl": "coral"}, {"text": "EL INTERRUPTOR:", "hl": "amber"}],
            [{"text": "ES LA PUESTA", "hl": None}, {"text": "A TIERRA.", "hl": "emerald"}],
            [{"text": "AHORA SÍ AGUANTA…", "hl": "emerald"}],
            [{"text": "HASTA QUE", "hl": "coral"}, {"text": "QUEDA A MEDIAS.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_04",
        "scene": 4,
        "text": "Si las tres patas midieran igual, entrar inclinado metería corriente al chasis antes de asegurar el escape, y al jalarlo quedaría vivo un instante. Entonces, ¿cómo obligas al enchufe a respetar el orden aunque lo conectes a ciegas?",
        "lead_in": 0.0,
        "pause_after": 0.40,
        "chunks": [
            [{"text": "SI MIDIERAN", "hl": None}, {"text": "LO MISMO,", "hl": "amber"}],
            [{"text": "ENTRAR INCLINADO", "hl": "amber"}],
            [{"text": "METERÍA CORRIENTE", "hl": "coral"}, {"text": "ANTES DEL ESCAPE.", "hl": "coral"}],
            [{"text": "Y AL JALARLO,", "hl": None}, {"text": "QUEDARÍA VIVO.", "hl": "coral"}],
            [{"text": "¿CÓMO OBLIGAS", "hl": "cyan"}, {"text": "AL ENCHUFE", "hl": None}],
            [{"text": "A RESPETAR", "hl": "amber"}, {"text": "EL ORDEN SIEMPRE?", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_05",
        "scene": 5,
        "text": "Alargando esa pata unos tres milímetros: primero conecta la tierra y se desconecta al final. Así funciona el principio primero en conectar, último en desconectar.",
        "lead_in": 0.0,
        "pause_after": 0.18,
        "chunks": [
            [{"text": "ALARGÁNDOLA", "hl": "emerald"}, {"text": "3 MILÍMETROS:", "hl": "cyan"}],
            [{"text": "PRIMERO CONECTA", "hl": "emerald"}, {"text": "LA TIERRA", "hl": "emerald"}],
            [{"text": "Y SE SUELTA", "hl": None}, {"text": "AL FINAL.", "hl": "amber"}],
            [{"text": "PRIMERO EN", "hl": "cyan"}, {"text": "CONECTAR,", "hl": "emerald"}],
            [{"text": "ÚLTIMO EN", "hl": "amber"}, {"text": "DESCONECTAR.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_06",
        "scene": 5,
        "text": "Envíaselo a quien la corta con pinzas, síguenos… y así ya sabes…",
        "lead_in": 0.0,
        "pause_after": 0.06,
        "chunks": [
            [{"text": "ENVÍASELO A", "hl": "cyan"}, {"text": "QUIEN LA CORTA", "hl": "coral"}],
            [{"text": "CON PINZAS,", "hl": "amber"}],
            [{"text": "SÍGUENOS…", "hl": "emerald"}],
            [{"text": "Y ASÍ YA SABES…", "hl": "cyan"}],
        ],
    },
]


def _norm_tok(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text.lower())
    clean = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]", "", clean)


def align_words_evenly(text: str, start_s: float, dur_s: float) -> list[dict]:
    tokens = text.split()
    if not tokens:
        return []
    weights = [max(1.5, len(_norm_tok(tok)) * 0.85 + 1.0) for tok in tokens]
    for i, tok in enumerate(tokens):
        if tok.endswith((",", ";", ":", "…")):
            weights[i] += 2.2
        elif tok.endswith((".", "?", "!")):
            weights[i] += 3.0
    total_w = sum(weights)
    cursor = start_s
    out = []
    for tok, w in zip(tokens, weights):
        wd = dur_s * (w / total_w)
        out.append({"word": tok, "start": round(cursor, 3), "end": round(cursor + wd, 3)})
        cursor += wd
    return out


def _find_word_time(words: list[dict], target_norm: str, fallback: float) -> float:
    parts = [_norm_tok(p) for p in target_norm.split() if _norm_tok(p)]
    if not parts:
        return round(fallback, 3)
    normed = [_norm_tok(w["word"]) for w in words]
    for i in range(len(normed)):
        if parts[0] in normed[i]:
            if len(parts) == 1:
                return round(float(words[i]["start"]), 3)
            if i + 1 < len(normed) and parts[1] in normed[i + 1]:
                return round(float(words[i]["start"]), 3)
    return round(fallback, 3)


def _accent_for_chunk(segments: list[dict]) -> str:
    for priority in ("coral", "emerald", "amber", "cyan"):
        if any(s.get("hl") == priority for s in segments):
            return priority
    return "default"


def build_subtitles_for_cue(cue: dict, words: list[dict], start_s: float, end_s: float) -> list[dict]:
    chunks = cue["chunks"]
    if not chunks:
        return []
    weights = [max(1, sum(len(seg["text"].split()) for seg in ch)) for ch in chunks]
    total_w = float(sum(weights))
    dur = max(0.2, end_s - start_s)
    cursor = start_s
    subs = []
    for ch, w in zip(chunks, weights):
        cd = dur * (w / total_w)
        text = " ".join(s["text"] for s in ch)
        subs.append(
            {
                "start": round(cursor, 3),
                "end": round(cursor + cd - 0.02, 3),
                "text": text,
                "segments": ch,
                "accent": _accent_for_chunk(ch),
            }
        )
        cursor += cd
    if subs:
        subs[-1]["end"] = round(end_s, 3)
    return subs


def _load_wav_mono(path: Path) -> tuple[np.ndarray, float]:
    sr, data = wavfile.read(str(path))
    if data.ndim > 1:
        data = data[:, 0]
    if data.dtype == np.int16:
        arr = data.astype(np.float32) / 32768.0
    elif data.dtype == np.int32:
        arr = data.astype(np.float32) / 2147483648.0
    else:
        arr = data.astype(np.float32)
    if sr != SAMPLE_RATE:
        tmp = path.with_suffix(".48k.wav")
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(path), "-ar", str(SAMPLE_RATE), "-ac", "1", "-c:a", "pcm_s16le", str(tmp)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        sr, data = wavfile.read(str(tmp))
        tmp.unlink(missing_ok=True)
        arr = data.astype(np.float32) / 32768.0
    amp = np.abs(arr)
    idx = np.where(amp > 0.008)[0]
    if len(idx) > 0:
        i0 = max(0, int(idx[0]) - int(0.02 * SAMPLE_RATE))
        i1 = min(len(arr), int(idx[-1]) + int(0.05 * SAMPLE_RATE))
        arr = arr[i0:i1]
    return arr, float(len(arr)) / float(SAMPLE_RATE)


def add_stereo(buf: np.ndarray, start_s: float, sig: np.ndarray, gain: float = 0.2, pan: float = 0.0) -> None:
    i0 = int(round(max(0.0, start_s) * SAMPLE_RATE))
    i1 = min(buf.shape[0], i0 + len(sig))
    if i1 <= i0:
        return
    l_gain = gain * math.cos((pan + 1.0) * math.pi * 0.25)
    r_gain = gain * math.sin((pan + 1.0) * math.pi * 0.25)
    seg = sig[: i1 - i0]
    buf[i0:i1, 0] += seg * l_gain
    buf[i0:i1, 1] += seg * r_gain


def sfx_whoosh(dur: float = 0.42, f0: float = 260.0, f1: float = 1750.0, seed: int = 1) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(dur * SAMPLE_RATE)
    noise = rng.normal(0.0, 1.0, n).astype(np.float32)
    sos = butter(4, [f0 / (SAMPLE_RATE / 2), min(0.95, f1 / (SAMPLE_RATE / 2))], btype="band", output="sos")
    filt = sosfilt(sos, noise).astype(np.float32)
    env = np.sin(np.linspace(0, math.pi, n)) ** 1.5
    out = filt * env
    return out / (np.max(np.abs(out)) + 1e-6)


def sfx_thud(f0: float = 135.0, f1: float = 42.0, dur: float = 0.26) -> np.ndarray:
    t = np.linspace(0, dur, int(dur * SAMPLE_RATE), endpoint=False)
    freqs = np.linspace(f0, f1, len(t))
    phase = 2 * np.pi * np.cumsum(freqs) / SAMPLE_RATE
    return (np.sin(phase) * np.exp(-t * 14.0)).astype(np.float32)


def sfx_chime(freq: float = 987.77, dur: float = 0.42) -> np.ndarray:
    t = np.linspace(0, dur, int(dur * SAMPLE_RATE), endpoint=False)
    sig = 0.65 * np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 1.5 * t)
    return (sig * np.exp(-t * 6.5)).astype(np.float32)


def sfx_spark(dur: float = 0.14, seed: int = 9) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(dur * SAMPLE_RATE)
    noise = rng.normal(0.0, 1.0, n).astype(np.float32)
    sos = butter(4, [1800.0 / (SAMPLE_RATE / 2), 6800.0 / (SAMPLE_RATE / 2)], btype="band", output="sos")
    filt = sosfilt(sos, noise).astype(np.float32)
    env = np.exp(-np.linspace(0, 6.0, n))
    return filt * env / (np.max(np.abs(filt * env)) + 1e-6)


def sfx_resolve_chord(dur: float = 1.8) -> np.ndarray:
    t = np.linspace(0, dur, int(dur * SAMPLE_RATE), endpoint=False)
    freqs = [293.66, 369.99, 440.00, 587.33]
    sig = sum(np.sin(2 * np.pi * f * t) for f in freqs) / len(freqs)
    env = np.minimum(1.0, t / 0.08) * np.exp(-t * 1.6)
    return (sig * env).astype(np.float32)


def synth_ambient_bed(total_samples: int) -> np.ndarray:
    t = np.arange(total_samples, dtype=np.float32) / SAMPLE_RATE
    pad = (
        0.020 * np.sin(2 * np.pi * 65.41 * t)
        + 0.014 * np.sin(2 * np.pi * 98.00 * t)
        + 0.008 * np.sin(2 * np.pi * 130.81 * t + 0.4)
    )
    pulse = 0.88 + 0.12 * np.sin(2 * np.pi * 0.25 * t)
    mono = (pad * pulse).astype(np.float32)
    fade = min(total_samples // 10, int(0.03 * SAMPLE_RATE))
    mono[:fade] *= np.linspace(0.0, 1.0, fade)
    mono[-fade:] *= np.linspace(1.0, 0.0, fade)
    return np.stack([mono, mono], axis=1)


def build_sfx_track(total_samples: int, scenes: dict, markers: dict) -> np.ndarray:
    buf = np.zeros((total_samples, 2), dtype=np.float32)
    add_stereo(buf, 0.88, sfx_whoosh(0.18, 380.0, 2400.0, seed=11), gain=0.24, pan=-0.06)
    add_stereo(buf, 1.78, sfx_whoosh(0.18, 460.0, 2800.0, seed=12), gain=0.24, pan=0.06)
    add_stereo(buf, 1.78, sfx_thud(220.0, 75.0, 0.08), gain=0.18)
    add_stereo(buf, 2.68, sfx_thud(160.0, 48.0, 0.16), gain=0.25)
    add_stereo(buf, 2.68, sfx_whoosh(0.16, 300.0, 1900.0, seed=13), gain=0.20)
    add_stereo(buf, scenes["s2_start"] - 0.08, sfx_whoosh(0.32, 260.0, 1650.0, seed=14), gain=0.22)
    add_stereo(buf, markers["t_cable_suelto"], sfx_spark(0.18, seed=21), gain=0.28)
    add_stereo(buf, markers["t_cable_suelto"], sfx_thud(130.0, 42.0, 0.22), gain=0.24)
    add_stereo(buf, scenes["s3_start"] - 0.08, sfx_whoosh(0.36, 290.0, 1800.0, seed=15), gain=0.22, pan=0.06)
    add_stereo(buf, markers["t_interruptor"], sfx_thud(190.0, 52.0, 0.18), gain=0.30)
    add_stereo(buf, markers["t_puesta_tierra"], sfx_chime(880.0, 0.30), gain=0.18)
    add_stereo(buf, markers["t_medias"], sfx_whoosh(0.30, 320.0, 1400.0, seed=16), gain=0.22)
    add_stereo(buf, scenes["s4_start"] - 0.08, sfx_whoosh(0.36, 240.0, 1550.0, seed=17), gain=0.22)
    add_stereo(buf, markers["t_escape"], sfx_spark(0.16, seed=22), gain=0.24)
    add_stereo(buf, markers["t_entonces"], sfx_chime(784.0, 0.28), gain=0.18)
    add_stereo(buf, scenes["s5_start"] - 0.10, sfx_whoosh(0.42, 250.0, 1820.0, seed=18), gain=0.25)
    add_stereo(buf, markers["t_tres_mm"], sfx_resolve_chord(1.80), gain=0.26)
    add_stereo(buf, markers["t_primero"], sfx_chime(1318.5, 0.30), gain=0.18)
    add_stereo(buf, markers["t_cta"], sfx_chime(1046.5, 0.26), gain=0.15)
    peak = float(np.max(np.abs(buf)))
    if peak > 0.90:
        buf *= 0.90 / peak
    return buf


def build_all(voice: str, lang: str, speed: float, sentence_pause: float, clause_pause: float) -> dict:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CUES_DIR.mkdir(parents=True, exist_ok=True)
    WEB_DIR.mkdir(parents=True, exist_ok=True)

    print(f"[audio] Synthesizing cues with Kokoro-82M Apache-2.0 (voice={voice}, lang={lang}, speed={speed:.2f})...")
    cursor = 0.0
    voice_segments = []
    cue_records = {}
    subtitles = []
    raw_markers = {}

    for cue in SCRIPT_CUES:
        cid = cue["id"]
        wav_path = CUES_DIR / f"{cid}.wav"
        synthesize_spanish_wav(
            text=cue["text"],
            out_wav=wav_path,
            voice=voice,
            speed=speed,
            lang=lang,
            sentence_pause=sentence_pause,
            clause_pause=clause_pause,
            master=True,
        )
        samples, dur = _load_wav_mono(wav_path)
        start_s = cursor + float(cue["lead_in"])
        end_s = start_s + dur
        words = align_words_evenly(cue["text"], start_s, dur)
        voice_segments.append((start_s, samples))

        cue_records[cid] = {
            "scene": cue["scene"],
            "start": round(start_s, 3),
            "end": round(end_s, 3),
            "duration": round(dur, 3),
            "text": cue["text"],
            "words": words,
        }
        subtitles.extend(build_subtitles_for_cue(cue, words, start_s, end_s))
        print(f"  {cid}: {start_s:6.2f}s -> {end_s:6.2f}s ({dur:.2f}s, {len(words)} words)")

        if cid == "cue_01":
            raw_markers["t_mas_larga"] = _find_word_time(words, "mas larga", start_s + 2.1)
        elif cid == "cue_02":
            raw_markers["t_cable_suelto"] = _find_word_time(words, "cable suelto", start_s + 6.5)
            raw_markers["t_mano"] = _find_word_time(words, "tu mano", start_s + 10.5)
        elif cid == "cue_03":
            raw_markers["t_varilla"] = _find_word_time(words, "varilla", start_s + 4.8)
            raw_markers["t_interruptor"] = _find_word_time(words, "interruptor", start_s + 9.2)
            raw_markers["t_puesta_tierra"] = _find_word_time(words, "puesta a tierra", start_s + 10.6)
            raw_markers["t_medias"] = _find_word_time(words, "a medias", start_s + 14.0)
        elif cid == "cue_04":
            raw_markers["t_escape"] = _find_word_time(words, "el escape", start_s + 5.2)
            raw_markers["t_jalarlo"] = _find_word_time(words, "jalarlo", start_s + 7.2)
            raw_markers["t_entonces"] = _find_word_time(words, "entonces", start_s + 9.6)
        elif cid == "cue_05":
            raw_markers["t_tres_mm"] = _find_word_time(words, "tres milimetros", start_s + 1.1)
            raw_markers["t_primero"] = _find_word_time(words, "primero en conectar", start_s + 5.2)
        elif cid == "cue_06":
            raw_markers["t_cta"] = round(start_s, 3)

        cursor = end_s + float(cue["pause_after"])

    total_dur = math.ceil(cursor * FPS) / float(FPS)
    total_samples = int(round(total_dur * SAMPLE_RATE))
    total_frames = int(round(total_dur * FPS))

    s1_start = 0.0
    s2_start = round(cue_records["cue_02"]["start"] - 0.14, 3)
    s3_start = round(cue_records["cue_03"]["start"] - 0.14, 3)
    s4_start = round(cue_records["cue_04"]["start"] - 0.14, 3)
    s5_start = round(cue_records["cue_05"]["start"] - 0.16, 3)
    cta_start = round(cue_records["cue_06"]["start"], 3)
    loop_start = round(max(cta_start + 1.2, total_dur - 0.70), 3)

    scenes = {
        "s1_start": s1_start,
        "s1_end": s2_start,
        "s2_start": s2_start,
        "s2_end": s3_start,
        "s3_start": s3_start,
        "s3_end": s4_start,
        "s4_start": s4_start,
        "s4_end": s5_start,
        "s5_start": s5_start,
        "s5_end": round(total_dur, 3),
        "cta_start": cta_start,
        "cta_pill_start": cta_start,
        "loop_start": loop_start,
    }

    ping_events = [
        (0.20, DEFAULT_PING_GAIN_DB),
        (round(s4_start + 0.22, 3), SECONDARY_PING_GAIN_DB),
    ]

    voice_mono = np.zeros(total_samples, dtype=np.float32)
    for seg_start, seg_samples in voice_segments:
        i0 = int(round(seg_start * SAMPLE_RATE))
        i1 = min(total_samples, i0 + len(seg_samples))
        if i1 > i0:
            voice_mono[i0:i1] += seg_samples[: i1 - i0]

    v_peak = float(np.max(np.abs(voice_mono))) + 1e-8
    voice_mono *= 0.86 / v_peak
    voice_stereo = np.stack([voice_mono, voice_mono], axis=1)

    voice_wav = OUT_DIR / "stem_voice.wav"
    bed_wav = OUT_DIR / "stem_bed.wav"
    sfx_wav = OUT_DIR / "stem_sfx.wav"
    pings_wav = OUT_DIR / "stem_pings.wav"
    master_wav = OUT_DIR / "audio_master.wav"

    bed_stereo = synth_ambient_bed(total_samples)
    sfx_stereo = build_sfx_track(total_samples, scenes, raw_markers)
    pings_stereo = mix_subliminal_pings(total_samples, SAMPLE_RATE, ping_events)

    wavfile.write(voice_wav, SAMPLE_RATE, np.clip(np.nan_to_num(voice_stereo) * 32767.0, -32768, 32767).astype(np.int16))
    wavfile.write(bed_wav, SAMPLE_RATE, np.clip(np.nan_to_num(bed_stereo) * 32767.0, -32768, 32767).astype(np.int16))
    wavfile.write(sfx_wav, SAMPLE_RATE, np.clip(np.nan_to_num(sfx_stereo) * 32767.0, -32768, 32767).astype(np.int16))
    wavfile.write(pings_wav, SAMPLE_RATE, np.clip(np.nan_to_num(pings_stereo) * 32767.0, -32768, 32767).astype(np.int16))

    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(voice_wav),
            "-i", str(bed_wav),
            "-i", str(sfx_wav),
            "-i", str(pings_wav),
            "-filter_complex",
            "[0:a]volume=1.0[v];[1:a]volume=0.80[b];[2:a]volume=0.55[s];[3:a]volume=1.0[p];"
            "[v][b][s][p]amix=inputs=4:duration=first:dropout_transition=0:normalize=0,"
            "loudnorm=I=-14:TP=-1.5:LRA=8,"
            f"apad=whole_dur={total_dur:.4f},atrim=0:{total_dur:.4f}",
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
            str(master_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    reveal_pct = 100.0 * s5_start / max(0.01, total_dur)
    key_punch_pct = 100.0 * raw_markers["t_primero"] / max(0.01, total_dur)
    max_block = max(rec["duration"] for rec in cue_records.values())
    cta_dur = cue_records["cue_06"]["duration"]
    loop_seam_s = round((total_dur - cue_records["cue_06"]["end"]) + cue_records["cue_01"]["start"], 3)

    audit = {
        "architecture": "B-loop",
        "total_duration_s": round(total_dur, 3),
        "reveal_start_pct": round(reveal_pct, 1),
        "key_punch_pct": round(key_punch_pct, 1),
        "max_cue_duration_s": round(max_block, 2),
        "cta_duration_s": round(cta_dur, 2),
        "loop_seam_s": loop_seam_s,
        "subliminal_pings": [{"t": t, "gain_db": db} for t, db in ping_events],
        "zero_flat_stretches_under_20s": max_block < 20.0,
    }

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "duration": round(total_dur, 3),
        "provider": "kokoro",
        "license": "Apache-2.0",
        "voice": voice,
        "lang": lang,
        "speed": speed,
        "scenes": scenes,
        "markers": raw_markers,
        "audit": audit,
        "cues": {k: {kk: vv for kk, vv in v.items() if kk != "words"} for k, v in cue_records.items()},
        "subtitles": subtitles,
    }

    (WEB_DIR / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    pings_peak = float(np.max(np.abs(pings_stereo)))
    pings_rms = float(np.sqrt(np.mean(np.square(pings_stereo))))
    print(f"[audio] Done: {master_wav} ({total_dur:.2f}s, {total_frames} frames)")
    print(f"[pings] peak={pings_peak:.4f} rms={pings_rms:.5f} events={ping_events}")
    print(f"[audit] {json.dumps(audit, ensure_ascii=False)}")
    return timeline


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--provider", choices=["auto", "kokoro"], default="kokoro")
    parser.add_argument("--voice", default="femenina_humana")
    parser.add_argument("--lang", default="es-419")
    parser.add_argument("--speed", type=float, default=1.02)
    parser.add_argument("--sentence-pause", type=float, default=0.28)
    parser.add_argument("--clause-pause", type=float, default=0.11)
    args = parser.parse_args()
    build_all(args.voice, args.lang, args.speed, args.sentence_pause, args.clause_pause)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
