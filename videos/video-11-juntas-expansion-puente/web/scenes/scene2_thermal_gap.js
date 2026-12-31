import { easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--amber);letter-spacing:0.16em;margin-bottom:12px;">ESCALADA 01 · SOLUCIÓN INTUITIVA</div>
      <div style="font-family:var(--font-display);font-size:58px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        DEJAS UNA RENDIJA<br/><span style="color:#00e5ff;">DE 20 CENTÍMETROS</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(255,176,32,0.44);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Temperature bar -->
        <rect x="70" y="48" width="760" height="68" rx="16" fill="rgba(16,24,42,0.92)" stroke="#ffb020" stroke-width="2.5"/>
        <text x="106" y="90" fill="#ffd27d" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">SOL +40 °C  →  EXPANSIÓN ACERO + CONCRETO</text>
        <text id="v11s2-delta" x="796" y="90" text-anchor="end" fill="#ff3b5c" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">+38 cm</text>

        <!-- Two concrete deck slabs with open gap -->
        <rect id="v11s2-left" x="48" y="340" width="338" height="104" rx="10" fill="#233248" stroke="#6d92bc" stroke-width="3"/>
        <rect x="48" y="328" width="338" height="18" rx="4" fill="#3a4c66"/>
        <rect id="v11s2-right" x="514" y="340" width="338" height="104" rx="10" fill="#233248" stroke="#6d92bc" stroke-width="3"/>
        <rect x="514" y="328" width="338" height="18" rx="4" fill="#3a4c66"/>

        <!-- Gap indicator -->
        <line x1="392" y1="484" x2="508" y2="484" stroke="#00e5ff" stroke-width="4"/>
        <line x1="392" y1="468" x2="392" y2="500" stroke="#00e5ff" stroke-width="3"/>
        <line x1="508" y1="468" x2="508" y2="500" stroke="#00e5ff" stroke-width="3"/>
        <text x="450" y="530" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">ZANJA ABIERTA · 20 cm</text>

        <!-- Truck wheel slamming the gap -->
        <g id="v11s2-truck" transform="translate(120,0)">
          <rect x="0" y="182" width="188" height="96" rx="14" fill="#17243a" stroke="#ffb020" stroke-width="3.5"/>
          <text x="94" y="238" text-anchor="middle" fill="#ffe1a6" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">CAMIÓN 40 t</text>
          <circle cx="48" cy="296" r="32" fill="#0d1320" stroke="#e4eef9" stroke-width="9"/>
          <circle cx="142" cy="296" r="32" fill="#0d1320" stroke="#e4eef9" stroke-width="9"/>
        </g>

        <!-- Warning badge -->
        <g id="v11s2-warn" opacity="0">
          <rect x="195" y="566" width="510" height="58" rx="14" fill="rgba(48,12,22,0.95)" stroke="#ff3b5c" stroke-width="3"/>
          <text x="450" y="603" text-anchor="middle" fill="#ff7d95" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">HASTA QUE LLEGAN LOS CAMIONES</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,176,32,0.58);font-size:22px;">
      <span style="color:var(--amber);">▲</span>
      <span>AHORA SÍ AGUANTA… HASTA QUE PASA EL TRÁFICO</span>
    </div>
  </div>`;

  const left = container.querySelector("#v11s2-left");
  const right = container.querySelector("#v11s2-right");
  const truck = container.querySelector("#v11s2-truck");
  const warn = container.querySelector("#v11s2-warn");
  const delta = container.querySelector("#v11s2-delta");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    const expP = easeOutCubic(norm(t, sc.s2_start + 0.3, mk.t_expanden + 1.4));
    const shift = lerp(0, 26, expP);
    left.setAttribute("width", (312 + shift).toFixed(1));
    right.setAttribute("x", (540 - shift).toFixed(1));
    right.setAttribute("width", (312 + shift).toFixed(1));
    delta.textContent = `+${Math.round(lerp(4, 38, expP))} cm`;

    const trP = norm(t, mk.t_rendija, mk.t_camiones + 0.9);
    const tx = lerp(40, 360, easeOutCubic(trP));
    const bump = trP > 0.55 && trP < 0.85 ? 16 : 0;
    truck.setAttribute("transform", `translate(${tx.toFixed(1)}, ${bump})`);
    warn.style.opacity = norm(t, mk.t_camiones - 0.3, mk.t_camiones + 0.25).toFixed(3);
  };
}
