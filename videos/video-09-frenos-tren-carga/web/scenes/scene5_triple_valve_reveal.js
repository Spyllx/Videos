import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene5(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div class="tech-card" style="width:100%;height:780px;padding:24px;border-color:rgba(34,229,138,0.65);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--emerald);letter-spacing:0.1em;">SOLUCIÓN: FRENO WESTINGHOUSE</span>
        <span style="color:var(--cyan);font-weight:800;">A PRUEBA DE FALLOS</span>
      </div>
      <svg viewBox="0 0 900 680" width="900" height="680">
        <!-- Empty main line (0 bar) -->
        <rect x="40" y="72" width="820" height="44" rx="12" fill="#182233" stroke="#ff3b5c" stroke-width="3"/>
        <text x="450" y="102" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="20" font-weight="900">TUBERÍA PRINCIPAL: 0 BAR (ROTA)</text>

        <!-- Drop arrow to triple valve -->
        <line x1="250" y1="116" x2="250" y2="232" stroke="#ff3b5c" stroke-width="5" stroke-dasharray="8 8"/>

        <!-- Connecting pipes behind tanks/valve -->
        <line x1="250" y1="306" x2="250" y2="395" stroke="#22e58a" stroke-width="18"/>
        <line x1="340" y1="274" x2="540" y2="274" stroke="#22e58a" stroke-width="16"/>
        <line x1="250" y1="274" x2="430" y2="274" stroke="#00e5ff" stroke-width="0"/>
        <line x1="320" y1="395" x2="495" y2="395" stroke="#22e58a" stroke-width="16"/>

        <!-- Auxiliary secret air tank under each car -->
        <g id="v9s5-tank">
          <rect x="92" y="388" width="248" height="122" rx="46" fill="#0d2e28" stroke="#22e58a" stroke-width="5"/>
          <text x="216" y="440" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="21" font-weight="900">TANQUE LOCAL</text>
          <text x="216" y="472" text-anchor="middle" fill="#b8ffe0" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">AIRE GUARDADO</text>
        </g>

        <!-- Triple valve centerpiece -->
        <g id="v9s5-valve" transform="translate(250, 274)">
          <rect x="-102" y="-44" width="204" height="88" rx="16" fill="#13263d" stroke="#00e5ff" stroke-width="5"/>
          <text x="0" y="-4" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="19" font-weight="900">VÁLVULA</text>
          <text x="0" y="24" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-size="21" font-weight="900">TRIPLE</text>
        </g>

        <!-- Brake cylinder slamming shoe onto steel wheel -->
        <rect x="442" y="352" width="128" height="86" rx="12" fill="#0d2e28" stroke="#22e58a" stroke-width="4"/>
        <text x="506" y="402" text-anchor="middle" fill="#e6fff4" font-family="JetBrains Mono, monospace" font-size="18" font-weight="900">CILINDRO</text>

        <!-- Piston + clamped brake shoe -->
        <rect id="v9s5-rod" x="570" y="384" width="60" height="22" rx="4" fill="#22e58a"/>
        <g id="v9s5-shoe" transform="translate(0, 0)">
          <path d="M 606 322 Q 586 395 606 468 L 634 462 Q 618 395 634 328 Z" fill="#ff3b5c" stroke="#ffe1e6" stroke-width="2.5"/>
        </g>

        <!-- Steel wheel (stopped / locked!) -->
        <g id="v9s5-wheel" transform="translate(725, 395)">
          <circle r="102" fill="#182436" stroke="#22e58a" stroke-width="9"/>
          <circle r="26" fill="#324660" stroke="#00e5ff" stroke-width="3.5"/>
          <line x1="-84" y1="0" x2="84" y2="0" stroke="#4f749c" stroke-width="6"/>
          <line x1="0" y1="-84" x2="0" y2="84" stroke="#4f749c" stroke-width="6"/>
        </g>

        <!-- Locked badge -->
        <rect x="630" y="514" width="190" height="44" rx="12" fill="rgba(42,12,22,0.95)" stroke="#ff3b5c" stroke-width="2.5"/>
        <text x="725" y="544" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="19" font-weight="900">¡BLOQUEADA!</text>

        <!-- Air flow pulses -->
        <g id="v9s5-pulse">
          <circle cx="250" cy="350" r="9" fill="#22e58a"/>
          <circle cx="385" cy="395" r="9" fill="#22e58a"/>
        </g>

        <!-- Bottom verdict -->
        <rect x="92" y="588" width="716" height="66" rx="16" fill="rgba(8,28,22,0.97)" stroke="#22e58a" stroke-width="3"/>
        <text x="450" y="630" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">CADA VAGÓN SE FRENA SOLO · 0 ELECTRICIDAD</text>
      </svg>
    </div>

    <div id="v9s5-final" class="summary-strip" style="border-color:rgba(34,229,138,0.85);font-size:25px;padding:24px;background:rgba(8,28,22,0.96);opacity:0;">
      <span style="color:var(--emerald);">✓</span>
      <span>EL AIRE NO FRENA EL TREN: SOLO LO DEJA RODAR</span>
    </div>
  </div>`;

  const shoe = container.querySelector("#v9s5-shoe");
  const rod = container.querySelector("#v9s5-rod");
  const pulse = container.querySelector("#v9s5-pulse");
  const finalStrip = container.querySelector("#v9s5-final");

  return (t, timeline) => {
    const mk = timeline.markers;
    const clampP = easeOutBack(norm(t, mk.t_valvula - 0.15, mk.t_bloquea + 0.35));
    const sx = lerp(-18, 8, clampP);
    shoe.setAttribute("transform", `translate(${sx.toFixed(1)}, 0)`);
    rod.setAttribute("width", (54 + sx).toFixed(1));

    const pOp = 0.55 + 0.45 * Math.sin(t * 10);
    pulse.style.opacity = pOp.toFixed(3);

    const fP = easeOutBack(norm(t, mk.t_rodar - 0.45, mk.t_rodar + 0.25));
    finalStrip.style.opacity = norm(t, mk.t_rodar - 0.45, mk.t_rodar - 0.05).toFixed(3);
    finalStrip.style.transform = `scale(${lerp(0.93, 1.0, fP).toFixed(3)})`;
  };
}
