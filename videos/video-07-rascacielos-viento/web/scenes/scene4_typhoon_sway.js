import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene4(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:28px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(255,59,92,0.52);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--coral);letter-spacing:0.1em;">HASTA QUE… TIFÓN REAL</span>
        <span id="v7s4-disp" style="color:var(--amber);font-weight:800;">BALANCEO: ±1.2 m</span>
      </div>
      <svg viewBox="0 0 900 600" width="900" height="600">
        <!-- Vertical neutral reference -->
        <line x1="450" y1="60" x2="450" y2="540" stroke="rgba(255,255,255,0.22)" stroke-width="2.5" stroke-dasharray="10 10"/>
        <!-- Ground -->
        <line x1="150" y1="540" x2="750" y2="540" stroke="rgba(148,179,219,0.5)" stroke-width="4"/>
        <!-- Swaying stepped tower -->
        <g id="v7s4-tower" transform="rotate(0, 450, 540)">
          <rect x="370" y="390" width="160" height="150" fill="rgba(18,34,58,0.92)" stroke="#00e5ff" stroke-width="3.5"/>
          <rect x="392" y="250" width="116" height="140" fill="rgba(18,34,58,0.92)" stroke="#00e5ff" stroke-width="3.5"/>
          <rect x="412" y="130" width="76" height="120" fill="rgba(255,59,92,0.20)" stroke="#ff3b5c" stroke-width="4"/>
          <line x1="450" y1="75" x2="450" y2="130" stroke="#ff3b5c" stroke-width="5"/>
          <circle cx="450" cy="180" r="14" fill="#ffb020"/>
        </g>
        <!-- Sway arc gauge -->
        <path d="M 330 120 Q 450 85 570 120" fill="none" stroke="rgba(255,176,32,0.6)" stroke-width="4" stroke-dasharray="8 8"/>
        <text x="305" y="130" text-anchor="end" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">-1.2 m</text>
        <text x="595" y="130" text-anchor="start" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">+1.2 m</text>
        <rect x="570" y="235" width="275" height="90" rx="16" fill="rgba(36,12,20,0.94)" stroke="#ff3b5c" stroke-width="2.5"/>
        <text x="708" y="274" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="23" font-weight="800">PISO 90 · ALERTA</text>
        <text x="708" y="308" text-anchor="middle" fill="#d8e3f0" font-family="JetBrains Mono, monospace" font-size="19">MAREO EN OFICINAS</text>
      </svg>
    </div>

    <div id="v7s4-gate" class="tech-card" style="width:100%;padding:34px 30px;border-color:rgba(255,176,32,0.72);text-align:center;opacity:0;">
      <div style="font-family:var(--font-mono);font-size:20px;color:var(--amber);letter-spacing:0.12em;margin-bottom:12px;">SIN AMARRARLO AL SUELO</div>
      <div style="font-family:var(--font-display);font-size:48px;font-weight:900;color:#fff;line-height:1.12;">
        ¿CÓMO FRENAS <span style="color:var(--coral);">UN RASCACIELOS?</span>
      </div>
    </div>
  </div>`;

  const tower = container.querySelector("#v7s4-tower");
  const gate = container.querySelector("#v7s4-gate");

  return (t, timeline) => {
    const mk = timeline.markers;
    const amp = lerp(2.5, 9.5, norm(t, mk.t_tifon - 0.3, mk.t_metro + 0.3));
    const ang = Math.sin(t * 2.8) * amp;
    tower.setAttribute("transform", `rotate(${ang.toFixed(2)}, 450, 540)`);
    const gP = easeOutBack(norm(t, mk.t_frenas - 0.3, mk.t_frenas + 0.25));
    gate.style.opacity = norm(t, mk.t_frenas - 0.3, mk.t_frenas + 0.1).toFixed(3);
    gate.style.transform = `scale(${lerp(0.92, 1.0, gP).toFixed(3)})`;
  };
}
