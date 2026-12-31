import { easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene3(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div class="tech-card" style="width:100%;height:760px;padding:24px;border-color:rgba(0,229,255,0.55);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--cyan);letter-spacing:0.1em;">CORTE: LÍNEA DE AIRE COMPRIMIDO</span>
        <span id="v9s3-bar" style="color:var(--emerald);font-weight:800;">PRESIÓN: 5.0 BAR</span>
      </div>
      <svg viewBox="0 0 900 660" width="900" height="660">
        <defs>
          <clipPath id="v9s3-pipe-clip">
            <rect x="46" y="144" width="808" height="46" rx="12"/>
          </clipPath>
        </defs>
        <!-- Main pressurized air pipe running across train -->
        <rect x="40" y="138" width="820" height="58" rx="16" fill="#0d2238" stroke="#00e5ff" stroke-width="4"/>
        <text x="450" y="114" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">TUBERÍA PRINCIPAL DEL TREN (LLENA DE AIRE)</text>
        <g clip-path="url(#v9s3-pipe-clip)">
          <g id="v9s3-flow" opacity="0.9">
            <line x1="-70" y1="167" x2="10" y2="167" stroke="#00e5ff" stroke-width="8" stroke-linecap="round"/>
            <line x1="90" y1="167" x2="170" y2="167" stroke="#00e5ff" stroke-width="8" stroke-linecap="round"/>
            <line x1="250" y1="167" x2="330" y2="167" stroke="#00e5ff" stroke-width="8" stroke-linecap="round"/>
            <line x1="410" y1="167" x2="490" y2="167" stroke="#00e5ff" stroke-width="8" stroke-linecap="round"/>
            <line x1="570" y1="167" x2="650" y2="167" stroke="#00e5ff" stroke-width="8" stroke-linecap="round"/>
            <line x1="730" y1="167" x2="810" y2="167" stroke="#00e5ff" stroke-width="8" stroke-linecap="round"/>
          </g>
        </g>

        <!-- Vertical drop tube to brake piston -->
        <rect x="268" y="196" width="32" height="170" fill="#0d2238" stroke="#00e5ff" stroke-width="3.5"/>

        <!-- Brake cylinder pushing shoes BACK (away from wheel) -->
        <rect x="224" y="346" width="120" height="106" rx="14" fill="#13263d" stroke="#00e5ff" stroke-width="4"/>
        <text x="284" y="395" text-anchor="middle" fill="#e6f7ff" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">AIRE</text>
        <text x="284" y="420" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">EMPUJA</text>

        <!-- Piston rod -->
        <rect id="v9s3-rod" x="344" y="388" width="160" height="22" rx="6" fill="#9bb0cb"/>
        <!-- Arrow pushing shoe back -->
        <path id="v9s3-arrow" d="M 455 356 L 380 356 L 400 340 M 380 356 L 400 372" fill="none" stroke="#ffb020" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Brake shoe (pulled AWAY from wheel) -->
        <g id="v9s3-shoe" transform="translate(0, 0)">
          <path d="M 520 330 Q 492 399 520 468 L 548 462 Q 524 399 548 336 Z" fill="#ffb020" stroke="#fff3cf" stroke-width="2.5"/>
          <text x="485" y="514" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="19" font-weight="800">ZAPATA</text>
        </g>

        <!-- Gap highlight -->
        <rect x="556" y="352" width="38" height="94" rx="6" fill="rgba(34,229,138,0.22)" stroke="#22e58a" stroke-width="2.5" stroke-dasharray="6 6"/>
        <text x="575" y="330" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">LIBRE</text>

        <!-- Wheel -->
        <g id="v9s3-wheel" transform="translate(700, 399)">
          <circle r="106" fill="#182436" stroke="#9bb0cb" stroke-width="9"/>
          <circle r="28" fill="#324660" stroke="#22e58a" stroke-width="3.5"/>
          <line x1="-88" y1="0" x2="88" y2="0" stroke="#4f749c" stroke-width="6"/>
          <line x1="0" y1="-88" x2="0" y2="88" stroke="#4f749c" stroke-width="6"/>
        </g>

        <!-- Bottom rule pill -->
        <rect x="110" y="562" width="680" height="66" rx="16" fill="rgba(7,26,38,0.96)" stroke="#00e5ff" stroke-width="3"/>
        <text x="450" y="604" text-anchor="middle" fill="#e8f9ff" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">CON AIRE = FRENOS ABIERTOS (AVANZA)</text>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(0,229,255,0.68);font-size:23px;padding:22px;">
      <span style="color:var(--cyan);">⇄</span>
      <span>FUNCIONA EXACTAMENTE AL REVÉS QUE UN AUTO</span>
    </div>
  </div>`;

  const flow = container.querySelector("#v9s3-flow");
  const wheel = container.querySelector("#v9s3-wheel");
  const shoe = container.querySelector("#v9s3-shoe");
  const rod = container.querySelector("#v9s3-rod");

  return (t, timeline) => {
    const sc = timeline.scenes;
    const mk = timeline.markers;
    const local = Math.max(0, t - sc.s3_start);
    const shift = (local * 140) % 160;
    flow.setAttribute("transform", `translate(${shift.toFixed(1)}, 0)`);

    const openP = easeOutCubic(norm(t, mk.t_tuberia - 0.1, mk.t_zapatas + 0.45));
    const pullX = lerp(24, -10, openP);
    shoe.setAttribute("transform", `translate(${pullX.toFixed(1)}, 0)`);
    rod.setAttribute("width", (160 + pullX).toFixed(1));

    const rot = (local * 180) % 360;
    wheel.setAttribute("transform", `translate(700, 399) rotate(${rot.toFixed(1)})`);
  };
}
