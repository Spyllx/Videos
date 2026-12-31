import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene4(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:26px;justify-content:center;">
    <div class="tech-card" style="width:100%;height:780px;padding:24px;border-color:rgba(34,229,138,0.60);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--emerald);letter-spacing:0.1em;">PROPIEDAD: ANCHO CONSTANTE</span>
        <span id="v8s4-ang" style="color:var(--cyan);font-weight:800;">ÁNGULO: 0°</span>
      </div>
      <svg viewBox="0 0 900 680" width="900" height="680">
        <!-- Rotating caliper circle proof -->
        <g transform="translate(260,245)">
          <circle r="150" fill="rgba(34,229,138,0.14)" stroke="#22e58a" stroke-width="6"/>
          <g id="v8s4-caliper" transform="rotate(0)">
            <line x1="-150" y1="0" x2="150" y2="0" stroke="#00e5ff" stroke-width="6"/>
            <circle cx="-150" cy="0" r="10" fill="#00e5ff"/><circle cx="150" cy="0" r="10" fill="#00e5ff"/>
            <line x1="-150" y1="-168" x2="-150" y2="168" stroke="rgba(0,229,255,0.45)" stroke-width="2.5" stroke-dasharray="8 8"/>
            <line x1="150" y1="-168" x2="150" y2="168" stroke="rgba(0,229,255,0.45)" stroke-width="2.5" stroke-dasharray="8 8"/>
          </g>
          <rect x="-125" y="176" width="250" height="54" rx="14" fill="rgba(8,28,22,0.96)" stroke="#22e58a" stroke-width="2.5"/>
          <text x="0" y="211" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">D = CONSTANTE</text>
        </g>

        <!-- Right: Rim lip cutaway physically stopping round cover at ANY angle! -->
        <g transform="translate(650,245)">
          <rect x="-195" y="130" width="92" height="36" fill="#2c3e54" stroke="#9bb0cb" stroke-width="2.5"/>
          <rect x="103" y="130" width="92" height="36" fill="#2c3e54" stroke="#9bb0cb" stroke-width="2.5"/>
          <!-- Narrower inner lip -->
          <rect x="-103" y="148" width="24" height="18" fill="#22e58a"/>
          <rect x="79" y="148" width="24" height="18" fill="#22e58a"/>
          <line x1="-103" y1="166" x2="-103" y2="322" stroke="rgba(148,179,219,0.42)" stroke-width="4"/>
          <line x1="103" y1="166" x2="103" y2="322" stroke="rgba(148,179,219,0.42)" stroke-width="4"/>
          <!-- Round cover (diameter 206px > inner opening 158px) trying to tilt and ALWAYS catching -->
          <g id="v8s4-cover" transform="translate(0, 114) rotate(0)">
            <rect x="-103" y="-14" width="206" height="28" rx="6" fill="#22e58a" stroke="#e2fff2" stroke-width="3"/>
          </g>
          <rect x="-148" y="226" width="296" height="68" rx="16" fill="rgba(8,28,22,0.96)" stroke="#22e58a" stroke-width="3"/>
          <text x="0" y="269" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">SE TRABA SIEMPRE ✓</text>
        </g>

        <rect x="135" y="582" width="630" height="54" rx="14" fill="rgba(7,14,28,0.96)" stroke="rgba(34,229,138,0.55)" stroke-width="2"/>
        <text x="450" y="618" text-anchor="middle" fill="#e8f4ff" font-family="JetBrains Mono, monospace" font-size="23" font-weight="700">DIÁMETRO TAPA &gt; BOCA DEL POZO EN 360°</text>
      </svg>
    </div>

    <div id="v8s4-final" class="summary-strip" style="border-color:rgba(34,229,138,0.82);font-size:25px;padding:26px;background:rgba(8,28,22,0.95);opacity:0;">
      <span style="color:var(--emerald);">✓</span>
      <span>FÍSICAMENTE IMPOSIBLE QUE CAIGA ADENTRO</span>
    </div>
  </div>`;

  const caliper = container.querySelector("#v8s4-caliper");
  const angTxt = container.querySelector("#v8s4-ang");
  const cover = container.querySelector("#v8s4-cover");
  const finalStrip = container.querySelector("#v8s4-final");

  return (t, timeline) => {
    const sc = timeline.scenes;
    const mk = timeline.markers;
    const local = Math.max(0, t - sc.s4_start);
    const deg = (local * 72) % 180;
    caliper.setAttribute("transform", `rotate(${deg.toFixed(1)})`);
    angTxt.textContent = `ÁNGULO: ${Math.round(deg)}°`;
    const rock = Math.sin(local * 3.8) * 16;
    cover.setAttribute("transform", `translate(0, ${(114 - Math.abs(rock) * 1.1).toFixed(1)}) rotate(${rock.toFixed(1)})`);

    const fP = easeOutBack(norm(t, mk.t_imposible - 0.3, mk.t_imposible + 0.3));
    finalStrip.style.opacity = norm(t, mk.t_imposible - 0.3, mk.t_imposible + 0.1).toFixed(3);
    finalStrip.style.transform = `scale(${lerp(0.94, 1.0, fP).toFixed(3)})`;
  };
}
