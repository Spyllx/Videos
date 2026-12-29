import { clamp, easeOutCubic, easeOutBack, lerp, norm } from "./utils.js";

export function mountScene1(root) {
  root.innerHTML = `
    <div id="s1-wrap" style="position:absolute;inset:0;overflow:hidden;">
      <img id="s1-photo" src="assets/scene1_tarmac.png" alt="Aviones blancos en pista al amanecer"
           style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:52% 62%;filter:contrast(1.06) saturate(1.08);" />
      <!-- Animated warm sunrise sweep -->
      <div id="s1-sun-glow" style="position:absolute;left:-200px;top:160px;width:980px;height:860px;
           background:radial-gradient(circle, rgba(255,190,85,0.34) 0%, rgba(255,140,40,0.12) 38%, transparent 72%);
           mix-blend-mode:screen;pointer-events:none;"></div>
      <!-- Top & bottom cinematic scrims -->
      <div style="position:absolute;inset:0;background:
           linear-gradient(180deg, rgba(5,9,18,0.82) 0%, rgba(5,9,18,0.28) 24%, rgba(5,9,18,0.06) 54%, rgba(5,9,18,0.88) 84%, rgba(5,9,18,0.96) 100%);
           pointer-events:none;"></div>
      <!-- Subtle blueprint scanline overlay -->
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;inset:0;pointer-events:none;">
        <defs>
          <linearGradient id="s1ScanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#00e5ff" stop-opacity="0"/>
            <stop offset="50%" stop-color="#00e5ff" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g id="s1-brackets" opacity="0">
          <!-- Vertical alignment column framing the white jets -->
          <path d="M 190 660 L 190 620 L 245 620" fill="none" stroke="#00e5ff" stroke-width="3" opacity="0.85"/>
          <path d="M 890 660 L 890 620 L 835 620" fill="none" stroke="#00e5ff" stroke-width="3" opacity="0.85"/>
          <path d="M 190 1320 L 190 1360 L 245 1360" fill="none" stroke="#00e5ff" stroke-width="3" opacity="0.85"/>
          <path d="M 890 1320 L 890 1360 L 835 1360" fill="none" stroke="#00e5ff" stroke-width="3" opacity="0.85"/>
          <line x1="540" y1="1360" x2="540" y2="1408" stroke="#00e5ff" stroke-width="2.5" stroke-dasharray="6 6"/>
          <circle id="s1-ping-ring" cx="540" cy="1180" r="18" fill="none" stroke="#00e5ff" stroke-width="3" opacity="0.8"/>
          <circle cx="540" cy="1180" r="6" fill="#00e5ff"/>
        </g>
        <rect id="s1-scanline" x="190" y="640" width="700" height="58" fill="url(#s1ScanGrad)" opacity="0"/>
      </svg>

      <!-- Clean telemetry callout pill -->
      <div id="s1-badge" style="position:absolute;left:50%;top:1410px;transform:translateX(-50%);
           display:flex;align-items:center;gap:16px;padding:18px 34px;border-radius:999px;
           background:rgba(7,12,24,0.88);border:2px solid rgba(0,229,255,0.68);
           box-shadow:0 0 34px rgba(0,229,255,0.22), 0 12px 34px rgba(0,0,0,0.6);
           white-space:nowrap;opacity:0;">
        <span style="width:14px;height:14px;border-radius:50%;background:#00e5ff;box-shadow:0 0 14px #00e5ff;display:inline-block;"></span>
        <span style="font-family:var(--font-mono);font-size:26px;font-weight:700;letter-spacing:0.08em;color:#f3f7fc;">
          FLOTA COMERCIAL · <span style="color:#00e5ff;">~90% BLANCOS</span>
        </span>
      </div>
    </div>
  `;

  const photo = root.querySelector("#s1-photo");
  const sunGlow = root.querySelector("#s1-sun-glow");
  const brackets = root.querySelector("#s1-brackets");
  const scanline = root.querySelector("#s1-scanline");
  const pingRing = root.querySelector("#s1-ping-ring");
  const badge = root.querySelector("#s1-badge");

  return function render(t, timeline) {
    const end = timeline.scenes.s1_end;
    const p = clamp(t / Math.max(0.1, end));

    // Smooth Ken Burns zoom-out + slight upward reveal
    const scale = lerp(1.13, 1.01, easeOutCubic(p));
    const ty = lerp(22, -16, p);
    photo.style.transform = `scale(${scale.toFixed(4)}) translateY(${ty.toFixed(2)}px)`;

    // Soft sunrise breathing glow
    const sunShift = lerp(-30, 48, p);
    const sunOp = lerp(0.55, 0.92, Math.sin(p * Math.PI * 0.85));
    sunGlow.style.transform = `translate(${sunShift.toFixed(1)}px, ${(p * -12).toFixed(1)}px) scale(${lerp(0.95, 1.12, p).toFixed(3)})`;
    sunGlow.style.opacity = sunOp.toFixed(3);

    // Telemetry bracket & radar scan fade in at ~0.75s
    const brP = easeOutCubic(norm(t, 0.72, 1.25));
    brackets.setAttribute("opacity", brP.toFixed(3));

    const scanCycle = (t * 0.85) % 1;
    const scanY = lerp(630, 1290, scanCycle);
    scanline.setAttribute("y", scanY.toFixed(1));
    scanline.setAttribute("opacity", (brP * 0.65 * Math.sin(scanCycle * Math.PI)).toFixed(3));

    const pingCycle = ((t - 0.8) * 1.15) % 1;
    const pp = pingCycle < 0 ? 0 : pingCycle;
    pingRing.setAttribute("r", lerp(10, 56, easeOutCubic(pp)).toFixed(1));
    pingRing.setAttribute("opacity", (brP * (1 - pp) * 0.9).toFixed(3));

    // Callout badge pops in at ~1.05s
    const bP = norm(t, 1.0, 1.48);
    const bScale = lerp(0.86, 1.0, easeOutBack(bP));
    const bTy = lerp(22, 0, easeOutCubic(bP));
    badge.style.opacity = easeOutCubic(bP).toFixed(3);
    badge.style.transform = `translateX(-50%) translateY(${bTy.toFixed(1)}px) scale(${bScale.toFixed(3)})`;
  };
}
