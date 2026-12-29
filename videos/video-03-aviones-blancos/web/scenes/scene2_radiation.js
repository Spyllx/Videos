import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

function airlinerProfileSVG(idPrefix, isWhite) {
  const hullGrad = isWhite
    ? `<linearGradient id="${idPrefix}Hull" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#ffffff"/>
         <stop offset="48%" stop-color="#e8eff8"/>
         <stop offset="100%" stop-color="#c3d0e0"/>
       </linearGradient>`
    : `<linearGradient id="${idPrefix}Hull" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stop-color="#283142"/>
         <stop offset="50%" stop-color="#171e2c"/>
         <stop offset="100%" stop-color="#0d121c"/>
       </linearGradient>`;

  const tailFill = isWhite ? "#dde6f2" : "#1c2433";
  const wingFill = isWhite ? "#cbd6e6" : "#141a26";
  const strokeCol = isWhite ? "#9eb1c9" : "#3a455a";
  const winColor = isWhite ? "#00e5ff" : "#ff506d";
  const cockpitColor = isWhite ? "#1c3350" : "#ff5f78";

  // Cabin cutaway windows row
  let windows = "";
  for (let i = 0; i < 11; i++) {
    const wx = 198 + i * 27;
    windows += `<rect class="${idPrefix}-win" x="${wx}" y="220" width="14" height="20" rx="5" fill="${winColor}" opacity="0.72"/>`;
  }

  return `
    <defs>
      ${hullGrad}
      <linearGradient id="${idPrefix}CabinGlow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isWhite ? "#00e5ff" : "#ff3b5c"}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${isWhite ? "#00e5ff" : "#ff3b5c"}" stop-opacity="0.06"/>
      </linearGradient>
    </defs>
    <!-- Ground shadow -->
    <ellipse cx="330" cy="340" rx="230" ry="14" fill="rgba(0,0,0,0.45)"/>
    <!-- Vertical tail stabilizer -->
    <path d="M 480 206 L 542 110 C 547 103 558 104 562 112 L 570 218 Z"
          fill="${tailFill}" stroke="${strokeCol}" stroke-width="2"/>
    <!-- Far horizontal stabilizer -->
    <path d="M 526 244 L 598 232 L 594 246 L 530 256 Z"
          fill="${wingFill}" stroke="${strokeCol}" stroke-width="1.5"/>
    <!-- Main fuselage body -->
    <path d="M 88 260 C 86 226 130 204 190 204 L 486 204 C 538 204 574 222 586 246 C 588 252 585 262 574 268 C 540 282 470 288 380 288 L 160 288 C 118 288 90 278 88 260 Z"
          fill="url(#${idPrefix}Hull)" stroke="${strokeCol}" stroke-width="2.5"/>
    <!-- Interior thermal tint overlay -->
    <path id="${idPrefix}-thermal" d="M 160 210 L 490 210 C 520 210 546 222 558 242 L 558 266 C 530 276 470 281 380 281 L 160 281 C 145 281 135 270 135 246 C 135 222 146 210 160 210 Z"
          fill="url(#${idPrefix}CabinGlow)" opacity="0.25"/>
    <!-- Cockpit windshield -->
    <path d="M 106 236 C 116 218 138 212 162 212 L 166 236 Z"
          fill="${cockpitColor}" opacity="0.88"/>
    <!-- Cabin windows -->
    ${windows}
    <!-- Main wing foreground -->
    <path d="M 282 264 L 398 262 L 424 316 C 426 321 420 326 413 324 L 310 296 Z"
          fill="${wingFill}" stroke="${strokeCol}" stroke-width="2"/>
    <!-- Engine nacelle -->
    <rect x="278" y="294" width="66" height="30" rx="12" fill="${isWhite ? "#cbd6e6" : "#1c2433"}" stroke="${strokeCol}" stroke-width="2"/>
    <ellipse cx="282" cy="309" rx="7" ry="14" fill="${isWhite ? "#1c2c40" : "#080b12"}"/>
    <!-- Subtle specular top highlight -->
    <path d="M 168 209 L 478 209" stroke="${isWhite ? "#ffffff" : "rgba(255,100,120,0.45)"}" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
  `;
}

