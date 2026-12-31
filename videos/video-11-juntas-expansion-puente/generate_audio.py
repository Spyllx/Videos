#!/usr/bin/env python3
"""
Synthesizes unlimited, $0/month Apache-2.0 Latin American Spanish (es-419)
voiceover via scripts/kokoro_tts.py (Kokoro-82M ONNX + studio broadcast
mastering at -14 LUFS), computes word/chunk timestamps, generates procedural
SFX and a subtle blueprint ambient bed, audits the 3 stopwatch tests, and
writes out/audio_master.wav + web/timeline.json.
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

OUT_DIR = ROOT / "out"
CUES_DIR = OUT_DIR / "cues"
WEB_DIR = ROOT / "web"

SAMPLE_RATE = 48000
FPS = 30

SCRIPT_CUES = [
    {
        "id": "cue_01",
        "scene": 1,
        "text": "Si construyes un puente de un kilómetro sin dejar ni un solo hueco en el asfalto, el primer verano fuerte lo parte por la mitad.",
        "lead_in": 0.35,
        "pause_after": 0.32,
        "chunks": [
            [{"text": "SI CONSTRUYES", "hl": None}, {"text": "UN PUENTE", "hl": "cyan"}],
            [{"text": "DE UN KILÓMETRO", "hl": "cyan"}],
            [{"text": "SIN UN SOLO HUECO", "hl": "amber"}],
            [{"text": "EL PRIMER VERANO", "hl": "coral"}],
            [{"text": "LO PARTE", "hl": "coral"}, {"text": "POR LA MITAD.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_02",
        "scene": 2,
        "text": "Con cuarenta grados al sol, el acero y el concreto se expanden decenas de centímetros. Dejas una rendija abierta de veinte centímetros… Ahora sí aguanta… hasta que llegan los camiones.",
        "lead_in": 0.0,
        "pause_after": 0.32,
        "chunks": [
            [{"text": "CON", "hl": None}, {"text": "40 GRADOS", "hl": "coral"}, {"text": "AL SOL,", "hl": None}],
            [{"text": "ACERO Y CONCRETO", "hl": "amber"}],
            [{"text": "SE EXPANDEN", "hl": "coral"}, {"text": "CENTÍMETROS.", "hl": None}],
            [{"text": "DEJAS UNA", "hl": None}, {"text": "RENDIJA DE 20 CM…", "hl": "cyan"}],
            [{"text": "AHORA SÍ", "hl": "emerald"}, {"text": "AGUANTA…", "hl": "emerald"}],
            [{"text": "HASTA QUE LLEGAN", "hl": "coral"}],
            [{"text": "LOS CAMIONES.", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_03",
        "scene": 3,
        "text": "A cien por hora, esa zanja destroza llantas, suspensiones y el borde de concreto. Así que entrelazas dos rieles metálicos como un peine para sostener las ruedas: esa es la junta de dilatación en peine.",
        "lead_in": 0.0,
        "pause_after": 0.34,
        "chunks": [
            [{"text": "A", "hl": None}, {"text": "100 KM/H,", "hl": "amber"}],
            [{"text": "ESA ZANJA", "hl": "coral"}, {"text": "DESTROZA LLANTAS", "hl": "coral"}],
            [{"text": "Y EL BORDE", "hl": None}, {"text": "DE CONCRETO.", "hl": "coral"}],
            [{"text": "ENTRELAZAS", "hl": None}, {"text": "DOS RIELES", "hl": "cyan"}],
            [{"text": "COMO UN PEINE", "hl": "cyan"}],
            [{"text": "ESA ES LA", "hl": None}, {"text": "JUNTA", "hl": "emerald"}],
            [{"text": "EN PEINE.", "hl": "emerald"}],
        ],
    },
    {
        "id": "cue_04",
        "scene": 4,
        "text": "Ahora sí aguanta… hasta que el invierno abre los dientes y la lluvia con sal baja directo a oxidar los pilares. Si el puente se mueve siempre, ¿cómo no arranca las columnas?",
        "lead_in": 0.0,
        "pause_after": 0.44,
        "chunks": [
            [{"text": "AHORA SÍ", "hl": "emerald"}, {"text": "AGUANTA…", "hl": "emerald"}],
            [{"text": "HASTA QUE", "hl": "coral"}, {"text": "EL INVIERNO", "hl": "cyan"}],
            [{"text": "ABRE LOS DIENTES", "hl": "amber"}],
            [{"text": "Y LLUVIA CON SAL", "hl": "coral"}],
            [{"text": "OXIDA", "hl": "coral"}, {"text": "LOS PILARES.", "hl": "coral"}],
            [{"text": "SI SE MUEVE", "hl": None}, {"text": "SIEMPRE,", "hl": "amber"}],
            [{"text": "¿CÓMO NO ARRANCA", "hl": "amber"}, {"text": "LAS COLUMNAS?", "hl": "coral"}],
        ],
    },
    {
        "id": "cue_05",
        "scene": 5,
        "text": "Debajo del asfalto hay un canal de drenaje y bloques de neopreno con acero y teflón: apoyos elastoméricos. El puente nunca está clavado: patina sobre cojines para no autodestruirse.",
        "lead_in": 0.0,
        "pause_after": 0.24,
        "chunks": [
            [{"text": "CANAL DE", "hl": None}, {"text": "DRENAJE", "hl": "cyan"}],
            [{"text": "Y BLOQUES DE", "hl": None}, {"text": "NEOPRENO", "hl": "emerald"}],
            [{"text": "CON ACERO", "hl": "cyan"}, {"text": "Y TEFLÓN:", "hl": "cyan"}],
            [{"text": "APOYOS", "hl": "emerald"}, {"text": "ELASTOMÉRICOS.", "hl": "emerald"}],
            [{"text": "NUNCA ESTÁ", "hl": None}, {"text": "CLAVADO:", "hl": "amber"}],
            [{"text": "PATINA", "hl": "emerald"}, {"text": "SOBRE COJINES", "hl": "emerald"}],
            [{"text": "PARA NO ROMPERSE.", "hl": "cyan"}],
        ],
    },
    {
        "id": "cue_06",
        "scene": 5,
        "text": "Suscríbete: otro misterio mañana.",
        "lead_in": 0.0,
        "pause_after": 2.05,
        "chunks": [
            [{"text": "SUSCRÍBETE:", "hl": "emerald"}, {"text": "OTRO MISTERIO", "hl": "cyan"}],
            [{"text": "MAÑANA.", "hl": "cyan"}],
        ],
    },
]

KEY_MARKERS = {
    "t_hueco": ("cue_01", "hueco"),
    "t_parte": ("cue_01", "parte"),
    "t_expanden": ("cue_02", "expanden"),
    "t_rendija": ("cue_02", "rendija"),
    "t_camiones": ("cue_02", "camiones"),
    "t_destroza": ("cue_03", "destroza"),
    "t_peine": ("cue_03", "peine"),
    "t_invierno": ("cue_04", "invierno"),
    "t_oxidar": ("cue_04", "oxidar"),
    "t_arranca": ("cue_04", "arranca"),
    "t_drenaje": ("cue_05", "drenaje"),
    "t_elastomero": ("cue_05", "elastomericos"),
    "t_patina": ("cue_05", "patina"),
    "t_cta": ("cue_06", "suscribete"),
}


def norm_word(w: str) -> str:
    s = unicodedata.normalize("NFD", w.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def split_tokens(text: str) -> list[str]:
    return [t for t in re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+", text) if t]


def build_proportional_words(text: str, dur: float) -> list[dict]:
    toks = split_tokens(text)
    if not toks:
        return []
    weights = []
    for tok in toks:
        w = max(2.0, float(len(tok)))
        weights.append(w)
    total_w = sum(weights)
    cursor = 0.0
    out = []
    for tok, w in zip(toks, weights):
        wd = dur * (w / total_w)
        out.append({"text": tok, "norm": norm_word(tok), "start": cursor, "end": cursor + wd})
        cursor += wd
    return out


def align_chunks_to_words(chunks: list[list[dict]], words: list[dict], cue_start: float, cue_end: float) -> list[dict]:
    total_dur = max(0.05, cue_end - cue_start)
    weights = [max(1, len(" ".join(seg["text"] for seg in ch))) for ch in chunks]
    sum_w = float(sum(weights))
    accent_priority = ("coral", "emerald", "amber", "cyan")
    entries = []
    cur = cue_start
    for ch, w in zip(chunks, weights):
        span = total_dur * (w / sum_w)
        seg_end = min(cue_end, cur + span)
        accent = "default"
        for pr in accent_priority:
            if any(seg.get("hl") == pr for seg in ch):
                accent = pr
                break
        entries.append(
            {
                "start": round(cur, 3),
                "end": round(seg_end, 3),
                "text": " ".join(seg["text"] for seg in ch),
                "accent": accent,
                "segments": ch,
            }
        )
        cur = seg_end
    return entries


def load_wav_mono(path: Path) -> tuple[np.ndarray, float]:
    sr, data = wavfile.read(str(path))
    if data.ndim > 1:
        data = data.mean(axis=1)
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
    # Trim very quiet head/tail silence conservatively
    amp = np.abs(arr)
    idx = np.where(amp > 0.008)[0]
    if len(idx) > 0:
        i0 = max(0, int(idx[0]) - int(0.03 * SAMPLE_RATE))
        i1 = min(len(arr), int(idx[-1]) + int(0.06 * SAMPLE_RATE))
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


def sfx_whoosh(dur: float = 0.40, f0: float = 240.0, f1: float = 1500.0, seed: int = 1) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(dur * SAMPLE_RATE)
    noise = rng.normal(0.0, 1.0, n).astype(np.float32)
    sos = butter(4, [f0 / (SAMPLE_RATE / 2), min(0.95, f1 / (SAMPLE_RATE / 2))], btype="band", output="sos")
    filt = sosfilt(sos, noise).astype(np.float32)
    env = np.sin(np.linspace(0, math.pi, n)) ** 1.6
    out = filt * env
    return out / (np.max(np.abs(out)) + 1e-6)


def sfx_thud(f0: float = 140.0, f1: float = 42.0, dur: float = 0.28) -> np.ndarray:
    t = np.linspace(0, dur, int(dur * SAMPLE_RATE), endpoint=False)
    freqs = np.linspace(f0, f1, len(t))
    phase = 2 * np.pi * np.cumsum(freqs) / SAMPLE_RATE
    env = np.exp(-t * 14.0)
    return (np.sin(phase) * env).astype(np.float32)


def sfx_tick(freq: float = 1350.0, dur: float = 0.05) -> np.ndarray:
    t = np.linspace(0, dur, int(dur * SAMPLE_RATE), endpoint=False)
    return (np.sin(2 * np.pi * freq * t) * np.exp(-t * 70.0)).astype(np.float32)


def sfx_chime(freq: float = 880.0, dur: float = 0.42) -> np.ndarray:
    t = np.linspace(0, dur, int(dur * SAMPLE_RATE), endpoint=False)
    sig = 0.65 * np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 1.5 * t)
    return (sig * np.exp(-t * 6.5)).astype(np.float32)


def sfx_resolve_chord(dur: float = 2.0) -> np.ndarray:
    t = np.linspace(0, dur, int(dur * SAMPLE_RATE), endpoint=False)
    freqs = [261.63, 329.63, 392.00, 523.25]
    sig = sum(np.sin(2 * np.pi * f * t) for f in freqs) / len(freqs)
    env = np.minimum(1.0, t / 0.08) * np.exp(-t * 1.45)
    return (sig * env).astype(np.float32)


def synth_ambient_bed(total_samples: int) -> np.ndarray:
    t = np.arange(total_samples, dtype=np.float32) / SAMPLE_RATE
    pad = (
        0.022 * np.sin(2 * np.pi * 65.41 * t)
        + 0.015 * np.sin(2 * np.pi * 98.00 * t)
        + 0.008 * np.sin(2 * np.pi * 130.81 * t + 0.5)
    )
    pulse = 0.86 + 0.14 * np.sin(2 * np.pi * 0.25 * t)
    mono = (pad * pulse).astype(np.float32)
    # Gentle fade in/out
    fade = min(total_samples // 4, int(0.9 * SAMPLE_RATE))
    mono[:fade] *= np.linspace(0.0, 1.0, fade)
    mono[-fade:] *= np.linspace(1.0, 0.0, fade)
    return np.stack([mono, mono], axis=1)


def build_sfx_track(total_samples: int, scenes: dict, markers: dict) -> np.ndarray:
    buf = np.zeros((total_samples, 2), dtype=np.float32)
    add_stereo(buf, 0.05, sfx_whoosh(0.45, 220.0, 1250.0, seed=11), gain=0.22)
    add_stereo(buf, markers["t_parte"], sfx_thud(150.0, 38.0, 0.34), gain=0.30)
    add_stereo(buf, scenes["s2_start"] - 0.10, sfx_whoosh(0.36, 260.0, 1550.0, seed=12), gain=0.22, pan=0.08)
    add_stereo(buf, markers["t_expanden"], sfx_tick(980.0, 0.06), gain=0.20, pan=-0.1)
    add_stereo(buf, markers["t_camiones"], sfx_thud(110.0, 40.0, 0.30), gain=0.28)
    add_stereo(buf, scenes["s3_start"] - 0.10, sfx_whoosh(0.38, 280.0, 1680.0, seed=13), gain=0.22, pan=-0.08)
    add_stereo(buf, markers["t_destroza"], sfx_thud(130.0, 46.0, 0.28), gain=0.26)
    add_stereo(buf, markers["t_peine"], sfx_chime(987.77, 0.36), gain=0.20, pan=0.1)
    add_stereo(buf, scenes["s4_start"] - 0.10, sfx_whoosh(0.38, 240.0, 1580.0, seed=14), gain=0.22)
    add_stereo(buf, markers["t_oxidar"], sfx_tick(660.0, 0.08), gain=0.22, pan=-0.1)
    add_stereo(buf, markers["t_arranca"], sfx_thud(120.0, 45.0, 0.26), gain=0.24)
    add_stereo(buf, scenes["s5_start"] - 0.12, sfx_whoosh(0.46, 200.0, 1450.0, seed=15), gain=0.26)
    add_stereo(buf, markers["t_elastomero"], sfx_chime(1046.5, 0.45), gain=0.24)
    add_stereo(buf, markers["t_patina"], sfx_resolve_chord(2.05), gain=0.28)
    add_stereo(buf, markers["t_cta"], sfx_chime(1174.66, 0.32), gain=0.18)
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
        wav_path = CUES_DIR / f"{cue['id']}.wav"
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
        samples, dur = load_wav_mono(wav_path)
        adj_words = build_proportional_words(cue["text"], dur)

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
        subtitles.extend(align_chunks_to_words(cue["chunks"], adj_words, cue_start, cue_end))
        print(f"  {cue['id']}: {cue_start:6.2f}s -> {cue_end:6.2f}s ({dur:.2f}s, {len(adj_words)} words)")

    raw_total_dur = cursor
    total_frames = int(math.ceil(raw_total_dur * FPS))
    total_dur = total_frames / FPS
    total_samples = int(round(total_dur * SAMPLE_RATE))

    for key, (cid, target_norm) in KEY_MARKERS.items():
        rec = cue_records[cid]
        found_t = next((w["start"] for w in rec["words"] if w["norm"] == target_norm), None)
        if found_t is None:
            found_t = next((w["start"] for w in rec["words"] if target_norm in w["norm"] or w["norm"] in target_norm), None)
        if found_t is None:
            found_t = (rec["start"] + rec["end"]) * 0.5
        raw_markers[key] = round(found_t, 3)

    s1_start = 0.0
    s2_start = round(cue_records["cue_02"]["start"] - 0.14, 3)
    s3_start = round(cue_records["cue_03"]["start"] - 0.14, 3)
    s4_start = round(cue_records["cue_04"]["start"] - 0.14, 3)
    s5_start = round(cue_records["cue_05"]["start"] - 0.16, 3)
    cta_start = round(cue_records["cue_06"]["start"] - 0.05, 3)
    cta_pill_start = round(max(cue_records["cue_06"]["start"], total_dur - 2.2), 3)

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
        "cta_pill_start": cta_pill_start,
    }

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
            "[0:a]volume=1.0[v];[1:a]volume=0.82[b];[2:a]volume=0.56[s];"
            "[v][b][s]amix=inputs=3:duration=first:dropout_transition=0:normalize=0,"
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
    key_punch_pct = 100.0 * raw_markers["t_elastomero"] / max(0.01, total_dur)
    max_block = max(rec["duration"] for rec in cue_records.values())
    cta_dur = cue_records["cue_06"]["duration"]

    audit = {
        "architecture": "B",
        "total_duration_s": round(total_dur, 3),
        "reveal_start_pct": round(reveal_pct, 1),
        "key_punch_pct": round(key_punch_pct, 1),
        "max_cue_duration_s": round(max_block, 2),
        "cta_duration_s": round(cta_dur, 2),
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
    print(f"[audio] Done: {master_wav} ({total_dur:.2f}s, {total_frames} frames)")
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
