import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene3(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:26px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:330px;padding:22px;border-color:rgba(255,176,32,0.45);">
      <div style="font-family:var(--font-mono);font-size:20px;color:var(--amber);letter-spacing:0.1em;">MITO #2 · “CONTRAPESOS DE VIENTO”</div>
      <svg viewBox="0 0 904 240" width="904" height="240">
        <g id="v6s3-wind" stroke="var(--cyan)" stroke-width="4" fill="none" opacity="0.8">
          <path d="M 30 80 Q 120 60 210 80"/>
          <path d="M 10 130 Q 110 150 230 130"/>
          <path d="M 40 180 Q 140 165 220 180"/>
        </g>
        <path id="v6s3-cable" d="M 270 110 Q 540 165 810 110" fill="none" stroke="#9bb0cb" stroke-width="6"/>
        <circle id="v6s3-ball" cx="540" cy="138" r="34" fill="#ff6a00" stroke="#ffd2a6" stroke-width="3"/>
        <g id="v6s3-x" transform="translate(760,72)" opacity="0">
          <rect x="-92" y="-28" width="184" height="56" rx="12" fill="rgba(255,59,92,0.22)" stroke="#ff3b5c" stroke-width="3"/>
          <text x="0" y="9" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="24" font-weight="800">NO CUADRA</text>
        </g>
      </svg>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(0,229,255,0.5);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--cyan);letter-spacing:0.1em;">MAPA DE DISTRIBUCIÓN REAL</span>
        <span style="color:var(--amber);">● SOLO EN CRUCES</span>
      </div>
      <svg viewBox="0 0 900 610" width="900" height="610">
        <!-- Storm zone top left -->
        <g id="v6s3-storm">
          <rect x="38" y="34" width="380" height="250" rx="22" fill="rgba(255,59,92,0.10)" stroke="#ff3b5c" stroke-width="3" stroke-dasharray="12 10"/>
          <text x="228" y="88" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="25" font-weight="800">ZONA DE TORMENTAS</text>
          <text x="228" y="122" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="19">VIENTOS 140 km/h</text>
          <line x1="70" y1="190" x2="386" y2="190" stroke="#9bb0cb" stroke-width="5"/>
          <rect x="118" y="218" width="220" height="44" rx="10" fill="rgba(255,59,92,0.22)"/>
          <text x="228" y="248" text-anchor="middle" fill="#fff" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">0 ESFERAS ✗</text>
        </g>
        <!-- River crossing -->
        <g id="v6s3-river" opacity="0">
          <path d="M 465 34 Q 540 200 480 340 T 520 575 L 650 575 Q 610 350 660 220 T 610 34 Z" fill="rgba(0,229,255,0.18)" stroke="rgba(0,229,255,0.55)" stroke-width="2"/>
          <line x1="420" y1="185" x2="855" y2="185" stroke="#cdddf0" stroke-width="4.5"/>
          <circle cx="515" cy="185" r="19" fill="#ff6a00" stroke="#fff" stroke-width="2.5"/>
          <circle cx="575" cy="185" r="19" fill="#ff6a00" stroke="#fff" stroke-width="2.5"/>
          <circle cx="635" cy="185" r="19" fill="#ff6a00" stroke="#fff" stroke-width="2.5"/>
          <rect x="688" y="156" width="180" height="54" rx="12" fill="rgba(7,14,28,0.92)" stroke="#00e5ff" stroke-width="2"/>
          <text x="778" y="191" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">RÍO · SÍ ✓</text>
        </g>
        <!-- Highway crossing -->
        <g id="v6s3-hwy" opacity="0">
          <rect x="38" y="370" width="824" height="120" rx="12" fill="rgba(148,179,219,0.11)" stroke="rgba(148,179,219,0.35)" stroke-width="2"/>
          <line x1="50" y1="430" x2="850" y2="430" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-dasharray="30 22"/>
          <line x1="250" y1="305" x2="250" y2="565" stroke="#cdddf0" stroke-width="4.5"/>
          <circle cx="250" cy="365" r="19" fill="#ff6a00" stroke="#fff" stroke-width="2.5"/>
          <circle cx="250" cy="430" r="19" fill="#ff6a00" stroke="#fff" stroke-width="2.5"/>
          <circle cx="250" cy="495" r="19" fill="#ff6a00" stroke="#fff" stroke-width="2.5"/>
          <rect x="52" y="514" width="380" height="58" rx="14" fill="rgba(7,14,28,0.94)" stroke="#ffb020" stroke-width="2.5"/>
          <text x="242" y="551" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="23" font-weight="800">VALLE Y AUTOPISTA · SÍ ✓</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(0,229,255,0.6);font-size:24px;">
      <span style="color:#ff7a1a;">●</span>
      <span>NO ESTÁN EN ZONAS DE VIENTO: SOLO EN CRUCES</span>
    </div>
  </div>`;

  const wind = container.querySelector("#v6s3-wind");
  const ball = container.querySelector("#v6s3-ball");
  const xStamp = container.querySelector("#v6s3-x");
  const storm = container.querySelector("#v6s3-storm");
  const river = container.querySelector("#v6s3-river");
  const hwy = container.querySelector("#v6s3-hwy");

  return (t, timeline) => {
    const mk = timeline.markers;
    wind.setAttribute("transform", `translate(${((t * 140) % 70).toFixed(1)}, 0)`);
    ball.setAttribute("cy", (138 + Math.sin(t * 7) * 6).toFixed(1));
    xStamp.setAttribute("opacity", easeOutCubic(norm(t, mk.t_mapa - 0.2, mk.t_mapa + 0.3)).toFixed(3));
    const stOp = easeOutCubic(norm(t, mk.t_mapa, mk.t_tormentas + 0.2));
    storm.setAttribute("opacity", lerp(0.35, 1.0, stOp).toFixed(3));
    const rOp = easeOutBack(norm(t, mk.t_rios - 0.3, mk.t_rios + 0.35));
    river.setAttribute("opacity", norm(t, mk.t_rios - 0.3, mk.t_rios + 0.2).toFixed(3));
    river.setAttribute("transform", `scale(${lerp(0.95, 1, rOp).toFixed(3)})`);
    hwy.setAttribute("opacity", easeOutCubic(norm(t, mk.t_rios + 0.25, mk.t_rios + 0.8)).toFixed(3));
  };
}
