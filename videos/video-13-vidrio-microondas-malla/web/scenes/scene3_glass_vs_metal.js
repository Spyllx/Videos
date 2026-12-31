import { clamp, lerp, norm, easeOutCubic } from "./utils.js";

function wavePath(x0, y0, length, amp, cycles, phase) {
  const steps = 60;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    pts.push(`${i === 0 ? "M" : "L"}${(x0 + u * length).toFixed(1)},${(y0 + Math.sin(u * Math.PI * 2 * cycles - phase) * amp).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function mountScene3(container) {
  container.innerHTML = `
  <div class="scene-canvas">
    <svg viewBox="0 0 952 1302" width="952" height="1302" xmlns="http://www.w3.org/2000/svg">
      <!-- Top panel: plain glass -->
      <rect x="46" y="42" width="860" height="466" rx="28" fill="rgba(12,19,34,0.94)" stroke="rgba(255,59,92,0.65)" stroke-width="2.5"/>
      <rect x="82" y="74" width="332" height="46" rx="23" fill="rgba(255,59,92,0.18)" stroke="#ff3b5c" stroke-width="2"/>
      <text x="248" y="105" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">OPCIÓN A · VIDRIO SOLO</text>

      <!-- Glass pane -->
      <rect x="458" y="148" width="28" height="292" rx="8" fill="rgba(0,229,255,0.22)" stroke="#00e5ff" stroke-width="3"/>
      <text x="472" y="476" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">CRISTAL COMÚN</text>

      <!-- Coral waves piercing straight through -->
      <path id="s3-glass-w1" fill="none" stroke="#ff3b5c" stroke-width="8" stroke-linecap="round"/>
      <path id="s3-glass-w2" fill="none" stroke="#ff738b" stroke-width="8" stroke-linecap="round"/>
      <text x="720" y="216" text-anchor="middle" fill="#ff3b5c" font-family="Inter Display, sans-serif" font-size="30" font-weight="900">¡SE ESCAPAN!</text>
      <text x="720" y="394" text-anchor="middle" fill="#9bb0cb" font-family="Inter, sans-serif" font-size="21">Invisible a la radiación</text>

      <!-- Bottom panel: solid metal -->
      <g id="s3-metal-card">
        <rect x="46" y="548" width="860" height="466" rx="28" fill="rgba(12,19,34,0.94)" stroke="rgba(255,183,3,0.65)" stroke-width="2.5"/>
        <rect x="82" y="580" width="318" height="46" rx="23" fill="rgba(255,183,3,0.18)" stroke="#ffb703" stroke-width="2"/>
        <text x="241" y="611" text-anchor="middle" fill="#ffd166" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">OPCIÓN B · METAL SÓLIDO</text>

        <!-- Solid metal wall -->
        <rect x="452" y="654" width="40" height="292" rx="6" fill="#475569" stroke="#cbd5e1" stroke-width="3"/>
        <text x="472" y="982" text-anchor="middle" fill="#ffd166" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700">LÁMINA CIEGA</text>

        <!-- Bouncing wave left side -->
        <path id="s3-metal-w1" fill="none" stroke="#22e58a" stroke-width="8" stroke-linecap="round"/>
        <path id="s3-metal-w2" fill="none" stroke="#22e58a" stroke-width="8" stroke-linecap="round" opacity="0.82"/>

        <!-- Boiling pot silhouette unseen on left -->
        <g transform="translate(170, 818)">
          <rect x="-54" y="-26" width="108" height="62" rx="10" fill="rgba(255,183,3,0.22)" stroke="#ffb703" stroke-width="3"/>
          <circle cx="-24" cy="-42" r="10" fill="#ffb703"/>
          <circle cx="8" cy="-54" r="13" fill="#ff3b5c"/>
          <circle cx="34" cy="-38" r="9" fill="#ffb703"/>
        </g>

        <!-- Blocked sightline X on right -->
        <text x="720" y="772" text-anchor="middle" fill="#ffb703" font-family="Inter Display, sans-serif" font-size="34" font-weight="900">CERO VISIBILIDAD</text>
        <text x="720" y="820" text-anchor="middle" fill="#9bb0cb" font-family="Inter, sans-serif" font-size="22">No ves si hierve o se</text>
        <text x="720" y="852" text-anchor="middle" fill="#9bb0cb" font-family="Inter, sans-serif" font-size="22">desborda la comida</text>
      </g>
    </svg>
  </div>`;

  const gw1 = container.querySelector("#s3-glass-w1");
  const gw2 = container.querySelector("#s3-glass-w2");
  const mw1 = container.querySelector("#s3-metal-w1");
  const mw2 = container.querySelector("#s3-metal-w2");
  const mCard = container.querySelector("#s3-metal-card");

  return (t, tl) => {
    const ph = t * 8.6;
    gw1.setAttribute("d", wavePath(106, 252, 740, 26, 5.2, ph));
    gw2.setAttribute("d", wavePath(106, 336, 740, 26, 4.8, ph + 1.5));

    mw1.setAttribute("d", wavePath(112, 744, 332, 24, 3.0, ph));
    mw2.setAttribute("d", wavePath(112, 836, 332, 24, 2.8, ph + 1.8));

    const pm = easeOutCubic(norm(t, tl.markers.t_metal - 0.8, tl.markers.t_metal + 0.35));
    mCard.setAttribute("opacity", clamp(0.32 + 0.68 * pm).toFixed(3));
    mCard.setAttribute("transform", `translate(0, ${lerp(20, 0, pm).toFixed(1)})`);
  };
}
