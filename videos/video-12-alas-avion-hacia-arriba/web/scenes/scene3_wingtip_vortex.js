import { easeOutCubic, norm } from "./utils.js";

export function mountScene3(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--coral);letter-spacing:0.16em;margin-bottom:12px;">FÍSICA DE FLUIDOS · VISTA FRONTAL</div>
      <div style="font-family:var(--font-display);font-size:54px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        ALTA VS BAJA PRESIÓN:<br/><span style="color:#ff3b5c;">EL TORNADO INVISIBLE</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(255,59,92,0.46);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Upper low pressure zone -->
        <rect x="64" y="62" width="540" height="218" rx="18" fill="rgba(0,229,255,0.08)" stroke="rgba(0,229,255,0.34)" stroke-width="2" stroke-dasharray="10 8"/>
        <text x="334" y="136" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="30" font-weight="900">BAJA PRESIÓN (−)</text>
        <text x="334" y="176" text-anchor="middle" fill="#8ceeff" font-family="JetBrains Mono, monospace" font-size="21" font-weight="700">AIRE RÁPIDO ARRIBA</text>

        <!-- Flat wing cross section (front view) -->
        <rect x="64" y="294" width="560" height="58" rx="18" fill="#233752" stroke="#d5ebff" stroke-width="4"/>
        <text x="344" y="331" text-anchor="middle" fill="#f0f7ff" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">ALA PLANA (SIN PUNTA)</text>

        <!-- Lower high pressure zone -->
        <rect x="64" y="368" width="540" height="218" rx="18" fill="rgba(255,59,92,0.10)" stroke="rgba(255,59,92,0.38)" stroke-width="2" stroke-dasharray="10 8"/>
        <text x="334" y="458" text-anchor="middle" fill="#ff3b5c" font-family="JetBrains Mono, monospace" font-size="30" font-weight="900">ALTA PRESIÓN (+)</text>
        <text x="334" y="498" text-anchor="middle" fill="#ff9fb0" font-family="JetBrains Mono, monospace" font-size="21" font-weight="700">EMPUJA HACIA ARRIBA</text>

        <!-- Spillover vortex spiral at right wingtip -->
        <g id="v12s3-spiral" opacity="0">
          <path id="v12s3-flow" d="M 520 412 C 690 412 770 370 770 315 C 770 230 660 205 630 278 C 612 326 680 356 710 312" fill="none" stroke="#ff3b5c" stroke-width="9" stroke-linecap="round"/>
          <circle cx="702" cy="306" r="56" fill="none" stroke="#ff3b5c" stroke-width="4" stroke-dasharray="14 10" opacity="0.72"/>
          <circle cx="702" cy="306" r="32" fill="none" stroke="#ffb020" stroke-width="4" stroke-dasharray="10 8" opacity="0.9"/>
        </g>

        <!-- Vortex label -->
        <g id="v12s3-label" opacity="0">
          <rect x="556" y="498" width="308" height="84" rx="16" fill="rgba(48,12,22,0.96)" stroke="#ff3b5c" stroke-width="3"/>
          <text x="710" y="534" text-anchor="middle" fill="#ff7d95" font-family="JetBrains Mono, monospace" font-size="21" font-weight="900">VÓRTICE DE</text>
          <text x="710" y="564" text-anchor="middle" fill="#ffd2da" font-family="JetBrains Mono, monospace" font-size="21" font-weight="900">PUNTA DE ALA</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,59,92,0.62);font-size:22px;">
      <span style="color:var(--coral);">↻</span>
      <span>EL AIRE SE ESCAPA POR EL BORDE Y GIRA EN ESPIRAL</span>
    </div>
  </div>`;

  const spiral = container.querySelector("#v12s3-spiral");
  const label = container.querySelector("#v12s3-label");
  const flow = container.querySelector("#v12s3-flow");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    const p = easeOutCubic(norm(t, mk.t_presion - 0.2, mk.t_vortice + 0.5));
    spiral.style.opacity = p.toFixed(3);
    const dashOff = -(t - sc.s3_start) * 180;
    flow.setAttribute("stroke-dasharray", "28 14");
    flow.setAttribute("stroke-dashoffset", dashOff.toFixed(1));
    label.style.opacity = norm(t, mk.t_vortice - 0.35, mk.t_vortice + 0.2).toFixed(3);
  };
}
