import { clamp, lerp, norm, easeOutBack, easeOutCubic } from "./utils.js";

function sinePath(x0, y0, len, amp, cycles, phase) {
  const steps = 80;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    pts.push(`${i === 0 ? "M" : "L"}${(x0 + u * len).toFixed(1)},${(y0 + Math.sin(u * Math.PI * 2 * cycles - phase) * amp).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function mountScene5(container) {
  container.innerHTML = `
  <div class="scene-canvas">
    <svg viewBox="0 0 952 1302" width="952" height="1302" xmlns="http://www.w3.org/2000/svg">
      <!-- Top half: Visible light slips easily through 1 mm hole -->
      <rect x="46" y="42" width="860" height="410" rx="28" fill="rgba(10,24,34,0.94)" stroke="#00e5ff" stroke-width="2.5"/>
      <text x="86" y="96" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">1 · LUZ VISIBLE (λ ≈ 0.0005 MM)</text>

      <!-- Wall with 1 mm gap -->
      <rect x="458" y="130" width="36" height="92" rx="6" fill="#475569" stroke="#22e58a" stroke-width="2.5"/>
      <rect x="458" y="294" width="36" height="92" rx="6" fill="#475569" stroke="#22e58a" stroke-width="2.5"/>
      <text x="476" y="422" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">HUECO 1 MM</text>

      <path id="s5-light-wave" fill="none" stroke="#00e5ff" stroke-width="5.5" stroke-linecap="round"/>
      <text x="716" y="176" text-anchor="middle" fill="#22e58a" font-family="Inter Display, sans-serif" font-size="30" font-weight="900">PASA LIBRE ✓</text>
      <text x="716" y="346" text-anchor="middle" fill="#9bb0cb" font-family="Inter, sans-serif" font-size="21">Es 2.000× más pequeña</text>

      <!-- Bottom half: Giant 12.2 cm microwave bounces off -->
      <g id="s5-mw-panel">
        <rect x="46" y="486" width="860" height="440" rx="28" fill="rgba(34,12,24,0.95)" stroke="#ff3b5c" stroke-width="3"/>
        <text x="86" y="540" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">2 · MICROONDA 2.45 GHz (λ = 12.2 CM)</text>

        <!-- Wall with tiny 1 mm gap (effectively solid wall) -->
        <rect x="520" y="574" width="38" height="118" rx="6" fill="#475569" stroke="#ff3b5c" stroke-width="3"/>
        <rect x="520" y="726" width="38" height="118" rx="6" fill="#475569" stroke="#ff3b5c" stroke-width="3"/>
        <text x="539" y="882" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">PARED SÓLIDA</text>

        <!-- Giant coral sine wave bouncing back -->
        <path id="s5-mw-wave" fill="none" stroke="#ff3b5c" stroke-width="11" stroke-linecap="round"/>
        <path id="s5-mw-reflect" fill="none" stroke="#ffb703" stroke-width="6" stroke-dasharray="12 10" stroke-linecap="round" opacity="0.85"/>

        <!-- Dimension bracket -->
        <line x1="112" y1="848" x2="486" y2="848" stroke="#ffb703" stroke-width="3"/>
        <text x="299" y="882" text-anchor="middle" fill="#ffd166" font-family="JetBrains Mono, monospace" font-size="21" font-weight="900">122× MÁS GRANDE</text>

        <!-- Blocked badge right -->
        <rect x="598" y="660" width="268" height="98" rx="22" fill="rgba(16,40,32,0.95)" stroke="#22e58a" stroke-width="2.5"/>
        <text x="732" y="704" text-anchor="middle" fill="#22e58a" font-family="Inter Display, sans-serif" font-size="28" font-weight="900">REBOTA</text>
        <text x="732" y="738" text-anchor="middle" fill="#f3f7fc" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">JAULA DE FARADAY</text>
      </g>
    </svg>
  </div>`;

  const lw = container.querySelector("#s5-light-wave");
  const mw = container.querySelector("#s5-mw-wave");
  const mr = container.querySelector("#s5-mw-reflect");
  const mwPanel = container.querySelector("#s5-mw-panel");

  return (t, tl) => {
    lw.setAttribute("d", sinePath(88, 258, 774, 14, 18.0, t * 14.0));
    mw.setAttribute("d", sinePath(92, 709, 420, 96, 1.0, t * 7.5));
    mr.setAttribute("d", sinePath(92, 709, 420, 74, 1.0, -t * 7.5 + 1.2));

    const pd = easeOutBack(norm(t, tl.markers.t_doce - 0.5, tl.markers.t_doce + 0.3));
    const showBase = easeOutCubic(norm(t, tl.scenes.s5_start, tl.scenes.s5_start + 0.5));
    mwPanel.setAttribute("opacity", clamp(Math.max(showBase * 0.4, pd)).toFixed(3));
    mwPanel.setAttribute("transform", `translate(0, ${lerp(24, 0, pd).toFixed(1)})`);
  };
}
