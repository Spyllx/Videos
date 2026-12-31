import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene4(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div class="tech-card" style="width:100%;height:760px;padding:24px;border-color:rgba(255,59,92,0.62);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--coral);letter-spacing:0.1em;">PÉRDIDA DE PRESIÓN · ESCENARIO CRÍTICO</span>
        <span id="v9s4-bar" style="color:var(--coral);font-weight:900;">5.0 BAR</span>
      </div>
      <svg viewBox="0 0 900 660" width="900" height="660">
        <!-- Broken main pipe -->
        <rect x="40" y="150" width="365" height="62" rx="14" fill="#182233" stroke="#ff3b5c" stroke-width="4"/>
        <rect x="495" y="150" width="365" height="62" rx="14" fill="#182233" stroke="#ff3b5c" stroke-width="4"/>

        <!-- Remaining pressure gauge fill -->
        <rect id="v9s4-fill-l" x="48" y="158" width="349" height="46" rx="10" fill="rgba(0,229,255,0.45)"/>
        <rect id="v9s4-fill-r" x="503" y="158" width="349" height="46" rx="10" fill="rgba(0,229,255,0.45)"/>

        <!-- Air venting out violently -->
        <g id="v9s4-vent">
          <path d="M 450 180 L 405 60 M 450 180 L 450 40 M 450 180 L 495 60" stroke="#7ce8ff" stroke-width="7" stroke-linecap="round"/>
          <path d="M 450 180 L 395 305 M 450 180 L 450 320 M 450 180 L 505 305" stroke="#00e5ff" stroke-width="7" stroke-linecap="round"/>
          <circle cx="450" cy="180" r="32" fill="rgba(255,59,92,0.52)" stroke="#ff3b5c" stroke-width="4"/>
        </g>

        <!-- Pressure dial readout -->
        <rect x="275" y="348" width="350" height="128" rx="22" fill="rgba(42,10,20,0.96)" stroke="#ff3b5c" stroke-width="4"/>
        <text x="450" y="396" text-anchor="middle" fill="#ff94a6" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">TUBERÍA PRINCIPAL</text>
        <text id="v9s4-psi-big" x="450" y="452" text-anchor="middle" fill="#ff3b5c" font-family="JetBrains Mono, monospace" font-size="52" font-weight="900">0.0 BAR</text>

        <!-- Last door question -->
        <g id="v9s4-question" style="opacity:0;">
          <rect x="90" y="520" width="720" height="98" rx="20" fill="rgba(34,24,8,0.97)" stroke="#ffb020" stroke-width="3.5"/>
          <text x="450" y="562" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">SI EL TUBO PRINCIPAL QUEDÓ VACÍO…</text>
          <text x="450" y="598" text-anchor="middle" fill="#ffffff" font-family="Inter Display, sans-serif" font-size="28" font-weight="900">¿QUÉ FUERZA APLASTA LAS RUEDAS?</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,176,32,0.75);font-size:23px;padding:22px;background:rgba(28,18,8,0.92);">
      <span style="color:var(--amber);">?</span>
      <span>NO HAY ELECTRICIDAD · NO HAY CONDUCTOR · NO HAY AIRE</span>
    </div>
  </div>`;

  const fillL = container.querySelector("#v9s4-fill-l");
  const fillR = container.querySelector("#v9s4-fill-r");
  const barTxt = container.querySelector("#v9s4-bar");
  const psiBig = container.querySelector("#v9s4-psi-big");
  const vent = container.querySelector("#v9s4-vent");
  const qBox = container.querySelector("#v9s4-question");

  return (t, timeline) => {
    const mk = timeline.markers;
    const dropP = easeOutCubic(norm(t, mk.t_escapa - 0.35, mk.t_escapa + 1.1));
    const rem = 1 - dropP;
    const curBar = (5.0 * rem).toFixed(1);
    fillL.setAttribute("width", (349 * rem).toFixed(1));
    fillR.setAttribute("width", (349 * rem).toFixed(1));
    fillL.style.opacity = (0.15 + 0.85 * rem).toFixed(3);
    fillR.style.opacity = (0.15 + 0.85 * rem).toFixed(3);
    barTxt.textContent = `${curBar} BAR`;
    psiBig.textContent = `${curBar} BAR`;

    const vp = 0.82 + 0.25 * Math.sin(t * 16);
    vent.setAttribute("transform", `translate(450,180) scale(${vp.toFixed(3)}) translate(-450,-180)`);

    const qp = easeOutBack(norm(t, mk.t_fuerza - 0.45, mk.t_fuerza + 0.25));
    qBox.style.opacity = norm(t, mk.t_fuerza - 0.45, mk.t_fuerza - 0.05).toFixed(3);
    qBox.setAttribute("transform", `translate(450,569) scale(${lerp(0.92, 1.0, qp).toFixed(3)}) translate(-450,-569)`);
  };
}
