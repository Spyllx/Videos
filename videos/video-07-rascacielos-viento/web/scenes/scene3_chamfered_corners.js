import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene3(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:26px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:760px;padding:24px;border-color:rgba(0,229,255,0.52);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--cyan);letter-spacing:0.1em;">CORRECCIÓN AERODINÁMICA</span>
        <span style="color:var(--emerald);font-weight:800;">ESQUINAS CHAFLANADAS</span>
      </div>
      <svg viewBox="0 0 900 660" width="900" height="660">
        <!-- Left: Cutaway chamfered cross-section -->
        <g transform="translate(260,300)">
          <rect x="-125" y="-125" width="250" height="250" fill="none" stroke="rgba(255,59,92,0.42)" stroke-width="3" stroke-dasharray="10 8"/>
          <polygon id="v7s3-poly" points="-80,-125 80,-125 125,-80 125,80 80,125 -80,125 -125,80 -125,-80" fill="rgba(0,229,255,0.16)" stroke="#00e5ff" stroke-width="5"/>
          <text x="0" y="6" text-anchor="middle" fill="#e8f4ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">PLANTA</text>
          <text x="0" y="34" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="20">RECORTE 45°</text>
          <!-- Smooth air lines around chamfered corners -->
          <path d="M -230 -90 Q -150 -165 0 -175 T 230 -95" fill="none" stroke="#22e58a" stroke-width="4" opacity="0.8"/>
          <path d="M -230 90 Q -150 165 0 175 T 230 95" fill="none" stroke="#22e58a" stroke-width="4" opacity="0.8"/>
        </g>

        <!-- Right: Stepped tower elevation -->
        <g transform="translate(690,18)">
          <text x="0" y="28" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="19" font-weight="700">FACHADA ESCALONADA</text>
          <rect x="-92" y="330" width="184" height="145" fill="rgba(0,229,255,0.12)" stroke="#00e5ff" stroke-width="3"/>
          <rect x="-72" y="205" width="144" height="125" fill="rgba(0,229,255,0.16)" stroke="#00e5ff" stroke-width="3"/>
          <rect x="-50" y="102" width="100" height="103" fill="rgba(0,229,255,0.20)" stroke="#00e5ff" stroke-width="3"/>
          <line x1="0" y1="48" x2="0" y2="102" stroke="#22e58a" stroke-width="4"/>
        </g>

        <!-- Term badge appearing at end of explanation -->
        <g id="v7s3-term" transform="translate(450,585)" opacity="0">
          <rect x="-360" y="-42" width="720" height="84" rx="18" fill="rgba(7,16,32,0.96)" stroke="#00e5ff" stroke-width="3"/>
          <text x="0" y="-6" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18" letter-spacing="0.12em">ESE FENÓMENO SE LLAMA:</text>
          <text x="0" y="27" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="29" font-weight="800">DESPRENDIMIENTO DE VÓRTICES</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(34,229,138,0.62);font-size:25px;">
      <span style="color:var(--emerald);">✓</span>
      <span>ROMPE EL FLUJO ANTES DE QUE ENTRE EN RITMO</span>
    </div>
  </div>`;

  const poly = container.querySelector("#v7s3-poly");
  const term = container.querySelector("#v7s3-term");

  return (t, timeline) => {
    const sc = timeline.scenes;
    const mk = timeline.markers;
    const cut = easeOutCubic(norm(t, sc.s3_start + 0.15, mk.t_recortan + 0.5));
    const c = lerp(125, 76, cut);
    poly.setAttribute(
      "points",
      `${-c},-125 ${c},-125 125,${-c} 125,${c} ${c},125 ${-c},125 -125,${c} -125,${-c}`
    );
    const tP = easeOutBack(norm(t, mk.t_vortices - 0.5, mk.t_vortices + 0.25));
    term.setAttribute("opacity", norm(t, mk.t_vortices - 0.5, mk.t_vortices).toFixed(3));
    term.setAttribute("transform", `translate(450, 585) scale(${lerp(0.92, 1, tP).toFixed(3)})`);
  };
}
