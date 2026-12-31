import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene5(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:24px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:790px;padding:24px;border-color:rgba(34,229,138,0.58);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--emerald);letter-spacing:0.1em;">CORTE RAYOS X · CIMA DE LA TORRE</span>
        <span style="color:var(--amber);font-weight:800;">● PÉNDULO 660 t</span>
      </div>
      <svg viewBox="0 0 900 690" width="900" height="690">
        <defs>
          <radialGradient id="v7s5-ball" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#ffe196"/>
            <stop offset="48%" stop-color="#ffb020"/>
            <stop offset="100%" stop-color="#9e5d00"/>
          </radialGradient>
        </defs>
        <!-- Tower cutaway moving gently -->
        <g id="v7s5-tower" transform="translate(0,0)">
          <rect x="210" y="55" width="480" height="445" rx="22" fill="rgba(12,24,44,0.86)" stroke="#00e5ff" stroke-width="4.5"/>
          <line x1="210" y1="115" x2="690" y2="115" stroke="rgba(0,229,255,0.4)" stroke-width="4"/>
          <!-- Hydraulic dampers (behind sphere) -->
          <line x1="250" y1="455" x2="410" y2="365" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
          <line x1="650" y1="455" x2="490" y2="365" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
          <!-- Huge suspended pendulum moving OPPOSITE phase -->
          <g id="v7s5-pend" transform="rotate(0, 450, 115)">
            <line x1="-58" y1="0" x2="-34" y2="230" stroke="#cdddf0" stroke-width="7" transform="translate(450,115)"/>
            <line x1="58" y1="0" x2="34" y2="230" stroke="#cdddf0" stroke-width="7" transform="translate(450,115)"/>
            <circle cx="450" cy="345" r="88" fill="url(#v7s5-ball)" stroke="#fff4d1" stroke-width="3.5"/>
            <text x="450" y="340" text-anchor="middle" fill="#181204" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">660 t</text>
            <text x="450" y="370" text-anchor="middle" fill="#181204" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">ACERO</text>
          </g>
        </g>

        <!-- Opposite phase arrows -->
        <g id="v7s5-arrows" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">
          <rect x="30" y="210" width="165" height="58" rx="12" fill="rgba(255,59,92,0.18)" stroke="#ff3b5c" stroke-width="2.5"/>
          <text x="112" y="247" text-anchor="middle" fill="#ff6b81">TORRE →</text>
          <rect x="705" y="210" width="165" height="58" rx="12" fill="rgba(34,229,138,0.18)" stroke="#22e58a" stroke-width="2.5"/>
          <text x="788" y="247" text-anchor="middle" fill="#22e58a">← BOLA</text>
        </g>

        <!-- Damping graph -->
        <g transform="translate(80,530)">
          <rect x="0" y="0" width="740" height="128" rx="16" fill="rgba(6,12,24,0.94)" stroke="rgba(148,179,219,0.28)" stroke-width="2"/>
          <text x="24" y="30" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18">OSCILACIÓN DEL EDIFICIO</text>
          <path id="v7s5-wave" fill="none" stroke="#22e58a" stroke-width="5"/>
        </g>
      </svg>
    </div>

    <div id="v7s5-final" class="summary-strip" style="border-color:rgba(34,229,138,0.8);font-size:24px;padding:24px;background:rgba(8,28,22,0.95);opacity:0;">
      <span style="color:var(--emerald);">✓</span>
      <span>AMORTIGUADOR DE MASA SINTONIZADA</span>
    </div>
  </div>`;

  const tower = container.querySelector("#v7s5-tower");
  const pend = container.querySelector("#v7s5-pend");
  const wave = container.querySelector("#v7s5-wave");
  const finalStrip = container.querySelector("#v7s5-final");

  return (t, timeline) => {
    const sc = timeline.scenes;
    const mk = timeline.markers;
    const local = Math.max(0, t - sc.s5_start);
    const decay = Math.exp(-local * 0.28);
    const tx = Math.sin(local * 3.1) * 32 * decay;
    const pAng = -Math.sin(local * 3.1) * 18 * (0.45 + 0.55 * decay);
    tower.setAttribute("transform", `translate(${tx.toFixed(1)}, 0)`);
    pend.setAttribute("transform", `rotate(${pAng.toFixed(2)}, 450, 115)`);

    let d = "";
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 24 + u * 692;
      const env = Math.exp(-u * 3.2);
      const y = 78 + Math.sin(u * 26 - t * 4) * 36 * env;
      d += (i === 0 ? "M " : " L ") + `${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    wave.setAttribute("d", d);

    const fP = easeOutBack(norm(t, mk.t_amortiguador - 0.35, mk.t_amortiguador + 0.25));
    finalStrip.style.opacity = norm(t, mk.t_amortiguador - 0.35, mk.t_amortiguador + 0.1).toFixed(3);
    finalStrip.style.transform = `scale(${lerp(0.94, 1.0, fP).toFixed(3)})`;
  };
}
