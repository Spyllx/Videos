import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene5(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--emerald);letter-spacing:0.16em;margin-bottom:12px;">REVELACIÓN · CORTE TRANSVERSAL</div>
      <div style="font-family:var(--font-display);font-size:56px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        NO ESTÁ CLAVADO:<br/><span style="color:#22e58a;text-shadow:0 0 26px rgba(34,229,138,0.45);">PATINA SOBRE COJINES</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:24px;border-color:rgba(34,229,138,0.52);">
      <svg viewBox="0 0 900 650" width="900" height="650">
        <!-- Upper bridge deck gliding horizontally -->
        <g id="v11s5-deck">
          <rect x="110" y="206" width="680" height="104" rx="14" fill="#1e324b" stroke="#00e5ff" stroke-width="3.5"/>
          <text x="450" y="266" text-anchor="middle" fill="#eaf6ff" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">TABLERO · 10,000 TONELADAS</text>
        </g>

        <!-- Hidden rubber drainage trough right under deck -->
        <g id="v11s5-drain">
          <path d="M 380 310 Q 450 358 520 310" fill="rgba(0,229,255,0.22)" stroke="#00e5ff" stroke-width="5"/>
          <text x="726" y="334" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="19" font-weight="800">CANAL DE DRENAJE</text>
          <line x1="622" y1="328" x2="508" y2="328" stroke="#00e5ff" stroke-width="2" stroke-dasharray="6 4"/>
        </g>

        <!-- PTFE + Steel sliding plate -->
        <rect x="250" y="346" width="400" height="22" rx="6" fill="#00e5ff" opacity="0.92"/>
        <text x="142" y="364" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">LÁMINA TEFLÓN</text>

        <!-- Elastomeric bearing pad (alternating neoprene & steel plates) -->
        <g id="v11s5-pad">
          <rect x="295" y="372" width="310" height="20" rx="4" fill="#22e58a"/>
          <rect x="295" y="396" width="310" height="12" rx="2" fill="#b7cde4"/>
          <rect x="295" y="412" width="310" height="20" rx="4" fill="#22e58a"/>
          <rect x="295" y="436" width="310" height="12" rx="2" fill="#b7cde4"/>
          <rect x="295" y="452" width="310" height="20" rx="4" fill="#22e58a"/>
          <text x="742" y="414" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="19" font-weight="900">NEOPRENO</text>
          <text x="742" y="440" text-anchor="middle" fill="#b7cde4" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">+ ACERO</text>
        </g>

        <!-- Solid stationary concrete pier -->
        <rect x="240" y="476" width="420" height="132" rx="14" fill="#182231" stroke="#4d739e" stroke-width="3"/>
        <text x="450" y="548" text-anchor="middle" fill="#a8c3e0" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">PILAR FIJO · CERO CORTE</text>

        <!-- Reveal pill badge -->
        <g id="v11s5-badge" opacity="0">
          <rect x="120" y="44" width="660" height="62" rx="16" fill="rgba(8,30,24,0.96)" stroke="#22e58a" stroke-width="3"/>
          <text x="450" y="83" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="23" font-weight="900">✓  APOYOS ELASTOMÉRICOS (ASTM D4014)</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(34,229,138,0.68);font-size:22px;">
      <span style="color:var(--emerald);">✓</span>
      <span>ESE HUECO EVITA QUE EL PUENTE SE ROMPA SOLO</span>
    </div>
  </div>`;

  const deck = container.querySelector("#v11s5-deck");
  const badge = container.querySelector("#v11s5-badge");
  const pad = container.querySelector("#v11s5-pad");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    const glide = Math.sin((t - sc.s5_start) * 1.55) * 32;
    deck.setAttribute("transform", `translate(${glide.toFixed(1)},0)`);
    pad.setAttribute("transform", `skewX(${(glide * 0.22).toFixed(2)}) translate(${(glide * -0.15).toFixed(1)},0)`);
    const bP = easeOutBack(norm(t, mk.t_elastomero - 0.3, mk.t_elastomero + 0.3));
    badge.style.opacity = norm(t, mk.t_elastomero - 0.3, mk.t_elastomero + 0.1).toFixed(3);
    badge.setAttribute("transform", `translate(450,75) scale(${lerp(0.92, 1.0, bP).toFixed(3)}) translate(-450,-75)`);
  };
}
