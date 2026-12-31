import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene1(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;">
    <div style="width:100%;height:780px;position:relative;" class="tech-card">
      <div style="position:absolute;top:24px;left:28px;font-family:var(--font-mono);font-size:19px;color:var(--cyan);letter-spacing:0.12em;">LÍNEA 230 kV // VISTA LATERAL</div>
      <div style="position:absolute;top:24px;right:28px;font-family:var(--font-mono);font-size:19px;color:#ff7a1a;letter-spacing:0.1em;">● ALTURA: 32 m</div>
      <svg id="v6s1-svg" viewBox="0 0 952 780" width="952" height="780" style="display:block;">
        <defs>
          <radialGradient id="v6-orange-glow" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#ffb26b"/>
            <stop offset="42%" stop-color="#ff6a00"/>
            <stop offset="100%" stop-color="#b83700"/>
          </radialGradient>
          <filter id="v6-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="10" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <!-- Distant towers -->
        <g stroke="rgba(0,229,255,0.28)" stroke-width="2.5" fill="none">
          <path d="M 80 720 L 118 220 L 156 720 M 65 300 L 171 300 M 78 390 L 158 390 M 90 480 L 146 480 M 102 580 L 134 580"/>
          <path d="M 796 720 L 834 220 L 872 720 M 781 300 L 887 300 M 794 390 L 874 390 M 806 480 L 862 480 M 818 580 L 850 580"/>
          <line x1="0" y1="720" x2="952" y2="720" stroke="rgba(148,179,219,0.25)"/>
        </g>
        <!-- Highway hint -->
        <path d="M 0 680 L 952 680 L 952 720 L 0 720 Z" fill="rgba(148,179,219,0.06)"/>
        <line x1="0" y1="700" x2="952" y2="700" stroke="rgba(255,255,255,0.18)" stroke-width="3" stroke-dasharray="28 24"/>
        <!-- Catenary cables -->
        <path d="M 68 300 Q 476 475 884 300" fill="none" stroke="#9bb0cb" stroke-width="5"/>
        <path d="M 80 390 Q 476 585 872 390" fill="none" stroke="rgba(155,176,203,0.48)" stroke-width="3.5"/>
        <path d="M 118 220 Q 476 345 834 220" fill="none" stroke="rgba(0,229,255,0.55)" stroke-width="4" id="v6s1-topcable"/>
        <!-- Marker spheres along top cable -->
        <g id="v6s1-sphere-left" transform="translate(278,286)">
          <circle r="32" fill="url(#v6-orange-glow)" opacity="0.88"/>
        </g>
        <g id="v6s1-sphere-right" transform="translate(674,286)">
          <circle r="32" fill="url(#v6-orange-glow)" opacity="0.88"/>
        </g>
        <!-- Hero center sphere -->
        <g id="v6s1-hero" transform="translate(476,282)">
          <circle id="v6s1-pulse" r="102" fill="none" stroke="#ff7a1a" stroke-width="3" opacity="0.5"/>
          <circle r="86" fill="url(#v6-orange-glow)" filter="url(#v6-glow)"/>
          <ellipse cx="0" cy="0" rx="86" ry="20" fill="none" stroke="rgba(255,235,210,0.42)" stroke-width="2.5"/>
          <path d="M -86 0 L 86 0" stroke="rgba(0,0,0,0.38)" stroke-width="7"/>
          <rect x="-24" y="-12" width="48" height="24" rx="6" fill="#0d1626" stroke="#00e5ff" stroke-width="2.5"/>
          <circle cx="-12" cy="0" r="3.5" fill="#00e5ff"/><circle cx="12" cy="0" r="3.5" fill="#00e5ff"/>
          <!-- Targeting reticle -->
          <g id="v6s1-reticle" stroke="#ff3b5c" stroke-width="4" fill="none">
            <path d="M -128 -90 L -128 -124 L -94 -124"/>
            <path d="M 94 -124 L 128 -124 L 128 -90"/>
            <path d="M 128 90 L 128 124 L 94 124"/>
            <path d="M -94 124 L -128 124 L -128 90"/>
          </g>
        </g>
        <!-- Altitude callout -->
        <g id="v6s1-callout">
          <line x1="476" y1="420" x2="476" y2="670" stroke="rgba(0,229,255,0.48)" stroke-width="2" stroke-dasharray="8 8"/>
          <rect x="336" y="545" width="280" height="58" rx="14" fill="rgba(7,14,28,0.94)" stroke="#00e5ff" stroke-width="2"/>
          <text x="476" y="582" text-anchor="middle" fill="#e8f4ff" font-family="JetBrains Mono, monospace" font-size="25" font-weight="700">Ø 60 cm · 7 kg</text>
        </g>
      </svg>
    </div>
    <div id="v6s1-strip" class="summary-strip" style="width:100%;border-color:rgba(255,122,26,0.72);font-size:26px;padding:24px;">
      <span style="color:#ff7a1a;">●</span>
      <span>¿POR QUÉ ESTÁN COLGADAS EN EL AIRE?</span>
    </div>
  </div>`;

  const hero = container.querySelector("#v6s1-hero");
  const pulse = container.querySelector("#v6s1-pulse");
  const reticle = container.querySelector("#v6s1-reticle");
  const callout = container.querySelector("#v6s1-callout");
  const strip = container.querySelector("#v6s1-strip");

  return (t, timeline) => {
    const enter = easeOutBack(norm(t, 0.0, 0.85));
    const sway = Math.sin(t * 2.1) * 5;
    hero.setAttribute("transform", `translate(476, ${(282 + sway).toFixed(1)}) scale(${lerp(0.75, 1.0, enter).toFixed(3)})`);
    const pr = 92 + ((t * 48) % 68);
    pulse.setAttribute("r", pr.toFixed(1));
    pulse.setAttribute("opacity", (1 - (pr - 92) / 68).toFixed(3));
    const rScale = 1 + Math.sin(t * 5.2) * 0.04;
    reticle.setAttribute("transform", `scale(${rScale.toFixed(3)})`);
    const cAlpha = easeOutCubic(norm(t, timeline.markers.t_bolas - 0.1, timeline.markers.t_bolas + 0.45));
    callout.setAttribute("opacity", cAlpha.toFixed(3));
    strip.style.opacity = easeOutCubic(norm(t, 0.3, 0.9)).toFixed(3);
  };
}
