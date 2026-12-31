import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:28px;justify-content:center;">
    <div id="v6s2-myth" class="tech-card" style="width:100%;height:420px;padding:24px;border-color:rgba(255,59,92,0.45);">
      <div style="font-family:var(--font-mono);font-size:20px;color:var(--coral);letter-spacing:0.1em;margin-bottom:8px;">MITO #1 · “FRENAN LOS RAYOS”</div>
      <svg viewBox="0 0 904 330" width="904" height="330">
        <line x1="20" y1="190" x2="884" y2="190" stroke="#7c96b8" stroke-width="6"/>
        <circle cx="452" cy="190" r="78" fill="#ff6a00" stroke="#ffd2a6" stroke-width="3"/>
        <path id="v6s2-bolt" d="M 472 10 L 420 112 L 468 118 L 418 210 L 466 202 L 444 310" fill="none" stroke="#00e5ff" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>
        <g id="v6s2-stamp1" transform="translate(650,95)">
          <rect x="-125" y="-34" width="250" height="68" rx="14" fill="rgba(255,59,92,0.2)" stroke="#ff3b5c" stroke-width="3.5"/>
          <text x="0" y="11" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="30" font-weight="800">FALSO ✗</text>
        </g>
      </svg>
    </div>

    <div id="v6s2-xray" class="tech-card" style="width:100%;height:600px;padding:26px;border-color:rgba(0,229,255,0.52);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;margin-bottom:6px;">
        <span style="color:var(--cyan);letter-spacing:0.1em;">CORTE RAYOS X · INTERIOR</span>
        <span id="v6s2-volt" style="color:var(--coral);font-weight:800;">0.00 VOLTIOS</span>
      </div>
      <svg viewBox="0 0 900 490" width="900" height="490">
        <!-- Cable through center -->
        <rect x="40" y="232" width="820" height="16" rx="8" fill="#526a8a" stroke="#9bb0cb" stroke-width="2"/>
        <!-- Left hemisphere -->
        <g id="v6s2-left" transform="translate(450,240)">
          <path d="M 0 -175 A 175 175 0 0 0 0 175 L 0 142 A 142 142 0 0 1 0 -142 Z" fill="#ff6a00" stroke="#ffd2a6" stroke-width="3"/>
          <path d="M 0 -142 A 142 142 0 0 0 0 142 Z" fill="rgba(0,229,255,0.08)" stroke="rgba(0,229,255,0.5)" stroke-width="2.5" stroke-dasharray="10 8"/>
        </g>
        <!-- Right hemisphere -->
        <g id="v6s2-right" transform="translate(450,240)">
          <path d="M 0 -175 A 175 175 0 0 1 0 175 L 0 142 A 142 142 0 0 0 0 -142 Z" fill="#ff6a00" stroke="#ffd2a6" stroke-width="3"/>
          <path d="M 0 -142 A 142 142 0 0 1 0 142 Z" fill="rgba(0,229,255,0.08)" stroke="rgba(0,229,255,0.5)" stroke-width="2.5" stroke-dasharray="10 8"/>
        </g>
        <!-- Hollow label -->
        <g id="v6s2-labels" opacity="0">
          <rect x="315" y="138" width="270" height="58" rx="14" fill="rgba(7,14,28,0.95)" stroke="#ff7a1a" stroke-width="2.5"/>
          <text x="450" y="176" text-anchor="middle" fill="#ffb070" font-family="JetBrains Mono, monospace" font-size="27" font-weight="800">100% HUECA</text>
          <rect x="220" y="302" width="460" height="56" rx="14" fill="rgba(7,14,28,0.95)" stroke="#00e5ff" stroke-width="2"/>
          <text x="450" y="338" text-anchor="middle" fill="#e8f4ff" font-family="JetBrains Mono, monospace" font-size="24" font-weight="700">FIBRA DE VIDRIO · AISLANTE</text>
        </g>
      </svg>
    </div>

    <div id="v6s2-strip" class="summary-strip" style="border-color:rgba(255,59,92,0.65);font-size:25px;">
      <span style="color:var(--coral);">✗</span>
      <span>NO GUARDAN NI ABSORBEN ENERGÍA</span>
    </div>
  </div>`;

  const bolt = container.querySelector("#v6s2-bolt");
  const stamp1 = container.querySelector("#v6s2-stamp1");
  const left = container.querySelector("#v6s2-left");
  const right = container.querySelector("#v6s2-right");
  const labels = container.querySelector("#v6s2-labels");
  const strip = container.querySelector("#v6s2-strip");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    const flash = Math.max(0, 1 - Math.abs(t - mk.t_rayos) / 0.45);
    bolt.setAttribute("opacity", (0.28 + flash * 0.72).toFixed(3));
    bolt.setAttribute("stroke", flash > 0.35 ? "#ffffff" : "#00e5ff");
    const st = easeOutBack(norm(t, mk.t_rayos + 0.25, mk.t_rayos + 0.75));
    stamp1.setAttribute("transform", `translate(660, 95) scale(${lerp(0.2, 1, st).toFixed(3)}) rotate(-6)`);
    stamp1.setAttribute("opacity", norm(t, mk.t_rayos + 0.2, mk.t_rayos + 0.5).toFixed(3));

    const openP = easeOutCubic(norm(t, sc.s2b_start + 0.15, mk.t_huecas + 0.35));
    const dx = lerp(0, 98, openP);
    left.setAttribute("transform", `translate(${(450 - dx).toFixed(1)}, 240)`);
    right.setAttribute("transform", `translate(${(450 + dx).toFixed(1)}, 240)`);
    labels.setAttribute("opacity", easeOutCubic(norm(t, mk.t_huecas - 0.1, mk.t_huecas + 0.4)).toFixed(3));
    strip.style.opacity = easeOutCubic(norm(t, mk.t_voltio - 0.2, mk.t_voltio + 0.3)).toFixed(3);
  };
}
