import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

function buildRestoredCells(size = 8, cell = 30, ox = 112, oy = 172) {
  const out = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isLost = r >= 5 && c >= 5;
      const isParity = (r + c) % 3 === 0 && !isLost;
      const fill = isLost ? "#ff3b5c" : isParity ? "#22e58a" : "#00e5ff";
      const cls = isLost ? "rs-lost" : isParity ? "rs-parity" : "rs-data";
      out.push(
        `<rect class="${cls}" x="${ox + c * cell + 3}" y="${oy + r * cell + 3}" width="${cell - 6}" height="${cell - 6}" rx="4" fill="${fill}" opacity="${
          isLost ? "0.85" : "0.90"
        }"/>`
      );
    }
  }
  return out.join("");
}

export function mountScene4(container) {
  const grid = buildRestoredCells(8, 30, 108, 178);
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div class="tech-card" style="width:100%;height:760px;padding:24px;border-color:rgba(34,229,138,0.65);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--emerald);letter-spacing:0.1em;">CORRECCIÓN REED-SOLOMON</span>
        <span style="color:var(--cyan);font-weight:800;">NIVEL H: 30%</span>
      </div>
      <svg viewBox="0 0 900 660" width="900" height="660">
        <!-- Left: Data + Parity Grid -->
        <rect x="86" y="156" width="284" height="284" rx="18" fill="#0d1b30" stroke="#00e5ff" stroke-width="4"/>
        ${grid}

        <!-- Legend pills under grid -->
        <rect x="86" y="460" width="136" height="40" rx="10" fill="rgba(0,229,255,0.16)" stroke="#00e5ff" stroke-width="2"/>
        <text x="154" y="487" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="16" font-weight="800">70% DATOS</text>
        <rect x="234" y="460" width="136" height="40" rx="10" fill="rgba(34,229,138,0.16)" stroke="#22e58a" stroke-width="2"/>
        <text x="302" y="487" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="16" font-weight="800">30% RESP.</text>

        <!-- Math arrow from parity equations to reconstruction -->
        <path d="M 388 298 L 494 298 L 474 278 M 494 298 L 474 318" fill="none" stroke="#22e58a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="441" y="268" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="19" font-weight="900">f(x)</text>

        <!-- Right: Mathematical recovery engine -->
        <rect x="514" y="156" width="300" height="284" rx="22" fill="rgba(8,28,22,0.95)" stroke="#22e58a" stroke-width="4"/>
        <text x="664" y="220" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">DESPEJA ECUACIÓN</text>
        <text x="664" y="276" text-anchor="middle" fill="#e8f6ff" font-family="JetBrains Mono, monospace" font-size="28" font-weight="800">a + b + c = S</text>
        <text x="664" y="328" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="24" font-weight="800">b = S − a − c</text>
        <rect id="v10s4-chip" x="554" y="362" width="220" height="52" rx="14" fill="#22e58a" opacity="0.22" stroke="#22e58a" stroke-width="2.5"/>
        <text x="664" y="396" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="21" font-weight="900">100% RECUPERADO</text>

        <!-- Header note -->
        <rect x="115" y="54" width="670" height="62" rx="16" fill="rgba(7,26,38,0.96)" stroke="#00e5ff" stroke-width="3"/>
        <text x="450" y="94" text-anchor="middle" fill="#e8f9ff" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">RESPALDO MATEMÁTICO OCULTO EN LA REJILLA</text>

        <!-- Bottom verdict inside card -->
        <rect x="108" y="558" width="684" height="66" rx="16" fill="rgba(8,28,22,0.97)" stroke="#22e58a" stroke-width="3"/>
        <text x="450" y="600" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">HASTA UN 30% ROTO = CERO ERRORES</text>
      </svg>
    </div>

    <div id="v10s4-final" class="summary-strip" style="border-color:rgba(34,229,138,0.85);font-size:25px;padding:24px;background:rgba(8,28,22,0.96);opacity:0;">
      <span style="color:var(--emerald);">✓</span>
      <span>MATEMÁTICAS PURAS RECONSTRUYENDO CADA LETRA</span>
    </div>
  </div>`;

  const lostCells = Array.from(container.querySelectorAll(".rs-lost"));
  const finalStrip = container.querySelector("#v10s4-final");

  return (t, timeline) => {
    const mk = timeline.markers;
    const fixP = easeOutCubic(norm(t, mk.t_treinta - 0.1, mk.t_reconstruye + 0.35));
    lostCells.forEach((el) => {
      el.setAttribute("fill", fixP > 0.55 ? "#22e58a" : "#ff3b5c");
      el.style.opacity = lerp(0.85, 1.0, fixP).toFixed(3);
    });

    const fP = easeOutBack(norm(t, mk.t_reconstruye - 0.35, mk.t_reconstruye + 0.25));
    finalStrip.style.opacity = norm(t, mk.t_reconstruye - 0.35, mk.t_reconstruye).toFixed(3);
    finalStrip.style.transform = `scale(${lerp(0.93, 1.0, fP).toFixed(3)})`;
  };
}
