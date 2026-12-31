import { clamp, lerp, norm, easeOutBack, easeOutCubic } from "./utils.js";

function wavePath(x0, y0, length, amp, cycles, phase) {
  const steps = 60;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = x0 + u * length;
    const y = y0 + Math.sin(u * Math.PI * 2 * cycles - phase) * amp;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas">
    <svg viewBox="0 0 952 1302" width="952" height="1302" xmlns="http://www.w3.org/2000/svg">
      <!-- Top two crossed-out myths -->
      <g id="s2-myth-1">
        <rect x="46" y="42" width="414" height="170" rx="24" fill="rgba(12,19,34,0.92)" stroke="rgba(255,183,3,0.58)" stroke-width="2.5"/>
        <text x="253" y="102" text-anchor="middle" fill="#ffb703" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">MITO #1</text>
        <text x="253" y="148" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="31" font-weight="900">¿PARA VENTILAR?</text>
        <text x="253" y="186" text-anchor="middle" fill="#9bb0cb" font-family="Inter, sans-serif" font-size="21">El vidrio sella todo</text>
        <line x1="76" y1="74" x2="430" y2="180" stroke="#ff3b5c" stroke-width="7" stroke-linecap="round" opacity="0.88"/>
      </g>
      <g id="s2-myth-2">
        <rect x="492" y="42" width="414" height="170" rx="24" fill="rgba(12,19,34,0.92)" stroke="rgba(255,183,3,0.58)" stroke-width="2.5"/>
        <text x="699" y="102" text-anchor="middle" fill="#ffb703" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">MITO #2</text>
        <text x="699" y="148" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="31" font-weight="900">¿MÁS RESISTENCIA?</text>
        <text x="699" y="186" text-anchor="middle" fill="#9bb0cb" font-family="Inter, sans-serif" font-size="21">El vidrio ya es templado</text>
        <line x1="522" y1="74" x2="876" y2="180" stroke="#ff3b5c" stroke-width="7" stroke-linecap="round" opacity="0.88"/>
      </g>

      <!-- Side X-ray of microwave cavity with 1000W waves bouncing toward face -->
      <rect x="46" y="258" width="860" height="680" rx="30" fill="rgba(10,17,30,0.94)" stroke="rgba(255,59,92,0.55)" stroke-width="2.5"/>
      <text x="92" y="314" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">CORTE LATERAL · CAVIDAD INTERIOR</text>

      <!-- Cavity walls -->
      <rect x="92" y="352" width="490" height="460" rx="18" fill="rgba(255,59,92,0.08)" stroke="#9bb0cb" stroke-width="4"/>
      <!-- Magnetron icon -->
      <rect x="116" y="420" width="90" height="120" rx="14" fill="#1e293b" stroke="#ff3b5c" stroke-width="3"/>
      <text x="161" y="476" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="16" font-weight="800">1.000</text>
      <text x="161" y="498" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="16" font-weight="800">WATTS</text>

      <!-- Bouncing microwave beams -->
      <path id="s2-wave-1" fill="none" stroke="#ff3b5c" stroke-width="8" stroke-linecap="round"/>
      <path id="s2-wave-2" fill="none" stroke="#ff738b" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
      <path id="s2-wave-3" fill="none" stroke="#ff3b5c" stroke-width="8" stroke-linecap="round"/>

      <!-- Door barrier line -->
      <rect x="572" y="346" width="22" height="472" rx="6" fill="rgba(0,229,255,0.28)" stroke="#00e5ff" stroke-width="3"/>
      <text x="583" y="852" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">PUERTA</text>

      <!-- Viewer face silhouette right outside glass -->
      <g id="s2-viewer" transform="translate(740, 560)">
        <circle cx="0" cy="-64" r="52" fill="none" stroke="#00e5ff" stroke-width="4"/>
        <circle cx="-18" cy="-70" r="6" fill="#00e5ff"/>
        <circle cx="18" cy="-70" r="6" fill="#00e5ff"/>
        <path d="M-84 122 C-84 22 84 22 84 122" fill="none" stroke="#00e5ff" stroke-width="4"/>
        <text x="0" y="168" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="20" font-weight="800">TUS OJOS</text>
      </g>

      <!-- Danger pulse badge -->
      <g id="s2-badge">
        <rect x="196" y="968" width="560" height="96" rx="26" fill="rgba(46,12,22,0.94)" stroke="#ff3b5c" stroke-width="3"/>
        <text x="476" y="1012" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="26" font-weight="900">ENERGÍA: 2.45 GHz · 1.000 W</text>
        <text x="476" y="1046" text-anchor="middle" fill="#f3f7fc" font-family="Inter, sans-serif" font-size="22">Rebotando a centímetros de tu cara</text>
      </g>
    </svg>
  </div>`;

  const w1 = container.querySelector("#s2-wave-1");
  const w2 = container.querySelector("#s2-wave-2");
  const w3 = container.querySelector("#s2-wave-3");
  const badge = container.querySelector("#s2-badge");
  const m1 = container.querySelector("#s2-myth-1");
  const m2 = container.querySelector("#s2-myth-2");

  return (t, tl) => {
    const ph = t * 9.5;
    w1.setAttribute("d", wavePath(210, 448, 355, 28, 3.2, ph));
    w2.setAttribute("d", wavePath(210, 582, 355, 32, 2.8, ph + 1.4));
    w3.setAttribute("d", wavePath(210, 712, 355, 28, 3.5, ph + 2.6));

    const p1 = easeOutCubic(norm(t, tl.scenes.s2_start, tl.scenes.s2_start + 0.55));
    const p2 = easeOutCubic(norm(t, tl.scenes.s2_start + 0.45, tl.scenes.s2_start + 1.0));
    m1.setAttribute("opacity", p1.toFixed(3));
    m2.setAttribute("opacity", p2.toFixed(3));

    const pb = easeOutBack(norm(t, tl.markers.t_mil_vatios, tl.markers.t_mil_vatios + 0.42));
    badge.setAttribute("opacity", clamp(pb).toFixed(3));
    badge.setAttribute("transform", `translate(0, ${lerp(24, 0, pb).toFixed(1)})`);
  };
}
