import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene1(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:28px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:800px;padding:24px;border-color:rgba(0,229,255,0.52);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--cyan);letter-spacing:0.1em;">HIERRO FUNDIDO · PLANO BASE</span>
        <span style="color:var(--amber);font-weight:800;">● MASA: 55 kg</span>
      </div>
      <svg viewBox="0 0 900 700" width="900" height="700">
        <!-- Concentric blueprint rings -->
        <g transform="translate(450,350)">
          <circle id="v8s1-pulse" r="240" fill="none" stroke="var(--cyan)" stroke-width="3" opacity="0.45"/>
          <circle r="228" fill="rgba(16,28,48,0.92)" stroke="#00e5ff" stroke-width="6"/>
          <circle r="196" fill="none" stroke="rgba(0,229,255,0.45)" stroke-width="3" stroke-dasharray="14 10"/>
          <circle r="142" fill="none" stroke="rgba(148,179,219,0.55)" stroke-width="3"/>
          <circle r="76" fill="rgba(0,229,255,0.08)" stroke="#00e5ff" stroke-width="3.5"/>
          <!-- Grip pattern -->
          <g id="v8s1-ring" stroke="rgba(205,221,240,0.45)" stroke-width="5">
            ${Array.from({ length: 16 }, (_, i) => {
              const a = (i * 22.5 * Math.PI) / 180;
              return `<line x1="${(Math.cos(a) * 155).toFixed(1)}" y1="${(Math.sin(a) * 155).toFixed(1)}" x2="${(Math.cos(a) * 184).toFixed(1)}" y2="${(Math.sin(a) * 184).toFixed(1)}"/>`;
            }).join("")}
          </g>
          <!-- Center label -->
          <text x="0" y="-6" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono, monospace" font-size="38" font-weight="900">55 kg</text>
          <text x="0" y="28" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">EN 124</text>
          <!-- Dimension arrow -->
          <line x1="-228" y1="278" x2="228" y2="278" stroke="#00e5ff" stroke-width="3.5"/>
          <line x1="-228" y1="262" x2="-228" y2="294" stroke="#00e5ff" stroke-width="3.5"/>
          <line x1="228" y1="262" x2="228" y2="294" stroke="#00e5ff" stroke-width="3.5"/>
          <rect x="-130" y="254" width="260" height="48" rx="12" fill="rgba(7,14,28,0.96)" stroke="#00e5ff" stroke-width="2"/>
          <text x="0" y="286" text-anchor="middle" fill="#e8f4ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="800">FORMA: CIRCULAR</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(0,229,255,0.65);font-size:25px;padding:24px;">
      <span style="color:var(--cyan);">●</span>
      <span>CASI TODAS EN EL MUNDO SON REDONDAS</span>
    </div>
  </div>`;

  const pulse = container.querySelector("#v8s1-pulse");
  const ring = container.querySelector("#v8s1-ring");

  return (t) => {
    const pr = 228 + ((t * 54) % 72);
    pulse.setAttribute("r", pr.toFixed(1));
    pulse.setAttribute("opacity", (1 - (pr - 228) / 72).toFixed(3));
    ring.setAttribute("transform", `rotate(${(t * 8).toFixed(1)})`);
  };
}
