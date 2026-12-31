import { clamp, lerp, norm, easeOutBack, easeOutCubic } from "./utils.js";

function hexMeshMarkup(x0, y0, cols, rows, r, stroke = "rgba(0,229,255,0.22)") {
  const dx = r * 1.75;
  const dy = r * 1.52;
  const parts = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = x0 + col * dx + (row % 2 ? dx * 0.5 : 0);
      const cy = y0 + row * dy;
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="#070b14" stroke="${stroke}" stroke-width="1.5"/>`);
    }
  }
  return parts.join("");
}

function wavePath(x0, y0, length, amp, cycles, phase) {
  const steps = 48;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    pts.push(`${i === 0 ? "M" : "L"}${(x0 + u * length).toFixed(1)},${(y0 + Math.sin(u * Math.PI * 2 * cycles - phase) * amp).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function mountScene1(container) {
  const holesFull = hexMeshMarkup(132, 178, 22, 23, 18.5);
  const holesMacro = hexMeshMarkup(118, 128, 8, 9, 58, "rgba(0,229,255,0.45)");
  const holesAlert = hexMeshMarkup(132, 178, 22, 23, 18.5, "rgba(255,59,92,0.28)");

  container.innerHTML = `
  <div class="scene-canvas">
    <svg viewBox="0 0 952 1302" width="952" height="1302" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="s1-warm" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stop-color="#ffb703" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#ff5a36" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#070b14" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="s1-coral-glow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stop-color="#ff3b5c" stop-opacity="0.34"/>
          <stop offset="65%" stop-color="#ff3b5c" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="#070b14" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="s1-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1b263b"/>
          <stop offset="100%" stop-color="#0c1322"/>
        </linearGradient>
        <clipPath id="s1-macro-clip">
          <rect x="66" y="76" width="820" height="820" rx="34"/>
        </clipPath>
      </defs>

      <!-- BEAT 1 (0.00 - 0.92 s): Full microwave door (Frame 0 loop anchor!) -->
      <g id="s1-beat-1">
        <g id="s1-b1-cam" transform="translate(476, 486)">
          <g transform="translate(-476, -486)">
            <rect x="46" y="76" width="860" height="820" rx="34" fill="url(#s1-frame)" stroke="rgba(0,229,255,0.45)" stroke-width="2.5"/>
            <rect x="86" y="116" width="780" height="740" rx="22" fill="#0d1526" stroke="rgba(148,179,219,0.24)" stroke-width="2"/>
            <rect x="112" y="142" width="728" height="688" rx="18" fill="url(#s1-warm)"/>
            <g id="s1-food-glow" opacity="0.72">
              <ellipse cx="476" cy="596" rx="210" ry="42" fill="rgba(255,183,3,0.16)" stroke="rgba(255,183,3,0.42)" stroke-width="2"/>
              <path d="M350 584 Q360 470 476 470 Q592 470 602 584 Z" fill="rgba(255,183,3,0.20)" stroke="rgba(255,183,3,0.48)" stroke-width="2.5"/>
              <path d="M430 432 Q415 395 435 360" fill="none" stroke="rgba(255,220,140,0.45)" stroke-width="4" stroke-linecap="round"/>
              <path d="M482 422 Q498 380 476 342" fill="none" stroke="rgba(255,220,140,0.45)" stroke-width="4" stroke-linecap="round"/>
              <path d="M532 436 Q518 398 538 368" fill="none" stroke="rgba(255,220,140,0.38)" stroke-width="4" stroke-linecap="round"/>
            </g>
            <rect x="112" y="142" width="728" height="688" rx="18" fill="rgba(16,24,40,0.54)" stroke="rgba(0,229,255,0.28)" stroke-width="1.5"/>
            <g>${holesFull}</g>
            <polygon points="112,142 360,142 112,480" fill="rgba(255,255,255,0.045)"/>
            <g id="s1-reticle" transform="translate(476, 486)">
              <circle r="118" fill="none" stroke="#00e5ff" stroke-width="3" stroke-dasharray="14 10" opacity="0.92"/>
              <circle r="86" fill="rgba(0,229,255,0.06)" stroke="#00e5ff" stroke-width="2.5"/>
              <line x1="-148" y1="0" x2="-104" y2="0" stroke="#00e5ff" stroke-width="3"/>
              <line x1="104" y1="0" x2="148" y2="0" stroke="#00e5ff" stroke-width="3"/>
              <line x1="0" y1="-148" x2="0" y2="-104" stroke="#00e5ff" stroke-width="3"/>
              <line x1="0" y1="104" x2="0" y2="148" stroke="#00e5ff" stroke-width="3"/>
              <rect x="96" y="-142" width="212" height="48" rx="24" fill="rgba(9,16,30,0.95)" stroke="#00e5ff" stroke-width="2"/>
              <text x="202" y="-110" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="21" font-weight="800">Ø ≈ 1 MM</text>
            </g>
          </g>
        </g>
        <rect x="76" y="948" width="800" height="122" rx="26" fill="rgba(11,20,36,0.94)" stroke="rgba(0,229,255,0.52)" stroke-width="2"/>
        <text x="476" y="1000" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">¿POR QUÉ TIENE MILES DE</text>
        <text x="476" y="1046" text-anchor="middle" fill="#00e5ff" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">HUECOS EN EL VIDRIO?</text>
      </g>

      <!-- BEAT 2 (0.92 - 1.88 s): Extreme 5x macro zoom + caliper snapping onto 1 hole -->
      <g id="s1-beat-2" opacity="0">
        <g id="s1-b2-cam" transform="translate(476, 486)">
          <g transform="translate(-476, -486)">
            <g clip-path="url(#s1-macro-clip)">
              <rect x="66" y="76" width="820" height="820" rx="34" fill="#101829"/>
              <rect x="66" y="76" width="820" height="820" fill="url(#s1-warm)"/>
              <g>${holesMacro}</g>
              <circle cx="473.5" cy="480.6" r="34" fill="rgba(255,183,3,0.32)" stroke="#00e5ff" stroke-width="5"/>
            </g>
            <rect x="66" y="76" width="820" height="820" rx="34" fill="none" stroke="#00e5ff" stroke-width="3.5"/>
            <!-- Animated caliper measuring a single hole -->
            <g id="s1-caliper">
              <line x1="440" y1="365" x2="440" y2="480" stroke="#00e5ff" stroke-width="4"/>
              <line x1="508" y1="365" x2="508" y2="480" stroke="#00e5ff" stroke-width="4"/>
              <line x1="406" y1="382" x2="542" y2="382" stroke="#ffb703" stroke-width="5"/>
              <rect x="318" y="302" width="316" height="60" rx="30" fill="rgba(8,18,34,0.96)" stroke="#ffb703" stroke-width="3"/>
              <text x="476" y="341" text-anchor="middle" fill="#ffd166" font-family="JetBrains Mono, monospace" font-size="28" font-weight="900">Ø ≈ 1.0 MM</text>
            </g>
            <!-- Top corner macro badge -->
            <rect x="96" y="106" width="210" height="48" rx="24" fill="rgba(8,18,34,0.94)" stroke="#00e5ff" stroke-width="2.5"/>
            <text x="201" y="138" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">MACRO 5×</text>
          </g>
        </g>
        <rect x="76" y="948" width="800" height="122" rx="26" fill="rgba(11,20,36,0.94)" stroke="rgba(255,183,3,0.68)" stroke-width="2.5"/>
        <text x="476" y="1000" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">MILES DE AGUJEROS</text>
        <text x="476" y="1046" text-anchor="middle" fill="#ffb703" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">FRENTE A TUS OJOS</text>
      </g>

      <!-- BEAT 3 (1.88 - 2.84 s): Fast X-ray split impact (1.000W blocked vs cyan light passes) -->
      <g id="s1-beat-3" opacity="0">
        <g id="s1-b3-cam" transform="translate(476, 486)">
          <g transform="translate(-476, -486)">
            <rect x="46" y="76" width="860" height="820" rx="34" fill="rgba(10,16,28,0.97)" stroke="rgba(255,59,92,0.68)" stroke-width="3"/>
            <rect x="66" y="96" width="410" height="780" rx="24" fill="rgba(255,59,92,0.08)"/>
            <rect x="476" y="96" width="410" height="780" rx="24" fill="rgba(0,229,255,0.06)"/>

            <!-- Vertical perforated barrier -->
            <rect x="456" y="110" width="40" height="752" rx="8" fill="#334155" stroke="#22e58a" stroke-width="3"/>
            <rect x="454" y="182" width="44" height="24" fill="#070b14"/>
            <rect x="454" y="302" width="44" height="24" fill="#070b14"/>
            <rect x="454" y="422" width="44" height="24" fill="#070b14"/>
            <rect x="454" y="542" width="44" height="24" fill="#070b14"/>
            <rect x="454" y="662" width="44" height="24" fill="#070b14"/>
            <rect x="454" y="782" width="44" height="24" fill="#070b14"/>

            <!-- Coral 1000W waves slamming left side -->
            <path id="s1-b3-w1" fill="none" stroke="#ff3b5c" stroke-width="11" stroke-linecap="round"/>
            <path id="s1-b3-w2" fill="none" stroke="#ff738b" stroke-width="10" stroke-linecap="round"/>
            <!-- Impact sparks -->
            <g id="s1-b3-sparks" stroke="#ffb703" stroke-width="5" stroke-linecap="round">
              <line x1="450" y1="340" x2="404" y2="306"/>
              <line x1="450" y1="354" x2="394" y2="366"/>
              <line x1="450" y1="590" x2="402" y2="554"/>
              <line x1="450" y1="604" x2="398" y2="638"/>
            </g>

            <!-- Cyan sightlines slicing straight through -->
            <g id="s1-b3-rays">
              <line x1="92" y1="194" x2="862" y2="194" stroke="#00e5ff" stroke-width="5" stroke-dasharray="24 14"/>
              <line x1="92" y1="434" x2="862" y2="434" stroke="#00e5ff" stroke-width="5" stroke-dasharray="24 14"/>
              <line x1="92" y1="674" x2="862" y2="674" stroke="#00e5ff" stroke-width="5" stroke-dasharray="24 14"/>
            </g>

            <!-- Telemetry split badges -->
            <rect x="86" y="122" width="290" height="58" rx="29" fill="rgba(46,12,22,0.96)" stroke="#ff3b5c" stroke-width="2.5"/>
            <text x="231" y="160" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="25" font-weight="900">⚡ 1.000 W</text>

            <rect x="576" y="122" width="290" height="58" rx="29" fill="rgba(8,28,38,0.96)" stroke="#00e5ff" stroke-width="2.5"/>
            <text x="721" y="160" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">👁 LUZ LIBRE</text>
          </g>
        </g>
        <rect x="76" y="948" width="800" height="122" rx="26" fill="rgba(26,12,22,0.95)" stroke="rgba(255,59,92,0.72)" stroke-width="2.5"/>
        <text x="476" y="1000" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">DETIENE MICROONDAS</text>
        <text x="476" y="1046" text-anchor="middle" fill="#ff738b" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">PERO DEJA VER TU COMIDA</text>
      </g>

      <!-- BEAT 4 (2.84 - 3.81 s): High-alert lock-on mesh slam -->
      <g id="s1-beat-4" opacity="0">
        <g id="s1-b4-cam" transform="translate(476, 486)">
          <g transform="translate(-476, -486)">
            <rect x="46" y="76" width="860" height="820" rx="34" fill="#130d19" stroke="#ff3b5c" stroke-width="3.5"/>
            <rect x="112" y="142" width="728" height="688" rx="18" fill="url(#s1-coral-glow)"/>
            <g>${holesAlert}</g>
            <g id="s1-b4-rings" transform="translate(476, 486)">
              <circle r="210" fill="none" stroke="rgba(255,59,92,0.45)" stroke-width="3" stroke-dasharray="20 14"/>
              <circle r="142" fill="rgba(255,59,92,0.08)" stroke="#ff3b5c" stroke-width="4"/>
            </g>
            <g id="s1-b4-card">
              <rect x="116" y="382" width="720" height="208" rx="30" fill="rgba(16,8,20,0.96)" stroke="#ff3b5c" stroke-width="4"/>
              <text x="476" y="468" text-anchor="middle" fill="#f8fbff" font-family="Inter Display, sans-serif" font-size="48" font-weight="900">¿CÓMO TE PROTEGE</text>
              <text x="476" y="538" text-anchor="middle" fill="#ffb703" font-family="Inter Display, sans-serif" font-size="52" font-weight="900">UN HUECO DE 1 MM?</text>
            </g>
          </g>
        </g>
        <rect x="76" y="948" width="800" height="122" rx="26" fill="rgba(16,12,24,0.95)" stroke="rgba(255,183,3,0.75)" stroke-width="2.5"/>
        <text x="476" y="1000" text-anchor="middle" fill="#f3f7fc" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">NO ES ADORNO:</text>
        <text x="476" y="1046" text-anchor="middle" fill="#22e58a" font-family="Inter Display, sans-serif" font-size="38" font-weight="900">ES FÍSICA PURA</text>
      </g>

      <!-- Snappy transition flash & scanline bar overlay -->
      <rect id="s1-flash" x="0" y="0" width="952" height="1302" fill="#00e5ff" opacity="0" pointer-events="none"/>
      <rect id="s1-scan" x="0" y="0" width="952" height="18" fill="rgba(0,229,255,0.75)" opacity="0" pointer-events="none"/>
    </svg>
  </div>`;

  const b1 = container.querySelector("#s1-beat-1");
  const b2 = container.querySelector("#s1-beat-2");
  const b3 = container.querySelector("#s1-beat-3");
  const b4 = container.querySelector("#s1-beat-4");
  const b1Cam = container.querySelector("#s1-b1-cam");
  const b2Cam = container.querySelector("#s1-b2-cam");
  const b3Cam = container.querySelector("#s1-b3-cam");
  const b4Cam = container.querySelector("#s1-b4-cam");
  const elReticle = container.querySelector("#s1-reticle");
  const elGlow = container.querySelector("#s1-food-glow");
  const elCaliper = container.querySelector("#s1-caliper");
  const w1 = container.querySelector("#s1-b3-w1");
  const w2 = container.querySelector("#s1-b3-w2");
  const sparks = container.querySelector("#s1-b3-sparks");
  const rays = container.querySelectorAll("#s1-b3-rays line");
  const rings = container.querySelector("#s1-b4-rings");
  const b4Card = container.querySelector("#s1-b4-card");
  const elFlash = container.querySelector("#s1-flash");
  const elScan = container.querySelector("#s1-scan");

  return (t) => {
    const tCut1 = 0.92;
    const tCut2 = 1.88;
    const tCut3 = 2.84;

    const show1 = t < tCut1;
    const show2 = t >= tCut1 && t < tCut2;
    const show3 = t >= tCut2 && t < tCut3;
    const show4 = t >= tCut3;

    b1.setAttribute("opacity", show1 ? "1" : "0");
    b2.setAttribute("opacity", show2 ? "1" : "0");
    b3.setAttribute("opacity", show3 ? "1" : "0");
    b4.setAttribute("opacity", show4 ? "1" : "0");

    if (show1) {
      // At exact t=0.0, scale=1.000, drift=0.0 -> pixel-identical loop anchor!
      const p = norm(t, 0.0, tCut1);
      const z = lerp(1.0, 1.09, easeOutCubic(p));
      b1Cam.setAttribute("transform", `translate(476, 486) scale(${z.toFixed(4)})`);
      const pulse = 1.0 + 0.045 * Math.sin(t * 6.0);
      const drift = Math.sin(t * 3.0) * 10.0;
      elReticle.setAttribute("transform", `translate(${(476 + drift).toFixed(1)}, 486) scale(${pulse.toFixed(3)})`);
      elGlow.setAttribute("opacity", clamp(0.72 + 0.14 * Math.sin(t * 4.5)).toFixed(3));
    }

    if (show2) {
      const p = norm(t, tCut1, tCut1 + 0.34);
      const z = lerp(1.16, 1.02, easeOutCubic(p));
      b2Cam.setAttribute("transform", `translate(476, 486) scale(${z.toFixed(4)})`);
      const cp = easeOutBack(norm(t, tCut1 + 0.06, tCut1 + 0.42));
      elCaliper.setAttribute("transform", `translate(0, ${lerp(-28, 0, cp).toFixed(1)})`);
      elCaliper.setAttribute("opacity", clamp(cp).toFixed(3));
    }

    if (show3) {
      const p = norm(t, tCut2, tCut2 + 0.25);
      const z = lerp(1.08, 1.0, easeOutCubic(p));
      b3Cam.setAttribute("transform", `translate(476, 486) scale(${z.toFixed(4)})`);
      const ph = (t - tCut2) * 16.0;
      w1.setAttribute("d", wavePath(92, 340, 358, 38, 2.2, ph));
      w2.setAttribute("d", wavePath(92, 594, 358, 38, 2.0, ph + 1.6));
      sparks.setAttribute("opacity", (0.55 + 0.45 * Math.abs(Math.sin(t * 28.0))).toFixed(3));
      const dashOff = -((t - tCut2) * 260.0) % 38.0;
      rays.forEach((ln) => ln.setAttribute("stroke-dashoffset", dashOff.toFixed(1)));
    }

    if (show4) {
      const p = norm(t, tCut3, tCut3 + 0.24);
      const z = lerp(1.12, 1.0, easeOutCubic(p));
      b4Cam.setAttribute("transform", `translate(476, 486) scale(${z.toFixed(4)})`);
      const rScale = 1.0 + 0.08 * Math.sin((t - tCut3) * 12.0);
      rings.setAttribute("transform", `translate(476, 486) scale(${rScale.toFixed(3)}) rotate(${((t - tCut3) * 40).toFixed(1)})`);
      const cp = easeOutBack(norm(t, tCut3 + 0.02, tCut3 + 0.30));
      b4Card.setAttribute("transform", `translate(0, ${lerp(24, 0, cp).toFixed(1)})`);
    }

    // Brief 0.08 s cyan/white shutter flash + horizontal scanline at each rapid cut
    let flashA = 0.0;
    let scanY = 0.0;
    let flashColor = "#00e5ff";
    if (t >= tCut1 && t < tCut1 + 0.09) {
      const u = norm(t, tCut1, tCut1 + 0.09);
      flashA = (1 - u) * 0.34;
      scanY = u * 1100;
      flashColor = "#00e5ff";
    } else if (t >= tCut2 && t < tCut2 + 0.09) {
      const u = norm(t, tCut2, tCut2 + 0.09);
      flashA = (1 - u) * 0.38;
      scanY = (1 - u) * 1100;
      flashColor = "#f8fbff";
    } else if (t >= tCut3 && t < tCut3 + 0.09) {
      const u = norm(t, tCut3, tCut3 + 0.09);
      flashA = (1 - u) * 0.36;
      scanY = u * 1100;
      flashColor = "#ff3b5c";
    }
    elFlash.setAttribute("fill", flashColor);
    elFlash.setAttribute("opacity", flashA.toFixed(3));
    elScan.setAttribute("y", scanY.toFixed(1));
    elScan.setAttribute("fill", flashColor);
    elScan.setAttribute("opacity", flashA > 0.01 ? (flashA * 1.9).toFixed(3) : "0");
  };
}
