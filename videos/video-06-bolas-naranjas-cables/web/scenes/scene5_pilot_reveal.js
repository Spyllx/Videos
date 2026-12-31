import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene5(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:28px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:780px;padding:24px;border-color:rgba(34,229,138,0.58);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--emerald);letter-spacing:0.1em;">SEÑALIZACIÓN AÉREA · ACTIVA</span>
        <span style="color:#ff7a1a;font-weight:800;">● VISIBLE A 1,000 m</span>
      </div>
      <svg viewBox="0 0 900 680" width="900" height="680">
        <defs>
          <radialGradient id="v6s5-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(255,122,26,0.65)"/>
            <stop offset="100%" stop-color="rgba(255,122,26,0)"/>
          </radialGradient>
        </defs>
        <!-- Towers and power line -->
        <line x1="650" y1="620" x2="650" y2="270" stroke="rgba(0,229,255,0.45)" stroke-width="5"/>
        <path d="M 620 620 L 650 270 L 680 620" fill="none" stroke="rgba(0,229,255,0.35)" stroke-width="3"/>
        <line x1="650" y1="300" x2="900" y2="245" stroke="#9bb0cb" stroke-width="4"/>
        <line x1="650" y1="300" x2="480" y2="338" stroke="#9bb0cb" stroke-width="4"/>
        <!-- Glowing beacon halos -->
        <g id="v6s5-beacons">
          <circle cx="560" cy="320" r="76" fill="url(#v6s5-glow)"/>
          <circle cx="560" cy="320" r="24" fill="#ff6a00" stroke="#fff" stroke-width="3"/>
          <circle cx="650" cy="300" r="76" fill="url(#v6s5-glow)"/>
          <circle cx="650" cy="300" r="24" fill="#ff6a00" stroke="#fff" stroke-width="3"/>
          <circle cx="765" cy="274" r="76" fill="url(#v6s5-glow)"/>
          <circle cx="765" cy="274" r="24" fill="#ff6a00" stroke="#fff" stroke-width="3"/>
        </g>
        <!-- Safe climb curve -->
        <path id="v6s5-path" d="M 70 430 Q 340 420 450 250 T 830 120" fill="none" stroke="var(--emerald)" stroke-width="5" stroke-dasharray="14 10"/>
        <!-- Detection radius arc -->
        <circle id="v6s5-arc" cx="650" cy="300" r="340" fill="none" stroke="rgba(34,229,138,0.32)" stroke-width="2.5" stroke-dasharray="10 10"/>
        <!-- Helicopter vector silhouette -->
        <g id="v6s5-heli" transform="translate(180,390)">
          <line x1="-68" y1="-34" x2="68" y2="-34" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
          <line x1="0" y1="-34" x2="0" y2="-16" stroke="#00e5ff" stroke-width="5"/>
          <path d="M -38 -10 Q -20 -26 24 -18 Q 52 -12 54 8 Q 48 22 10 22 L -36 16 Z" fill="#0d1b2f" stroke="#00e5ff" stroke-width="3.5"/>
          <path d="M 14 -14 Q 42 -10 44 6 L 14 6 Z" fill="rgba(0,229,255,0.45)"/>
          <line x1="-38" y1="0" x2="-92" y2="-6" stroke="#00e5ff" stroke-width="5"/>
          <line x1="-92" y1="-22" x2="-92" y2="10" stroke="#00e5ff" stroke-width="4"/>
          <line x1="-22" y1="22" x2="-22" y2="34" stroke="#9bb0cb" stroke-width="3"/>
          <line x1="22" y1="22" x2="22" y2="34" stroke="#9bb0cb" stroke-width="3"/>
          <line x1="-38" y1="34" x2="38" y2="34" stroke="#9bb0cb" stroke-width="4"/>
        </g>
        <!-- Callout label -->
        <g id="v6s5-badge" opacity="0">
          <rect x="44" y="54" width="490" height="72" rx="16" fill="rgba(7,22,18,0.94)" stroke="#22e58a" stroke-width="2.5"/>
          <text x="289" y="100" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="27" font-weight="800">RUTA SEGURA · +1,000 m ✓</text>
        </g>
        <g id="v6s5-ground" transform="translate(0,620)">
          <line x1="0" y1="0" x2="900" y2="0" stroke="rgba(148,179,219,0.28)" stroke-width="2"/>
          <text x="450" y="38" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="20">ESFERAS DE SEÑALIZACIÓN AÉREA · NORMA OACI / FAA</text>
        </g>
      </svg>
    </div>

    <div id="v6s5-final" class="summary-strip" style="border-color:rgba(34,229,138,0.78);font-size:27px;padding:26px;background:rgba(8,28,22,0.95);opacity:0;">
      <span style="color:var(--emerald);">✓</span>
      <span>NO PROTEGEN EL CABLE: SALVAN EL CIELO</span>
    </div>
  </div>`;

  const heli = container.querySelector("#v6s5-heli");
  const badge = container.querySelector("#v6s5-badge");
  const finalStrip = container.querySelector("#v6s5-final");
  const beacons = container.querySelector("#v6s5-beacons");

  return (t, timeline) => {
    const sc = timeline.scenes;
    const mk = timeline.markers;
    const p = easeOutCubic(norm(t, sc.s5_start, timeline.duration - 1.5));
    const hx = lerp(140, 740, p);
    const hy = lerp(420, 145, Math.pow(p, 0.85)) + Math.sin(t * 6) * 3;
    const rot = lerp(0, -10, Math.sin(p * Math.PI));
    heli.setAttribute("transform", `translate(${hx.toFixed(1)}, ${hy.toFixed(1)}) rotate(${rot.toFixed(1)})`);
    const bPulse = 0.78 + 0.22 * Math.sin(t * 7.0);
    beacons.setAttribute("opacity", bPulse.toFixed(3));
    badge.setAttribute("opacity", easeOutCubic(norm(t, mk.t_senalizacion - 0.1, mk.t_senalizacion + 0.4)).toFixed(3));
    const fP = easeOutBack(norm(t, mk.t_salvan - 0.2, mk.t_salvan + 0.35));
    finalStrip.style.opacity = norm(t, mk.t_salvan - 0.2, mk.t_salvan + 0.15).toFixed(3);
    finalStrip.style.transform = `scale(${lerp(0.94, 1.0, fP).toFixed(3)})`;
  };
}