export function mountScene2(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Beat 2A: Myth Bust Card -->
      <div id="s2a-panel" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;">
        <div class="tech-card" style="width:900px;padding:68px 54px;border-color:rgba(255,59,92,0.52);
             box-shadow:0 0 60px rgba(255,59,92,0.16), 0 24px 60px rgba(0,0,0,0.55);text-align:center;">
          <div style="font-family:var(--font-mono);font-size:24px;font-weight:700;letter-spacing:0.16em;color:#ff3b5c;margin-bottom:26px;">
            MITO COMÚN
          </div>
          <div style="position:relative;display:inline-block;">
            <div style="font-family:var(--font-display);font-size:66px;font-weight:700;line-height:1.12;color:#f3f7fc;">
              ¿FALTA DE<br/>CREATIVIDAD?
            </div>
            <div id="s2a-strike" style="position:absolute;left:-24px;right:-24px;top:75%;height:12px;border-radius:99px;
                 background:linear-gradient(90deg,#ff3b5c,#ff7188);box-shadow:0 0 24px rgba(255,59,92,0.85);
                 transform-origin:left center;transform:rotate(-3deg) scaleX(0);"></div>
          </div>
          <div id="s2a-verdict" style="margin-top:46px;display:inline-flex;align-items:center;gap:16px;
               padding:18px 36px;border-radius:999px;background:rgba(255,59,92,0.14);border:2px solid rgba(255,59,92,0.75);
               font-family:var(--font-mono);font-size:28px;font-weight:700;letter-spacing:0.06em;color:#ff94a7;opacity:0;">
            <span>✗</span><span>NO ES ESTÉTICA · ES FÍSICA</span>
          </div>
        </div>
      </div>

      <!-- Beat 2B: Solar Radiation Comparison -->
      <div id="s2b-panel" style="position:absolute;inset:0;opacity:0;">
        <!-- TOP CARD: WHITE JET -->
        <div id="s2-card-white" class="tech-card" style="position:absolute;left:0;top:12px;width:952px;height:538px;
             border-color:rgba(0,229,255,0.52);box-shadow:0 0 38px rgba(0,229,255,0.14), 0 18px 46px rgba(0,0,0,0.5);">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:24px 30px 10px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="width:14px;height:14px;border-radius:50%;background:#00e5ff;box-shadow:0 0 12px #00e5ff;"></span>
              <span style="font-family:var(--font-display);font-size:32px;font-weight:700;letter-spacing:0.03em;color:#ffffff;">AVIÓN BLANCO</span>
            </div>
            <div style="padding:8px 18px;border-radius:999px;background:rgba(0,229,255,0.14);border:1.5px solid rgba(0,229,255,0.6);
                 font-family:var(--font-mono);font-size:20px;font-weight:700;color:#00e5ff;">
              ALTO ALBEDO · REFLEJA ~85%
            </div>
          </div>

          <svg id="s2-svg-white" viewBox="0 0 920 400" width="920" height="400" style="display:block;margin:0 auto;">
            <!-- Sun emitter arc top-left -->
            <circle cx="120" cy="40" r="64" fill="rgba(255,190,60,0.18)"/>
            <circle cx="120" cy="40" r="32" fill="#ffb020"/>
            <text x="166" y="48" fill="#ffd479" font-family="JetBrains Mono" font-size="18" font-weight="700" letter-spacing="1.5">SOL · UV / IR</text>

            <!-- Aircraft -->
            <g transform="translate(15, 22)">
              ${airlinerProfileSVG("s2w", true)}
            </g>

            <!-- Animated incoming golden rays & reflected cyan rays -->
            <g id="s2w-rays"></g>

            <!-- Cool badge floating above bounced rays -->
            <g id="s2w-bounce-tag" opacity="0">
              <rect x="405" y="44" width="212" height="42" rx="21" fill="rgba(0,229,255,0.16)" stroke="#00e5ff" stroke-width="1.8"/>
              <text x="511" y="71" text-anchor="middle" fill="#8df5ff" font-family="JetBrains Mono" font-size="18" font-weight="700">↗ REBOTA CALOR</text>
            </g>

            <!-- Right Telemetry Meters -->
            <g transform="translate(658, 34)">
              <rect x="0" y="0" width="234" height="330" rx="22" fill="rgba(7,12,24,0.82)" stroke="rgba(0,229,255,0.3)" stroke-width="1.5"/>
              <text x="117" y="34" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="17" font-weight="700" letter-spacing="1.2">CABINA</text>
              <!-- Thermometer -->
              <rect x="52" y="64" width="26" height="148" rx="13" fill="#131f34" stroke="rgba(0,229,255,0.45)" stroke-width="2"/>
              <rect id="s2w-therm-bar" x="57" y="138" width="16" height="72" rx="8" fill="#00e5ff"/>
              <circle cx="65" cy="214" r="22" fill="#00e5ff"/>
              <text id="s2w-temp-txt" x="150" y="150" text-anchor="middle" fill="#00e5ff" font-family="Space Grotesk" font-size="44" font-weight="700">22°C</text>
              <text x="150" y="178" text-anchor="middle" fill="#8df5ff" font-family="JetBrains Mono" font-size="16" font-weight="600">FRESCA</text>
              <!-- AC load bar -->
              <text x="26" y="266" fill="#9bb0cb" font-family="JetBrains Mono" font-size="16" font-weight="700">GASTO A/C</text>
              <text id="s2w-ac-lbl" x="208" y="266" text-anchor="end" fill="#22e58a" font-family="JetBrains Mono" font-size="16" font-weight="700">BAJO ✓</text>
              <rect x="26" y="280" width="182" height="20" rx="10" fill="#131f34"/>
              <rect id="s2w-ac-bar" x="26" y="280" width="58" height="20" rx="10" fill="#22e58a"/>
            </g>
          </svg>
        </div>

        <!-- VS Divider Badge -->
        <div style="position:absolute;left:50%;top:562px;transform:translateX(-50%);
             padding:6px 26px;border-radius:999px;background:#070b14;border:1.5px solid rgba(155,176,203,0.4);
             font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.16em;color:#9bb0cb;z-index:5;">
          COMPARACIÓN TÉRMICA
        </div>

        <!-- BOTTOM CARD: DARK JET -->
        <div id="s2-card-dark" class="tech-card" style="position:absolute;left:0;top:616px;width:952px;height:538px;
             border-color:rgba(255,59,92,0.55);box-shadow:0 0 38px rgba(255,59,92,0.16), 0 18px 46px rgba(0,0,0,0.5);">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:24px 30px 10px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="width:14px;height:14px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 12px #ff3b5c;"></span>
              <span style="font-family:var(--font-display);font-size:32px;font-weight:700;letter-spacing:0.03em;color:#ffffff;">AVIÓN OSCURO</span>
            </div>
            <div style="padding:8px 18px;border-radius:999px;background:rgba(255,59,92,0.16);border:1.5px solid rgba(255,59,92,0.65);
                 font-family:var(--font-mono);font-size:20px;font-weight:700;color:#ff8ea1;">
              BAJO ALBEDO · ABSORBE CALOR
            </div>
          </div>

          <svg id="s2-svg-dark" viewBox="0 0 920 400" width="920" height="400" style="display:block;margin:0 auto;">
            <circle cx="120" cy="40" r="64" fill="rgba(255,140,40,0.22)"/>
            <circle cx="120" cy="40" r="32" fill="#ff8f20"/>
            <text x="166" y="48" fill="#ffb070" font-family="JetBrains Mono" font-size="18" font-weight="700" letter-spacing="1.5">SOL · UV / IR</text>

            <!-- Aircraft -->
            <g transform="translate(15, 22)">
              ${airlinerProfileSVG("s2d", false)}
            </g>

            <!-- Absorbed thermal wave rays -->
            <g id="s2d-rays"></g>

            <!-- Heat badge -->
            <g id="s2d-heat-tag" opacity="0">
              <rect x="392" y="44" width="232" height="42" rx="21" fill="rgba(255,59,92,0.22)" stroke="#ff3b5c" stroke-width="1.8"/>
              <text x="508" y="71" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="18" font-weight="700">↓ RETIENE ENERGÍA</text>
            </g>

            <!-- Right Telemetry Meters -->
            <g transform="translate(658, 34)">
              <rect x="0" y="0" width="234" height="330" rx="22" fill="rgba(7,12,24,0.82)" stroke="rgba(255,59,92,0.34)" stroke-width="1.5"/>
              <text x="117" y="34" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="17" font-weight="700" letter-spacing="1.2">CABINA</text>
              <rect x="52" y="64" width="26" height="148" rx="13" fill="#131f34" stroke="rgba(255,59,92,0.5)" stroke-width="2"/>
              <rect id="s2d-therm-bar" x="57" y="138" width="16" height="72" rx="8" fill="#ff3b5c"/>
              <circle cx="65" cy="214" r="22" fill="#ff3b5c"/>
              <text id="s2d-temp-txt" x="150" y="150" text-anchor="middle" fill="#ff4c6a" font-family="Space Grotesk" font-size="44" font-weight="700">38°C</text>
              <text x="150" y="178" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="16" font-weight="600">CALIENTE</text>
              <text x="26" y="266" fill="#9bb0cb" font-family="JetBrains Mono" font-size="16" font-weight="700">GASTO A/C</text>
              <text id="s2d-ac-lbl" x="208" y="266" text-anchor="end" fill="#ff3b5c" font-family="JetBrains Mono" font-size="16" font-weight="700">ALTO ⚠</text>
              <rect x="26" y="280" width="182" height="20" rx="10" fill="#131f34"/>
              <rect id="s2d-ac-bar" x="26" y="280" width="170" height="20" rx="10" fill="#ff3b5c"/>
            </g>
          </svg>
        </div>

        <!-- Summary Strip -->
        <div id="s2-summary" class="summary-strip" style="position:absolute;left:0;right:0;top:1186px;opacity:0;">
          <span style="color:#00e5ff;">BLANCO</span>
          <span>=</span>
          <span>CABINA FRESCA</span>
          <span style="color:#526a87;">·</span>
          <span style="color:#22e58a;">MENOS A/C ✓</span>
        </div>
      </div>
    </div>
  `;

  // Pre-build ray SVG paths for deterministic animation
  const whiteRaysG = root.querySelector("#s2w-rays");
  const darkRaysG = root.querySelector("#s2d-rays");
  const hitXs = [215, 290, 365, 440, 515];

  const whiteRayEls = hitXs.map((hx, i) => {
    const startX = 128 + i * 28;
    const startY = 66 + (i % 2) * 8;
    const endY = 224;
    const refX = hx + 86;
    const refY = 92 + (i % 2) * 14;

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = `
      <line x1="${startX}" y1="${startY}" x2="${hx}" y2="${endY}" stroke="#ffb020" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 10" opacity="0.9"/>
      <line x1="${hx}" y1="${endY}" x2="${refX}" y2="${refY}" stroke="#00e5ff" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="14 10" opacity="0.95"/>
      <polygon points="${refX},${refY} ${refX - 13},${refY + 6} ${refX - 3},${refY + 15}" fill="#00e5ff"/>
      <circle class="pulse-dot" r="6" fill="#fff7d1"/>
      <circle class="bounce-dot" r="6.5" fill="#9ff6ff"/>
    `;
    whiteRaysG.appendChild(g);
    const lines = g.querySelectorAll("line");
    const dots = g.querySelectorAll("circle");
    return { inLine: lines[0], outLine: lines[1], inDot: dots[0], outDot: dots[1], startX, startY, hx, endY, refX, refY };
  });

  const darkRayEls = hitXs.map((hx, i) => {
    const startX = 128 + i * 28;
    const startY = 66 + (i % 2) * 8;
    const endY = 224;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    // Wavy absorbed heat path inside fuselage
    const heatPath = `M ${hx} ${endY} q -10 14 0 28 q 10 14 0 28 q -8 10 0 18`;
    g.innerHTML = `
      <line x1="${startX}" y1="${startY}" x2="${hx}" y2="${endY}" stroke="#ff9d2e" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 10" opacity="0.9"/>
      <path class="heat-wave" d="${heatPath}" fill="none" stroke="#ff3b5c" stroke-width="4.5" stroke-linecap="round" opacity="0.9"/>
      <circle class="pulse-dot" r="6" fill="#ffe0a3"/>
      <circle class="heat-ring" cx="${hx}" cy="${endY}" r="8" fill="none" stroke="#ff3b5c" stroke-width="3"/>
    `;
    darkRaysG.appendChild(g);
    return {
      inLine: g.querySelector("line"),
      heatWave: g.querySelector(".heat-wave"),
      inDot: g.querySelector(".pulse-dot"),
      heatRing: g.querySelector(".heat-ring"),
      startX, startY, hx, endY,
    };
  });

  const s2aPanel = root.querySelector("#s2a-panel");
  const s2aStrike = root.querySelector("#s2a-strike");
  const s2aVerdict = root.querySelector("#s2a-verdict");
  const s2bPanel = root.querySelector("#s2b-panel");
  const s2wBounceTag = root.querySelector("#s2w-bounce-tag");
  const s2dHeatTag = root.querySelector("#s2d-heat-tag");
  const s2wTherm = root.querySelector("#s2w-therm-bar");
  const s2dTherm = root.querySelector("#s2d-therm-bar");
  const s2wTemp = root.querySelector("#s2w-temp-txt");
  const s2dTemp = root.querySelector("#s2d-temp-txt");
  const s2wAc = root.querySelector("#s2w-ac-bar");
  const s2dAc = root.querySelector("#s2d-ac-bar");
  const s2wCabin = root.querySelector("#s2w-thermal");
  const s2dCabin = root.querySelector("#s2d-thermal");
  const s2Summary = root.querySelector("#s2-summary");

  return function render(t, timeline) {
    const s2 = timeline.scenes.s2_start;
    const s2b = timeline.scenes.s2b_start;
    const mk = timeline.markers;

    // Crossfade Beat 2A (myth bust) -> Beat 2B (solar comparison)
    const aOut = 1 - easeInOutCubic(norm(t, s2b - 0.16, s2b + 0.24));
    const aIn = easeOutCubic(norm(t, s2, s2 + 0.35));
    const s2aAlpha = aIn * aOut;
    s2aPanel.style.opacity = s2aAlpha.toFixed(3);
    s2aPanel.style.transform = `scale(${lerp(0.92, 1.0, easeOutBack(norm(t, s2, s2 + 0.45))).toFixed(3)})`;

    const strikeP = easeOutCubic(norm(t, mk.t_creatividad - 0.32, mk.t_creatividad + 0.12));
    s2aStrike.style.transform = `rotate(-3deg) scaleX(${strikeP.toFixed(3)})`;

    const vP = norm(t, mk.t_creatividad + 0.05, mk.t_creatividad + 0.42);
    s2aVerdict.style.opacity = easeOutCubic(vP).toFixed(3);
    s2aVerdict.style.transform = `translateY(${lerp(18, 0, easeOutBack(vP)).toFixed(1)}px)`;

    // Beat 2B entry
    const bAlpha = easeOutCubic(norm(t, s2b, s2b + 0.42));
    s2bPanel.style.opacity = bAlpha.toFixed(3);
    s2bPanel.style.transform = `translateY(${lerp(24, 0, bAlpha).toFixed(1)}px)`;

    if (bAlpha <= 0.001) return;

    const rayActive = easeOutCubic(norm(t, mk.t_refleja - 0.55, mk.t_refleja + 0.25));
    const heatProgress = easeInOutCubic(norm(t, mk.t_radiacion - 0.2, mk.t_aire + 0.45));
    const acDrop = easeInOutCubic(norm(t, mk.t_fresca - 0.1, mk.t_aire + 0.5));

    // Animate White Jet rays (incident -> reflected)
    whiteRayEls.forEach((r, i) => {
      const phase = ((t * 1.45) + i * 0.19) % 1;
      const offset = -(t * 105) % 24;
      r.inLine.setAttribute("stroke-dashoffset", offset.toFixed(1));
      r.outLine.setAttribute("stroke-dashoffset", offset.toFixed(1));
      r.inLine.setAttribute("opacity", (0.25 + 0.7 * rayActive).toFixed(2));
      r.outLine.setAttribute("opacity", (rayActive * 0.96).toFixed(2));

      r.inDot.setAttribute("cx", lerp(r.startX, r.hx, phase).toFixed(1));
      r.inDot.setAttribute("cy", lerp(r.startY, r.endY, phase).toFixed(1));
      r.inDot.setAttribute("opacity", (rayActive * Math.sin(phase * Math.PI)).toFixed(2));

      const rPhase = (phase + 0.5) % 1;
      r.outDot.setAttribute("cx", lerp(r.hx, r.refX, rPhase).toFixed(1));
      r.outDot.setAttribute("cy", lerp(r.endY, r.refY, rPhase).toFixed(1));
      r.outDot.setAttribute("opacity", (rayActive * Math.sin(rPhase * Math.PI)).toFixed(2));
    });

    // Animate Dark Jet rays (incident -> absorbed heat waves)
    darkRayEls.forEach((r, i) => {
      const phase = ((t * 1.45) + i * 0.21) % 1;
      const offset = -(t * 105) % 24;
      r.inLine.setAttribute("stroke-dashoffset", offset.toFixed(1));
      r.inLine.setAttribute("opacity", (0.25 + 0.7 * rayActive).toFixed(2));
      r.inDot.setAttribute("cx", lerp(r.startX, r.hx, phase).toFixed(1));
      r.inDot.setAttribute("cy", lerp(r.startY, r.endY, phase).toFixed(1));
      r.inDot.setAttribute("opacity", (rayActive * Math.sin(phase * Math.PI)).toFixed(2));

      const pulse = 0.45 + 0.55 * Math.sin(t * 7 + i * 1.3);
      r.heatWave.setAttribute("opacity", (rayActive * (0.45 + 0.5 * pulse)).toFixed(2));
      const ringP = ((t * 1.1) + i * 0.22) % 1;
      r.heatRing.setAttribute("r", lerp(6, 28, ringP).toFixed(1));
      r.heatRing.setAttribute("opacity", (rayActive * (1 - ringP) * 0.75).toFixed(2));
    });

    s2wBounceTag.setAttribute("opacity", easeOutCubic(norm(t, mk.t_refleja - 0.1, mk.t_refleja + 0.35)).toFixed(2));
    s2dHeatTag.setAttribute("opacity", easeOutCubic(norm(t, mk.t_radiacion + 0.1, mk.t_radiacion + 0.55)).toFixed(2));

    // Thermometers & cabin heat tint
    const wTemp = lerp(22, 23, heatProgress * 0.3);
    const dTemp = lerp(22, 39, heatProgress);
    const wBarH = lerp(64, 70, heatProgress * 0.2);
    const dBarH = lerp(64, 136, heatProgress);

    s2wTherm.setAttribute("y", (210 - wBarH).toFixed(1));
    s2wTherm.setAttribute("height", wBarH.toFixed(1));
    s2dTherm.setAttribute("y", (210 - dBarH).toFixed(1));
    s2dTherm.setAttribute("height", dBarH.toFixed(1));

    s2wTemp.textContent = `${Math.round(wTemp)}°C`;
    s2dTemp.textContent = `${Math.round(dTemp)}°C`;
    s2wCabin.setAttribute("opacity", (0.28 + 0.22 * acDrop).toFixed(2));
    s2dCabin.setAttribute("opacity", (0.20 + 0.72 * heatProgress).toFixed(2));

    // A/C Energy Bars
    const wAcW = lerp(74, 48, acDrop);
    const dAcW = lerp(76, 174, Math.max(heatProgress, acDrop));
    s2wAc.setAttribute("width", wAcW.toFixed(1));
    s2dAc.setAttribute("width", dAcW.toFixed(1));

    // Summary strip
    const sumP = norm(t, mk.t_aire - 0.15, mk.t_aire + 0.32);
    s2Summary.style.opacity = easeOutCubic(sumP).toFixed(3);
    s2Summary.style.transform = `translateY(${lerp(16, 0, easeOutCubic(sumP)).toFixed(1)}px)`;
  };
}
