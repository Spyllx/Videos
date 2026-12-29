import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

// Deterministic server throughput series (drops briefly during file unpack pause)
function throughputPoints() {
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;
    const x = 44 + u * 796;
    let mb = 84 + 14 * Math.sin(u * 14.0) - 8 * Math.cos(u * 9.0);
    if (u > 0.34 && u < 0.72) {
      mb = lerp(mb, 6 + 4 * Math.sin(u * 26.0), easeInOutCubic(Math.min(1, Math.min((u - 0.34) / 0.1, (0.72 - u) / 0.1))));
    }
    const y = 170 - (mb / 110) * 124;
    pts.push([x, y]);
  }
  return pts;
}

const THROUGHPUT = throughputPoints();
const PATH_D = THROUGHPUT.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
const AREA_D = `${PATH_D} L 840 176 L 44 176 Z`;

export function mountScene2(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- TOP SPLIT: Real server throughput (active even while bar stalls at 38%) -->
      <div class="tech-card" style="position:absolute;left:0;top:14px;width:952px;height:412px;
           border-color:rgba(0,229,255,0.48);padding:26px 32px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div>
            <div style="font-family:var(--font-mono);font-size:17px;font-weight:700;letter-spacing:0.12em;color:#00e5ff;">
              SERVIDOR · VELOCIDAD REAL
            </div>
            <div style="font-family:var(--font-display);font-size:32px;font-weight:900;color:#ffffff;margin-top:4px;">
              Descompresión normal de archivo
            </div>
          </div>
          <div style="padding:10px 20px;border-radius:999px;background:rgba(34,229,138,0.14);border:1.8px solid rgba(34,229,138,0.7);
               font-family:var(--font-mono);font-size:18px;font-weight:800;color:#22e58a;white-space:nowrap;">
            ● ACTIVO ✓
          </div>
        </div>

        <svg viewBox="0 0 888 212" width="888" height="212" style="display:block;margin:6px auto 0;">
          <defs>
            <linearGradient id="s2AreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#00e5ff" stop-opacity="0.0"/>
            </linearGradient>
          </defs>
          <!-- Grid lines -->
          <line x1="44" y1="46" x2="840" y2="46" stroke="rgba(148,179,219,0.16)" stroke-dasharray="6 6"/>
          <line x1="44" y1="112" x2="840" y2="112" stroke="rgba(148,179,219,0.16)" stroke-dasharray="6 6"/>
          <line x1="44" y1="176" x2="840" y2="176" stroke="rgba(148,179,219,0.34)" stroke-width="2"/>
          <text x="6" y="52" fill="#8aa2c2" font-family="JetBrains Mono" font-size="13">100</text>
          <text x="14" y="118" fill="#8aa2c2" font-family="JetBrains Mono" font-size="13">50</text>
          <text x="24" y="181" fill="#8aa2c2" font-family="JetBrains Mono" font-size="13">0</text>
          <text x="44" y="204" fill="#8aa2c2" font-family="JetBrains Mono" font-size="14">MB/s · DESCARGA Y EXTRACCIÓN</text>
          <!-- Pause band highlight -->
          <rect x="315" y="34" width="302" height="142" fill="rgba(255,176,32,0.10)" stroke="rgba(255,176,32,0.38)" stroke-dasharray="6 6"/>
          <text x="466" y="58" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="14" font-weight="800">PAUSA REAL DEL ARCHIVO</text>
          <!-- Area & Line -->
          <path d="${AREA_D}" fill="url(#s2AreaGrad)"/>
          <path id="s2-graph-line" d="${PATH_D}" fill="none" stroke="#00e5ff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle id="s2-graph-dot" cx="44" cy="70" r="8" fill="#ffffff" stroke="#00e5ff" stroke-width="3.5"/>
        </svg>

        <div style="display:flex;align-items:center;gap:20px;margin-top:16px;">
          <span style="font-family:var(--font-mono);font-size:18px;font-weight:700;color:#9bb0cb;white-space:nowrap;">BARRA HONESTA:</span>
          <div class="bar-track" style="height:26px;flex:1;border-color:rgba(0,229,255,0.45);">
            <div id="s2-srv-fill" class="bar-fill" style="width:38%;background:linear-gradient(90deg,#0284c7,#00e5ff);"></div>
          </div>
          <span id="s2-srv-pct" style="font-family:var(--font-mono);font-size:24px;font-weight:800;color:#00e5ff;width:72px;text-align:right;">38%</span>
        </div>
      </div>

      <!-- Divider arrow badge -->
      <div style="position:absolute;left:50%;top:444px;transform:translateX(-50%);
           padding:8px 24px;border-radius:999px;background:#0a1324;border:1.5px solid rgba(255,176,32,0.58);
           font-family:var(--font-mono);font-size:17px;font-weight:800;color:#ffd98a;white-space:nowrap;z-index:5;">
        LO QUE VE EL USUARIO ↓
      </div>

      <!-- BOTTOM SPLIT: User Phone Mockup & 5-second abandonment -->
      <div class="tech-card" style="position:absolute;left:0;top:492px;width:952px;height:664px;
           border-color:rgba(255,59,92,0.54);padding:30px 36px;display:flex;gap:36px;align-items:center;">
        <!-- Phone Mockup Left -->
        <div id="s2-phone" style="position:relative;width:404px;height:590px;border-radius:42px;
             background:#091120;border:5px solid #2b3f5e;padding:28px 26px;flex-shrink:0;
             box-shadow:0 24px 56px rgba(0,0,0,0.68);overflow:hidden;">
          <!-- Speaker notch -->
          <div style="width:118px;height:14px;border-radius:99px;background:#1b2940;margin:0 auto 28px;"></div>

          <div style="font-family:var(--font-mono);font-size:17px;font-weight:700;color:#9bb0cb;text-align:center;letter-spacing:0.1em;">
            CARGANDO APP...
          </div>
          <div id="s2-phone-pct" style="font-family:var(--font-mono);font-size:74px;font-weight:900;color:#ffffff;text-align:center;margin:26px 0 18px;line-height:1;">
            38%
          </div>
          <div class="bar-track" style="height:32px;border-color:rgba(255,176,32,0.55);">
            <div id="s2-phone-bar" class="bar-fill" style="width:38%;background:linear-gradient(90deg,#ffb020,#ff7849);"></div>
          </div>
          <div style="font-family:var(--font-mono);font-size:16px;color:#ff9eb0;text-align:center;margin-top:14px;">
            SIN MOVIMIENTO...
          </div>

          <!-- Frustration bar inside phone -->
          <div style="margin-top:52px;">
            <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:14px;font-weight:700;color:#9bb0cb;margin-bottom:8px;">
              <span>IMPACIENCIA</span>
              <span id="s2-imp-lbl" style="color:#ffd98a;">MEDIA</span>
            </div>
            <div class="bar-track" style="height:16px;">
              <div id="s2-imp-fill" class="bar-fill" style="width:20%;background:linear-gradient(90deg,#ffb020,#ff3b5c);"></div>
            </div>
          </div>

          <!-- Close App Button -->
          <div id="s2-close-btn" style="margin-top:56px;padding:18px 22px;border-radius:18px;
               background:rgba(255,59,92,0.16);border:2.5px solid #ff3b5c;text-align:center;
               font-family:var(--font-mono);font-size:21px;font-weight:900;color:#ff6b85;position:relative;">
            ✕ CERRAR APP
            <!-- Animated tap ripple -->
            <div id="s2-tap-ring" style="position:absolute;left:50%;top:50%;width:64px;height:64px;border-radius:50%;
                 border:4px solid #ffffff;transform:translate(-50%,-50%) scale(0);opacity:0;"></div>
          </div>

          <!-- Closed Overlay Stamp -->
          <div id="s2-closed-stamp" style="position:absolute;inset:0;background:rgba(10,6,14,0.96);
               display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;opacity:0;">
            <div style="width:94px;height:94px;border-radius:50%;background:rgba(255,59,92,0.2);border:4px solid #ff3b5c;
                 display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:900;color:#ff4766;">
              ✕
            </div>
            <div style="font-family:var(--font-display);font-size:36px;font-weight:900;color:#ffffff;text-align:center;">
              APP CERRADA
            </div>
            <div style="padding:10px 22px;border-radius:999px;background:rgba(255,59,92,0.18);border:1.8px solid #ff3b5c;
                 font-family:var(--font-mono);font-size:20px;font-weight:800;color:#ff9eb0;">
              “¿SE CONGELÓ?”
            </div>
          </div>
        </div>

        <!-- Stopwatch & Telemetry Column Right -->
        <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:28px;">
          <div>
            <div style="font-family:var(--font-mono);font-size:18px;font-weight:700;letter-spacing:0.12em;color:#ff9eb0;">
              TIEMPO DE ESPERA
            </div>
            <div id="s2-timer" style="font-family:var(--font-mono);font-size:96px;font-weight:900;line-height:1.05;color:#ffffff;margin-top:8px;">
              0.0 s
            </div>
            <div style="font-family:var(--font-mono);font-size:19px;color:#9bb0cb;margin-top:6px;">
              LÍMITE CRÍTICO: <span style="color:#ff4c6a;font-weight:800;">5.0 s</span>
            </div>
          </div>

          <div style="padding:22px 24px;border-radius:20px;background:rgba(255,59,92,0.10);border:1.8px solid rgba(255,59,92,0.45);">
            <div style="font-family:var(--font-mono);font-size:16px;font-weight:700;color:#ff9eb0;letter-spacing:0.08em;">
              EL PROBLEMA REAL
            </div>
            <div style="font-family:var(--font-display);font-size:29px;font-weight:800;color:#ffffff;line-height:1.25;margin-top:8px;">
              La barra quieta <span style="color:#ff4766;">parece un error</span> aunque el servidor siga trabajando.
            </div>
          </div>

          <div id="s2-millions-card" style="padding:20px 24px;border-radius:20px;background:rgba(255,176,32,0.12);border:1.8px solid rgba(255,176,32,0.60);opacity:0;">
            <div style="font-family:var(--font-mono);font-size:32px;font-weight:900;color:#ffb020;">MILLONES</div>
            <div style="font-family:var(--font-ui);font-size:21px;font-weight:700;color:#f3f7fc;margin-top:4px;">
              cierran la app antes de los 5 s
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Impact Strip -->
      <div id="s2-strip" class="summary-strip" style="position:absolute;left:0;right:0;top:1182px;
           border-color:rgba(255,59,92,0.68);background:rgba(24,8,16,0.94);opacity:0;">
        <span style="color:#ff4766;">✗</span>
        <span>MILLONES ABANDONAN EN <span style="color:#ffb020;">&lt; 5 SEGUNDOS</span></span>
      </div>
    </div>
  `;

  const gLine = root.querySelector("#s2-graph-line");
  const gDot = root.querySelector("#s2-graph-dot");
  const srvFill = root.querySelector("#s2-srv-fill");
  const srvPct = root.querySelector("#s2-srv-pct");
  const timerEl = root.querySelector("#s2-timer");
  const impFill = root.querySelector("#s2-imp-fill");
  const impLbl = root.querySelector("#s2-imp-lbl");
  const closeBtn = root.querySelector("#s2-close-btn");
  const tapRing = root.querySelector("#s2-tap-ring");
  const closedStamp = root.querySelector("#s2-closed-stamp");
  const millionsCard = root.querySelector("#s2-millions-card");
  const strip = root.querySelector("#s2-strip");

  const pathLen = gLine.getTotalLength();
  gLine.style.strokeDasharray = `${pathLen.toFixed(1)}`;

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Animate throughput graph across Scene 2
    const gp = clamp((t - sc.s2_start) / Math.max(0.1, (sc.s2_end - sc.s2_start) * 0.85));
    const drawLen = pathLen * easeOutCubic(gp);
    gLine.style.strokeDashoffset = `${(pathLen - drawLen).toFixed(1)}`;
    const pt = gLine.getPointAtLength(drawLen);
    gDot.setAttribute("cx", pt.x.toFixed(1));
    gDot.setAttribute("cy", pt.y.toFixed(1));

    // Honest bar moves to 38% then stalls completely during the pause
    const bp = norm(t, sc.s2_start, sc.s2_start + 1.8);
    const pct = lerp(12, 38, easeOutCubic(bp));
    srvFill.style.width = `${pct.toFixed(1)}%`;
    srvPct.textContent = `${Math.round(pct)}%`;

    // Countdown stopwatch from 0.0 -> 5.0 s peaking right at t_cierran
    const tp = norm(t, sc.s2_start + 1.0, mk.t_cierran);
    const secs = lerp(0, 5.0, easeInOutCubic(tp));
    timerEl.textContent = `${secs.toFixed(1)} s`;
    timerEl.style.color = secs >= 4.0 ? "#ff4766" : secs >= 2.5 ? "#ffb020" : "#ffffff";

    const impPct = lerp(16, 100, tp);
    impFill.style.width = `${impPct.toFixed(1)}%`;
    impLbl.textContent = impPct >= 82 ? "CRÍTICA" : impPct >= 45 ? "ALTA" : "MEDIA";
    impLbl.style.color = impPct >= 82 ? "#ff4766" : impPct >= 45 ? "#ffb020" : "#8df5ff";

    // Millions card appears at t_millones
    const mP = norm(t, mk.t_millones - 0.15, mk.t_millones + 0.35);
    millionsCard.style.opacity = easeOutCubic(mP).toFixed(3);
    millionsCard.style.transform = `translateY(${lerp(14, 0, easeOutCubic(mP)).toFixed(1)}px)`;

    // Button press tap & closed stamp synced to "cierran"
    const tapP = norm(t, mk.t_cierran - 0.08, mk.t_cierran + 0.32);
    const btnScale = tapP > 0 && tapP < 0.45 ? lerp(1.0, 0.90, tapP / 0.45) : 1.0;
    closeBtn.style.transform = `scale(${btnScale.toFixed(3)})`;
    tapRing.style.opacity = tapP > 0 ? ((1 - tapP) * 0.9).toFixed(3) : "0";
    tapRing.style.transform = `translate(-50%,-50%) scale(${lerp(0.2, 2.2, easeOutCubic(tapP)).toFixed(3)})`;

    const cP = norm(t, mk.t_cierran + 0.05, mk.t_cierran + 0.42);
    closedStamp.style.opacity = easeOutCubic(cP).toFixed(3);

    // Bottom summary strip synced to "congeló"
    const sP = norm(t, mk.t_congelo - 0.55, mk.t_congelo - 0.05);
    strip.style.opacity = easeOutCubic(sP).toFixed(3);
    strip.style.transform = `translateY(${lerp(16, 0, easeOutCubic(sP)).toFixed(1)}px) scale(${lerp(0.95, 1.0, easeOutBack(sP)).toFixed(3)})`;
  };
}
