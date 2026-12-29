import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

function rivetStrip(xStart, xEnd, y, step = 42) {
  let s = "";
  for (let x = xStart; x <= xEnd; x += step) {
    s += `<circle cx="${x}" cy="${y}" r="3" fill="#89a0bd" opacity="0.72"/>`;
    s += `<circle cx="${x - 0.9}" cy="${y - 0.9}" r="1.2" fill="#e6f0fc" opacity="0.8"/>`;
  }
  return s;
}

export function mountScene3(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Beat 3A: Myth Discard (Hole for breathing -> instant freeze) -->
      <div id="s3a-panel" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:26px;">
        <div class="tech-card" style="width:952px;height:860px;border-color:rgba(124,232,255,0.48);padding:28px 30px;
             box-shadow:0 0 46px rgba(0,229,255,0.14), 0 22px 54px rgba(0,0,0,0.58);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.12em;color:#ff8ea1;">
              HIPÓTESIS FALSA · ¿AIRE PARA RESPIRAR?
            </span>
            <span style="padding:6px 16px;border-radius:999px;background:rgba(124,232,255,0.14);border:1.5px solid rgba(124,232,255,0.5);
                  font-family:var(--font-mono);font-size:18px;font-weight:700;color:#7ce8ff;">
              EXTERIOR: −50 °C
            </span>
          </div>

          <svg viewBox="0 0 892 612" width="892" height="612" style="display:block;margin:0 auto;">
            <defs>
              <linearGradient id="s3FrostGrad" x1="1" y1="0.5" x2="0" y2="0.5">
                <stop offset="0%" stop-color="#a5f3fc" stop-opacity="0.72"/>
                <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.34"/>
                <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0.0"/>
              </linearGradient>
              <linearGradient id="s3SkyOut" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0d2240"/>
                <stop offset="100%" stop-color="#071324"/>
              </linearGradient>
            </defs>

            <!-- Left Cabin Interior Zone -->
            <rect x="0" y="0" width="446" height="612" rx="20" fill="rgba(14,24,42,0.88)" stroke="rgba(148,179,219,0.22)" stroke-width="2"/>
            <text x="223" y="42" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="20" font-weight="800" letter-spacing="1.4">CABINA INTERIOR</text>

            <!-- Freezing overlay entering from the hole -->
            <rect id="s3a-freeze-tint" x="0" y="0" width="446" height="612" rx="20" fill="url(#s3FrostGrad)" opacity="0"/>

            <!-- Right Freezing Exterior -->
            <rect x="446" y="0" width="446" height="612" rx="20" fill="url(#s3SkyOut)" stroke="rgba(56,189,248,0.32)" stroke-width="2"/>
            <text x="669" y="42" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono" font-size="20" font-weight="800" letter-spacing="1.4">EXTERIOR · 10,000 m</text>
            <text x="669" y="76" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono" font-size="26" font-weight="800">−50 °C</text>

            <!-- Hypothetical straight-through hole wall -->
            <rect x="424" y="68" width="44" height="220" rx="6" fill="#2c3e59" stroke="#7ce8ff" stroke-width="2"/>
            <rect x="424" y="344" width="44" height="200" rx="6" fill="#2c3e59" stroke="#7ce8ff" stroke-width="2"/>
            <!-- Gap label -->
            <text id="s3a-open-lbl" x="446" y="324" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="16" font-weight="800">¿ABIERTO?</text>

            <!-- Inward freezing blast arrows -->
            <g id="s3a-blast" opacity="0">
              <path d="M 650 316 L 284 316" fill="none" stroke="#7ce8ff" stroke-width="10" stroke-dasharray="22 14" stroke-linecap="round"/>
              <path d="M 412 316 C 340 316, 290 256, 260 226" fill="none" stroke="#a5f3fc" stroke-width="5" stroke-dasharray="16 12" stroke-linecap="round"/>
              <path d="M 412 316 C 340 316, 290 376, 260 406" fill="none" stroke="#a5f3fc" stroke-width="5" stroke-dasharray="16 12" stroke-linecap="round"/>
              <polygon points="254,316 286,298 286,334" fill="#a5f3fc"/>
              <polygon points="244,210 276,216 254,242" fill="#a5f3fc"/>
              <polygon points="244,422 254,390 276,416" fill="#a5f3fc"/>
            </g>

            <!-- Cabin Thermometer widget inside Left Cabin -->
            <g transform="translate(88, 178)">
              <rect x="0" y="0" width="150" height="270" rx="22" fill="rgba(7,12,24,0.88)" stroke="rgba(124,232,255,0.45)" stroke-width="2"/>
              <text x="75" y="34" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="14" font-weight="700">CABINA</text>
              <rect x="61" y="54" width="28" height="128" rx="14" fill="#131f34" stroke="rgba(124,232,255,0.45)" stroke-width="2"/>
              <rect id="s3a-therm-fill" x="67" y="88" width="16" height="88" rx="8" fill="#ffb020"/>
              <circle id="s3a-therm-bulb" cx="75" cy="184" r="22" fill="#ffb020"/>
              <text id="s3a-temp-txt" x="75" y="242" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono" font-size="32" font-weight="800">22°C</text>
            </g>

            <!-- Crystalline frost shards on cabin corners -->
            <g id="s3a-frost-crystals" stroke="#bae6fd" stroke-width="3" fill="none" stroke-linecap="round" opacity="0">
              <path d="M 16 16 L 96 64 M 48 36 L 52 86 M 48 36 L 92 26"/>
              <path d="M 16 596 L 96 544 M 50 574 L 54 518 M 50 574 L 106 584"/>
              <path d="M 412 108 L 352 146 M 382 128 L 378 176"/>
              <path d="M 412 508 L 352 466 M 382 486 L 378 438"/>
            </g>
            <!-- Snowflake glyphs inside icy exterior -->
            <g id="s3a-snow" fill="#7ce8ff" font-family="Inter" font-size="36" opacity="0.65">
              <text x="580" y="185">❄</text>
              <text x="760" y="255" font-size="28">❄</text>
              <text x="640" y="455" font-size="42">❄</text>
              <text x="780" y="510" font-size="24">❄</text>
            </g>
          </svg>

          <!-- Rejection Stamp -->
          <div id="s3a-stamp" style="margin-top:22px;padding:22px 28px;border-radius:20px;
               background:rgba(40,10,20,0.92);border:2.5px solid #ff3b5c;
               display:flex;align-items:center;justify-content:center;gap:16px;
               font-family:var(--font-mono);font-size:24px;font-weight:800;color:#ff94a7;opacity:0;">
            <span>✗</span><span>LA CABINA SE CONGELARÍA AL INSTANTE</span>
          </div>
        </div>
      </div>

      <!-- Beat 3B: Hero 3-Layer Acrylic Cross-Section Explode -->
      <div id="s3b-panel" style="position:absolute;inset:0;opacity:0;">
        <div class="tech-card" style="position:absolute;left:0;top:14px;width:952px;height:1058px;
             border-color:rgba(0,229,255,0.52);padding:26px 28px;box-shadow:0 0 44px rgba(0,229,255,0.14), 0 22px 54px rgba(0,0,0,0.58);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.1em;color:#00e5ff;">
              CORTE LATERAL · ACRÍLICO AERONÁUTICO
            </span>
            <span id="s3b-count-pill" style="padding:7px 18px;border-radius:999px;background:rgba(0,229,255,0.15);
                  border:1.5px solid rgba(0,229,255,0.62);font-family:var(--font-mono);font-size:19px;font-weight:800;color:#8df5ff;">
              ¿1 SOLA PIEZA?
            </span>
          </div>

          <svg viewBox="0 0 896 868" width="896" height="868" style="display:block;margin:0 auto;">
            <defs>
              <linearGradient id="s3PaneGlass" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.34"/>
                <stop offset="35%" stop-color="#7ce8ff" stop-opacity="0.58"/>
                <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.28"/>
              </linearGradient>
              <linearGradient id="s3FrameMetal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#475569"/>
                <stop offset="50%" stop-color="#2c3a4f"/>
                <stop offset="100%" stop-color="#1e293b"/>
              </linearGradient>
              <linearGradient id="s3OuterSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#102c54" stop-opacity="0.6"/>
                <stop offset="100%" stop-color="#081426" stop-opacity="0.2"/>
              </linearGradient>
            </defs>

            <!-- Zone headers -->
            <text x="86" y="42" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="18" font-weight="800" letter-spacing="1.2">CABINA</text>
            <text x="86" y="66" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="14">INTERIOR</text>
            <text x="812" y="42" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="18" font-weight="800" letter-spacing="1.2">EXTERIOR</text>
            <text x="812" y="66" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="14">10,000 m</text>

            <!-- Subtle outside sky tint on far right -->
            <rect x="698" y="96" width="184" height="632" rx="16" fill="url(#s3OuterSky)"/>

            <!-- Aluminum fuselage window frame (top & bottom) -->
            <rect x="116" y="92" width="664" height="72" rx="14" fill="url(#s3FrameMetal)" stroke="#64748b" stroke-width="2.5"/>
            <rect x="116" y="664" width="664" height="72" rx="14" fill="url(#s3FrameMetal)" stroke="#64748b" stroke-width="2.5"/>
            ${rivetStrip(152, 748, 126, 46)}
            ${rivetStrip(152, 748, 700, 46)}

            <!-- Exploded precision guide rails -->
            <line x1="150" y1="220" x2="746" y2="220" stroke="rgba(0,229,255,0.22)" stroke-width="2" stroke-dasharray="6 8"/>
            <line x1="150" y1="600" x2="746" y2="600" stroke="rgba(0,229,255,0.22)" stroke-width="2" stroke-dasharray="6 8"/>

            <!-- PANEL 1 (Interior - thinner scratch guard) -->
            <g id="s3b-pane-1" transform="translate(190, 0)">
              <rect x="206" y="164" width="28" height="500" rx="6" fill="url(#s3PaneGlass)" stroke="#7ce8ff" stroke-width="3"/>
              <line x1="214" y1="186" x2="214" y2="636" stroke="rgba(255,255,255,0.35)" stroke-width="3" stroke-linecap="round"/>
            </g>

            <!-- PANEL 2 (Middle - structural with bleed hole near bottom third) -->
            <g id="s3b-pane-2" transform="translate(0, 0)">
              <!-- Upper solid acrylic segment -->
              <rect x="424" y="164" width="48" height="360" rx="6" fill="url(#s3PaneGlass)" stroke="#00e5ff" stroke-width="3"/>
              <!-- Lower solid acrylic segment below bleed hole -->
              <rect x="424" y="542" width="48" height="122" rx="6" fill="url(#s3PaneGlass)" stroke="#00e5ff" stroke-width="3"/>
              <!-- Bleed hole cutout gap -->
              <rect x="422" y="524" width="52" height="18" fill="rgba(7,11,20,0.92)"/>
              <line x1="424" y1="524" x2="472" y2="524" stroke="#ff3b5c" stroke-width="3"/>
              <line x1="424" y1="542" x2="472" y2="542" stroke="#ff3b5c" stroke-width="3"/>
              <!-- Gloss edge -->
              <line x1="436" y1="186" x2="436" y2="504" stroke="rgba(255,255,255,0.35)" stroke-width="3" stroke-linecap="round"/>
            </g>

            <!-- PANEL 3 (Exterior - thickest primary shield) -->
            <g id="s3b-pane-3" transform="translate(-178, 0)">
              <rect x="650" y="164" width="58" height="500" rx="6" fill="url(#s3PaneGlass)" stroke="#ffb020" stroke-width="3.2"/>
              <line x1="664" y1="186" x2="664" y2="636" stroke="rgba(255,235,175,0.36)" stroke-width="4" stroke-linecap="round"/>
            </g>

            <!-- Single-block question overlay before explode -->
            <g id="s3b-single-label">
              <rect x="332" y="366" width="232" height="84" rx="18" fill="rgba(7,12,24,0.92)" stroke="#ff3b5c" stroke-width="2.5"/>
              <text x="448" y="401" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="18" font-weight="800">NO ES 1 PIEZA</text>
              <text x="448" y="432" text-anchor="middle" fill="#ffffff" font-family="Inter" font-size="22" font-weight="800">ES UN SISTEMA</text>
            </g>

            <!-- Air chamber markers & callouts (fade in after split) -->
            <g id="s3b-labels" opacity="0">
              <!-- Air gap 1 -->
              <line x1="238" y1="274" x2="418" y2="274" stroke="#7ce8ff" stroke-width="2"/>
              <text x="328" y="262" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono" font-size="14" font-weight="700">CÁMARA AIRE</text>
              <!-- Air gap 2 -->
              <line x1="478" y1="274" x2="644" y2="274" stroke="#7ce8ff" stroke-width="2"/>
              <text x="561" y="262" text-anchor="middle" fill="#7ce8ff" font-family="JetBrains Mono" font-size="14" font-weight="700">CÁMARA AIRE</text>

              <!-- Hole highlight callout -->
              <circle cx="448" cy="533" r="24" fill="none" stroke="#ff3b5c" stroke-width="3" stroke-dasharray="6 5"/>
              <rect x="401" y="569" width="94" height="30" rx="8" fill="rgba(24,8,16,0.94)" stroke="#ff3b5c" stroke-width="1.6"/>
              <text x="448" y="589" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="14" font-weight="800">AGUJERO</text>

              <!-- Bottom panel badges -->
              <g transform="translate(220, 764)">
                <rect x="-86" y="0" width="172" height="72" rx="14" fill="rgba(0,229,255,0.12)" stroke="#00e5ff" stroke-width="2"/>
                <text x="0" y="30" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="18" font-weight="800">PANEL 1</text>
                <text x="0" y="56" text-anchor="middle" fill="#dce8f8" font-family="JetBrains Mono" font-size="15" font-weight="700">INTERIOR</text>
              </g>
              <g transform="translate(448, 764)">
                <rect x="-88" y="0" width="176" height="72" rx="14" fill="rgba(255,59,92,0.14)" stroke="#ff3b5c" stroke-width="2"/>
                <text x="0" y="30" text-anchor="middle" fill="#ff8ea1" font-family="JetBrains Mono" font-size="18" font-weight="800">PANEL 2</text>
                <text x="0" y="56" text-anchor="middle" fill="#dce8f8" font-family="JetBrains Mono" font-size="15" font-weight="700">INTERMEDIO</text>
              </g>
              <g transform="translate(678, 764)">
                <rect x="-86" y="0" width="172" height="72" rx="14" fill="rgba(255,176,32,0.14)" stroke="#ffb020" stroke-width="2"/>
                <text x="0" y="30" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="18" font-weight="800">PANEL 3</text>
                <text x="0" y="56" text-anchor="middle" fill="#dce8f8" font-family="JetBrains Mono" font-size="15" font-weight="700">EXTERIOR</text>
              </g>
            </g>
          </svg>
        </div>

        <!-- Bottom strip -->
        <div id="s3b-strip" class="summary-strip" style="position:absolute;left:0;right:0;top:1100px;opacity:0;">
          <span style="color:#00e5ff;">3 PANELES DE ACRÍLICO</span>
          <span style="color:#526a87;">·</span>
          <span style="color:#ffb020;">SEPARADOS POR CÁMARAS DE AIRE</span>
        </div>
      </div>
    </div>
  `;

  const p3a = root.querySelector("#s3a-panel");
  const freezeTint = root.querySelector("#s3a-freeze-tint");
  const blast = root.querySelector("#s3a-blast");
  const thermFill = root.querySelector("#s3a-therm-fill");
  const thermBulb = root.querySelector("#s3a-therm-bulb");
  const tempTxt = root.querySelector("#s3a-temp-txt");
  const frostCrystals = root.querySelector("#s3a-frost-crystals");
  const openLbl = root.querySelector("#s3a-open-lbl");
  const stamp = root.querySelector("#s3a-stamp");

  const p3b = root.querySelector("#s3b-panel");
  const countPill = root.querySelector("#s3b-count-pill");
  const pane1 = root.querySelector("#s3b-pane-1");
  const pane3 = root.querySelector("#s3b-pane-3");
  const singleLbl = root.querySelector("#s3b-single-label");
  const labels = root.querySelector("#s3b-labels");
  const strip = root.querySelector("#s3b-strip");

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // 3A -> 3B switch
    const sw = easeInOutCubic(norm(t, sc.s3b_start - 0.14, sc.s3b_start + 0.24));
    p3a.style.opacity = (1 - sw).toFixed(3);
    p3a.style.transform = `scale(${lerp(1.0, 0.94, sw).toFixed(3)})`;
    p3b.style.opacity = sw.toFixed(3);
    p3b.style.transform = `translateY(${lerp(20, 0, sw).toFixed(1)}px)`;

    // Beat 3A freeze sequence triggered on "congelaría"
    const frzP = easeOutCubic(norm(t, mk.t_congelaria - 0.55, mk.t_congelaria + 0.45));
    freezeTint.setAttribute("opacity", (frzP * 0.95).toFixed(3));
    openLbl.setAttribute("opacity", (1 - frzP).toFixed(3));
    blast.setAttribute("opacity", frzP.toFixed(3));
    blast.setAttribute("transform", `translate(${lerp(40, 0, frzP).toFixed(1)}, 0)`);
    frostCrystals.setAttribute("opacity", easeOutCubic(norm(t, mk.t_congelaria - 0.15, mk.t_congelaria + 0.4)).toFixed(3));

    const tempVal = Math.round(lerp(22, -50, frzP));
    tempTxt.textContent = `${tempVal < 0 ? "−" + Math.abs(tempVal) : tempVal}°C`;
    const fillH = lerp(88, 22, frzP);
    thermFill.setAttribute("y", (176 - fillH).toFixed(1));
    thermFill.setAttribute("height", fillH.toFixed(1));
    const coldCol = frzP > 0.35 ? "#38bdf8" : "#ffb020";
    thermFill.setAttribute("fill", coldCol);
    thermBulb.setAttribute("fill", coldCol);

    const stP = norm(t, mk.t_congelaria - 0.05, mk.t_congelaria + 0.35);
    stamp.style.opacity = easeOutCubic(stP).toFixed(3);
    stamp.style.transform = `scale(${lerp(0.88, 1.0, easeOutBack(stP)).toFixed(3)})`;

    // Beat 3B single block explodes horizontally into 3 panes on "tres"
    const expP = easeOutCubic(norm(t, mk.t_tres - 0.25, mk.t_tres + 0.55));
    const p1Tx = lerp(190, 0, expP);
    const p3Tx = lerp(-178, 0, expP);
    pane1.setAttribute("transform", `translate(${p1Tx.toFixed(1)}, 0)`);
    pane3.setAttribute("transform", `translate(${p3Tx.toFixed(1)}, 0)`);

    // Fade out single-block badge right as panes split
    const sOut = 1 - easeOutCubic(norm(t, mk.t_tres - 0.35, mk.t_tres - 0.02));
    singleLbl.setAttribute("opacity", sOut.toFixed(3));

    // Fade in 3-pane labels & bottom strip
    const lIn = easeOutCubic(norm(t, mk.t_tres + 0.15, mk.t_tres + 0.65));
    labels.setAttribute("opacity", lIn.toFixed(3));
    strip.style.opacity = lIn.toFixed(3);
    strip.style.transform = `translateY(${lerp(18, 0, lIn).toFixed(1)}px)`;

    if (expP > 0.5) {
      countPill.textContent = "3 PANELES INDEPENDIENTES";
      countPill.style.borderColor = "rgba(34,229,138,0.68)";
      countPill.style.color = "#22e58a";
    } else {
      countPill.textContent = "¿1 SOLA PIEZA?";
      countPill.style.borderColor = "rgba(0,229,255,0.62)";
      countPill.style.color = "#8df5ff";
    }
  };
}
