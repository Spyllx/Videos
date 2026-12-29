// Pure deterministic animation helpers (no timers, no rAF, no randomness across frames).

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const norm = (t, t0, t1) => clamp((t - t0) / Math.max(0.0001, t1 - t0));

export const easeOutCubic = (x) => {
  const t = clamp(x);
  return 1 - Math.pow(1 - t, 3);
};

export const easeInOutCubic = (x) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const easeOutBack = (x) => {
  const t = clamp(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const easeOutElasticSoft = (x) => {
  const t = clamp(x);
  if (t === 0 || t === 1) return t;
  return 1 - Math.pow(2, -9 * t) * Math.cos(t * Math.PI * 2.2);
};

export function windowAlpha(t, start, end, fadeIn = 0.35, fadeOut = 0.35) {
  if (t < start - 0.01 || t > end + fadeOut + 0.01) return 0;
  const aIn = fadeIn > 0 ? easeOutCubic(norm(t, start, start + fadeIn)) : 1;
  const aOut = fadeOut > 0 ? 1 - easeInOutCubic(norm(t, end - fadeOut * 0.25, end + fadeOut * 0.75)) : 1;
  return clamp(Math.min(aIn, aOut));
}
