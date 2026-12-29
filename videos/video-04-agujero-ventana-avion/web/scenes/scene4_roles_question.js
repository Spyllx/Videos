import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

function rivetStrip(xStart, xEnd, y, step = 46) {
  let s = "";
  for (let x = xStart; x <= xEnd; x += step) {
    s += `<circle cx="${x}" cy="${y}" r="3" fill="#89a0bd" opacity="0.7"/>`;
  }
  return s;
}

export function mountScene4(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Top Status Indicator Pills for the 3 Panes -->
      <div style="position:absolute;left:0;top:12px;width:952px;display:flex;gap:14px;">
        <div id="s4-pill-1" style="flex:1;padding:14px 12px;border-radius:18px;text-align:center;
             background:rgba(12,19,34,0.88);border:2px solid rgba(148,179,219,0.28);
             font-family:var(--font-mono);font-size:18px;font-weight:800;color:#9bb0cb;">
          1 · PROTECTOR
        </div>
        <div id="s4-pill-2" style="flex:1;padding:14px 12px;border-radius:18px;text-align:center;
             background:rgba(12,19,34,0.88);border:2px solid rgba(148,179,219,0.28);
             font-family:var(--font-mono);font-size:18px;font-weight:800;color:#9bb0cb;">
          2 · CON AGUJERO
        </div>
        <div id="s4-pill-3" style="flex:1;padding:14px 12px;border-radius:18px;text-align:center;
             background:rgba(12,19,34,0.88);border:2px solid rgba(148,179,219,0.28);
             font-family:var(--font-mono);font-size:18px;font-weight:800;color:#9bb0cb;">
          3 · ESCUDO
        </div>
      </div>

      <!-- Continuous 3-Pane Lateral Cross-Section Card -->
      <div class="tech-card" style="position:absolute;left:0;top:92px;width:952px;height:792px;
           border-color:rgba(255,176,32,0.45);padding:20px 26px;box-shadow:0 0 42px rgba(255,176,32,0.12), 0 22px 54px rgba(0,0,0,0.58);">
        <svg viewBox="0 0 900 752" width="900" height="752" style="display:block;margin:0 auto;">
          <defs>
            <linearGradient id="s4PaneGlass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.34"/>
              <stop offset="40%" stop-color="#7ce8ff" stop-opacity="0.54"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.28"/>
            </linearGradient>
            <linearGradient id="s4FrameMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#475569"/>
              <stop offset="50%" stop-color="#2c3a4f"/>
              <stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
            <radialGradient id="s4Vapor" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <!-- Zone Headers -->
          <text x="86" y="34" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="18" font-weight="800">CABINA</text>
          <text x="814" y="34" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="18" font-weight="800">EXTERIOR</text>

          <!-- Frame top & bottom -->
          <rect x="118" y="60" width="664" height="62" rx="14" fill="url(#s4FrameMetal)" stroke="#64748b" stroke-width="2.5"/>
          <rect x="118" y="596" width="664" height="62" rx="14" fill="url(#s4FrameMetal)" stroke="#64748b" stroke-width="2.5"/>
          ${rivetStrip(154, 750, 91, 46)}
          ${rivetStrip(154, 750, 627, 46)}

          <!-- Spotlight Glow Backgrounds behind active panes -->
          <rect id="s4-glow-1" x="178" y="122" width="84" height="474" rx="14" fill="#00e5ff" opacity="0.08"/>
          <rect id="s4-glow-2" x="406" y="122" width="88" height="474" rx="14" fill="#ff3b5c" opacity="0.0"/>
          <rect id="s4-glow-3" x="634" y="122" width="90" height="474" rx="14" fill="#ffb020" opacity="0.0"/>

          <!-- Animated Frost / Vapor wisps in outer air chamber during pressure buildup -->
          <g id="s4-vapor-group" opacity="0">
            <ellipse id="s4-vap-1" cx="556" cy="240" rx="58" ry="42" fill="url(#s4Vapor)"/>
            <ellipse id="s4-vap-2" cx="566" cy="390" rx="64" ry="48" fill="url(#s4Vapor)"/>
            <ellipse id="s4-vap-3" cx="548" cy="520" rx="52" ry="38" fill="url(#s4Vapor)"/>
            <text x="560" y="172" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono" font-size="14" font-weight="800">ESCARCHA /</text>
            <text x="560" y="190" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono" font-size="14" font-weight="800">VAPOR</text>
          </g>

          <!-- Pressure vectors pushing against Panel 2 & Panel 3 -->
          <g id="s4-press-arrows" opacity="0">
            <g id="s4-pa-0">
              <line x1="274" y1="186" x2="394" y2="186" stroke="#00e5ff" stroke-width="5" stroke-linecap="round"/>
              <polygon points="410,186 388,174 388,198" fill="#00e5ff"/>
            </g>
            <g id="s4-pa-1">
              <line x1="274" y1="272" x2="394" y2="272" stroke="#00e5ff" stroke-width="5" stroke-linecap="round"/>
              <polygon points="410,272 388,260 388,284" fill="#00e5ff"/>
            </g>
            <g id="s4-pa-2">
              <line x1="274" y1="358" x2="394" y2="358" stroke="#00e5ff" stroke-width="5" stroke-linecap="round"/>
              <polygon points="410,358 388,346 388,370" fill="#00e5ff"/>
            </g>
            <!-- Outer chamber arrows hammering Panel 3 -->
            <g id="s4-pa-ext">
              <line x1="494" y1="262" x2="626" y2="262" stroke="#ffb020" stroke-width="6" stroke-linecap="round"/>
              <polygon points="642,262 620,250 620,274" fill="#ffb020"/>
              <line x1="494" y1="368" x2="626" y2="368" stroke="#ffb020" stroke-width="6" stroke-linecap="round"/>
              <polygon points="642,368 620,356 620,380" fill="#ffb020"/>
            </g>
          </g>

          <!-- PANEL 1 (Interior scratch guard) -->
          <rect id="s4-p1" x="206" y="122" width="28" height="474" rx="6" fill="url(#s4PaneGlass)" stroke="#00e5ff" stroke-width="3"/>
          <line x1="214" y1="142" x2="214" y2="574" stroke="rgba(255,255,255,0.4)" stroke-width="3" stroke-linecap="round"/>

          <!-- Beat 1 Scratch-guard icon & finger touching Panel 1 -->
          <g id="s4-scratch-fx" opacity="0">
            <!-- Stylized touching fingertip from cabin side -->
            <path d="M 96 346 L 194 346 C 206 346 206 382 194 382 L 96 382 Z" fill="#e2b494" stroke="#8a5a3c" stroke-width="2.5"/>
            <ellipse cx="192" cy="364" rx="10" ry="15" fill="#f2cbb0" opacity="0.7"/>
            <!-- Small deflected scratch sparks -->
            <path d="M 204 330 L 182 312 M 206 398 L 186 416 M 204 364 L 180 356" stroke="#7ce8ff" stroke-width="3.5" stroke-linecap="round"/>
            <rect x="34" y="256" width="160" height="58" rx="14" fill="rgba(7,12,24,0.92)" stroke="#00e5ff" stroke-width="2"/>
            <text x="114" y="281" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="15" font-weight="800">ANTI-ARAÑAZOS</text>
            <text x="114" y="302" text-anchor="middle" fill="#dce8f8" font-family="JetBrains Mono" font-size="13" font-weight="600">NO ESTRUCTURAL</text>
          </g>

          <!-- PANEL 2 (Middle pane with bleed hole at y=476..494) -->
          <rect id="s4-p2-top" x="426" y="122" width="48" height="354" rx="6" fill="url(#s4PaneGlass)" stroke="#7ce8ff" stroke-width="3"/>
          <rect id="s4-p2-bot" x="426" y="494" width="48" height="102" rx="6" fill="url(#s4PaneGlass)" stroke="#7ce8ff" stroke-width="3"/>
          <rect x="424" y="476" width="52" height="18" fill="rgba(7,11,20,0.94)"/>
          <line x1="426" y1="476" x2="474" y2="476" stroke="#ff3b5c" stroke-width="3.2"/>
          <line x1="426" y1="494" x2="474" y2="494" stroke="#ff3b5c" stroke-width="3.2"/>

          <!-- Hole spotlight beacon -->
          <g id="s4-hole-beacon" transform="translate(450, 485)" opacity="0">
            <circle id="s4-hole-ring" r="24" fill="none" stroke="#ff3b5c" stroke-width="4"/>
            <circle r="38" fill="none" stroke="#ff3b5c" stroke-width="2.5" stroke-dasharray="8 6"/>
            <rect x="-126" y="-82" width="252" height="38" rx="12" fill="rgba(28,8,16,0.95)" stroke="#ff3b5c" stroke-width="2"/>
            <text x="0" y="-57" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="16" font-weight="800">AGUJERO SOLO AQUÍ</text>
          </g>

          <!-- PANEL 3 (Exterior thick primary structural shield) -->
          <rect id="s4-p3" x="650" y="122" width="58" height="474" rx="6" fill="url(#s4PaneGlass)" stroke="#ffb020" stroke-width="3.5"/>
          <line x1="664" y1="142" x2="664" y2="574" stroke="rgba(255,235,175,0.4)" stroke-width="4" stroke-linecap="round"/>

          <!-- Shield emblem on Panel 3 -->
          <g id="s4-shield-fx" transform="translate(796, 354)" opacity="0">
            <path d="M 0 -54 L 46 -34 L 40 18 C 36 44 18 62 0 70 C -18 62 -36 44 -40 18 L -46 -34 Z"
                  fill="rgba(255,176,32,0.22)" stroke="#ffb020" stroke-width="4"/>
            <path d="M -16 6 L -4 18 L 20 -10" fill="none" stroke="#ffd98a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="0" y="102" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="16" font-weight="800">ESCUDO REAL</text>
          </g>

          <!-- Dashed vertical drop arrow from bleed hole down to question card during Beat 4 (behind label mask) -->
          <line id="s4-q-line" x1="450" y1="526" x2="450" y2="752" stroke="#ff3b5c" stroke-width="3.5" stroke-dasharray="8 7" opacity="0"/>

          <!-- Bottom pane labels -->
          <text x="220" y="698" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono" font-size="18" font-weight="800">PANEL 1</text>
          <rect x="400" y="676" width="100" height="30" rx="8" fill="#0b1220"/>
          <text x="450" y="698" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="18" font-weight="800">PANEL 2</text>
          <text x="679" y="698" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="18" font-weight="800">PANEL 3</text>
        </svg>
      </div>

      <!-- Lower Dynamic Callout / Mystery Question Card -->
      <div id="s4-role-strip" class="summary-strip" style="position:absolute;left:0;right:0;top:916px;opacity:0;">
        <span id="s4-role-text" style="color:#00e5ff;">PANEL 1 · SOLO PROTECTOR CONTRA ARAÑAZOS</span>
      </div>

      <!-- Beat 4B High-Tension Mystery Question Card ("¿cómo evita que el cristal se rompa?") -->
      <div id="s4-question-card" class="tech-card" style="position:absolute;left:0;right:0;top:912px;height:280px;
           border:2.5px solid rgba(255,59,92,0.82);background:rgba(24,9,18,0.94);
           box-shadow:0 0 46px rgba(255,59,92,0.28), 0 22px 54px rgba(0,0,0,0.62);
           padding:32px 38px;display:flex;align-items:center;gap:28px;opacity:0;">
        <div style="width:112px;height:112px;flex-shrink:0;border-radius:28px;background:rgba(255,176,32,0.16);
             border:3px solid #ffb020;display:flex;align-items:center;justify-content:center;
             font-family:var(--font-display);font-size:74px;font-weight:900;color:#ffb020;
             box-shadow:0 0 32px rgba(255,176,32,0.25);">
          ?
        </div>
        <div>
          <div style="font-family:var(--font-mono);font-size:20px;font-weight:800;letter-spacing:0.12em;color:#ff8ea1;margin-bottom:10px;">
            EL MISTERIO DEL PANEL CENTRAL
          </div>
          <div style="font-family:var(--font-display);font-size:36px;font-weight:900;line-height:1.18;color:#ffffff;">
            SI TIENE EL HUECO…<br/>
            <span style="color:#ffb020;">¿CÓMO EVITA QUE SE ROMPA?</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const pill1 = root.querySelector("#s4-pill-1");
  const pill2 = root.querySelector("#s4-pill-2");
  const pill3 = root.querySelector("#s4-pill-3");
  const glow1 = root.querySelector("#s4-glow-1");
  const glow2 = root.querySelector("#s4-glow-2");
  const glow3 = root.querySelector("#s4-glow-3");

  const scratchFx = root.querySelector("#s4-scratch-fx");
  const shieldFx = root.querySelector("#s4-shield-fx");
  const holeBeacon = root.querySelector("#s4-hole-beacon");
  const holeRing = root.querySelector("#s4-hole-ring");
  const pressArrows = root.querySelector("#s4-press-arrows");
  const paEls = [root.querySelector("#s4-pa-0"), root.querySelector("#s4-pa-1"), root.querySelector("#s4-pa-2")];
  const paExt = root.querySelector("#s4-pa-ext");
  const vaporG = root.querySelector("#s4-vapor-group");
  const vap1 = root.querySelector("#s4-vap-1");
  const vap2 = root.querySelector("#s4-vap-2");
  const vap3 = root.querySelector("#s4-vap-3");

  const roleStrip = root.querySelector("#s4-role-strip");
  const roleText = root.querySelector("#s4-role-text");
  const qLine = root.querySelector("#s4-q-line");
  const qCard = root.querySelector("#s4-question-card");

  function setPillActive(el, active, color, bg) {
    el.style.borderColor = active ? color : "rgba(148,179,219,0.24)";
    el.style.color = active ? color : "#7d93b0";
    el.style.background = active ? bg : "rgba(12,19,34,0.82)";
    el.style.boxShadow = active ? `0 0 24px ${bg}` : "none";
  }

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    const pRole1 = easeOutCubic(norm(t, sc.s4_start, sc.s4_start + 0.45));
    const pRole3 = easeOutCubic(norm(t, mk.t_escudo - 0.55, mk.t_escudo + 0.1));
    const pRole2 = easeOutCubic(norm(t, mk.t_medio - 1.35, mk.t_medio - 0.45));
    const pQ = easeOutCubic(norm(t, sc.s4b_start - 0.08, sc.s4b_start + 0.42));

    // Spotlights & top pills
    const active1 = t < mk.t_escudo - 0.55;
    const active3 = t >= mk.t_escudo - 0.55 && t < mk.t_medio - 1.35;
    const active2 = t >= mk.t_medio - 1.35;

    setPillActive(pill1, active1, "#00e5ff", "rgba(0,229,255,0.16)");
    setPillActive(pill3, active3, "#ffb020", "rgba(255,176,32,0.16)");
    setPillActive(pill2, active2, "#ff3b5c", "rgba(255,59,92,0.18)");

    glow1.setAttribute("opacity", (active1 ? 0.22 : 0.04).toFixed(3));
    glow3.setAttribute("opacity", (active3 ? 0.24 : 0.08 * pRole3).toFixed(3));
    glow2.setAttribute("opacity", (active2 ? 0.24 : 0.0).toFixed(3));

    // Beat 1: Scratch guard icon
    scratchFx.setAttribute("opacity", (pRole1 * (1 - pRole3 * 0.65)).toFixed(3));
    const fingerPush = Math.sin(t * 5.0) * 4;
    scratchFx.setAttribute("transform", `translate(${fingerPush.toFixed(1)}, 0)`);

    // Beat 2: Exterior shield emblem & pressure arrows
    shieldFx.setAttribute("opacity", pRole3.toFixed(3));
    pressArrows.setAttribute("opacity", pRole3.toFixed(3));
    paEls.forEach((el, idx) => {
      const w = 0.5 + 0.5 * Math.sin(t * 6.8 - idx * 0.9);
      el.setAttribute("transform", `translate(${lerp(-10, 10, w).toFixed(1)}, 0)`);
      el.setAttribute("opacity", lerp(0.45, 1.0, w).toFixed(3));
    });
    const wExt = 0.5 + 0.5 * Math.sin(t * 6.8);
    paExt.setAttribute("transform", `translate(${lerp(-10, 8, wExt).toFixed(1)}, 0)`);
    paExt.setAttribute("opacity", lerp(0.45, 1.0, wExt).toFixed(3));

    // Beat 3: Middle hole beacon + swirling frost/vapor wisps
    holeBeacon.setAttribute("opacity", pRole2.toFixed(3));
    const pulseR = 22 + 12 * (0.5 + 0.5 * Math.sin(t * 7.5));
    holeRing.setAttribute("r", pulseR.toFixed(1));

    vaporG.setAttribute("opacity", (pRole2 * 0.85).toFixed(3));
    vap1.setAttribute("cy", (240 + Math.sin(t * 2.1) * 14).toFixed(1));
    vap2.setAttribute("cy", (390 + Math.cos(t * 1.8) * 16).toFixed(1));
    vap3.setAttribute("cy", (520 + Math.sin(t * 2.4 + 1) * 12).toFixed(1));

    // Dynamic role strip (fades out once Question Card rises)
    roleStrip.style.opacity = ((1 - pQ) * pRole1).toFixed(3);
    if (active1) {
      roleText.textContent = "PANEL 1 · SOLO PROTECTOR CONTRA ARAÑAZOS";
      roleText.style.color = "#00e5ff";
      roleStrip.style.borderColor = "rgba(0,229,255,0.58)";
    } else if (active3) {
      roleText.textContent = "PANEL 3 · VERDADERO ESCUDO ESTRUCTURAL";
      roleText.style.color = "#ffd98a";
      roleStrip.style.borderColor = "rgba(255,176,32,0.65)";
    } else {
      roleText.textContent = "PANEL 2 · ÚNICO CON EL AGUJERO DE PURGA";
      roleText.style.color = "#ff9eb0";
      roleStrip.style.borderColor = "rgba(255,59,92,0.72)";
    }

    // Beat 4B: Tension Question Card
    qLine.setAttribute("opacity", pQ.toFixed(3));
    qCard.style.opacity = pQ.toFixed(3);
    qCard.style.transform = `translateY(${lerp(28, 0, easeOutCubic(pQ)).toFixed(1)}px) scale(${lerp(0.92, 1.0, easeOutBack(pQ)).toFixed(3)})`;
    if (t >= mk.t_como - 0.15) {
      const pulse = 0.5 + 0.5 * Math.sin((t - mk.t_como) * 8.5);
      qCard.style.boxShadow = `0 0 ${lerp(36, 68, pulse).toFixed(0)}px rgba(255,59,92,${lerp(0.24, 0.52, pulse).toFixed(2)}), 0 22px 54px rgba(0,0,0,0.62)`;
    }
  };
}
