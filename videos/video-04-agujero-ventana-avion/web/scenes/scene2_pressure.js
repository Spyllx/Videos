import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

// Deterministic hash scatter so gas molecules look organic, never lined up
const hash01 = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const CABIN_DOTS = Array.from({ length: 34 }, (_, i) => ({
  x: 18 + hash01(i * 3.1 + 1.0) * 246,
  y: 26 + hash01(i * 5.7 + 2.3) * 340,
  vx: (hash01(i * 7.3 + 4.1) - 0.5) * 54,
  vy: (hash01(i * 9.1 + 6.7) - 0.5) * 46,
  r: 3.6 + hash01(i * 2.9) * 2.6,
}));

const EXT_DOTS = Array.from({ length: 7 }, (_, i) => ({
  x: 24 + hash01(i * 11.3 + 9.0) * 228,
  y: 44 + hash01(i * 13.7 + 3.2) * 310,
  vx: (hash01(i * 4.7 + 8.1) - 0.5) * 24,
  vy: (hash01(i * 6.3 + 5.4) - 0.5) * 20,
  r: 3.8 + hash01(i * 8.2) * 1.8,
}));

export function mountScene2(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Beat 2A: Myth Bust Card -->
      <div id="s2a-panel" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;">
        <div class="tech-card" style="width:908px;padding:70px 52px;border-color:rgba(255,59,92,0.56);
             box-shadow:0 0 60px rgba(255,59,92,0.18), 0 24px 60px rgba(0,0,0,0.58);text-align:center;">
          <div style="font-family:var(--font-mono);font-size:24px;font-weight:700;letter-spacing:0.16em;color:#ff3b5c;margin-bottom:28px;">
            PRIMERA ACLARACIÓN
          </div>
          <div style="position:relative;display:inline-block;">
            <div style="font-family:var(--font-display);font-size:68px;font-weight:900;line-height:1.10;color:#f3f7fc;">
              ¿DEFECTO DE<br/>FÁBRICA?
            </div>
            <div id="s2a-strike" style="position:absolute;left:-26px;right:-26px;top:46%;height:14px;border-radius:99px;
                 background:linear-gradient(90deg,#ff3b5c,#ff7188);box-shadow:0 0 28px rgba(255,59,92,0.9);
                 transform-origin:left center;transform:rotate(-7deg) scaleX(0);"></div>
          </div>
          <div id="s2a-verdict" style="margin-top:48px;display:inline-flex;align-items:center;gap:14px;
               padding:18px 34px;border-radius:999px;background:rgba(255,59,92,0.14);border:2px solid rgba(255,59,92,0.78);
               font-family:var(--font-mono);font-size:25px;font-weight:700;letter-spacing:0.05em;color:#ff9eb0;opacity:0;">
            <span>✗</span><span>NO ES UN ERROR · ES INGENIERÍA</span>
          </div>
        </div>
      </div>

      <!-- Beat 2B: Altitude & Pressure Differential -->
      <div id="s2b-panel" style="position:absolute;inset:0;opacity:0;">
        <!-- Top Altitude Card -->
        <div class="tech-card" style="position:absolute;left:0;top:14px;width:952px;height:252px;
             border-color:rgba(255,176,32,0.52);padding:22px 28px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-family:var(--font-mono);font-size:18px;font-weight:700;letter-spacing:0.12em;color:#ffb020;">
                ALTITUD DE CRUCERO · FL330
              </div>
              <div style="display:flex;align-items:baseline;gap:18px;margin-top:6px;">
                <span id="s2b-alt-val" style="font-family:var(--font-mono);font-size:52px;font-weight:800;color:#ffffff;line-height:1;">0 m</span>
                <span style="font-family:var(--font-mono);font-size:22px;font-weight:700;color:#7ce8ff;">EXT: −50 °C</span>
              </div>
            </div>
            <div style="padding:10px 20px;border-radius:16px;background:rgba(255,59,92,0.16);border:1.5px solid rgba(255,59,92,0.6);text-align:right;">
              <div style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:#ff9eb0;letter-spacing:0.1em;">AIRE AFUERA</div>
              <div style="font-family:var(--font-mono);font-size:24px;font-weight:800;color:#ff4c6a;">MUY BAJA</div>
            </div>
          </div>

          <svg viewBox="0 0 896 108" width="896" height="108" style="display:block;margin-top:14px;">
            <defs>
              <linearGradient id="s2AltGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.35"/>
                <stop offset="100%" stop-color="#ffb020" stop-opacity="0.95"/>
              </linearGradient>
            </defs>
            <!-- Grid baseline -->
            <line x1="20" y1="92" x2="876" y2="92" stroke="rgba(148,179,219,0.28)" stroke-width="2" stroke-dasharray="6 6"/>
            <line x1="20" y1="26" x2="876" y2="26" stroke="rgba(255,176,32,0.25)" stroke-width="1.5" stroke-dasharray="5 8"/>
            <text x="20" y="18" fill="#ffb020" font-family="JetBrains Mono" font-size="14" font-weight="700">10,000 m</text>
            <text x="20" y="106" fill="#9bb0cb" font-family="JetBrains Mono" font-size="13" font-weight="600">0 m (NIVEL DEL MAR)</text>
            <!-- Flight path -->
            <path d="M 40 90 C 260 90, 420 26, 820 26" fill="none" stroke="rgba(255,176,32,0.2)" stroke-width="4"/>
            <path id="s2b-climb-path" d="M 40 90 C 260 90, 420 26, 820 26" fill="none" stroke="url(#s2AltGrad)" stroke-width="5" stroke-linecap="round"/>
            <!-- Airplane icon -->
            <g id="s2b-plane" transform="translate(40, 90) rotate(-14)">
              <path d="M -22 2 L 26 0 L 34 3 L 26 7 L -22 8 L -28 -6 L -20 -6 L -12 2 Z" fill="#ffffff" stroke="#00e5ff" stroke-width="1.5"/>
              <path d="M -4 3 L 8 -12 L 15 -12 L 8 3 Z" fill="#dce8f8"/>
              <path d="M -4 6 L 6 16 L 12 16 L 7 6 Z" fill="#a8bed9"/>
            </g>
          </svg>
        </div>

        <!-- Main Pressure Differential Comparison Card -->
        <div class="tech-card" style="position:absolute;left:0;top:290px;width:952px;height:756px;
             border-color:rgba(0,229,255,0.46);padding:26px 30px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <span style="font-family:var(--font-mono);font-size:21px;font-weight:700;letter-spacing:0.1em;color:#00e5ff;">
              DIFERENCIA DE PRESIÓN (ΔP)
            </span>
            <span id="s2b-dp-pill" style="padding:7px 18px;border-radius:999px;background:rgba(255,176,32,0.16);border:1.5px solid rgba(255,176,32,0.65);
                  font-family:var(--font-mono);font-size:19px;font-weight:800;color:#ffd98a;">
              ΔP ≈ 49 kPa →
            </span>
          </div>

          <svg viewBox="0 0 892 618" width="892" height="618" style="display:block;margin:0 auto;">
            <defs>
              <linearGradient id="s2CabBar" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stop-color="#0095b8"/>
                <stop offset="100%" stop-color="#00e5ff"/>
              </linearGradient>
              <linearGradient id="s2ExtBar" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stop-color="#a81d39"/>
                <stop offset="100%" stop-color="#ff3b5c"/>
              </linearGradient>
              <linearGradient id="s2WinWall" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#7ce8ff" stop-opacity="0.72"/>
                <stop offset="50%" stop-color="#d8f7ff" stop-opacity="0.90"/>
                <stop offset="100%" stop-color="#3c6684" stop-opacity="0.78"/>
              </linearGradient>
            </defs>

            <!-- LEFT: CABIN INTERIOR -->
            <g transform="translate(14, 16)">
              <rect x="0" y="0" width="320" height="584" rx="22" fill="rgba(0,229,255,0.06)" stroke="rgba(0,229,255,0.45)" stroke-width="2"/>
              <text x="160" y="38" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="20" font-weight="800" letter-spacing="1.2">CABINA · INTERIOR</text>
              <text x="160" y="64" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="16" font-weight="600">22 °C · PRESURIZADA</text>

              <!-- Molecule chamber -->
              <rect x="18" y="84" width="284" height="394" rx="16" fill="rgba(4,10,20,0.72)" stroke="rgba(0,229,255,0.22)" stroke-width="1.5"/>
              <!-- Pressure fill bar behind dots -->
              <rect id="s2b-cab-bar" x="28" y="138" width="264" height="330" rx="12" fill="url(#s2CabBar)" opacity="0.22"/>
              <g id="s2b-cab-dots" transform="translate(18, 84)"></g>

              <!-- Numeric readout -->
              <text id="s2b-cab-val" x="160" y="534" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="48" font-weight="800">75 kPa</text>
              <text x="160" y="564" text-anchor="middle" fill="#8df5ff" font-family="JetBrains Mono" font-size="16" font-weight="700">≈ 0.75 atm · RESPIRABLE</text>
            </g>

            <!-- CENTER: WINDOW BARRIER + OUTWARD FORCE ARROWS -->
            <g transform="translate(418, 16)">
              <!-- Aluminum frame top & bottom -->
              <rect x="-12" y="42" width="80" height="58" rx="10" fill="#2a3952" stroke="#627b9e" stroke-width="2"/>
              <rect x="-12" y="476" width="80" height="58" rx="10" fill="#2a3952" stroke="#627b9e" stroke-width="2"/>
              <!-- Acrylic wall -->
              <rect id="s2b-wall" x="16" y="100" width="24" height="376" rx="4" fill="url(#s2WinWall)" stroke="#b3f4ff" stroke-width="2"/>
              <text x="28" y="28" text-anchor="middle" fill="#d9e8f8" font-family="JetBrains Mono" font-size="16" font-weight="800" letter-spacing="1.2">CRISTAL</text>
              <text x="28" y="566" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="16" font-weight="800">EMPUJE →</text>
            </g>

            <!-- Outward force arrows crossing from Cabin toward Exterior -->
            <g id="s2b-arrows"></g>

            <!-- RIGHT: EXTERIOR -->
            <g transform="translate(558, 16)">
              <rect x="0" y="0" width="320" height="584" rx="22" fill="rgba(255,59,92,0.06)" stroke="rgba(255,59,92,0.48)" stroke-width="2"/>
              <text x="160" y="38" text-anchor="middle" fill="#ff4c6a" font-family="JetBrains Mono" font-size="20" font-weight="800" letter-spacing="1.2">EXTERIOR · 10,000 m</text>
              <text x="160" y="64" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="16" font-weight="600">−50 °C · BAJA DENSIDAD</text>

              <!-- Molecule chamber -->
              <rect x="18" y="84" width="284" height="394" rx="16" fill="rgba(4,10,20,0.72)" stroke="rgba(255,59,92,0.25)" stroke-width="1.5"/>
              <rect id="s2b-ext-bar" x="28" y="354" width="264" height="114" rx="12" fill="url(#s2ExtBar)" opacity="0.28"/>
              <g id="s2b-ext-dots" transform="translate(18, 84)"></g>

              <!-- Numeric readout -->
              <text id="s2b-ext-val" x="160" y="534" text-anchor="middle" fill="#ff4c6a" font-family="JetBrains Mono" font-size="48" font-weight="800">26 kPa</text>
              <text x="160" y="564" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="16" font-weight="700">≈ 0.26 atm · CASI VACÍO</text>
            </g>
          </svg>
        </div>

        <!-- Bottom Lethal Risk Warning Strip -->
        <div id="s2b-warning" style="position:absolute;left:0;right:0;top:1076px;
             display:flex;align-items:center;justify-content:space-between;gap:22px;
             padding:22px 30px;border-radius:22px;background:rgba(28,10,18,0.94);
             border:2px solid rgba(255,59,92,0.8);box-shadow:0 0 36px rgba(255,59,92,0.25);opacity:0;">
          <div style="display:flex;align-items:center;gap:18px;">
            <div style="width:64px;height:64px;border-radius:18px;background:rgba(255,59,92,0.2);border:2px solid #ff3b5c;
                 display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:32px;font-weight:800;color:#ff4c6a;">
              ⚠
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:800;letter-spacing:0.08em;color:#ff8ea1;">
                SI EL CRISTAL FALLA
              </div>
              <div style="font-family:var(--font-display);font-size:26px;font-weight:800;color:#ffffff;margin-top:2px;">
                DESCOMPRESIÓN EXPLOSIVA LETAL
              </div>
            </div>
          </div>
          <div style="padding:12px 22px;border-radius:16px;background:rgba(255,59,92,0.22);border:1.5px solid #ff3b5c;text-align:center;">
            <div style="font-family:var(--font-mono);font-size:15px;font-weight:700;color:#ff9eb0;">SUPERVIVENCIA</div>
            <div id="s2b-timer" style="font-family:var(--font-mono);font-size:34px;font-weight:800;color:#ffffff;line-height:1.05;">&lt; 60 s</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Populate molecules
  const cabDotsG = root.querySelector("#s2b-cab-dots");
  const cabDotEls = CABIN_DOTS.map((d) => {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("r", d.r.toFixed(1));
    c.setAttribute("fill", "#00e5ff");
    c.setAttribute("opacity", "0.78");
    cabDotsG.appendChild(c);
    return { el: c, ...d };
  });

  const extDotsG = root.querySelector("#s2b-ext-dots");
  const extDotEls = EXT_DOTS.map((d) => {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("r", d.r.toFixed(1));
    c.setAttribute("fill", "#ff5e78");
    c.setAttribute("opacity", "0.72");
    extDotsG.appendChild(c);
    return { el: c, ...d };
  });

  // Outward pressure arrows pushing left->right onto window wall
  const arrowsG = root.querySelector("#s2b-arrows");
  const arrowYs = [165, 240, 315, 390, 465];
  const arrowEls = arrowYs.map((ay) => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = `
      <line x1="336" y1="${ay}" x2="416" y2="${ay}" stroke="#ffb020" stroke-width="6" stroke-linecap="round"/>
      <polygon points="430,${ay} 410,${ay - 12} 410,${ay + 12}" fill="#ffb020"/>
    `;
    arrowsG.appendChild(g);
    return g;
  });

  const p2a = root.querySelector("#s2a-panel");
  const strike = root.querySelector("#s2a-strike");
  const verdict = root.querySelector("#s2a-verdict");
  const p2b = root.querySelector("#s2b-panel");

  const altVal = root.querySelector("#s2b-alt-val");
  const climbPath = root.querySelector("#s2b-climb-path");
  const planeEl = root.querySelector("#s2b-plane");
  const cabBar = root.querySelector("#s2b-cab-bar");
  const extBar = root.querySelector("#s2b-ext-bar");
  const extVal = root.querySelector("#s2b-ext-val");
  const dpPill = root.querySelector("#s2b-dp-pill");
  const wall = root.querySelector("#s2b-wall");
  const warning = root.querySelector("#s2b-warning");

  const pathLen = climbPath.getTotalLength ? climbPath.getTotalLength() : 820;
  climbPath.style.strokeDasharray = `${pathLen}`;

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // 2A -> 2B switch
    const switchP = easeInOutCubic(norm(t, sc.s2b_start - 0.14, sc.s2b_start + 0.24));
    p2a.style.opacity = (1 - switchP).toFixed(3);
    p2a.style.transform = `scale(${lerp(1.0, 0.94, switchP).toFixed(3)})`;
    p2b.style.opacity = switchP.toFixed(3);
    p2b.style.transform = `translateY(${lerp(24, 0, switchP).toFixed(1)}px)`;

    // Beat 2A strike on "defecto"
    const stP = easeOutCubic(norm(t, mk.t_defecto - 0.08, mk.t_defecto + 0.28));
    strike.style.transform = `rotate(-7deg) scaleX(${stP.toFixed(3)})`;
    const vP = norm(t, mk.t_defecto + 0.18, mk.t_defecto + 0.56);
    verdict.style.opacity = easeOutCubic(vP).toFixed(3);
    verdict.style.transform = `scale(${lerp(0.86, 1.0, easeOutBack(vP)).toFixed(3)})`;

    // Beat 2B altitude climb synced to "diez mil metros" -> "presion"
    const climbP = easeInOutCubic(norm(t, mk.t_diez - 0.05, mk.t_presion + 0.85));
    const altNum = Math.round(lerp(0, 10000, climbP) / 100) * 100;
    altVal.textContent = `${altNum.toLocaleString("en-US")} m`;
    climbPath.style.strokeDashoffset = (pathLen * (1 - climbP)).toFixed(1);

    if (climbPath.getPointAtLength) {
      const pt = climbPath.getPointAtLength(pathLen * climbP);
      const pt2 = climbPath.getPointAtLength(Math.min(pathLen, pathLen * climbP + 4));
      const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * (180 / Math.PI);
      planeEl.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
    }

    // Pressure drops outside from 101 kPa -> 26 kPa as plane climbs
    const extKpa = Math.round(lerp(101, 26, climbP));
    const cabKpa = 75;
    extVal.textContent = `${extKpa} kPa`;
    const cabH = 330;
    const extH = lerp(330, 114, climbP);
    cabBar.setAttribute("y", (468 - cabH).toFixed(1));
    cabBar.setAttribute("height", cabH.toFixed(1));
    extBar.setAttribute("y", (468 - extH).toFixed(1));
    extBar.setAttribute("height", extH.toFixed(1));

    const dp = Math.max(0, cabKpa - extKpa);
    dpPill.textContent = dp > 12 ? `ΔP ≈ ${dp} kPa →` : `IGUALADA`;

    // Molecules drift smoothly
    cabDotEls.forEach((d) => {
      const px = ((d.x + d.vx * t) % 248 + 248) % 248 + 18;
      const py = ((d.y + d.vy * t) % 344 + 344) % 344 + 26;
      d.el.setAttribute("cx", px.toFixed(1));
      d.el.setAttribute("cy", py.toFixed(1));
    });
    extDotEls.forEach((d) => {
      const px = ((d.x + d.vx * t) % 230 + 230) % 230 + 26;
      const py = ((d.y + d.vy * t) % 320 + 320) % 320 + 44;
      d.el.setAttribute("cx", px.toFixed(1));
      d.el.setAttribute("cy", py.toFixed(1));
    });

    // Outward pressure arrows pulse & push right as ΔP rises
    const arrOn = easeOutCubic(norm(t, mk.t_presion - 0.15, mk.t_presion + 0.55));
    arrowEls.forEach((g, idx) => {
      const wave = 0.5 + 0.5 * Math.sin(t * 7.2 - idx * 0.7);
      const shiftX = lerp(-12, 8, wave);
      g.setAttribute("transform", `translate(${shiftX.toFixed(1)}, 0)`);
      g.setAttribute("opacity", (arrOn * lerp(0.45, 1.0, wave)).toFixed(3));
    });

    // Subtle flexing vibration on window wall once high ΔP hits
    const bow = arrOn * (Math.sin(t * 14) * 1.4 + 2.5);
    wall.setAttribute("x", (16 + bow).toFixed(1));

    // Warning strip pops in at "minuto"
    const wP = norm(t, mk.t_minuto - 0.55, mk.t_minuto - 0.05);
    warning.style.opacity = easeOutCubic(wP).toFixed(3);
    warning.style.transform = `translateY(${lerp(24, 0, easeOutCubic(wP)).toFixed(1)}px) scale(${lerp(0.92, 1.0, easeOutBack(wP)).toFixed(3)})`;
    // Subtle pulse on "fallara"
    if (t >= mk.t_fallara - 0.1) {
      const pulse = 0.5 + 0.5 * Math.sin((t - mk.t_fallara) * 10);
      warning.style.boxShadow = `0 0 ${lerp(28, 56, pulse).toFixed(0)}px rgba(255,59,92,${lerp(0.22, 0.55, pulse).toFixed(2)})`;
    }
  };
}
