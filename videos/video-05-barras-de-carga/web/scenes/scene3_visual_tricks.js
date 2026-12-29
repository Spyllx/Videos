import { clamp, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

// Logarithmic UX trick curve: shoots up fast early, then slows asymptotically toward 99%
function trickPct(u) {
  const c = clamp(u);
  if (c <= 0) return 0;
  return Math.min(99, 100 * (1 - Math.exp(-4.35 * c)));
}

function buildCurvePath(fn, samples = 40) {
  let d = "";
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const x = 66 + u * 782;
    const y = 212 - (fn(u) / 100) * 168;
    d += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d.trim();
}

const LINEAR_CURVE = buildCurvePath((u) => u * 100, 20);
const TRICK_CURVE = buildCurvePath(trickPct, 44);

export function mountScene3(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Top Side-by-Side Comparison Card -->
      <div class="tech-card" style="position:absolute;left:0;top:12px;width:952px;height:668px;
           border-color:rgba(0,229,255,0.48);padding:26px 34px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
          <span style="font-family:var(--font-mono);font-size:20px;font-weight:800;letter-spacing:0.1em;color:#00e5ff;">
            COMPARATIVA · PROGRESO VS TIEMPO
          </span>
          <span style="padding:6px 16px;border-radius:999px;background:rgba(255,176,32,0.16);border:1.5px solid rgba(255,176,32,0.65);
               font-family:var(--font-mono);font-size:16px;font-weight:800;color:#ffd98a;">
            MISMA DURACIÓN
          </span>
        </div>

        <!-- Bar A: Linear constant speed -->
        <div style="margin-bottom:22px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
            <span style="font-family:var(--font-mono);font-size:18px;font-weight:700;color:#9bb0cb;">
              A · LINEAL <span style="color:#7ce8ff;">(v = constante)</span>
            </span>
            <span id="s3-lin-val" style="font-family:var(--font-mono);font-size:28px;font-weight:900;color:#7ce8ff;">0%</span>
          </div>
          <div class="bar-track" style="height:36px;border-color:rgba(124,232,255,0.4);">
            <div id="s3-lin-fill" class="bar-fill" style="width:0%;background:linear-gradient(90deg,#0284c7,#38bdf8);"></div>
          </div>
        </div>

        <!-- Bar B: UX Trick Bar -->
        <div style="margin-bottom:24px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
            <span style="font-family:var(--font-mono);font-size:18px;font-weight:700;color:#ffd98a;">
              B · CON TRUCOS UX <span style="color:#ff8da0;">(curva falsa)</span>
            </span>
            <span id="s3-trk-val" style="font-family:var(--font-mono);font-size:28px;font-weight:900;color:#ffb020;">0%</span>
          </div>
          <div class="bar-track" style="height:36px;border-color:rgba(255,176,32,0.58);">
            <div id="s3-trk-fill" class="bar-fill" style="width:0%;background:linear-gradient(90deg,#00e5ff,#ffb020,#ff3b5c);">
              <div id="s3-trk-shimmer" class="bar-shimmer"></div>
            </div>
          </div>
        </div>

        <!-- Dual SVG Curve Plot -->
        <div style="border-radius:20px;background:rgba(4,10,20,0.78);border:1.5px solid rgba(148,179,219,0.22);padding:14px 16px;">
          <svg viewBox="0 0 884 252" width="884" height="252" style="display:block;margin:0 auto;">
            <!-- Grid -->
            <line x1="66" y1="44" x2="848" y2="44" stroke="rgba(255,176,32,0.26)" stroke-dasharray="6 6"/>
            <line x1="66" y1="128" x2="848" y2="128" stroke="rgba(148,179,219,0.16)" stroke-dasharray="6 6"/>
            <line x1="66" y1="212" x2="848" y2="212" stroke="rgba(148,179,219,0.40)" stroke-width="2"/>
            <line x1="66" y1="30" x2="66" y2="212" stroke="rgba(148,179,219,0.40)" stroke-width="2"/>

            <text x="54" y="49" text-anchor="end" fill="#ffd98a" font-family="JetBrains Mono" font-size="14" font-weight="700">99%</text>
            <text x="54" y="133" text-anchor="end" fill="#8aa2c2" font-family="JetBrains Mono" font-size="13">50%</text>
            <text x="54" y="216" text-anchor="end" fill="#8aa2c2" font-family="JetBrains Mono" font-size="13">0%</text>
            <text x="458" y="242" text-anchor="middle" fill="#8aa2c2" font-family="JetBrains Mono" font-size="15" font-weight="700">TIEMPO TRANSCURRIDO →</text>

            <!-- Curves -->
            <path d="${LINEAR_CURVE}" fill="none" stroke="rgba(56,189,248,0.25)" stroke-width="4"/>
            <path d="${TRICK_CURVE}" fill="none" stroke="rgba(255,176,32,0.25)" stroke-width="4"/>

            <path id="s3-curve-lin" d="${LINEAR_CURVE}" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-dasharray="10 8" stroke-linecap="round"/>
            <path id="s3-curve-trk" d="${TRICK_CURVE}" fill="none" stroke="#ffb020" stroke-width="5.5" stroke-linecap="round"/>

            <circle id="s3-dot-lin" cx="66" cy="212" r="8" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>
            <circle id="s3-dot-trk" cx="66" cy="212" r="9" fill="#ffb020" stroke="#ffffff" stroke-width="2.5"/>

            <!-- Annotation at 99% clamp -->
            <g id="s3-clamp-tag" opacity="0">
              <rect x="642" y="4" width="198" height="32" rx="9" fill="rgba(255,59,92,0.24)" stroke="#ff3b5c" stroke-width="2"/>
              <text x="741" y="26" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="15" font-weight="800">FRENO EN 99%</text>
            </g>
          </svg>
        </div>
      </div>

      <!-- Bottom 3 Numbered UX Trick Spotlight Cards -->
      <div style="position:absolute;left:0;right:0;top:706px;display:flex;flex-direction:column;gap:20px;">
        <!-- Trick 01 -->
        <div id="s3-card-1" class="tech-card" style="padding:26px 34px;border-color:rgba(0,229,255,0.28);display:flex;align-items:center;gap:28px;opacity:0.42;">
          <div style="width:76px;height:76px;border-radius:20px;background:rgba(0,229,255,0.14);border:2px solid #00e5ff;
               display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:30px;font-weight:900;color:#00e5ff;flex-shrink:0;">
            01
          </div>
          <div style="flex:1;">
            <div style="font-family:var(--font-display);font-size:30px;font-weight:900;color:#ffffff;">ARRANQUE RÁPIDO</div>
            <div style="font-family:var(--font-mono);font-size:19px;color:#8df5ff;margin-top:4px;">0% → 65% acelerado para enganchar tu atención</div>
          </div>
        </div>

        <!-- Trick 02 -->
        <div id="s3-card-2" class="tech-card" style="padding:26px 34px;border-color:rgba(255,176,32,0.28);display:flex;align-items:center;gap:28px;opacity:0.42;">
          <div style="width:76px;height:76px;border-radius:20px;background:rgba(255,176,32,0.14);border:2px solid #ffb020;
               display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:30px;font-weight:900;color:#ffb020;flex-shrink:0;">
            02
          </div>
          <div style="flex:1;">
            <div style="font-family:var(--font-display);font-size:30px;font-weight:900;color:#ffffff;">ONDAS Y PULSOS FALSOS</div>
            <div style="font-family:var(--font-mono);font-size:19px;color:#ffd98a;margin-top:4px;">Brillos en bucle simulan actividad constante</div>
          </div>
        </div>

        <!-- Trick 03 -->
        <div id="s3-card-3" class="tech-card" style="padding:26px 34px;border-color:rgba(255,59,92,0.28);display:flex;align-items:center;gap:28px;opacity:0.42;">
          <div style="width:76px;height:76px;border-radius:20px;background:rgba(255,59,92,0.14);border:2px solid #ff3b5c;
               display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:30px;font-weight:900;color:#ff4766;flex-shrink:0;">
            03
          </div>
          <div style="flex:1;">
            <div style="font-family:var(--font-display);font-size:30px;font-weight:900;color:#ffffff;">FRENO EN EL 99%</div>
            <div style="font-family:var(--font-mono);font-size:19px;color:#ff9eb0;margin-top:4px;">Se detiene al límite hasta confirmar el dato real</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const linFill = root.querySelector("#s3-lin-fill");
  const linVal = root.querySelector("#s3-lin-val");
  const trkFill = root.querySelector("#s3-trk-fill");
  const trkVal = root.querySelector("#s3-trk-val");
  const trkShimmer = root.querySelector("#s3-trk-shimmer");
  const curveLin = root.querySelector("#s3-curve-lin");
  const curveTrk = root.querySelector("#s3-curve-trk");
  const dotLin = root.querySelector("#s3-dot-lin");
  const dotTrk = root.querySelector("#s3-dot-trk");
  const clampTag = root.querySelector("#s3-clamp-tag");
  const c1 = root.querySelector("#s3-card-1");
  const c2 = root.querySelector("#s3-card-2");
  const c3 = root.querySelector("#s3-card-3");

  const linLen = curveLin.getTotalLength();
  const trkLen = curveTrk.getTotalLength();
  curveLin.style.strokeDasharray = `${linLen.toFixed(1)}`;
  curveTrk.style.strokeDasharray = `${trkLen.toFixed(1)}`;

  function setCardState(el, active, rgb) {
    el.style.opacity = active ? "1" : "0.38";
    el.style.borderColor = active ? `rgba(${rgb}, 0.85)` : `rgba(${rgb}, 0.22)`;
    el.style.boxShadow = active
      ? `0 0 38px rgba(${rgb}, 0.24), 0 18px 46px rgba(0,0,0,0.58)`
      : "0 14px 34px rgba(0,0,0,0.40)";
    el.style.transform = active ? "scale(1.02)" : "scale(0.985)";
  }

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Loop bar comparison across Scene 3 so curve & bars match spoken beats
    const u = norm(t, sc.s3_start + 0.35, mk.t_noventa + 0.85);
    const lPct = u * 100;
    const tPct = trickPct(u);

    linFill.style.width = `${lPct.toFixed(1)}%`;
    linVal.textContent = `${Math.round(lPct)}%`;
    trkFill.style.width = `${tPct.toFixed(1)}%`;
    trkVal.textContent = `${Math.round(tPct)}%`;
    trkShimmer.style.backgroundPosition = `${((t * 190) % 72).toFixed(1)}px 0px`;

    const dl = linLen * u;
    const dt = trkLen * u;
    curveLin.style.strokeDashoffset = `${(linLen - dl).toFixed(1)}`;
    curveTrk.style.strokeDashoffset = `${(trkLen - dt).toFixed(1)}`;

    const pL = curveLin.getPointAtLength(dl);
    const pT = curveTrk.getPointAtLength(dt);
    dotLin.setAttribute("cx", pL.x.toFixed(1));
    dotLin.setAttribute("cy", pL.y.toFixed(1));
    dotTrk.setAttribute("cx", pT.x.toFixed(1));
    dotTrk.setAttribute("cy", pT.y.toFixed(1));

    const clP = easeOutCubic(norm(t, mk.t_frenan - 0.15, mk.t_frenan + 0.30));
    clampTag.setAttribute("opacity", clP.toFixed(3));

    // Sequential spotlight on the 3 UX tricks
    const a1 = t >= mk.t_rapido - 0.25 && t < mk.t_ondas - 0.18;
    const a2 = t >= mk.t_ondas - 0.18 && t < mk.t_frenan - 0.15;
    const a3 = t >= mk.t_frenan - 0.15;

    setCardState(c1, a1 || t < sc.s3b_start, "0,229,255");
    setCardState(c2, a2, "255,176,32");
    setCardState(c3, a3, "255,59,92");

    // Pop animation on first reveal of each card
    const reveal = (el, t0) => {
      const p = norm(t, t0, t0 + 0.35);
      if (p > 0 && p < 1) {
        el.style.transform = `scale(${lerp(0.95, 1.02, easeOutBack(p)).toFixed(3)})`;
      }
    };
    reveal(c1, mk.t_rapido - 0.25);
    reveal(c2, mk.t_ondas - 0.18);
    reveal(c3, mk.t_frenan - 0.15);
  };
}
