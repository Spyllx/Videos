import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:26px;justify-content:center;">
    <div id="v7s2-ok" class="tech-card" style="width:100%;height:340px;padding:24px;border-color:rgba(34,229,138,0.52);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--emerald);">SOLUCIÓN #1 · ESTRUCTURA FLEXIBLE</span>
        <span style="color:var(--emerald);font-weight:800;">AGUANTA ✓</span>
      </div>
      <svg viewBox="0 0 900 250" width="900" height="250">
        <line x1="160" y1="225" x2="740" y2="225" stroke="rgba(148,179,219,0.5)" stroke-width="4"/>
        <path id="v7s2-flex" d="M 410 225 Q 430 120 450 38 L 510 38 Q 490 120 470 225 Z" fill="rgba(34,229,138,0.16)" stroke="#22e58a" stroke-width="4"/>
        <text x="640" y="130" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="26" font-weight="800">“AHORA SÍ</text>
        <text x="640" y="164" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="26" font-weight="800">AGUANTA…”</text>
      </svg>
    </div>

    <div class="tech-card" style="width:100%;height:680px;padding:24px;border-color:rgba(255,59,92,0.52);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--coral);letter-spacing:0.08em;">HASTA QUE… PLANTA CUADRADA (VISTA SUPERIOR)</span>
        <span style="color:var(--amber);font-weight:800;">RESONANCIA</span>
      </div>
      <svg viewBox="0 0 900 580" width="900" height="580">
        <!-- Incoming laminar air -->
        <g stroke="#00e5ff" stroke-width="3.5" fill="none" opacity="0.65">
          <line x1="20" y1="200" x2="210" y2="200"/><line x1="20" y1="290" x2="210" y2="290"/><line x1="20" y1="380" x2="210" y2="380"/>
        </g>
        <!-- Square tower top-down -->
        <g id="v7s2-sq" transform="translate(230,200)">
          <rect width="180" height="180" rx="4" fill="rgba(18,34,58,0.95)" stroke="#ffb020" stroke-width="5"/>
          <text x="90" y="96" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">ESQUINA</text>
          <text x="90" y="124" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">90°</text>
        </g>
        <!-- Alternating vortices (Karman street) -->
        <g id="v7s2-vort"></g>
        <!-- Lateral shaking arrows -->
        <g id="v7s2-shake" opacity="0">
          <path d="M 320 130 L 320 65 M 302 85 L 320 60 L 338 85" stroke="#ff3b5c" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M 320 450 L 320 515 M 302 495 L 320 520 L 338 495" stroke="#ff3b5c" stroke-width="6" fill="none" stroke-linecap="round"/>
          <text x="480" y="540" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="25" font-weight="800">SACUDE COMO CUERDA DE GUITARRA</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,59,92,0.62);font-size:24px;">
      <span style="color:var(--coral);">⚠</span>
      <span>REMOLINOS ALTERNOS EMPUJAN DE LADO A LADO</span>
    </div>
  </div>`;

  const flex = container.querySelector("#v7s2-flex");
  const sq = container.querySelector("#v7s2-sq");
  const vort = container.querySelector("#v7s2-vort");
  const shake = container.querySelector("#v7s2-shake");

  return (t, timeline) => {
    const mk = timeline.markers;
    const bend = Math.sin(t * 2.5) * 18;
    flex.setAttribute("d", `M 410 225 Q ${(410 + bend * 0.5).toFixed(1)} 120 ${(410 + bend).toFixed(1)} 38 L ${(470 + bend).toFixed(1)} 38 Q ${(470 + bend * 0.5).toFixed(1)} 120 470 225 Z`);

    const vP = norm(t, mk.t_remolinos - 0.5, mk.t_remolinos + 0.5);
    const dy = Math.sin(t * 8.5) * 14 * vP;
    sq.setAttribute("transform", `translate(230, ${(200 + dy).toFixed(1)})`);

    let svg = "";
    for (let i = 0; i < 6; i++) {
      const phase = ((t * 140 + i * 85) % 460);
      const x = 440 + phase;
      const topRow = i % 2 === 0;
      const y = topRow ? 185 + Math.sin(t * 6 + i) * 14 : 395 + Math.sin(t * 6 + i) * 14;
      const col = topRow ? "#ff3b5c" : "#00e5ff";
      const op = (1 - phase / 460) * 0.85 * Math.max(0.15, vP);
      const r = 24 + (phase / 460) * 26;
      svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="18 10" opacity="${op.toFixed(2)}" transform="rotate(${(t * 160 * (topRow ? 1 : -1)).toFixed(0)}, ${x.toFixed(1)}, ${y.toFixed(1)})"/>`;
    }
    vort.innerHTML = svg;
    shake.setAttribute("opacity", easeOutCubic(norm(t, mk.t_sacuden - 0.3, mk.t_sacuden + 0.25)).toFixed(3));
  };
}
