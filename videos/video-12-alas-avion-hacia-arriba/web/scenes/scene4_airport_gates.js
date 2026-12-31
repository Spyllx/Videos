import { easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene4(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--coral);letter-spacing:0.16em;margin-bottom:12px;">RESISTENCIA INDUCIDA · LÍMITE OACI</div>
      <div style="font-family:var(--font-display);font-size:54px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        ALARGAR EL ALA:<br/><span style="color:#ffb020;">NO CABE EN LA PUERTA</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(255,176,32,0.44);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Airport gate boundaries (Code C 36 m limit) -->
        <rect x="130" y="108" width="38" height="418" rx="8" fill="#2a1620" stroke="#ff3b5c" stroke-width="3"/>
        <rect x="732" y="108" width="38" height="418" rx="8" fill="#2a1620" stroke="#ff3b5c" stroke-width="3"/>
        <text x="90" y="140" text-anchor="middle" fill="#ff8ea4" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">LÍMITE</text>
        <text x="810" y="140" text-anchor="middle" fill="#ff8ea4" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">36 m</text>

        <!-- Aircraft top-down silhouette -->
        <g transform="translate(450,310)">
          <!-- Fuselage -->
          <rect x="-32" y="-175" width="64" height="330" rx="32" fill="#20324a" stroke="#9ac6ed" stroke-width="3"/>
          <!-- Tail -->
          <polygon points="-98,136 98,136 68,108 -68,108" fill="#1b2b40" stroke="#78a6cf" stroke-width="2.5"/>
          <!-- Expanding wings -->
          <rect id="v12s4-wings" x="-265" y="-34" width="530" height="62" rx="14" fill="#28405e" stroke="#00e5ff" stroke-width="3.5"/>
        </g>

        <!-- Drag anchor arrow pulling back -->
        <g id="v12s4-drag" opacity="0">
          <line x1="450" y1="490" x2="450" y2="554" stroke="#ff3b5c" stroke-width="8" stroke-linecap="round"/>
          <polygon points="450,570 434,540 466,540" fill="#ff3b5c"/>
          <text x="450" y="610" text-anchor="middle" fill="#ff8ea4" font-family="JetBrains Mono, monospace" font-size="23" font-weight="900">ARRASTRE COMO ANCLA</text>
        </g>

        <!-- Gate collision warning -->
        <g id="v12s4-clash" opacity="0">
          <circle cx="150" cy="308" r="28" fill="rgba(255,59,92,0.34)" stroke="#ff3b5c" stroke-width="4"/>
          <circle cx="750" cy="308" r="28" fill="rgba(255,59,92,0.34)" stroke="#ff3b5c" stroke-width="4"/>
          <rect x="190" y="34" width="520" height="58" rx="14" fill="rgba(48,12,22,0.96)" stroke="#ff3b5c" stroke-width="3"/>
          <text x="450" y="71" text-anchor="middle" fill="#ff8ea4" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">✕  NO CABE EN PUERTA DE EMBARQUE</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,176,32,0.62);font-size:22px;">
      <span style="color:var(--amber);">?</span>
      <span>¿CÓMO FRENAS UN TORNADO SIN ENSANCHAR EL ALA?</span>
    </div>
  </div>`;

  const wings = container.querySelector("#v12s4-wings");
  const drag = container.querySelector("#v12s4-drag");
  const clash = container.querySelector("#v12s4-clash");

  return (t, timeline) => {
    const mk = timeline.markers;
    drag.style.opacity = norm(t, mk.t_ancla - 0.5, mk.t_ancla + 0.25).toFixed(3);
    const grow = easeOutCubic(norm(t, mk.t_puertas - 0.8, mk.t_puertas + 0.5));
    const w = lerp(530, 680, grow);
    wings.setAttribute("x", (-w / 2).toFixed(1));
    wings.setAttribute("width", w.toFixed(1));
    wings.setAttribute("stroke", grow > 0.65 ? "#ff3b5c" : "#00e5ff");
    clash.style.opacity = norm(t, mk.t_puertas - 0.1, mk.t_puertas + 0.3).toFixed(3);
  };
}
