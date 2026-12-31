#!/usr/bin/env python3
"""Procedural, zero-copyright retention SFX module ($0/month, Apache-2.0 safe).

Synthesizes an original, crystalline ascending double-tone notification chime
inspired by the soft chime profile of Samsung Galaxy One UI devices (the #1
smartphone brand in Latin America in Q2 2026 per Counterpoint/Omdia: 38%-39%
market share, Android ~84%). No proprietary audio files are bundled or copied.
"""

from __future__ import annotations

import math

import numpy as np
from scipy.signal import butter, sosfilt

DEFAULT_PING_GAIN_DB = -17.5
SECONDARY_PING_GAIN_DB = -19.5


def _raised_cosine_attack(n: int, attack_s: float, sr: int) -> np.ndarray:
    a = max(1, min(n, int(round(attack_s * sr))))
    env = np.ones(n, dtype=np.float32)
    env[:a] = 0.5 * (1.0 - np.cos(np.linspace(0.0, math.pi, a, dtype=np.float32)))
    return env


def _bell_tone(
    freq: float,
    dur_s: float,
    sr: int,
    tau_s: float,
    attack_s: float,
    body_amp: float,
    h2_amp: float,
    h3_amp: float,
) -> np.ndarray:
    n = max(1, int(round(dur_s * sr)))
    t = np.arange(n, dtype=np.float32) / float(sr)
    sig = (
        body_amp * np.sin(2.0 * math.pi * (freq * 0.5) * t)
        + 1.00 * np.sin(2.0 * math.pi * freq * t)
        + h2_amp * np.sin(2.0 * math.pi * (freq * 2.0) * t)
        + h3_amp * np.sin(2.0 * math.pi * (freq * 3.0) * t)
    ).astype(np.float32)
    env = _raised_cosine_attack(n, attack_s, sr) * np.exp(-t / max(1e-4, tau_s)).astype(np.float32)
    return sig * env


def synth_samsung_latam_chime(sr: int = 48000) -> np.ndarray:
    """Return stereo (N, 2) float32 peak-normalized (1.0) crystalline double-tone chime."""
    if sr < 16000:
        raise ValueError(f"Sample rate demasiado bajo: {sr}")

    total_s = 0.39
    n_total = int(round(total_s * sr))
    mono = np.zeros(n_total, dtype=np.float32)

    # Tone 1: glassy A5 (880 Hz) ~135 ms
    t1 = _bell_tone(
        freq=880.0,
        dur_s=0.145,
        sr=sr,
        tau_s=0.042,
        attack_s=0.0035,
        body_amp=0.16,
        h2_amp=0.28,
        h3_amp=0.10,
    )
    mono[: len(t1)] += t1

    # Tone 2: ascending crystalline E6 (1318.51 Hz) at t=0.088 s ~290 ms
    i2 = int(round(0.088 * sr))
    t2 = _bell_tone(
        freq=1318.51,
        dur_s=0.295,
        sr=sr,
        tau_s=0.082,
        attack_s=0.0040,
        body_amp=0.14,
        h2_amp=0.24,
        h3_amp=0.08,
    )
    end2 = min(n_total, i2 + len(t2))
    mono[i2:end2] += t2[: end2 - i2]

    # Realistic phone-speaker warmth filter (320 Hz - 7800 Hz)
    nyq = sr * 0.5
    hi = min(0.95, 7800.0 / nyq)
    lo = max(0.005, 320.0 / nyq)
    sos = butter(2, [lo, hi], btype="band", output="sos")
    mono = sosfilt(sos, mono).astype(np.float32)

    # Soft 5 ms tail fade-out
    fade_n = max(1, min(n_total, int(round(0.005 * sr))))
    mono[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)

    # Subtle Haas stereo width (0.8 ms right-channel delay, 0.94 / 1.00 balance)
    delay = max(1, int(round(0.0008 * sr)))
    left = mono * 0.94
    right = np.zeros_like(mono)
    right[delay:] = mono[:-delay]
    stereo = np.stack([left, right], axis=1)

    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        stereo /= peak
    return stereo.astype(np.float32)


def mix_subliminal_pings(
    total_samples: int,
    sr: int,
    events: list[tuple[float, float]],
) -> np.ndarray:
    """Mix notification chime events [(timestamp_s, gain_db), ...] into a stereo buffer."""
    if total_samples <= 0:
        raise ValueError(f"total_samples debe ser > 0 (recibido: {total_samples})")
    buf = np.zeros((total_samples, 2), dtype=np.float32)
    if not events:
        return buf

    chime = synth_samsung_latam_chime(sr=sr)
    n_chime = chime.shape[0]
    for ts_s, gain_db in events:
        i0 = int(round(float(ts_s) * sr))
        if i0 >= total_samples or i0 + n_chime <= 0:
            continue
        src_start = max(0, -i0)
        dst_start = max(0, i0)
        copy_len = min(n_chime - src_start, total_samples - dst_start)
        if copy_len <= 0:
            continue
        linear = float(10.0 ** (float(gain_db) / 20.0))
        buf[dst_start : dst_start + copy_len] += chime[src_start : src_start + copy_len] * linear

    return np.clip(buf, -0.95, 0.95).astype(np.float32)
