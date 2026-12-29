import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

const COATS = [
  { name: "IMPRIMACIÓN", kg: 140, color: "#4e6179", stroke: "#7a92b0" },
  { name: "BASE OSCURA", kg: 150, color: "#2c3749", stroke: "#4c5f7c" },
  { name: "PIGMENTO", kg: 160, color: "#19202e", stroke: "#ff3b5c" },
  { name: "SELLADOR", kg: 100, color: "#0f1522", stroke: "#ffb020" },
];

export function mountScene3(root) {
  const chipsHTML = COATS.map((c, i) => `
    <div id="s3-chip-${i}" style="flex:1;padding:10px 8px;border-radius:14px;text-align:center;
         background:rgba(10,16,28,0.8);border:1.5px solid rgba(155,176,203,0.22);
         font-family:var(--font-mono);font-size:15px;font-weight:700;letter-spacing:0.04em;color:#7e93b0;">
      <div>${c.name}</div>
      <div style="font-size:14px;margin-top:2px;color:#c9d6e8;">+${c.kg} kg</div>
    </div>
  `).join("");

  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Top Paint Coating Strip -->
      <div class="tech-card" style="position:absolute;left:0;top:10px;width:952px;height:330px;
           border-color:rgba(255,176,32,0.42);padding:24px 30px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.12em;color:#ffb020;">
            CAPAS DE PINTURA · FUSELAJE COMPLETO
          </span>
          <span id="s3-layer-count" style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:#f3f7fc;">
            0 / 4 CAPAS
          </span>
        </div>

        <svg viewBox="0 0 890 156" width="890" height="156" style="display:block;margin:2px auto 14px;">
          <defs>
            <clipPath id="s3JetClip">
              <path d="M 105 92 C 105 60 155 40 220 40 L 665 40 C 718 40 760 58 776 80 L 826 12 L 856 12 L 842 86 C 844 96 832 110 812 116 C 770 128 690 132 580 132 L 210 132 C 150 132 105 118 105 92 Z"/>
            </clipPath>
          </defs>
          <!-- Base white jet outline + subtle backdrop glow -->
          <ellipse cx="470" cy="88" rx="390" ry="52" fill="rgba(255,176,32,0.06)"/>
          <path d="M 105 92 C 105 60 155 40 220 40 L 665 40 C 718 40 760 58 776 80 L 826 12 L 856 12 L 842 86 C 844 96 832 110 812 116 C 770 128 690 132 580 132 L 210 132 C 150 132 105 118 105 92 Z"
                fill="#e7eef8" stroke="#9db4d0" stroke-width="3"/>
          <!-- Sequential paint sweeps clipped to jet hull -->
          <g clip-path="url(#s3JetClip)">
            <rect id="s3-sweep-0" x="95" y="0" width="0" height="156" fill="#5b6f8a" opacity="0.90"/>
            <rect id="s3-sweep-1" x="95" y="0" width="0" height="156" fill="#354359" opacity="0.92"/>
            <rect id="s3-sweep-2" x="95" y="0" width="0" height="156" fill="#1e2738" opacity="0.94"/>
            <rect id="s3-sweep-3" x="95" y="0" width="0" height="156" fill="#141b29" opacity="0.78"/>
            <!-- Subtle spray nozzle sweep glow -->
            <rect id="s3-spray-bar" x="95" y="0" width="10" height="156" fill="#ffb020" opacity="0"/>
          </g>
          <!-- Crisp outer rim border kept above paint sweeps so dark hull stays razor sharp -->
          <path d="M 105 92 C 105 60 155 40 220 40 L 665 40 C 718 40 760 58 776 80 L 826 12 L 856 12 L 842 86 C 844 96 832 110 812 116 C 770 128 690 132 580 132 L 210 132 C 150 132 105 118 105 92 Z"
                fill="none" stroke="rgba(220,235,255,0.68)" stroke-width="2.5"/>
          <!-- Foreground wing & engine for unmistakable airliner silhouette -->
          <path d="M 380 108 L 542 108 L 574 144 C 576 148 570 152 562 150 L 420 132 Z" fill="#2c3a4f" stroke="rgba(220,235,255,0.45)" stroke-width="2"/>
          <rect x="378" y="128" width="66" height="22" rx="10" fill="#212d40" stroke="rgba(220,235,255,0.45)" stroke-width="1.8"/>
          <!-- Crisp cockpit/windows stay visible above paint -->
          <path d="M 134 68 C 146 53 166 49 188 49 L 192 68 Z" fill="#0c1524" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>
          <g fill="rgba(255,255,255,0.52)">
            ${Array.from({ length: 16 }, (_, k) => `<rect x="${222 + k * 28}" y="66" width="12" height="18" rx="4"/>`).join("")}
          </g>
        </svg>

        <div style="display:flex;gap:12px;">
          ${chipsHTML}
        </div>
      </div>

      <!-- SPLIT PANEL: VIRTUAL BALANCE SCALE + FUEL INDICATOR -->
      <div style="position:absolute;left:0;top:368px;width:952px;height:778px;display:flex;align-items:stretch;">

        <!-- LEFT: VIRTUAL BALANCE SCALE -->
        <div class="tech-card" style="width:438px;height:778px;border-color:rgba(255,59,92,0.52);
             box-shadow:0 0 38px rgba(255,59,92,0.12), 0 18px 46px rgba(0,0,0,0.5);padding:26px 22px;display:flex;flex-direction:column;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.1em;color:#ff8ea1;">
              BALANZA VIRTUAL
            </span>
            <span style="font-family:var(--font-mono);font-size:17px;color:#9bb0cb;">PESO EXTRA</span>
          </div>

          <svg viewBox="0 0 394 505" width="394" height="505" style="display:block;margin:0 auto;">
            <!-- Pedestal base -->
            <rect x="64" y="424" width="266" height="54" rx="16" fill="#131c2e" stroke="rgba(155,176,203,0.35)" stroke-width="2"/>
            <!-- Vertical column -->
            <rect x="184" y="218" width="26" height="210" rx="8" fill="#1c273c" stroke="rgba(155,176,203,0.3)" stroke-width="2"/>
            <!-- Fulcrum pivot -->
            <polygon points="197,204 176,238 218,238" fill="#00e5ff" opacity="0.85"/>
            <circle cx="197" cy="224" r="9" fill="#070b14" stroke="#00e5ff" stroke-width="3"/>

            <!-- Pivoting beam group -->
            <g id="s3-beam" transform="translate(197, 224) rotate(0)">
              <rect x="-152" y="-7" width="304" height="14" rx="7" fill="#dce6f4"/>
              <circle cx="-138" cy="0" r="8" fill="#00e5ff"/>
              <circle cx="138" cy="0" r="8" fill="#ff3b5c"/>
            </g>

            <!-- Left counter-reference pan (white paint baseline) -->
            <g id="s3-pan-left" transform="translate(59, 224)">
              <line x1="0" y1="0" x2="-34" y2="86" stroke="#7d93b0" stroke-width="2"/>
              <line x1="0" y1="0" x2="34" y2="86" stroke="#7d93b0" stroke-width="2"/>
              <path d="M -46 86 L 46 86 L 34 104 L -34 104 Z" fill="#1c273c" stroke="#00e5ff" stroke-width="2"/>
              <rect x="-26" y="64" width="52" height="22" rx="6" fill="#f0f5fc" stroke="#00e5ff" stroke-width="1.5"/>
              <text x="0" y="80" text-anchor="middle" fill="#0b1526" font-family="JetBrains Mono" font-size="11" font-weight="800">BLANCO</text>
            </g>

            <!-- Right heavy paint pan -->
            <g id="s3-pan-right" transform="translate(335, 224)">
              <line x1="0" y1="0" x2="-66" y2="88" stroke="#ff7188" stroke-width="2"/>
              <line x1="0" y1="0" x2="66" y2="88" stroke="#ff7188" stroke-width="2"/>
              <path d="M -72 88 L 72 88 L 54 106 L -54 106 Z" fill="#211824" stroke="#ff3b5c" stroke-width="2.5"/>
              <!-- Stacked paint blocks dropped in deterministically -->
              ${COATS.map((c, i) => `
                <g id="s3-block-${i}" opacity="0" transform="translate(0, -160)">
                  <rect x="-46" y="${62 - i * 28}" width="92" height="26" rx="6" fill="${c.color}" stroke="${c.stroke}" stroke-width="2"/>
                  <text x="0" y="${79 - i * 28}" text-anchor="middle" fill="#f3f7fc" font-family="JetBrains Mono" font-size="11" font-weight="700">+${c.kg} kg</text>
                </g>
              `).join("")}
            </g>
          </svg>

          <!-- Digital LCD readout -->
          <div id="s3-lcd" style="margin-top:auto;padding:22px 18px;border-radius:20px;background:#060a12;
               border:2px solid rgba(255,59,92,0.58);text-align:center;box-shadow:inset 0 0 26px rgba(255,59,92,0.12);">
            <div style="font-family:var(--font-mono);font-size:16px;font-weight:700;letter-spacing:0.12em;color:#9bb0cb;">PESO AÑADIDO</div>
            <div id="s3-kg-val" style="font-family:var(--font-mono);font-size:64px;font-weight:800;line-height:1.1;color:#ff4263;margin:6px 0 4px;">
              +0 kg
            </div>
            <div id="s3-kilos-badge" style="font-family:var(--font-mono);font-size:17px;font-weight:700;letter-spacing:0.08em;color:#ffb020;opacity:0;">
              ⚠ CIENTOS DE KILOS EXTRA
            </div>
          </div>
        </div>

        <!-- CENTER CONDUIT -->
        <div style="width:76px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;">
          <div style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:#ffb020;writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:0.16em;">
            MÁS PESO
          </div>
          <svg viewBox="0 0 60 120" width="60" height="120">
            <path id="s3-arrow-0" d="M 14 28 L 46 60 L 14 92" fill="none" stroke="#ff3b5c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.25"/>
            <path id="s3-arrow-1" d="M 2 28 L 34 60 L 2 92" fill="none" stroke="#ffb020" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.25"/>
          </svg>
        </div>

        <!-- RIGHT: FUEL INDICATOR -->
        <div class="tech-card" style="width:438px;height:778px;border-color:rgba(255,176,32,0.52);
             box-shadow:0 0 38px rgba(255,176,32,0.12), 0 18px 46px rgba(0,0,0,0.5);padding:26px 22px;display:flex;flex-direction:column;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.1em;color:#ffd073;">
              COMBUSTIBLE
            </span>
            <span style="font-family:var(--font-mono);font-size:17px;color:#9bb0cb;">POR VUELO</span>
          </div>

          <!-- Analog Burn-Rate Gauge -->
          <svg viewBox="0 0 380 250" width="380" height="250" style="display:block;margin:6px auto 0;">
            <defs>
              <linearGradient id="s3DialGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#22e58a"/>
                <stop offset="52%" stop-color="#ffb020"/>
                <stop offset="100%" stop-color="#ff3b5c"/>
              </linearGradient>
            </defs>
            <!-- Background track arc -->
            <path d="M 48 202 A 142 142 0 0 1 332 202" fill="none" stroke="#182338" stroke-width="24" stroke-linecap="round"/>
            <!-- Colored active arc -->
            <path id="s3-dial-arc" d="M 48 202 A 142 142 0 0 1 332 202" fill="none" stroke="url(#s3DialGrad)" stroke-width="24" stroke-linecap="round" stroke-dasharray="446" stroke-dashoffset="446"/>
            <!-- Tick labels -->
            <text x="48" y="236" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono" font-size="16" font-weight="700">MIN</text>
            <text x="190" y="34" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="16" font-weight="700">QUEMA / H</text>
            <text x="332" y="236" text-anchor="middle" fill="#ff3b5c" font-family="JetBrains Mono" font-size="16" font-weight="700">MAX</text>
            <!-- Needle -->
            <g id="s3-needle" transform="translate(190, 202) rotate(-78)">
              <polygon points="-6,0 0,-124 6,0" fill="#ffffff"/>
              <circle cx="0" cy="0" r="16" fill="#0c1322" stroke="#ffb020" stroke-width="4"/>
            </g>
          </svg>

          <!-- Fuel Tank Bar -->
          <div style="margin:18px 8px 0;padding:22px 22px;border-radius:20px;background:#060a12;border:1.5px solid rgba(155,176,203,0.25);flex:1;display:flex;flex-direction:column;">
            <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:16px;font-weight:700;color:#9bb0cb;margin-bottom:14px;">
              <span>TANQUE ACTIVO</span>
              <span id="s3-tank-pct" style="color:#ffb020;">100%</span>
            </div>
            <div style="position:relative;flex:1;min-height:170px;border-radius:16px;background:#101829;border:2px solid rgba(255,176,32,0.35);overflow:hidden;">
              <!-- Reference white-plane fuel mark -->
              <div style="position:absolute;left:0;right:0;top:24%;border-top:2px dashed rgba(0,229,255,0.65);z-index:3;">
                <span style="position:absolute;right:8px;top:-24px;font-family:var(--font-mono);font-size:12px;font-weight:700;color:#00e5ff;">REF. BLANCO</span>
              </div>
              <!-- Liquid fill -->
              <div id="s3-fuel-fill" style="position:absolute;left:0;right:0;bottom:0;height:86%;
                   background:linear-gradient(180deg, #ffbd44 0%, #ff7b1c 65%, #ff3b5c 100%);
                   box-shadow:0 0 28px rgba(255,140,30,0.45);"></div>
            </div>
            <div id="s3-fuel-alert" style="margin-top:16px;padding:12px 14px;border-radius:14px;text-align:center;
                 background:rgba(255,59,92,0.16);border:1.5px solid rgba(255,59,92,0.65);
                 font-family:var(--font-mono);font-size:19px;font-weight:700;color:#ff94a7;opacity:0;">
              ▲ +CONSUMO CADA VUELO
            </div>
          </div>
        </div>
      </div>

      <!-- Summary Strip -->
      <div id="s3-summary" class="summary-strip" style="position:absolute;left:0;right:0;top:1182px;border-color:rgba(255,176,32,0.58);opacity:0;">
        <span style="color:#c9d6e8;">PINTURA OSCURA</span>
        <span style="color:#ffb020;">=</span>
        <span style="color:#ff3b5c;">+PESO</span>
        <span style="color:#ffb020;">=</span>
        <span style="color:#ffb020;">+COMBUSTIBLE</span>
      </div>
    </div>
  `;

  const layerCount = root.querySelector("#s3-layer-count");
  const sprayBar = root.querySelector("#s3-spray-bar");
  const beam = root.querySelector("#s3-beam");
  const panLeft = root.querySelector("#s3-pan-left");
  const panRight = root.querySelector("#s3-pan-right");
  const kgVal = root.querySelector("#s3-kg-val");
  const kilosBadge = root.querySelector("#s3-kilos-badge");
  const dialArc = root.querySelector("#s3-dial-arc");
  const needle = root.querySelector("#s3-needle");
  const fuelFill = root.querySelector("#s3-fuel-fill");
  const tankPct = root.querySelector("#s3-tank-pct");
  const fuelAlert = root.querySelector("#s3-fuel-alert");
  const arrow0 = root.querySelector("#s3-arrow-0");
  const arrow1 = root.querySelector("#s3-arrow-1");
  const summary = root.querySelector("#s3-summary");

  const sweeps = COATS.map((_, i) => root.querySelector(`#s3-sweep-${i}`));
  const chips = COATS.map((_, i) => root.querySelector(`#s3-chip-${i}`));
  const blocks = COATS.map((_, i) => root.querySelector(`#s3-block-${i}`));

  return function render(t, timeline) {
    const s3 = timeline.scenes.s3_start;
    const mk = timeline.markers;
    const dropSpan = Math.max(1.8, mk.t_kilos - (s3 + 0.45));

    let totalKg = 0;
    let activeLayers = 0;
    let sprayingX = -1;

    COATS.forEach((c, i) => {
      const startT = s3 + 0.45 + i * (dropSpan / 3.6);
      const sweepP = easeInOutCubic(norm(t, startT - 0.18, startT + 0.34));
      sweeps[i].setAttribute("width", (sweepP * 780).toFixed(1));
      if (sweepP > 0.02 && sweepP < 0.98) {
        sprayingX = 95 + sweepP * 780;
      }

      if (sweepP > 0.15) {
        activeLayers = i + 1;
        chips[i].style.borderColor = c.stroke;
        chips[i].style.background = "rgba(255,176,32,0.12)";
        chips[i].style.color = "#ffffff";
      } else {
        chips[i].style.borderColor = "rgba(155,176,203,0.22)";
        chips[i].style.background = "rgba(10,16,28,0.8)";
        chips[i].style.color = "#7e93b0";
      }

      // Drop paint block onto virtual balance pan
      const dropP = norm(t, startT + 0.05, startT + 0.45);
      if (dropP > 0) {
        const yOff = lerp(-170, 0, easeOutBack(dropP));
        blocks[i].setAttribute("opacity", easeOutCubic(norm(dropP, 0, 0.25)).toFixed(2));
        blocks[i].setAttribute("transform", `translate(0, ${yOff.toFixed(1)})`);
      } else {
        blocks[i].setAttribute("opacity", "0");
      }

      totalKg += c.kg * easeOutCubic(dropP);
    });

    layerCount.textContent = `${activeLayers} / 4 CAPAS`;
    if (sprayingX > 0) {
      sprayBar.setAttribute("x", sprayingX.toFixed(1));
      sprayBar.setAttribute("opacity", "0.75");
    } else {
      sprayBar.setAttribute("opacity", "0");
    }

    // Balance tilt directly proportional to weight ratio
    const weightRatio = clamp(totalKg / 550);
    const angleDeg = lerp(0, 12.5, weightRatio);
    const rad = (angleDeg * Math.PI) / 180;
    const dx = 138 * Math.cos(rad);
    const dy = 138 * Math.sin(rad);

    beam.setAttribute("transform", `translate(197, 224) rotate(${angleDeg.toFixed(2)})`);
    panLeft.setAttribute("transform", `translate(${(197 - dx).toFixed(1)}, ${(224 - dy).toFixed(1)})`);
    panRight.setAttribute("transform", `translate(${(197 + dx).toFixed(1)}, ${(224 + dy).toFixed(1)})`);

    kgVal.textContent = `+${Math.round(totalKg)} kg`;
    const kP = norm(t, mk.t_kilos - 0.12, mk.t_kilos + 0.3);
    kilosBadge.style.opacity = easeOutCubic(kP).toFixed(3);

    // Animated conduit chevrons
    const pA0 = 0.25 + 0.75 * Math.max(0, Math.sin(t * 7.5));
    const pA1 = 0.25 + 0.75 * Math.max(0, Math.sin(t * 7.5 - 1.1));
    arrow0.setAttribute("opacity", (weightRatio > 0.1 ? pA0 : 0.2).toFixed(2));
    arrow1.setAttribute("opacity", (weightRatio > 0.1 ? pA1 : 0.2).toFixed(2));

    // Fuel dial & tank drain driven by weight + redline push on "combustible"
    const fuelSurge = easeInOutCubic(norm(t, mk.t_combustible - 0.4, mk.t_combustible + 0.55));
    const burnLevel = clamp(weightRatio * 0.68 + fuelSurge * 0.30);
    const needleDeg = lerp(-78, 76, burnLevel);
    needle.setAttribute("transform", `translate(190, 202) rotate(${needleDeg.toFixed(1)})`);
    dialArc.setAttribute("stroke-dashoffset", (446 * (1 - burnLevel)).toFixed(1));

    const tankVal = lerp(92, 34, clamp(weightRatio * 0.45 + fuelSurge * 0.55));
    fuelFill.style.height = `${tankVal.toFixed(1)}%`;
    tankPct.textContent = `${Math.round(tankVal)}%`;

    const faP = norm(t, mk.t_combustible - 0.1, mk.t_combustible + 0.35);
    fuelAlert.style.opacity = easeOutCubic(faP).toFixed(3);

    const sumP = norm(t, mk.t_combustible + 0.1, mk.t_combustible + 0.55);
    summary.style.opacity = easeOutCubic(sumP).toFixed(3);
    summary.style.transform = `translateY(${lerp(16, 0, easeOutCubic(sumP)).toFixed(1)}px)`;
  };
}
