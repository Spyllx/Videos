import { easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene4(container) {
  const drops = [];
  for (let i = 0; i < 6; i++) {
    drops.push(`<circle class="salt-drop" cx="${372 + i * 31}" cy="240" r="9" fill="#00e5ff" opacity="0.88"/>`);
  }

  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--coral);letter-spacing:0.16em;margin-bottom:12px;">ESCALADA 02 · LA ÚLTIMA PUERTA</div>
      <div style="font-family:var(--font-display);font-size:56px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        INVIERNO + SAL:<br/><span style="color:#ff3b5c;">¿NO ARRANCA LOS PILARES?</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(255,59,92,0.48);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Cold weather banner -->
        <rect x="70" y="42" width="760" height="60" rx="14" fill="rgba(12,26,44,0.94)" stroke="#00e5ff" stroke-width="2.5"/>
        <text x="450" y="80" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">❄  −15 °C · LA JUNTA SE ABRE · LLUVIA + SAL</text>

        <!-- Retracted bridge decks -->
        <rect id="v11s4-dl" x="50" y="185" width="310" height="72" rx="8" fill="#1e2f47" stroke="#6c92ba" stroke-width="3"/>
        <rect id="v11s4-dr" x="540" y="185" width="310" height="72" rx="8" fill="#1e2f47" stroke="#6c92ba" stroke-width="3"/>

        <!-- Concrete pier directly underneath -->
        <rect x="330" y="370" width="240" height="230" rx="14" fill="#202a38" stroke="#ff7b4a" stroke-width="3"/>
        <rect x="360" y="395" width="180" height="26" rx="6" fill="rgba(255,59,92,0.28)" stroke="#ff3b5c" stroke-width="2"/>
        <text x="450" y="415" text-anchor="middle" fill="#ff94a8" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">CORROSIÓN ACTIVA</text>
        <text x="450" y="510" text-anchor="middle" fill="#c7d7eb" font-family="JetBrains Mono, monospace" font-size="26" font-weight="900">PILAR</text>

        <!-- Falling salty droplets -->
        <g id="v11s4-drops" opacity="0.78">${drops.join("")}</g>

        <!-- Lateral stress shear arrows on pier top -->
        <g id="v11s4-shear" opacity="0">
          <line x1="120" y1="322" x2="298" y2="322" stroke="#ffb020" stroke-width="6" stroke-linecap="round"/>
          <polygon points="314,322 284,307 284,337" fill="#ffb020"/>
          <line x1="780" y1="322" x2="602" y2="322" stroke="#ffb020" stroke-width="6" stroke-linecap="round"/>
          <polygon points="586,322 616,307 616,337" fill="#ffb020"/>
          <rect x="336" y="300" width="228" height="44" rx="12" fill="rgba(12,19,34,0.95)" stroke="#ffb020" stroke-width="2"/>
          <text x="450" y="329" text-anchor="middle" fill="#ffe1a6" font-family="JetBrains Mono, monospace" font-size="20" font-weight="900">← EMPUJE →</text>
        </g>

        <!-- Question card -->
        <g id="v11s4-q" opacity="0">
          <rect x="130" y="538" width="640" height="62" rx="16" fill="rgba(44,18,12,0.96)" stroke="#ffb020" stroke-width="3"/>
          <text x="450" y="577" text-anchor="middle" fill="#ffd885" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">?  ¿CÓMO NO ARRANCA LAS COLUMNAS?</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,59,92,0.62);font-size:22px;">
      <span style="color:var(--coral);">!</span>
      <span>SI EL TABLERO SIEMPRE SE MUEVE, ALGO DEBE CEDER</span>
    </div>
  </div>`;

  const dropEls = Array.from(container.querySelectorAll(".salt-drop"));
  const shear = container.querySelector("#v11s4-shear");
  const qBadge = container.querySelector("#v11s4-q");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    dropEls.forEach((el, idx) => {
      const cy = 225 + (((t - sc.s4_start) * 140 + idx * 38) % 150);
      el.setAttribute("cy", cy.toFixed(1));
    });
    shear.style.opacity = norm(t, mk.t_oxidar - 0.1, mk.t_oxidar + 0.5).toFixed(3);
    qBadge.style.opacity = norm(t, mk.t_arranca - 0.3, mk.t_arranca + 0.25).toFixed(3);
  };
}
