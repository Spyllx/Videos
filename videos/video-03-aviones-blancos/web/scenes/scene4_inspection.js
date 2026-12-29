import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

function rivetRow(y, xStart = 42, xEnd = 870, step = 36) {
  let s = "";
  for (let x = xStart; x <= xEnd; x += step) {
    s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#9fb0c4" opacity="0.72"/>`;
    s += `<circle cx="${x - 0.8}" cy="${y - 0.8}" r="1.1" fill="#ffffff" opacity="0.85"/>`;
  }
  return s;
}

export function mountScene4(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- PART 4A: HANGAR FUSELAGE INSPECTION -->
      <div id="s4a-panel" style="position:absolute;inset:0;">
        <div class="tech-card" style="position:absolute;left:0;top:10px;width:952px;height:976px;
             border-color:rgba(0,229,255,0.48);box-shadow:0 0 42px rgba(0,229,255,0.14), 0 20px 52px rgba(0,0,0,0.55);">
          <!-- Header bar -->
          <div style="display:flex;justify-content:space-between;align-items:center;padding:22px 28px;
               background:rgba(7,12,24,0.92);border-bottom:1.5px solid rgba(148,179,219,0.2);">
            <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.1em;color:#00e5ff;">
              INSPECCIÓN VISUAL · LUZ RASANTE
            </span>
            <span id="s4-found-count" style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:#22e58a;">
              0 / 3 MARCAS
            </span>
          </div>

          <svg viewBox="0 0 952 894" width="952" height="894" style="display:block;">
            <defs>
              <!-- Bright curved white fuselage skin -->
              <linearGradient id="s4SkinGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#dfe8f2"/>
                <stop offset="22%" stop-color="#f7fafe"/>
                <stop offset="56%" stop-color="#edf3fa"/>
                <stop offset="82%" stop-color="#d2dce8"/>
                <stop offset="100%" stop-color="#b5c2d3"/>
              </linearGradient>
              <linearGradient id="s4BeamGrad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stop-color="#c9fbff" stop-opacity="0.78"/>
                <stop offset="45%" stop-color="#9beeff" stop-opacity="0.28"/>
                <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
              </linearGradient>
              <radialGradient id="s4SpotGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>
                <stop offset="45%" stop-color="#aef4ff" stop-opacity="0.32"/>
                <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="s4DentGrad" cx="38%" cy="34%" r="60%">
                <stop offset="0%" stop-color="#9aa8ba"/>
                <stop offset="58%" stop-color="#cfd9e5"/>
                <stop offset="86%" stop-color="#f6faff"/>
                <stop offset="100%" stop-color="#eef3fa"/>
              </radialGradient>
              <clipPath id="s4HullClip">
                <rect x="0" y="34" width="952" height="712"/>
              </clipPath>
            </defs>

            <!-- Dark hangar background top & floor -->
            <rect x="0" y="0" width="952" height="894" fill="#09101d"/>

            <!-- White aircraft fuselage panel -->
            <g clip-path="url(#s4HullClip)">
              <rect x="0" y="34" width="952" height="712" fill="url(#s4SkinGrad)"/>

              <!-- Subtle top cabin windows to ground aviation context -->
              <g>
                <rect x="148" y="64" width="66" height="90" rx="30" fill="#18273e" stroke="#9ab0c7" stroke-width="5"/>
                <rect x="160" y="76" width="42" height="66" rx="20" fill="#2c4669" opacity="0.65"/>
                <rect x="332" y="64" width="66" height="90" rx="30" fill="#18273e" stroke="#9ab0c7" stroke-width="5"/>
                <rect x="344" y="76" width="42" height="66" rx="20" fill="#2c4669" opacity="0.65"/>
                <rect x="516" y="64" width="66" height="90" rx="30" fill="#18273e" stroke="#9ab0c7" stroke-width="5"/>
                <rect x="528" y="76" width="42" height="66" rx="20" fill="#2c4669" opacity="0.65"/>
                <rect x="700" y="64" width="66" height="90" rx="30" fill="#18273e" stroke="#9ab0c7" stroke-width="5"/>
                <rect x="712" y="76" width="42" height="66" rx="20" fill="#2c4669" opacity="0.65"/>
              </g>

              <!-- Fuselage panel seams -->
              <line x1="0" y1="210" x2="952" y2="210" stroke="#9eb0c4" stroke-width="2.5"/>
              <line x1="0" y1="482" x2="952" y2="482" stroke="#9eb0c4" stroke-width="2.5"/>
              <line x1="286" y1="210" x2="286" y2="746" stroke="#9eb0c4" stroke-width="2.2"/>
              <line x1="604" y1="210" x2="604" y2="746" stroke="#9eb0c4" stroke-width="2.2"/>

              <!-- Inspection hatch outline -->
              <rect x="652" y="538" width="168" height="128" rx="18" fill="none" stroke="#8ea1b7" stroke-width="2.5" stroke-dasharray="10 6"/>

              <!-- Rivet rows -->
              ${rivetRow(200)}
              ${rivetRow(222)}
              ${rivetRow(472)}
              ${rivetRow(494)}

              <!-- DEFECT 1: Hairline Crack (Grieta) -->
              <g id="s4-def-crack" opacity="0.92">
                <path d="M 326 266 L 348 286 L 342 310 L 368 334 L 362 358 L 386 382"
                      fill="none" stroke="#221c22" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M 348 286 L 372 296 M 368 334 L 392 328"
                      fill="none" stroke="#3b2f38" stroke-width="2.6" stroke-linecap="round"/>
              </g>

              <!-- DEFECT 2: Hull Dent (Abolladura) -->
              <g id="s4-def-dent" opacity="0.95">
                <ellipse cx="722" cy="348" rx="46" ry="34" fill="url(#s4DentGrad)"/>
                <ellipse cx="716" cy="344" rx="28" ry="18" fill="rgba(90,104,122,0.28)"/>
                <path d="M 690 366 Q 724 384 756 364" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.85"/>
              </g>

              <!-- DEFECT 3: Oil Leak Streak (Fuga de aceite) -->
              <g id="s4-def-oil" opacity="0.95">
                <circle cx="486" cy="494" r="7" fill="#3a2815"/>
                <path d="M 480 494 C 476 540 484 580 478 632 C 477 648 494 648 493 632 C 489 586 497 540 492 494 Z"
                      fill="#2d1f0e" opacity="0.9"/>
                <path d="M 483 502 C 480 544 487 575 483 616" fill="none" stroke="#855c1c" stroke-width="2.5" opacity="0.7"/>
                <circle cx="485" cy="656" r="5" fill="#2d1f0e"/>
              </g>

              <!-- Sweeping volumetric flashlight beam -->
              <polygon id="s4-beam-cone" points="168,722 250,240 470,390" fill="url(#s4BeamGrad)" opacity="0.85"/>
              <circle id="s4-spot" cx="356" cy="322" r="115" fill="url(#s4SpotGlow)" opacity="0.8"/>

              <!-- Targeting Reticle 1: GRIETA -->
              <g id="s4-ret-crack" opacity="0" transform="translate(358, 324)">
                <circle r="66" fill="none" stroke="#ff3b5c" stroke-width="4"/>
                <circle r="78" fill="none" stroke="#ff3b5c" stroke-width="2" stroke-dasharray="10 10" opacity="0.75"/>
                <line x1="-90" y1="0" x2="-66" y2="0" stroke="#ff3b5c" stroke-width="3.5"/>
                <line x1="66" y1="0" x2="90" y2="0" stroke="#ff3b5c" stroke-width="3.5"/>
                <line x1="0" y1="-90" x2="0" y2="-66" stroke="#ff3b5c" stroke-width="3.5"/>
                <line x1="0" y1="66" x2="0" y2="90" stroke="#ff3b5c" stroke-width="3.5"/>
                <rect x="-74" y="92" width="148" height="40" rx="12" fill="#0b1220" stroke="#ff3b5c" stroke-width="2.5"/>
                <text x="0" y="119" text-anchor="middle" fill="#ff94a7" font-family="JetBrains Mono" font-size="22" font-weight="800">GRIETA</text>
              </g>

              <!-- Targeting Reticle 2: ABOLLADURA -->
              <g id="s4-ret-dent" opacity="0" transform="translate(722, 348)">
                <circle r="66" fill="none" stroke="#ffb020" stroke-width="4"/>
                <circle r="78" fill="none" stroke="#ffb020" stroke-width="2" stroke-dasharray="10 10" opacity="0.75"/>
                <rect x="-98" y="88" width="196" height="40" rx="12" fill="#0b1220" stroke="#ffb020" stroke-width="2.5"/>
                <text x="0" y="115" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="22" font-weight="800">ABOLLADURA</text>
              </g>

              <!-- Targeting Reticle 3: FUGA DE ACEITE -->
              <g id="s4-ret-oil" opacity="0" transform="translate(486, 566)">
                <circle r="78" fill="none" stroke="#ff3b5c" stroke-width="4"/>
                <circle r="90" fill="none" stroke="#ff3b5c" stroke-width="2" stroke-dasharray="10 10" opacity="0.75"/>
                <rect x="-126" y="94" width="252" height="40" rx="12" fill="#0b1220" stroke="#ff3b5c" stroke-width="2.5"/>
                <text x="0" y="121" text-anchor="middle" fill="#ff94a7" font-family="JetBrains Mono" font-size="21" font-weight="800">FUGA DE ACEITE</text>
              </g>
            </g>

            <!-- Hangar floor line -->
            <line x1="0" y1="746" x2="952" y2="746" stroke="#2c3e5a" stroke-width="4"/>

            <!-- Stylized technician silhouette with flashlight -->
            <g transform="translate(30, 566)">
              <!-- Hard hat / cap -->
              <ellipse cx="78" cy="60" rx="34" ry="28" fill="#101829" stroke="#00e5ff" stroke-width="2.5"/>
              <path d="M 52 58 L 122 64 L 116 74 L 54 68 Z" fill="#00e5ff" opacity="0.85"/>
              <!-- Head -->
              <circle cx="78" cy="90" r="24" fill="#131e33"/>
              <!-- Shoulders & torso -->
              <path d="M 24 310 L 34 156 C 36 128 54 114 82 114 C 108 114 128 130 132 156 L 146 310 Z" fill="#0f1729" stroke="#284062" stroke-width="2"/>
              <!-- High-vis safety vest stripes -->
              <rect x="44" y="196" width="88" height="14" rx="4" fill="#22e58a" opacity="0.85"/>
              <rect x="40" y="236" width="96" height="14" rx="4" fill="#22e58a" opacity="0.85"/>
              <!-- Arm + flashlight -->
              <path d="M 96 146 L 154 168 L 148 192 L 88 176 Z" fill="#142038"/>
              <g id="s4-flashlight" transform="translate(148, 168) rotate(-42)">
                <rect x="-10" y="-12" width="44" height="24" rx="5" fill="#2b3d58" stroke="#00e5ff" stroke-width="2"/>
                <rect x="30" y="-15" width="10" height="30" rx="3" fill="#b4f8ff"/>
              </g>
            </g>
          </svg>
        </div>

        <!-- Dual-swatch contrast proof bar -->
        <div id="s4-contrast" style="position:absolute;left:0;top:1016px;width:952px;height:242px;display:flex;gap:28px;opacity:0;">
          <!-- White swatch -->
          <div class="tech-card" style="flex:1;padding:24px;border-color:rgba(34,229,138,0.62);display:flex;flex-direction:column;justify-content:space-between;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:#ffffff;">SOBRE BLANCO</span>
              <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:#22e58a;">✓ AL INSTANTE</span>
            </div>
            <div style="height:112px;border-radius:16px;background:linear-gradient(135deg,#f8fbff,#dfe7f2);border:2px solid #b5c6da;position:relative;overflow:hidden;">
              <svg viewBox="0 0 400 112" width="100%" height="100%">
                <path d="M 70 28 L 92 48 L 86 72 L 108 92" fill="none" stroke="#1e1820" stroke-width="4" stroke-linecap="round"/>
                <ellipse cx="204" cy="56" rx="28" ry="20" fill="#a2b0c2"/>
                <path d="M 310 18 C 304 50 314 70 308 98" fill="none" stroke="#2f200e" stroke-width="10" stroke-linecap="round"/>
              </svg>
            </div>
          </div>
          <!-- Dark swatch -->
          <div class="tech-card" style="flex:1;padding:24px;border-color:rgba(255,59,92,0.58);display:flex;flex-direction:column;justify-content:space-between;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:#ffffff;">SOBRE OSCURO</span>
              <span style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:#ff3b5c;">✗ SE CAMUFLA</span>
            </div>
            <div style="height:112px;border-radius:16px;background:linear-gradient(135deg,#181f2c,#0d121d);border:2px solid #303a4f;position:relative;overflow:hidden;">
              <svg viewBox="0 0 400 112" width="100%" height="100%">
                <path d="M 70 28 L 92 48 L 86 72 L 108 92" fill="none" stroke="#222736" stroke-width="4" stroke-linecap="round"/>
                <ellipse cx="204" cy="56" rx="28" ry="20" fill="#1e2636"/>
                <path d="M 310 18 C 304 50 314 70 308 98" fill="none" stroke="#1e1b18" stroke-width="10" stroke-linecap="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- PART 4B: CLOSING SUMMARY & HERO VERDICT -->
      <div id="s4b-panel" style="position:absolute;inset:0;opacity:0;">
        <div id="s4b-cards" style="display:flex;flex-direction:column;gap:28px;margin-top:34px;">
          <div id="s4b-c0" class="tech-card" style="padding:32px 36px;border-color:rgba(0,229,255,0.52);display:flex;align-items:center;gap:28px;">
            <div style="width:86px;height:86px;border-radius:22px;background:rgba(0,229,255,0.14);border:2px solid rgba(0,229,255,0.6);display:flex;align-items:center;justify-content:center;font-size:42px;color:#00e5ff;flex-shrink:0;">☀</div>
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.12em;color:#00e5ff;">01 · RADIACIÓN SOLAR</div>
              <div style="font-family:var(--font-display);font-size:36px;font-weight:700;color:#ffffff;margin-top:4px;">Refleja el sol y enfría la cabina</div>
            </div>
          </div>

          <div id="s4b-c1" class="tech-card" style="padding:32px 36px;border-color:rgba(255,176,32,0.52);display:flex;align-items:center;gap:28px;">
            <div style="width:86px;height:86px;border-radius:22px;background:rgba(255,176,32,0.14);border:2px solid rgba(255,176,32,0.6);display:flex;align-items:center;justify-content:center;font-size:40px;color:#ffb020;flex-shrink:0;">⚖</div>
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.12em;color:#ffb020;">02 · PESO Y COMBUSTIBLE</div>
              <div style="font-family:var(--font-display);font-size:36px;font-weight:700;color:#ffffff;margin-top:4px;">Evita cientos de kilos extra en vuelo</div>
            </div>
          </div>

          <div id="s4b-c2" class="tech-card" style="padding:32px 36px;border-color:rgba(255,59,92,0.55);display:flex;align-items:center;gap:28px;">
            <div style="width:86px;height:86px;border-radius:22px;background:rgba(255,59,92,0.14);border:2px solid rgba(255,59,92,0.62);display:flex;align-items:center;justify-content:center;font-size:40px;color:#ff3b5c;flex-shrink:0;">◎</div>
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;letter-spacing:0.12em;color:#ff8ea1;">03 · INSPECCIÓN SEGURA</div>
              <div style="font-family:var(--font-display);font-size:36px;font-weight:700;color:#ffffff;margin-top:4px;">Detecta grietas y fugas al instante</div>
            </div>
          </div>
        </div>

        <!-- Hero Verdict Card -->
        <div id="s4b-verdict" class="tech-card" style="position:absolute;left:0;top:636px;width:952px;height:598px;
             border-color:rgba(0,229,255,0.55);box-shadow:0 0 60px rgba(0,229,255,0.16), 0 24px 60px rgba(0,0,0,0.55);
             display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:40px 44px 48px;">
          <!-- Ascending jet arc -->
          <svg viewBox="0 0 840 200" width="840" height="200" style="display:block;">
            <defs>
              <linearGradient id="s4ArcGrad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stop-color="#00e5ff" stop-opacity="0"/>
                <stop offset="50%" stop-color="#00e5ff" stop-opacity="0.9"/>
                <stop offset="100%" stop-color="#22e58a" stop-opacity="1"/>
              </linearGradient>
            </defs>
            <path id="s4b-arc" d="M 54 166 Q 400 132 760 46" fill="none" stroke="url(#s4ArcGrad)" stroke-width="5" stroke-linecap="round" stroke-dasharray="780" stroke-dashoffset="780"/>
            <!-- Minimalist white jet gliding along arc -->
            <g id="s4b-jet" transform="translate(760, 46) rotate(-18)">
              <path d="M -38 6 L 34 0 L -38 -12 L -26 0 Z" fill="#ffffff" stroke="#00e5ff" stroke-width="2"/>
              <path d="M -18 -2 L -2 -26 L 8 -26 L 0 -1 Z" fill="#dce7f5"/>
              <path d="M -18 2 L -2 24 L 8 24 L 0 1 Z" fill="#cbd8ea"/>
            </g>
          </svg>

          <div style="text-align:center;width:100%;">
            <div style="font-family:var(--font-mono);font-size:22px;font-weight:700;letter-spacing:0.16em;color:#9bb0cb;margin-bottom:28px;">
              EN AVIACIÓN, EL COLOR
            </div>
            <div style="display:flex;flex-direction:column;gap:22px;align-items:center;">
              <div id="s4b-pill-money" style="width:760px;padding:24px 36px;border-radius:26px;
                   background:rgba(0,229,255,0.12);border:2.5px solid #00e5ff;
                   box-shadow:0 0 38px rgba(0,229,255,0.24);
                   font-family:var(--font-display);font-size:58px;font-weight:700;letter-spacing:0.03em;color:#00e5ff;opacity:0;">
                AHORRA DINERO
              </div>
              <div id="s4b-pill-lives" style="width:760px;padding:24px 36px;border-radius:26px;
                   background:rgba(34,229,138,0.12);border:2.5px solid #22e58a;
                   box-shadow:0 0 38px rgba(34,229,138,0.26);
                   font-family:var(--font-display);font-size:58px;font-weight:700;letter-spacing:0.03em;color:#22e58a;opacity:0;">
                SALVA VIDAS
              </div>
            </div>
          </div>

          <div style="font-family:var(--font-mono);font-size:20px;font-weight:600;letter-spacing:0.14em;color:#9bb0cb;margin-top:20px;">
            FÍSICA · COMBUSTIBLE · SEGURIDAD
          </div>
        </div>
      </div>
    </div>
  `;

  const s4a = root.querySelector("#s4a-panel");
  const s4b = root.querySelector("#s4b-panel");
  const beamCone = root.querySelector("#s4-beam-cone");
  const spot = root.querySelector("#s4-spot");
  const flashlight = root.querySelector("#s4-flashlight");
  const foundCount = root.querySelector("#s4-found-count");
  const retCrack = root.querySelector("#s4-ret-crack");
  const retDent = root.querySelector("#s4-ret-dent");
  const retOil = root.querySelector("#s4-ret-oil");
  const contrastBar = root.querySelector("#s4-contrast");

  const c0 = root.querySelector("#s4b-c0");
  const c1 = root.querySelector("#s4b-c1");
  const c2 = root.querySelector("#s4b-c2");
  const arc = root.querySelector("#s4b-arc");
  const jet = root.querySelector("#s4b-jet");
  const pillMoney = root.querySelector("#s4b-pill-money");
  const pillLives = root.querySelector("#s4b-pill-lives");

  return function render(t, timeline) {
    const s4 = timeline.scenes.s4_start;
    const s4bStart = timeline.scenes.s4b_start;
    const mk = timeline.markers;

    // Crossfade Part 4A -> Part 4B
    const aOut = 1 - easeInOutCubic(norm(t, s4bStart - 0.14, s4bStart + 0.24));
    s4a.style.opacity = aOut.toFixed(3);
    s4a.style.transform = `scale(${lerp(1.0, 0.96, 1 - aOut).toFixed(3)})`;

    const bIn = easeOutCubic(norm(t, s4bStart, s4bStart + 0.36));
    s4b.style.opacity = bIn.toFixed(3);
    s4b.style.transform = `translateY(${lerp(24, 0, bIn).toFixed(1)}px)`;

    // Flashlight origin aligned directly to nozzle lens tip
    const ox = 208;
    const oy = 720;

    // Target coordinates for beam sweep synchronized precisely with spoken defects
    let tx = 260;
    let ty = 320;
    if (t < mk.t_grietas - 0.18) {
      const p0 = easeInOutCubic(norm(t, s4, mk.t_grietas - 0.18));
      tx = lerp(240, 358, p0);
      ty = lerp(420, 324, p0);
    } else if (t < mk.t_abolladuras - 0.2) {
      const p1 = easeInOutCubic(norm(t, mk.t_grietas + 0.22, mk.t_abolladuras - 0.2));
      tx = lerp(358, 722, p1);
      ty = lerp(324, 348, p1);
    } else if (t < mk.t_aceite - 0.2) {
      const p2 = easeInOutCubic(norm(t, mk.t_abolladuras + 0.22, mk.t_aceite - 0.2));
      tx = lerp(722, 486, p2);
      ty = lerp(348, 566, p2);
    } else {
      tx = 486 + Math.sin((t - mk.t_aceite) * 1.6) * 28;
      ty = 566 + Math.cos((t - mk.t_aceite) * 1.4) * 18;
    }

    // Perpendicular half-width for volumetric cone
    const dx = tx - ox;
    const dy = ty - oy;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const halfW = 108;

    beamCone.setAttribute(
      "points",
      `${ox},${oy} ${(tx + nx * halfW).toFixed(1)},${(ty + ny * halfW).toFixed(1)} ${(tx - nx * halfW).toFixed(1)},${(ty - ny * halfW).toFixed(1)}`
    );
    spot.setAttribute("cx", tx.toFixed(1));
    spot.setAttribute("cy", ty.toFixed(1));
    const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    flashlight.setAttribute("transform", `translate(148, 168) rotate(${angDeg.toFixed(1)})`);

    // 3 Defect reticles snapping on spoken timestamp
    const pC = norm(t, mk.t_grietas - 0.08, mk.t_grietas + 0.26);
    const pD = norm(t, mk.t_abolladuras - 0.08, mk.t_abolladuras + 0.26);
    const pO = norm(t, mk.t_aceite - 0.08, mk.t_aceite + 0.26);

    retCrack.setAttribute("opacity", easeOutCubic(pC).toFixed(3));
    retCrack.setAttribute("transform", `translate(358, 324) scale(${lerp(1.38, 1.0, easeOutBack(pC)).toFixed(3)})`);
    retDent.setAttribute("opacity", easeOutCubic(pD).toFixed(3));
    retDent.setAttribute("transform", `translate(722, 348) scale(${lerp(1.38, 1.0, easeOutBack(pD)).toFixed(3)})`);
    retOil.setAttribute("opacity", easeOutCubic(pO).toFixed(3));
    retOil.setAttribute("transform", `translate(486, 566) scale(${lerp(1.38, 1.0, easeOutBack(pO)).toFixed(3)})`);

    const count = (t >= mk.t_grietas - 0.05 ? 1 : 0) + (t >= mk.t_abolladuras - 0.05 ? 1 : 0) + (t >= mk.t_aceite - 0.05 ? 1 : 0);
    foundCount.textContent = `${count} / 3 MARCAS`;

    // Show dual-swatch contrast proof throughout Scene 4A
    const ctP = norm(t, s4 + 0.55, s4 + 1.05);
    contrastBar.style.opacity = easeOutCubic(ctP).toFixed(3);
    contrastBar.style.transform = `translateY(${lerp(18, 0, easeOutCubic(ctP)).toFixed(1)}px)`;

    // Part 4B staggered summary cards & verdict
    [c0, c1, c2].forEach((el, idx) => {
      const cp = norm(t, s4bStart + idx * 0.14, s4bStart + idx * 0.14 + 0.36);
      el.style.opacity = easeOutCubic(cp).toFixed(3);
      el.style.transform = `translateX(${lerp(-36, 0, easeOutCubic(cp)).toFixed(1)}px)`;
    });

    // Quadratic bezier jet flight arc
    const arcP = easeInOutCubic(norm(t, s4bStart + 0.25, mk.t_salva + 0.95));
    arc.setAttribute("stroke-dashoffset", (780 * (1 - arcP)).toFixed(1));
    const u = arcP;
    const jx = (1 - u) * (1 - u) * 54 + 2 * (1 - u) * u * 400 + u * u * 760;
    const jy = (1 - u) * (1 - u) * 166 + 2 * (1 - u) * u * 132 + u * u * 46;
    const dtx = 2 * (1 - u) * (400 - 54) + 2 * u * (760 - 400);
    const dty = 2 * (1 - u) * (132 - 166) + 2 * u * (46 - 132);
    const jAng = (Math.atan2(dty, dtx) * 180) / Math.PI;
    jet.setAttribute("transform", `translate(${jx.toFixed(1)}, ${jy.toFixed(1)}) rotate(${jAng.toFixed(1)}) scale(${lerp(0.85, 1.12, arcP).toFixed(3)})`);

    const pmP = norm(t, mk.t_ahorra - 0.12, mk.t_ahorra + 0.28);
    pillMoney.style.opacity = easeOutCubic(pmP).toFixed(3);
    pillMoney.style.transform = `scale(${lerp(0.86, 1.0, easeOutBack(pmP)).toFixed(3)})`;

    const plP = norm(t, mk.t_salva - 0.12, mk.t_salva + 0.3);
    pillLives.style.opacity = easeOutCubic(plP).toFixed(3);
    pillLives.style.transform = `scale(${lerp(0.86, 1.0, easeOutBack(plP)).toFixed(3)})`;
  };
}
