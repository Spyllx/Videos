import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene3(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:24px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:780px;padding:24px;border-color:rgba(255,59,92,0.58);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--coral);letter-spacing:0.1em;">TRAMPA GEOMÉTRICA · CORTE DE POZO</span>
        <span style="color:var(--amber);font-weight:800;">DIAGONAL = +41%</span>
      </div>
      <svg viewBox="0 0 900 680" width="900" height="680">
        <!-- Top geometry proof -->
        <g transform="translate(260,210)">
          <rect x="-110" y="-110" width="220" height="220" fill="rgba(18,34,58,0.9)" stroke="#9bb0cb" stroke-width="5"/>
          <line x1="-110" y1="110" x2="110" y2="-110" stroke="#ff3b5c" stroke-width="7"/>
          <text x="0" y="148" text-anchor="middle" fill="#e8f4ff" font-family="JetBrains Mono, monospace" font-size="25" font-weight="800">LADO = 1.00 × L</text>
          <rect x="-118" y="-26" width="236" height="52" rx="12" fill="rgba(40,10,18,0.96)" stroke="#ff3b5c" stroke-width="2.5"/>
          <text x="0" y="9" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">DIAGONAL 1.41×</text>
        </g>

        <!-- Right: Vertical shaft cutaway where tilted square falls through! -->
        <g transform="translate(655,210)">
          <!-- Road surface lip -->
          <rect x="-195" y="110" width="85" height="32" fill="#2c3e54" stroke="#9bb0cb" stroke-width="2.5"/>
          <rect x="110" y="110" width="85" height="32" fill="#2c3e54" stroke="#9bb0cb" stroke-width="2.5"/>
          <!-- Shaft walls -->
          <line x1="-110" y1="142" x2="-110" y2="430" stroke="rgba(148,179,219,0.45)" stroke-width="4"/>
          <line x1="110" y1="142" x2="110" y2="430" stroke="rgba(148,179,219,0.45)" stroke-width="4"/>
          <rect x="-110" y="142" width="220" height="288" fill="rgba(255,59,92,0.06)"/>
          <text x="0" y="10" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">HUECO DIAGONAL</text>
          <text x="0" y="36" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="19" font-weight="800">(1.41 × L)</text>

          <!-- Falling square lid (width = 1.00 * L = 190px vs 220px gap!) -->
          <g id="v8s3-lid" transform="translate(0, 60) rotate(0)">
            <rect x="-95" y="-13" width="190" height="26" rx="5" fill="#ff3b5c" stroke="#ffd2d9" stroke-width="3"/>
          </g>
          <g id="v8s3-alert" opacity="0" transform="translate(0, 382)">
            <rect x="-140" y="-32" width="280" height="64" rx="14" fill="rgba(40,10,18,0.96)" stroke="#ff3b5c" stroke-width="3"/>
            <text x="0" y="10" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">¡CAE AL POZO! ✗</text>
          </g>
        </g>

        <!-- Bottom note -->
        <text x="260" y="540" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">1.00 &lt; 1.41 → ¡PASA ADENTRO!</text>
      </svg>
    </div>

    <div id="v8s3-gate" class="tech-card" style="width:100%;padding:32px;border-color:rgba(255,176,32,0.72);text-align:center;opacity:0;">
      <div style="font-family:var(--font-mono);font-size:20px;color:var(--amber);letter-spacing:0.12em;margin-bottom:10px;">LA ÚLTIMA PUERTA</div>
      <div style="font-family:var(--font-display);font-size:48px;font-weight:900;color:#fff;line-height:1.12;">
        ¿CÓMO EVITAS QUE <span style="color:var(--coral);">CAIGA JAMÁS?</span>
      </div>
    </div>
  </div>`;

  const lid = container.querySelector("#v8s3-lid");
  const alert = container.querySelector("#v8s3-alert");
  const gate = container.querySelector("#v8s3-gate");

  return (t, timeline) => {
    const mk = timeline.markers;
    const tilt = easeOutCubic(norm(t, mk.t_cuarenta, mk.t_caiga - 0.1));
    const drop = easeOutCubic(norm(t, mk.t_caiga - 0.1, mk.t_caiga + 0.85));
    const rot = lerp(0, 74, tilt);
    const ty = lerp(70, 290, drop);
    lid.setAttribute("transform", `translate(0, ${ty.toFixed(1)}) rotate(${rot.toFixed(1)})`);
    alert.setAttribute("opacity", easeOutCubic(norm(t, mk.t_caiga + 0.35, mk.t_caiga + 0.7)).toFixed(3));
    const gP = easeOutBack(norm(t, mk.t_evitas - 0.3, mk.t_evitas + 0.25));
    gate.style.opacity = norm(t, mk.t_evitas - 0.3, mk.t_evitas + 0.1).toFixed(3);
    gate.style.transform = `scale(${lerp(0.92, 1.0, gP).toFixed(3)})`;
  };
}
