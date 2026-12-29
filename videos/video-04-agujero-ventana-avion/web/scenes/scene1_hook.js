import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

// Verified bleed hole pixel coordinates in 1080x1920 scene1_window.png
const HOLE_X = 536;
const HOLE_Y = 1191;

export function mountScene1(root) {
  root.innerHTML = `
    <div id="s1-wrap" style="position:absolute;inset:0;overflow:hidden;">
      <img id="s1-photo" src="assets/scene1_window.png" alt="Ventana de avión en vuelo con agujero de purga"
           style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:${HOLE_X}px ${HOLE_Y}px;filter:contrast(1.06) saturate(1.08);" />

      <!-- Warm golden edge shimmer -->
      <div id="s1-sun-glow" style="position:absolute;left:-140px;top:360px;width:920px;height:820px;
           background:radial-gradient(circle, rgba(255,212,130,0.22) 0%, rgba(0,229,255,0.06) 44%, transparent 72%);
           mix-blend-mode:screen;pointer-events:none;"></div>

      <!-- Top & bottom cinematic scrims for HUD & subtitle legibility -->
      <div style="position:absolute;inset:0;background:
           linear-gradient(180deg, rgba(5,9,18,0.88) 0%, rgba(5,9,18,0.34) 22%, rgba(5,9,18,0.04) 48%, rgba(5,9,18,0.12) 72%, rgba(5,9,18,0.88) 84%, rgba(5,9,18,0.96) 100%);
           pointer-events:none;"></div>

      <!-- Precision reticle locked onto the real bleed hole + magnified loupe -->
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;inset:0;pointer-events:none;">
        <defs>
          <clipPath id="s1LoupeClip">
            <circle cx="792" cy="706" r="126"/>
          </clipPath>
          <radialGradient id="s1LoupeVignette" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stop-color="rgba(0,229,255,0)"/>
            <stop offset="100%" stop-color="rgba(5,12,24,0.68)"/>
          </radialGradient>
        </defs>

        <!-- Corner blueprint framing ticks around window -->
        <g id="s1-frame-ticks" opacity="0">
          <path d="M 110 340 L 110 300 L 156 300" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
          <path d="M 970 340 L 970 300 L 924 300" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
          <path d="M 110 1320 L 110 1360 L 156 1360" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
          <path d="M 970 1320 L 970 1360 L 924 1360" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
        </g>

        <!-- Reticle centered exactly on (HOLE_X, HOLE_Y) -->
        <g id="s1-reticle" transform="translate(${HOLE_X}, ${HOLE_Y})" opacity="0">
          <circle id="s1-ping-1" r="42" fill="none" stroke="#00e5ff" stroke-width="3.5" opacity="0.8"/>
          <circle id="s1-ping-2" r="42" fill="none" stroke="#ffb020" stroke-width="2.5" opacity="0.6"/>
          <circle id="s1-dash-ring" r="64" fill="none" stroke="#00e5ff" stroke-width="3" stroke-dasharray="14 10"/>
          <circle id="s1-inner-ring" r="44" fill="none" stroke="#ff3b5c" stroke-width="3.2"/>
          <line x1="-88" y1="0" x2="-52" y2="0" stroke="#00e5ff" stroke-width="3"/>
          <line x1="52" y1="0" x2="88" y2="0" stroke="#00e5ff" stroke-width="3"/>
          <line x1="0" y1="-88" x2="0" y2="-52" stroke="#00e5ff" stroke-width="3"/>
          <line x1="0" y1="52" x2="0" y2="88" stroke="#00e5ff" stroke-width="3"/>
        </g>

        <!-- Leader line from reticle to magnified loupe label pill -->
        <g id="s1-leader" opacity="0">
          <path id="s1-leader-path" d="M 588 1126 L 732 898" fill="none" stroke="#00e5ff" stroke-width="3" stroke-dasharray="8 7"/>
          <circle cx="588" cy="1126" r="5" fill="#00e5ff"/>
          <circle cx="732" cy="898" r="4.5" fill="#ffb020"/>
        </g>

        <!-- Magnified circular loupe using actual zoomed crop of scene1_window.png -->
        <g id="s1-loupe" opacity="0" transform="translate(792, 706) scale(0.85) translate(-792, -706)">
          <circle cx="792" cy="706" r="134" fill="rgba(7,12,24,0.92)"/>
          <g clip-path="url(#s1LoupeClip)">
            <!-- Scale 2.6x centered on (HOLE_X, HOLE_Y) placed at loupe center (792, 706) -->
            <image href="assets/scene1_window.png" width="1080" height="1920"
                   transform="translate(792, 706) scale(2.45) translate(-${HOLE_X}, -${HOLE_Y})"/>
            <circle cx="792" cy="706" r="126" fill="url(#s1LoupeVignette)"/>
            <!-- Tiny precision crosshair inside loupe -->
            <circle cx="792" cy="706" r="82" fill="none" stroke="rgba(255,59,92,0.85)" stroke-width="2.5" stroke-dasharray="10 8"/>
            <line x1="696" y1="706" x2="730" y2="706" stroke="#00e5ff" stroke-width="2"/>
            <line x1="854" y1="706" x2="888" y2="706" stroke="#00e5ff" stroke-width="2"/>
            <line x1="792" y1="610" x2="792" y2="644" stroke="#00e5ff" stroke-width="2"/>
            <line x1="792" y1="768" x2="792" y2="802" stroke="#00e5ff" stroke-width="2"/>
          </g>
          <circle cx="792" cy="706" r="126" fill="none" stroke="#00e5ff" stroke-width="4"/>
          <circle cx="792" cy="706" r="136" fill="none" stroke="rgba(0,229,255,0.42)" stroke-width="2" stroke-dasharray="6 8"/>

          <!-- Loupe label pill -->
          <rect x="652" y="852" width="280" height="46" rx="23" fill="rgba(7,12,24,0.92)" stroke="#ffb020" stroke-width="2.2"/>
          <text x="792" y="882" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="20" font-weight="700" letter-spacing="0.8">
            Ø ~1.5 mm · ZOOM 2.5×
          </text>
        </g>

        <!-- Altitude telemetry chip top-left -->
        <g id="s1-alt-chip" opacity="0">
          <rect x="78" y="340" width="268" height="72" rx="18" fill="rgba(7,12,24,0.84)" stroke="rgba(0,229,255,0.48)" stroke-width="2"/>
          <text x="104" y="369" fill="#9bb0cb" font-family="JetBrains Mono" font-size="15" font-weight="700" letter-spacing="1.4">ALTITUD CRUCERO</text>
          <text x="104" y="398" fill="#00e5ff" font-family="JetBrains Mono" font-size="26" font-weight="800">10,000 m</text>
        </g>
      </svg>

      <!-- Bottom telemetry callout pill safely above subtitles -->
      <div id="s1-badge" style="position:absolute;left:50%;top:1412px;transform:translateX(-50%);
           display:flex;align-items:center;gap:16px;padding:18px 34px;border-radius:999px;
           background:rgba(7,12,24,0.92);border:2px solid rgba(255,176,32,0.72);
           box-shadow:0 0 34px rgba(255,176,32,0.22), 0 12px 34px rgba(0,0,0,0.65);
           white-space:nowrap;opacity:0;">
        <span style="width:14px;height:14px;border-radius:50%;background:#ffb020;box-shadow:0 0 14px #ffb020;display:inline-block;"></span>
        <span style="font-family:var(--font-mono);font-size:24px;font-weight:700;letter-spacing:0.06em;color:#f3f7fc;">
          VENTANA COMERCIAL · <span style="color:#ffb020;">HECHO A PROPÓSITO</span>
        </span>
      </div>
    </div>
  `;

  const photo = root.querySelector("#s1-photo");
  const sunGlow = root.querySelector("#s1-sun-glow");
  const frameTicks = root.querySelector("#s1-frame-ticks");
  const altChip = root.querySelector("#s1-alt-chip");
  const reticle = root.querySelector("#s1-reticle");
  const dashRing = root.querySelector("#s1-dash-ring");
  const innerRing = root.querySelector("#s1-inner-ring");
  const ping1 = root.querySelector("#s1-ping-1");
  const ping2 = root.querySelector("#s1-ping-2");
  const leader = root.querySelector("#s1-leader");
  const loupe = root.querySelector("#s1-loupe");
  const badge = root.querySelector("#s1-badge");

  return function render(t, timeline) {
    const end = timeline.scenes.s1_end;
    const mk = timeline.markers;
    const p = clamp(t / Math.max(0.1, end));

    // Slow macro zoom anchored precisely on the bleed hole (HOLE_X, HOLE_Y)
    const zoom = lerp(1.02, 1.24, easeInOutCubic(p));
    photo.style.transform = `scale(${zoom.toFixed(4)})`;

    // Subtle sunlit drift
    sunGlow.style.transform = `translate(${lerp(-20, 44, p).toFixed(1)}px, ${lerp(10, -24, p).toFixed(1)}px)`;
    sunGlow.style.opacity = lerp(0.45, 0.85, Math.sin(p * Math.PI * 0.85)).toFixed(3);

    // Frame ticks & altitude chip fade in early (~0.45s)
    const earlyP = easeOutCubic(norm(t, 0.35, 0.95));
    frameTicks.setAttribute("opacity", earlyP.toFixed(3));
    altChip.setAttribute("opacity", earlyP.toFixed(3));

    // Reticle locks right onto hole just before "agujero"
    const tHole = Math.max(1.2, mk.t_agujero - 0.55);
    const rP = easeOutCubic(norm(t, tHole, tHole + 0.42));
    reticle.setAttribute("opacity", rP.toFixed(3));
    dashRing.setAttribute("transform", `rotate(${(t * 42).toFixed(1)})`);
    // Track hole apparent radius as photo zooms in
    const holeRingR = 40 * zoom;
    innerRing.setAttribute("r", holeRingR.toFixed(1));
    dashRing.setAttribute("r", (holeRingR + 22).toFixed(1));

    const pCycle1 = ((t - tHole) * 0.95) % 1;
    const pp1 = pCycle1 < 0 ? 0 : pCycle1;
    ping1.setAttribute("r", lerp(holeRingR, holeRingR + 74, easeOutCubic(pp1)).toFixed(1));
    ping1.setAttribute("opacity", (rP * (1 - pp1) * 0.9).toFixed(3));

    const pCycle2 = ((t - tHole - 0.45) * 0.95) % 1;
    const pp2 = pCycle2 < 0 ? 0 : pCycle2;
    ping2.setAttribute("r", lerp(holeRingR, holeRingR + 96, easeOutCubic(pp2)).toFixed(1));
    ping2.setAttribute("opacity", (rP * (1 - pp2) * 0.7).toFixed(3));

    // Magnified loupe pops in synced to "agujero"
    const lP = norm(t, mk.t_agujero - 0.20, mk.t_agujero + 0.32);
    const lAlpha = easeOutCubic(lP);
    const lScale = lerp(0.80, 1.0, easeOutBack(lP));
    leader.setAttribute("opacity", lAlpha.toFixed(3));
    loupe.setAttribute("opacity", lAlpha.toFixed(3));
    loupe.setAttribute("transform", `translate(792, 706) scale(${lScale.toFixed(3)}) translate(-792, -706)`);

    // Bottom badge reveals on "propósito" (or slightly earlier for readability)
    const tBadge = Math.max(tHole + 0.35, mk.t_proposito - 0.45);
    const bP = norm(t, tBadge, tBadge + 0.42);
    badge.style.opacity = easeOutCubic(bP).toFixed(3);
    badge.style.transform = `translateX(-50%) translateY(${lerp(20, 0, easeOutCubic(bP)).toFixed(1)}px) scale(${lerp(0.88, 1.0, easeOutBack(bP)).toFixed(3)})`;
  };
}
