import { easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene1(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--cyan);letter-spacing:0.16em;margin-bottom:12px;">DISEÑO AASHTO · 1,000 METROS</div>
      <div style="font-family:var(--font-display);font-size:62px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        ¿SIN UN SOLO HUECO<br/><span style="color:#ff3b5c;text-shadow:0 0 26px rgba(255,59,92,0.45);">EN EL ASFALTO?</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(0,229,255,0.42);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Sun thermal badge -->
        <g id="v11s1-sun">
          <circle cx="775" cy="96" r="44" fill="rgba(255,176,32,0.16)" stroke="#ffb020" stroke-width="3"/>
          <circle cx="775" cy="96" r="22" fill="#ffb020"/>
          <text x="775" y="168" text-anchor="middle" fill="#ffd27d" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">+40 °C</text>
        </g>

        <!-- Concrete piers -->
        <rect x="110" y="390" width="76" height="190" rx="8" fill="#182438" stroke="#4d739e" stroke-width="3"/>
        <rect x="714" y="390" width="76" height="190" rx="8" fill="#182438" stroke="#4d739e" stroke-width="3"/>
        <rect x="60" y="576" width="780" height="18" rx="6" fill="#0d1727" stroke="#2c4463" stroke-width="2"/>

        <!-- Fixed abutments (blocked) -->
        <rect x="44" y="300" width="76" height="96" rx="8" fill="#211622" stroke="#ff3b5c" stroke-width="3"/>
        <rect x="780" y="300" width="76" height="96" rx="8" fill="#211622" stroke="#ff3b5c" stroke-width="3"/>
        <text x="82" y="284" text-anchor="middle" fill="#ff7d95" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">MURO</text>
        <text x="818" y="284" text-anchor="middle" fill="#ff7d95" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">MURO</text>

        <!-- Continuous rigid bridge deck buckling upward -->
        <path id="v11s1-deck" d="M 120 350 Q 450 350 780 350" fill="none" stroke="#dcecff" stroke-width="44" stroke-linecap="butt"/>
        <path id="v11s1-deck-line" d="M 120 350 Q 450 350 780 350" fill="none" stroke="#00e5ff" stroke-width="4" stroke-dasharray="18 14"/>

        <!-- Compression arrows -->
        <g id="v11s1-arrows" opacity="0">
          <line x1="160" y1="428" x2="335" y2="428" stroke="#ff3b5c" stroke-width="7" stroke-linecap="round"/>
          <polygon points="348,428 320,412 320,444" fill="#ff3b5c"/>
          <line x1="740" y1="428" x2="565" y2="428" stroke="#ff3b5c" stroke-width="7" stroke-linecap="round"/>
          <polygon points="552,428 580,412 580,444" fill="#ff3b5c"/>
          <text x="450" y="436" text-anchor="middle" fill="#ff7d95" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">EMPUJE TÉRMICO</text>
        </g>

        <!-- Fracture lightning lines -->
        <g id="v11s1-crack" opacity="0">
          <path d="M 450 185 L 434 240 L 466 266 L 444 316" fill="none" stroke="#ff3b5c" stroke-width="7" stroke-linejoin="round"/>
          <rect x="292" y="102" width="316" height="58" rx="14" fill="rgba(48,12,22,0.95)" stroke="#ff3b5c" stroke-width="3"/>
          <text x="450" y="139" text-anchor="middle" fill="#ff7d95" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">✕  PANDEO Y FRACTURA</text>
        </g>

        <!-- Dimension bar -->
        <line x1="124" y1="518" x2="776" y2="518" stroke="#00e5ff" stroke-width="2.5" stroke-dasharray="8 6"/>
        <text x="450" y="550" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">LONGITUD: 1,000 m · 0 HUECOS</text>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,59,92,0.62);font-size:23px;">
      <span style="color:var(--coral);">!</span>
      <span>SI EL PUENTE NO TIENE HUECOS, EL CALOR LO PARTE</span>
    </div>
  </div>`;

  const deck = container.querySelector("#v11s1-deck");
  const deckLine = container.querySelector("#v11s1-deck-line");
  const arrows = container.querySelector("#v11s1-arrows");
  const crack = container.querySelector("#v11s1-crack");

  return (t, timeline) => {
    const mk = timeline.markers;
    const buckleP = easeOutCubic(norm(t, mk.t_hueco - 0.3, mk.t_parte + 0.6));
    const peakY = lerp(350, 212, buckleP);
    const d = `M 120 350 Q 450 ${peakY.toFixed(1)} 780 350`;
    deck.setAttribute("d", d);
    deckLine.setAttribute("d", d);
    arrows.style.opacity = norm(t, 0.8, mk.t_hueco + 0.4).toFixed(3);
    crack.style.opacity = norm(t, mk.t_parte - 0.25, mk.t_parte + 0.25).toFixed(3);
  };
}
