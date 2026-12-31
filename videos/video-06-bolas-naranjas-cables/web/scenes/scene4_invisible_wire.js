import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene4(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:28px;justify-content:center;align-items:center;">
    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(255,59,92,0.48);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--cyan);letter-spacing:0.1em;">VISTA AÉREA · 100 m</span>
        <span id="v6s4-contrast" style="color:var(--coral);font-weight:800;">CONTRASTE: 4%</span>
      </div>
      <svg viewBox="0 0 900 610" width="900" height="610">
        <!-- Asphalt / River background -->
        <rect x="0" y="20" width="900" height="570" rx="20" fill="#2c3540"/>
        <path d="M 0 210 Q 250 180 480 235 T 900 205 L 900 390 Q 620 430 420 375 T 0 410 Z" fill="#1e3142"/>
        <!-- Highway lanes -->
        <rect x="0" y="100" width="900" height="90" fill="#3a424d"/>
        <line x1="0" y1="145" x2="900" y2="145" stroke="rgba(220,228,236,0.35)" stroke-width="4" stroke-dasharray="30 24"/>
        <!-- Almost invisible gray cable! -->
        <line id="v6s4-wire1" x1="0" y1="45" x2="900" y2="555" stroke="#4f5966" stroke-width="5"/>
        <line id="v6s4-wire2" x1="0" y1="95" x2="900" y2="605" stroke="#4f5966" stroke-width="4"/>
        <!-- Radar sweep / reveal highlight -->
        <g id="v6s4-scan" opacity="0">
          <line x1="0" y1="45" x2="900" y2="555" stroke="#ff3b5c" stroke-width="5" stroke-dasharray="14 10"/>
          <circle cx="450" cy="300" r="140" fill="none" stroke="#ff3b5c" stroke-width="3" stroke-dasharray="12 10"/>
          <rect x="255" y="470" width="390" height="66" rx="14" fill="rgba(7,14,28,0.94)" stroke="#ff3b5c" stroke-width="2.5"/>
          <text x="450" y="512" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="26" font-weight="800">PELIGRO: CABLE INVISIBLE</text>
        </g>
        <!-- Altitude HUD corners -->
        <g stroke="rgba(0,229,255,0.45)" stroke-width="2.5" fill="none">
          <path d="M 30 70 L 30 40 L 60 40"/><path d="M 840 40 L 870 40 L 870 70"/>
          <path d="M 30 540 L 30 570 L 60 570"/><path d="M 840 570 L 870 570 L 870 540"/>
        </g>
      </svg>
    </div>

    <div id="v6s4-gate" class="tech-card" style="width:100%;padding:36px 32px;border-color:rgba(255,176,32,0.72);text-align:center;opacity:0;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--amber);letter-spacing:0.14em;margin-bottom:14px;">NI RAYOS · NI VIENTO</div>
      <div style="font-family:var(--font-display);font-size:52px;font-weight:900;color:#fff;line-height:1.12;">
        ¿A QUIÉN ESTÁN <span style="color:var(--coral);">SALVANDO?</span>
      </div>
    </div>
  </div>`;

  const scan = container.querySelector("#v6s4-scan");
  const gate = container.querySelector("#v6s4-gate");

  return (t, timeline) => {
    const mk = timeline.markers;
    const invP = easeOutCubic(norm(t, mk.t_invisible - 0.3, mk.t_invisible + 0.4));
    scan.setAttribute("opacity", invP.toFixed(3));
    const gP = easeOutBack(norm(t, mk.t_quien - 0.35, mk.t_quien + 0.25));
    gate.style.opacity = norm(t, mk.t_quien - 0.35, mk.t_quien + 0.1).toFixed(3);
    gate.style.transform = `scale(${lerp(0.92, 1.0, gP).toFixed(3)})`;
  };
}
