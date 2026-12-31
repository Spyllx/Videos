import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene3(container) {
  const teethTop = [];
  const teethBot = [];
  for (let i = 0; i < 7; i++) {
    const y = 160 + i * 54;
    teethTop.push(`<rect class="tooth-l" x="230" y="${y}" width="215" height="26" rx="6" fill="#00e5ff" opacity="0.92"/>`);
    teethBot.push(`<rect class="tooth-r" x="455" y="${y + 27}" width="215" height="26" rx="6" fill="#a8c9ea" opacity="0.92"/>`);
  }

  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--cyan);letter-spacing:0.16em;margin-bottom:12px;">VISTA SUPERIOR · CORRECCIÓN 01</div>
      <div style="font-family:var(--font-display);font-size:56px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        RIELES COMO UN PEINE<br/><span style="color:#22e58a;">JUNTA DE DILATACIÓN</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(34,229,138,0.44);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Left & right steel deck plates -->
        <rect x="64" y="136" width="190" height="410" rx="14" fill="#17263c" stroke="#00e5ff" stroke-width="3"/>
        <rect x="646" y="136" width="190" height="410" rx="14" fill="#1c2a3f" stroke="#a8c9ea" stroke-width="3"/>

        <!-- Center gap bed -->
        <rect x="254" y="136" width="392" height="410" fill="#09101c" stroke="rgba(148,179,219,0.22)" stroke-width="2" stroke-dasharray="10 8"/>

        <!-- Interlocking comb fingers -->
        <g id="v11s3-left-teeth">${teethTop.join("")}</g>
        <g id="v11s3-right-teeth">${teethBot.join("")}</g>

        <!-- Moving tire footprint rolling over metal smoothly -->
        <g id="v11s3-tire" opacity="0">
          <rect x="340" y="290" width="120" height="72" rx="14" fill="rgba(255,176,32,0.26)" stroke="#ffb020" stroke-width="4"/>
          <text x="400" y="334" text-anchor="middle" fill="#ffe1a6" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">RUEDA</text>
        </g>

        <!-- Header status badge -->
        <rect x="190" y="52" width="520" height="58" rx="14" fill="rgba(8,28,22,0.95)" stroke="#22e58a" stroke-width="3"/>
        <text id="v11s3-label" x="450" y="89" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">APOYO CONTINUO · 100 KM/H ✓</text>

        <!-- Motion arrows -->
        <text x="450" y="602" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">←  SE ABRE Y SE CIERRA SIN CAER  →</text>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(34,229,138,0.58);font-size:22px;">
      <span style="color:var(--emerald);">✓</span>
      <span>EL NEUMÁTICO SIEMPRE PISA METAL CONTINUO</span>
    </div>
  </div>`;

  const leftG = container.querySelector("#v11s3-left-teeth");
  const rightG = container.querySelector("#v11s3-right-teeth");
  const tire = container.querySelector("#v11s3-tire");
  const label = container.querySelector("#v11s3-label");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    const phase = Math.sin((t - sc.s3_start) * 1.45);
    const dx = phase * 34;
    leftG.setAttribute("transform", `translate(${dx.toFixed(1)},0)`);
    rightG.setAttribute("transform", `translate(${(-dx).toFixed(1)},0)`);

    const tireP = norm(t, sc.s3_start + 0.5, mk.t_peine + 1.2);
    tire.style.opacity = tireP > 0 ? "1" : "0";
    tire.setAttribute("transform", `translate(${lerp(-220, 320, tireP).toFixed(1)},0)`);

    if (t >= mk.t_peine) {
      label.textContent = "JUNTA DE DILATACIÓN EN PEINE ✓";
    } else {
      label.textContent = "DIENTES ENTRELAZADOS · SOPORTE TOTAL";
    }
  };
}
