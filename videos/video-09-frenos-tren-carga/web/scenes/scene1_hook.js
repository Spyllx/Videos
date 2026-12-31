import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene1(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:28px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--cyan);letter-spacing:0.16em;margin-bottom:14px;">ACOPLE ENTRE VAGONES · 80 KM/H</div>
      <div style="font-family:var(--font-display);font-size:66px;font-weight:900;line-height:1.05;color:#f4f9ff;">
        ¿SE ROMPE LA MANGUERA<br/><span style="color:#ff3b5c;text-shadow:0 0 28px rgba(255,59,92,0.5);">Y QUÉ PASA?</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:20px;border-color:rgba(255,59,92,0.48);">
      <svg viewBox="0 0 900 660" width="900" height="660">
        <!-- Rail track -->
        <line x1="30" y1="530" x2="870" y2="530" stroke="#7c96b8" stroke-width="10"/>
        <line x1="30" y1="542" x2="870" y2="542" stroke="#364a66" stroke-width="6"/>
        <g id="v9s1-ties">
          <rect x="60" y="544" width="38" height="16" fill="#233247"/>
          <rect x="180" y="544" width="38" height="16" fill="#233247"/>
          <rect x="300" y="544" width="38" height="16" fill="#233247"/>
          <rect x="420" y="544" width="38" height="16" fill="#233247"/>
          <rect x="540" y="544" width="38" height="16" fill="#233247"/>
          <rect x="660" y="544" width="38" height="16" fill="#233247"/>
          <rect x="780" y="544" width="38" height="16" fill="#233247"/>
        </g>

        <!-- Left railcar frame + wheel -->
        <rect x="40" y="185" width="310" height="165" rx="14" fill="#132036" stroke="#4f749c" stroke-width="4"/>
        <text x="195" y="255" text-anchor="middle" fill="#b8d0eb" font-family="JetBrains Mono, monospace" font-size="24" font-weight="800">VAGÓN 1</text>
        <text x="195" y="292" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="20">80 KM/H →</text>
        <g id="v9s1-wheel-l" transform="translate(210, 445)">
          <circle r="82" fill="#182436" stroke="#9bb0cb" stroke-width="8"/>
          <circle r="22" fill="#324660" stroke="#00e5ff" stroke-width="3"/>
          <line x1="-68" y1="0" x2="68" y2="0" stroke="#4f749c" stroke-width="5"/>
          <line x1="0" y1="-68" x2="0" y2="68" stroke="#4f749c" stroke-width="5"/>
        </g>

        <!-- Right railcar frame + wheel -->
        <rect x="550" y="185" width="310" height="165" rx="14" fill="#132036" stroke="#4f749c" stroke-width="4"/>
        <text x="705" y="255" text-anchor="middle" fill="#b8d0eb" font-family="JetBrains Mono, monospace" font-size="24" font-weight="800">VAGÓN 2</text>
        <text x="705" y="292" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="20">10,000 TON</text>
        <g id="v9s1-wheel-r" transform="translate(690, 445)">
          <circle r="82" fill="#182436" stroke="#9bb0cb" stroke-width="8"/>
          <circle r="22" fill="#324660" stroke="#00e5ff" stroke-width="3"/>
          <line x1="-68" y1="0" x2="68" y2="0" stroke="#4f749c" stroke-width="5"/>
          <line x1="0" y1="-68" x2="0" y2="68" stroke="#4f749c" stroke-width="5"/>
        </g>

        <!-- Mechanical coupler (shadowed) -->
        <rect x="350" y="268" width="200" height="24" rx="6" fill="#2b3d54" stroke="#6482a6" stroke-width="2.5"/>

        <!-- Snapped air brake hoses -->
        <g id="v9s1-hose-l">
          <path d="M 330 330 C 365 375, 392 405, 424 398" fill="none" stroke="#ff3b5c" stroke-width="18" stroke-linecap="round"/>
          <rect x="415" y="384" width="18" height="28" rx="4" fill="#c7d6e8"/>
        </g>
        <g id="v9s1-hose-r">
          <path d="M 570 330 C 535 375, 508 405, 476 398" fill="none" stroke="#ff3b5c" stroke-width="18" stroke-linecap="round"/>
          <rect x="467" y="384" width="18" height="28" rx="4" fill="#c7d6e8"/>
        </g>

        <!-- Bursting compressed air particles -->
        <g id="v9s1-air-burst">
          <circle cx="450" cy="396" r="24" fill="rgba(0,229,255,0.45)"/>
          <line x1="450" y1="396" x2="405" y2="338" stroke="#7ce8ff" stroke-width="5" stroke-linecap="round"/>
          <line x1="450" y1="396" x2="495" y2="332" stroke="#7ce8ff" stroke-width="5" stroke-linecap="round"/>
          <line x1="450" y1="396" x2="412" y2="462" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
          <line x1="450" y1="396" x2="492" y2="468" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
          <line x1="450" y1="396" x2="450" y2="310" stroke="#e4fbff" stroke-width="5" stroke-linecap="round"/>
          <line x1="450" y1="396" x2="450" y2="488" stroke="#e4fbff" stroke-width="5" stroke-linecap="round"/>
        </g>

        <!-- Callout badge -->
        <rect x="275" y="76" width="350" height="62" rx="16" fill="rgba(42,12,22,0.94)" stroke="#ff3b5c" stroke-width="3"/>
        <text x="450" y="116" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">¡MANGUERA ROTA!</text>
        <line x1="450" y1="138" x2="450" y2="305" stroke="rgba(255,59,92,0.6)" stroke-width="2.5" stroke-dasharray="8 8"/>
      </svg>
    </div>

    <div id="v9s1-chip" class="summary-strip" style="border-color:rgba(255,176,32,0.75);font-size:23px;padding:22px;background:rgba(26,18,8,0.92);">
      <span style="color:var(--amber);">?</span>
      <span>¿SE ACELERA SIN FRENOS… O PASA LO OPUESTO?</span>
    </div>
  </div>`;

  const wL = container.querySelector("#v9s1-wheel-l");
  const wR = container.querySelector("#v9s1-wheel-r");
  const burst = container.querySelector("#v9s1-air-burst");
  const hoseL = container.querySelector("#v9s1-hose-l");
  const hoseR = container.querySelector("#v9s1-hose-r");
  const chip = container.querySelector("#v9s1-chip");

  return (t, timeline) => {
    const mk = timeline.markers;
    const rot = (t * 210) % 360;
    wL.setAttribute("transform", `translate(210, 445) rotate(${rot.toFixed(1)})`);
    wR.setAttribute("transform", `translate(690, 445) rotate(${rot.toFixed(1)})`);

    const snap = easeOutBack(norm(t, mk.t_rompe - 0.15, mk.t_rompe + 0.35));
    const dx = lerp(0, 12, snap);
    hoseL.setAttribute("transform", `translate(${(-dx).toFixed(1)}, 0)`);
    hoseR.setAttribute("transform", `translate(${dx.toFixed(1)}, 0)`);

    const pulse = 0.85 + 0.3 * Math.sin(t * 14);
    const bAlpha = Math.max(0.2, norm(t, mk.t_rompe - 0.15, mk.t_rompe + 0.12));
    burst.style.opacity = bAlpha.toFixed(3);
    burst.setAttribute("transform", `translate(450,396) scale(${(pulse * lerp(0.5, 1.12, snap)).toFixed(3)}) translate(-450,-396)`);

    chip.style.opacity = easeOutCubic(norm(t, 0.2, 0.7)).toFixed(3);
  };
}
