import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene1(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:26px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:840px;padding:24px;border-color:rgba(255,59,92,0.52);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--cyan);letter-spacing:0.1em;">PROTOTIPO #1 · ACERO RÍGIDO</span>
        <span style="color:var(--coral);font-weight:800;">● HURACÁN 220 km/h</span>
      </div>
      <svg viewBox="0 0 900 740" width="900" height="740">
        <!-- Height ruler -->
        <g stroke="rgba(0,229,255,0.3)" stroke-width="2">
          <line x1="160" y1="90" x2="160" y2="680"/>
          <line x1="145" y1="90" x2="175" y2="90"/>
          <line x1="145" y1="385" x2="175" y2="385"/>
          <line x1="145" y1="680" x2="175" y2="680"/>
        </g>
        <text x="130" y="98" text-anchor="end" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="700">500 m</text>
        <text x="130" y="393" text-anchor="end" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="20">250 m</text>
        <text x="130" y="688" text-anchor="end" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="20">0 m</text>

        <!-- Ground -->
        <line x1="110" y1="680" x2="820" y2="680" stroke="rgba(148,179,219,0.5)" stroke-width="4"/>

        <!-- Wind arrows -->
        <g id="v7s1-wind" stroke="#ff3b5c" stroke-width="6" fill="none" stroke-linecap="round">
          <path d="M 190 190 L 340 190 M 320 172 L 345 190 L 320 208"/>
          <path d="M 170 295 L 340 295 M 320 277 L 345 295 L 320 313"/>
          <path d="M 200 400 L 340 400 M 320 382 L 345 400 L 320 418"/>
        </g>

        <!-- Bottom fixed half -->
        <g id="v7s1-bot">
          <rect x="370" y="420" width="190" height="260" fill="rgba(18,34,58,0.92)" stroke="#00e5ff" stroke-width="3.5"/>
          <g stroke="rgba(0,229,255,0.22)" stroke-width="2">
            <line x1="418" y1="420" x2="418" y2="680"/><line x1="465" y1="420" x2="465" y2="680"/><line x1="512" y1="420" x2="512" y2="680"/>
            <line x1="370" y1="485" x2="560" y2="485"/><line x1="370" y1="550" x2="560" y2="550"/><line x1="370" y1="615" x2="560" y2="615"/>
          </g>
        </g>

        <!-- Upper half that snaps -->
        <g id="v7s1-top" transform="rotate(0, 560, 420)">
          <rect x="370" y="130" width="190" height="290" fill="rgba(18,34,58,0.92)" stroke="#00e5ff" stroke-width="3.5"/>
          <line x1="465" y1="70" x2="465" y2="130" stroke="#00e5ff" stroke-width="6"/>
          <g stroke="rgba(0,229,255,0.22)" stroke-width="2">
            <line x1="418" y1="130" x2="418" y2="420"/><line x1="465" y1="130" x2="465" y2="420"/><line x1="512" y1="130" x2="512" y2="420"/>
            <line x1="370" y1="195" x2="560" y2="195"/><line x1="370" y1="260" x2="560" y2="260"/><line x1="370" y1="325" x2="560" y2="325"/><line x1="370" y1="390" x2="560" y2="390"/>
          </g>
        </g>

        <!-- Crack line -->
        <path id="v7s1-crack" d="M 366 418 L 415 436 L 456 404 L 502 432 L 564 416" fill="none" stroke="#ff3b5c" stroke-width="9" stroke-linejoin="round" opacity="0"/>

        <!-- Failure stamp -->
        <g id="v7s1-stamp" transform="translate(690,260)" opacity="0">
          <rect x="-125" y="-44" width="250" height="88" rx="16" fill="rgba(40,10,18,0.94)" stroke="#ff3b5c" stroke-width="3.5"/>
          <text x="0" y="-4" text-anchor="middle" fill="#ff6b81" font-family="JetBrains Mono, monospace" font-size="25" font-weight="800">FRACTURA</text>
          <text x="0" y="28" text-anchor="middle" fill="#ffb0b9" font-family="JetBrains Mono, monospace" font-size="21" font-weight="700">RÍGIDO 100% ✗</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,59,92,0.68);font-size:26px;">
      <span style="color:var(--coral);">✗</span>
      <span>SI ES DEMASIADO RÍGIDO, SE PARTE EN DOS</span>
    </div>
  </div>`;

  const wind = container.querySelector("#v7s1-wind");
  const top = container.querySelector("#v7s1-top");
  const crack = container.querySelector("#v7s1-crack");
  const stamp = container.querySelector("#v7s1-stamp");

  return (t, timeline) => {
    const mk = timeline.markers;
    wind.setAttribute("transform", `translate(${Math.sin(t * 9) * 14}, 0)`);
    const snap = easeOutCubic(norm(t, mk.t_parte - 0.15, mk.t_parte + 0.85));
    const vib = Math.sin(t * 28) * 1.6 * norm(t, mk.t_huracan, mk.t_parte);
    top.setAttribute("transform", `rotate(${(snap * 18 + vib).toFixed(2)}, 560, 420)`);
    crack.setAttribute("opacity", norm(t, mk.t_huracan + 0.2, mk.t_parte + 0.1).toFixed(3));
    const st = easeOutBack(norm(t, mk.t_parte + 0.1, mk.t_parte + 0.55));
    stamp.setAttribute("opacity", norm(t, mk.t_parte + 0.1, mk.t_parte + 0.4).toFixed(3));
    stamp.setAttribute("transform", `translate(715, 250) scale(${lerp(0.5, 1, st).toFixed(3)}) rotate(-5)`);
  };
}
