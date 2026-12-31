import { clamp, lerp, norm, easeOutCubic } from "./utils.js";

function hexMeshMarkup(x0, y0, cols, rows, r) {
  const dx = r * 1.75;
  const dy = r * 1.52;
  const parts = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = x0 + col * dx + (row % 2 ? dx * 0.5 : 0);
      const cy = y0 + row * dy;
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="#070b14" stroke="rgba(0,229,255,0.22)" stroke-width="1.4"/>`);
    }
  }
  return parts.join("");
}

export function mountScene1(container) {
  const holes = hexMeshMarkup(132, 178, 22, 23, 18.5);
  container.innerHTML = `
  <div class="scene-canvas">
    <svg viewBox="0 0 952 1302" width="952" height="1302" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="s1-warm" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stop-color="#ffb703" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#ff5a36" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#070b14" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="s1-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1b263b"/>
          <stop offset="100%" stop-color="#0c1322"/>
        </linearGradient>
      </defs>

      <!-- Main microwave door cutaway card -->
      <rect x="46" y="76" width="860" height="820" rx="34" fill="url(#s1-frame)" stroke="rgba(0,229,255,0.45)" stroke-width="2.5"/>
      <rect x="86" y="116" width="780" height="740" rx="22" fill="#0d1526" stroke="rgba(148,179,219,0.24)" stroke-width="2"/>

      <!-- Warm interior glow behind mesh -->
      <rect x="112" y="142" width="728" height="688" rx="18" fill="url(#s1-warm)"/>
      <!-- Subtle glowing turntable dish silhouette inside -->
      <g id="s1-food-glow" opacity="0.72">
        <ellipse cx="476" cy="596" rx="210" ry="42" fill="rgba(255,183,3,0.16)" stroke="rgba(255,183,3,0.42)" stroke-width="2"/>
        <path d="M350 584 Q360 470 476 470 Q592 470 602 584 Z" fill="rgba(255,183,3,0.20)" stroke="rgba(255,183,3,0.48)" stroke-width="2.5"/>
        <path d="M430 432 Q415 395 435 360" fill="none" stroke="rgba(255,220,140,0.45)" stroke-width="4" stroke-linecap="round"/>
        <path d="M482 422 Q498 380 476 342" fill="none" stroke="rgba(255,220,140,0.45)" stroke-width="4" stroke-linecap="round"/>
        <path d="M532 436 Q518 398 538 368" fill="none" stroke="rgba(255,220,140,0.38)" stroke-width="4" stroke-linecap="round"/>
      </g>

      <!-- Perforated metal screen plate -->
      <rect x="112" y="142" width="728" height="688" rx="18" fill="rgba(16,24,40,0.54)" stroke="rgba(0,229,255,0.28)" stroke-width="1.5"/>
      <g id="s1-mesh">${holes}</g>

      <!-- Glass sheen diagonal -->
      <polygon points="112,142 360,142 112,480" fill="rgba(255,255,255,0.045)"/>

      <!-- Animated cyan reticle zooming onto the holes -->
      <g id="s1-reticle" transform="translate(476, 486)">
        <circle r="118" fill="none" stroke="#00e5ff" stroke-width="3" stroke-dasharray="14 10" opacity="0.92"/>
        <circle r="86" fill="rgba(0,229,255,0.06)" stroke="#00e5ff" stroke-width="2.5"/>
        <line x1="-148" y1="0" x2="-104" y2="0" stroke="#00e5ff" stroke-width="3"/>
        <line x1="104" y1="0" x2="148" y2="0" stroke="#00e5ff" stroke-width="3"/>
        <line x1="0" y1="-148" x2="0" y2="-104" stroke="#00e5ff" stroke-width="3"/>
        <line x1="0" y1="104" x2="0" y2="148" stroke="#00e5ff" stroke-width="3"/>
        <!-- Corner readout pill -->
        <rect x="96" y="-142" width="212" height="48" rx="24" fill="rgba(9,16,30,0.95)" stroke="#00e5ff" stroke-width="2"/>
        <text x="202" y="-110" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">Ø ≈ 1 MM</text>
      </g>

      <!-- Bottom blueprint headline banner -->
      <rect x="76" y="948" width="800" height="122" rx="26" fill="rgba(11,20,36,0.94)" stroke="rgba(0,229,255,0.52)" stroke-width="2"/>
      <text x="476" y="1000" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">¿POR QUÉ TIENE MILES DE</text>
      <text x="476" y="1046" text-anchor="middle" fill="#00e5ff" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">HUECOS EN EL VIDRIO?</text>
    </svg>
  </div>`;

  const elReticle = container.querySelector("#s1-reticle");
  const elGlow = container.querySelector("#s1-food-glow");

  return (t) => {
    const pulse = 1.0 + 0.045 * Math.sin(t * 3.8);
    const drift = Math.sin(t * 1.4) * 18.0;
    const p = easeOutCubic(norm(t, 0.0, 0.8));
    const scale = lerp(1.06, pulse, p);
    elReticle.setAttribute("transform", `translate(${(476 + drift).toFixed(1)}, 486) scale(${scale.toFixed(3)})`);
    elGlow.setAttribute("opacity", clamp(0.66 + 0.16 * Math.sin(t * 2.9)).toFixed(3));
  };
}
