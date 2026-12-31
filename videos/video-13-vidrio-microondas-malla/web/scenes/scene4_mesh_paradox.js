import { clamp, lerp, norm, easeOutBack, easeOutCubic } from "./utils.js";

export function mountScene4(container) {
  container.innerHTML = `
  <div class="scene-canvas">
    <svg viewBox="0 0 952 1302" width="952" height="1302" xmlns="http://www.w3.org/2000/svg">
      <!-- 3-layer sandwich cutaway -->
      <rect x="46" y="48" width="860" height="690" rx="30" fill="rgba(11,18,32,0.94)" stroke="rgba(0,229,255,0.48)" stroke-width="2.5"/>
      <text x="90" y="106" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">SOLUCIÓN EN SÁNDWICH · 3 CAPAS</text>

      <!-- Layer 1: Inner glass -->
      <rect x="190" y="168" width="64" height="440" rx="12" fill="rgba(0,229,255,0.16)" stroke="#00e5ff" stroke-width="3"/>
      <text x="222" y="652" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">VIDRIO</text>
      <text x="222" y="676" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">INTERIOR</text>

      <!-- Layer 2: Perforated metal screen (center star) -->
      <g id="s4-mesh-layer">
        <rect x="444" y="152" width="64" height="472" rx="10" fill="#334155" stroke="#22e58a" stroke-width="4"/>
        <!-- Cut-out holes representing 1 mm perforations -->
        <rect x="442" y="206" width="68" height="28" rx="4" fill="#070b14"/>
        <rect x="442" y="274" width="68" height="28" rx="4" fill="#070b14"/>
        <rect x="442" y="342" width="68" height="28" rx="4" fill="#070b14"/>
        <rect x="442" y="410" width="68" height="28" rx="4" fill="#070b14"/>
        <rect x="442" y="478" width="68" height="28" rx="4" fill="#070b14"/>
        <rect x="442" y="546" width="68" height="28" rx="4" fill="#070b14"/>
        <text x="476" y="666" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="20" font-weight="900">MALLA 1 MM</text>
      </g>

      <!-- Layer 3: Outer glass -->
      <rect x="698" y="168" width="64" height="440" rx="12" fill="rgba(0,229,255,0.16)" stroke="#00e5ff" stroke-width="3"/>
      <text x="730" y="652" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">VIDRIO</text>
      <text x="730" y="676" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">EXTERIOR</text>

      <!-- Cyan light beams slipping right through holes -->
      <g id="s4-light-beams">
        <line x1="90" y1="220" x2="862" y2="220" stroke="#00e5ff" stroke-width="5" stroke-dasharray="22 14"/>
        <line x1="90" y1="356" x2="862" y2="356" stroke="#00e5ff" stroke-width="5" stroke-dasharray="22 14"/>
        <line x1="90" y1="492" x2="862" y2="492" stroke="#00e5ff" stroke-width="5" stroke-dasharray="22 14"/>
      </g>

      <!-- Giant paradox question card -->
      <g id="s4-paradox">
        <rect x="66" y="794" width="820" height="240" rx="30" fill="rgba(42,14,24,0.95)" stroke="#ff3b5c" stroke-width="3.5"/>
        <text x="476" y="856" text-anchor="middle" fill="#ffb703" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">¿CÓMO ES POSIBLE ESTO?</text>
        <text x="476" y="924" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="40" font-weight="900">SI LA LUZ CRUZA HASTA TUS OJOS…</text>
        <text x="476" y="982" text-anchor="middle" fill="#ff738b" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">¿POR QUÉ LAS MICROONDAS NO?</text>
      </g>
    </svg>
  </div>`;

  const beams = container.querySelectorAll("#s4-light-beams line");
  const paradox = container.querySelector("#s4-paradox");

  return (t, tl) => {
    const offset = -(t * 120.0) % 36.0;
    beams.forEach((ln) => ln.setAttribute("stroke-dashoffset", offset.toFixed(1)));

    const pq = easeOutBack(norm(t, tl.markers.t_espera - 0.1, tl.markers.t_espera + 0.45));
    const show = easeOutCubic(norm(t, tl.scenes.s4_start, tl.scenes.s4_start + 0.5));
    paradox.setAttribute("opacity", clamp(Math.max(show * 0.25, pq)).toFixed(3));
    paradox.setAttribute("transform", `translate(0, ${lerp(28, 0, pq).toFixed(1)})`);
  };
}
