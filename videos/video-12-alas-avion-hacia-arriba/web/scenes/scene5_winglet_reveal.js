import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene5(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--emerald);letter-spacing:0.16em;margin-bottom:12px;">SOLUCIÓN NASA · WHITCOMB 1976</div>
      <div style="font-family:var(--font-display);font-size:56px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        WINGLET VERTICAL:<br/><span style="color:#22e58a;text-shadow:0 0 26px rgba(34,229,138,0.45);">MURO CONTRA EL VIENTO</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(34,229,138,0.52);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Wing + Vertical Winglet -->
        <path d="M 80 390 L 580 390 C 618 390 638 366 648 318 L 690 120 L 728 128 L 688 338 C 676 404 636 446 572 446 L 80 446 Z" fill="#1e344e" stroke="#22e58a" stroke-width="4"/>
        <text x="340" y="426" text-anchor="middle" fill="#eaf9f3" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">ALA + WINGLET</text>

        <!-- Blocked red pressure curling stopped by winglet -->
        <path d="M 480 495 C 585 495 628 470 638 422" fill="none" stroke="#ff3b5c" stroke-width="6" stroke-dasharray="12 10"/>
        <text x="330" y="502" text-anchor="middle" fill="#ff8ea4" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">FUGA BLOQUEADA</text>

        <!-- Clean cyan/emerald laminar flow behind winglet -->
        <g id="v12s5-laminar">
          <path d="M 702 185 Q 780 175 848 185" fill="none" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
          <path d="M 696 245 Q 775 235 848 245" fill="none" stroke="#22e58a" stroke-width="6" stroke-linecap="round"/>
          <path d="M 688 305 Q 770 295 848 305" fill="none" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
          <text x="772" y="346" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">FLUJO LIMPIO</text>
        </g>

        <!-- Fuel savings stat card -->
        <g id="v12s5-stat" opacity="0">
          <rect x="92" y="56" width="530" height="128" rx="20" fill="rgba(8,30,24,0.96)" stroke="#22e58a" stroke-width="3.5"/>
          <text x="357" y="106" text-anchor="middle" fill="#a8ffd6" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">AHORRO REAL DE COMBUSTIBLE</text>
          <text id="v12s5-pct" x="357" y="158" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="48" font-weight="900">−5%</text>
        </g>

        <!-- Thrust return arrow -->
        <g id="v12s5-thrust" opacity="0">
          <line x1="210" y1="290" x2="430" y2="290" stroke="#22e58a" stroke-width="8" stroke-linecap="round"/>
          <polygon points="194,290 226,272 226,308" fill="#22e58a"/>
          <text x="330" y="266" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">EMPUJE DEVUELTO</text>
        </g>

        <text x="450" y="600" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">CABE EN LA MISMA PUERTA · VÓRTICE REDUCIDO</text>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(34,229,138,0.68);font-size:22px;">
      <span style="color:var(--emerald);">✓</span>
      <span>NO ES ADORNO: ES UN MURO CONTRA SU PROPIO VIENTO</span>
    </div>
  </div>`;

  const stat = container.querySelector("#v12s5-stat");
  const thrust = container.querySelector("#v12s5-thrust");
  const lam = container.querySelector("#v12s5-laminar");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    const p = easeOutBack(norm(t, mk.t_winglet - 0.1, mk.t_cinco + 0.4));
    stat.style.opacity = norm(t, mk.t_winglet - 0.1, mk.t_empuje + 0.2).toFixed(3);
    stat.setAttribute("transform", `translate(357,120) scale(${lerp(0.92, 1.0, p).toFixed(3)}) translate(-357,-120)`);
    thrust.style.opacity = norm(t, mk.t_empuje - 0.2, mk.t_empuje + 0.3).toFixed(3);
    const wave = Math.sin((t - sc.s5_start) * 5.0) * 4;
    lam.setAttribute("transform", `translate(0,${wave.toFixed(1)})`);
  };
}
