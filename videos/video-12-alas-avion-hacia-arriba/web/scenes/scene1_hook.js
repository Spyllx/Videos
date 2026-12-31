import { easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene1(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--cyan);letter-spacing:0.16em;margin-bottom:12px;">AERODINÁMICA COMERCIAL · PUNTA DE ALA</div>
      <div style="font-family:var(--font-display);font-size:58px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        ¿POR QUÉ DOBLAR<br/><span style="color:#ff3b5c;text-shadow:0 0 26px rgba(255,59,92,0.45);">LA PUNTA HACIA ARRIBA?</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(0,229,255,0.46);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Blueprint grid guides -->
        <line x1="80" y1="420" x2="820" y2="420" stroke="rgba(0,229,255,0.2)" stroke-width="2" stroke-dasharray="10 8"/>
        <line x1="650" y1="110" x2="650" y2="520" stroke="rgba(0,229,255,0.2)" stroke-width="2" stroke-dasharray="10 8"/>

        <!-- Fuselage & straight wing -->
        <path d="M 90 420 L 620 420 L 620 462 L 90 478 Z" fill="#1d3048" stroke="#7eb3dc" stroke-width="3"/>
        <text x="340" y="454" text-anchor="middle" fill="#d9edff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">ALA PRINCIPAL</text>

        <!-- Bending wingtip group -->
        <g id="v12s1-tip" transform="rotate(0 620 420)">
          <path d="M 620 420 L 795 420 L 785 454 L 620 462 Z" fill="#233c59" stroke="#00e5ff" stroke-width="3.5"/>
          <circle cx="715" cy="439" r="9" fill="#00e5ff"/>
        </g>

        <!-- Angle arc indicator -->
        <path id="v12s1-arc" d="M 730 420 A 110 110 0 0 0 680 326" fill="none" stroke="#ff3b5c" stroke-width="4" stroke-dasharray="8 6" opacity="0"/>
        <text id="v12s1-deg" x="765" y="346" fill="#ff7d95" font-family="JetBrains Mono, monospace" font-size="26" font-weight="900" opacity="0">+70°</text>

        <!-- Extra weight callout -->
        <g id="v12s1-mass" opacity="0">
          <rect x="135" y="102" width="380" height="72" rx="16" fill="rgba(48,12,22,0.94)" stroke="#ff3b5c" stroke-width="3"/>
          <text x="325" y="147" text-anchor="middle" fill="#ff8ea4" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">+ PESO  ·  + FRICCIÓN</text>
        </g>

        <text x="450" y="590" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">¿POR QUÉ AÑADIR UNA ALETA QUE PESA MÁS?</text>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(0,229,255,0.62);font-size:23px;">
      <span style="color:var(--cyan);">?</span>
      <span>NO ES UN ERROR: LA DOBLAN A PROPÓSITO</span>
    </div>
  </div>`;

  const tip = container.querySelector("#v12s1-tip");
  const arc = container.querySelector("#v12s1-arc");
  const deg = container.querySelector("#v12s1-deg");
  const mass = container.querySelector("#v12s1-mass");

  return (t, timeline) => {
    const mk = timeline.markers;
    const p = easeOutCubic(norm(t, 0.4, mk.t_doblan + 1.0));
    const angle = lerp(0, -68, p);
    tip.setAttribute("transform", `rotate(${angle.toFixed(1)} 620 420)`);
    arc.style.opacity = norm(t, mk.t_doblan, mk.t_doblan + 0.6).toFixed(3);
    deg.style.opacity = norm(t, mk.t_doblan, mk.t_doblan + 0.6).toFixed(3);
    mass.style.opacity = norm(t, mk.t_peso - 0.35, mk.t_peso + 0.25).toFixed(3);
  };
}
