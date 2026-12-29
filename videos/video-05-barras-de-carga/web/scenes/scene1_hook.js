import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

// Deterministic erratic progress jumps stalling at 99%
function hookDisplayedPct(t, tFreeze) {
  if (t < 0.45) return lerp(0, 11, easeOutCubic(norm(t, 0.05, 0.45)));
  if (t < 0.92) return 11;
  if (t < 1.18) return lerp(11, 38, easeOutCubic(norm(t, 0.92, 1.18)));
  if (t < 1.48) return lerp(38, 44, norm(t, 1.18, 1.48));
  if (t < 1.88) return lerp(44, 86, easeOutCubic(norm(t, 1.48, 1.88)));
  if (t < 2.28) return lerp(86, 99, easeOutCubic(norm(t, 1.88, Math.min(2.28, tFreeze))));
  return 99;
}

export function mountScene1(root) {
  root.innerHTML = `
    <div id="s1-wrap" style="position:absolute;inset:0;overflow:hidden;">
      <img id="s1-photo" src="assets/scene1_screen.png" alt="Pantalla de dispositivo en estudio oscuro"
           style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:50% 44%;filter:contrast(1.06) saturate(1.08);" />

      <!-- Subtle cool studio rim drift -->
      <div id="s1-glow" style="position:absolute;left:-120px;top:380px;width:880px;height:760px;
           background:radial-gradient(circle, rgba(0,229,255,0.16) 0%, rgba(255,59,92,0.08) 46%, transparent 74%);
           mix-blend-mode:screen;pointer-events:none;"></div>

      <!-- Cinematic scrims for legibility -->
      <div style="position:absolute;inset:0;background:
           linear-gradient(180deg, rgba(5,9,18,0.88) 0%, rgba(5,9,18,0.38) 22%, rgba(5,9,18,0.14) 50%, rgba(5,9,18,0.44) 76%, rgba(5,9,18,0.92) 86%, rgba(5,9,18,0.97) 100%);
           pointer-events:none;"></div>

      <!-- Main Scene Stage inside safe bounds (y = 222..1530) -->
      <div class="scene-canvas">
        <!-- Corner CAD framing ticks -->
        <svg viewBox="0 0 952 1308" width="952" height="1308" style="position:absolute;inset:0;pointer-events:none;">
          <g id="s1-cad-ticks" opacity="0">
            <path d="M 18 110 L 18 68 L 62 68" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
            <path d="M 934 110 L 934 68 L 890 68" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
            <path d="M 18 1090 L 18 1132 L 62 1132" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
            <path d="M 934 1090 L 934 1132 L 890 1132" fill="none" stroke="#00e5ff" stroke-width="2.5" opacity="0.55"/>
          </g>
          <!-- Animated dashed connector from 99% modal bottom to X-ray truth card -->
          <g id="s1-xray-link" opacity="0">
            <path d="M 786 520 L 786 610" fill="none" stroke="#ff3b5c" stroke-width="3.2" stroke-dasharray="10 8"/>
            <circle cx="786" cy="520" r="6" fill="#ff3b5c"/>
            <circle cx="786" cy="610" r="6" fill="#00e5ff"/>
          </g>
        </svg>

        <!-- Primary floating OS Update Dialog -->
        <div id="s1-modal" class="tech-card" style="position:absolute;left:46px;right:46px;top:256px;padding:40px 44px 42px;
             background:rgba(10,16,30,0.92);border:2px solid rgba(0,229,255,0.48);
             box-shadow:0 26px 70px rgba(0,0,0,0.72), 0 0 46px rgba(0,229,255,0.14);overflow:visible;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
            <div style="display:flex;align-items:center;gap:14px;">
              <span id="s1-status-dot" style="width:14px;height:14px;border-radius:50%;background:#00e5ff;box-shadow:0 0 14px #00e5ff;display:inline-block;"></span>
              <span style="font-family:var(--font-mono);font-size:21px;font-weight:700;letter-spacing:0.10em;color:#dce8f8;">
                ACTUALIZANDO SISTEMA...
              </span>
            </div>
            <span id="s1-stall-chip" style="padding:7px 16px;border-radius:999px;background:rgba(0,229,255,0.14);border:1.5px solid rgba(0,229,255,0.55);
                  font-family:var(--font-mono);font-size:17px;font-weight:800;color:#8df5ff;">
              ACTIVO
            </span>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:22px;">
            <span id="s1-sublabel" style="font-family:var(--font-mono);font-size:19px;font-weight:600;color:#9bb0cb;">
              ESTIMACIÓN DE INTERFAZ
            </span>
            <span id="s1-pct-val" style="font-family:var(--font-mono);font-size:66px;font-weight:800;line-height:1;color:#ffffff;padding-right:10px;">
              0%
            </span>
          </div>

          <!-- Progress Bar Track with Target Reticle locked on right edge -->
          <div style="position:relative;margin-bottom:22px;">
            <div id="s1-bar-track" class="bar-track" style="height:44px;border-color:rgba(0,229,255,0.45);">
              <div id="s1-bar-fill" class="bar-fill" style="width:0%;background:linear-gradient(90deg,#00b8e6,#00e5ff,#ffb020);">
                <div id="s1-bar-shimmer" class="bar-shimmer"></div>
              </div>
            </div>

            <!-- Coral radar reticle locking on 99% stall tip -->
            <svg id="s1-reticle" viewBox="0 0 180 180" width="96" height="96"
                 style="position:absolute;right:-32px;top:-26px;pointer-events:none;opacity:0;">
              <circle id="s1-ping-1" cx="90" cy="90" r="34" fill="none" stroke="#ff3b5c" stroke-width="4.5" opacity="0.85"/>
              <circle id="s1-ping-2" cx="90" cy="90" r="34" fill="none" stroke="#ffb020" stroke-width="3" opacity="0.65"/>
              <circle id="s1-dash" cx="90" cy="90" r="52" fill="none" stroke="#ff3b5c" stroke-width="3.5" stroke-dasharray="14 10"/>
              <circle cx="90" cy="90" r="32" fill="none" stroke="#ff4766" stroke-width="3.5"/>
              <line x1="18" y1="90" x2="48" y2="90" stroke="#ff3b5c" stroke-width="3.5"/>
              <line x1="132" y1="90" x2="162" y2="90" stroke="#ff3b5c" stroke-width="3.5"/>
              <line x1="90" y1="18" x2="90" y2="48" stroke="#ff3b5c" stroke-width="3.5"/>
              <line x1="90" y1="132" x2="90" y2="162" stroke="#ff3b5c" stroke-width="3.5"/>
            </svg>
          </div>

          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:17px;color:#8aa2c2;">
            <span id="s1-step-msg">INICIANDO PAQUETES...</span>
            <span id="s1-eta-msg">FALTA: ~1 SEGUNDO</span>
          </div>
        </div>

        <!-- Blueprint X-Ray Diagnostic Drawer (slides open on "mintiendo") -->
        <div id="s1-xray" class="tech-card" style="position:absolute;left:46px;right:46px;top:678px;padding:32px 40px 36px;
             background:rgba(7,14,26,0.95);border:2px solid rgba(255,59,92,0.70);
             box-shadow:0 0 46px rgba(255,59,92,0.18), 0 22px 54px rgba(0,0,0,0.68);opacity:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;">
            <span style="font-family:var(--font-mono);font-size:19px;font-weight:800;letter-spacing:0.12em;color:#ff4c6a;">
              ◈ RAYOS X · INSPECTOR INTERNO
            </span>
            <span style="padding:5px 14px;border-radius:999px;background:rgba(255,59,92,0.16);border:1.5px solid rgba(255,59,92,0.68);
                  font-family:var(--font-mono);font-size:15px;font-weight:800;color:#ff9eb0;">
              DESFASE +38%
            </span>
          </div>

          <!-- Row 1: Fake UI bar -->
          <div style="margin-bottom:20px;">
            <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:19px;font-weight:700;margin-bottom:8px;">
              <span style="color:#ff9eb0;">UI EN PANTALLA</span>
              <span style="color:#ff4766;">99% (ANIMACIÓN FALSA)</span>
            </div>
            <div class="bar-track" style="height:24px;border-color:rgba(255,59,92,0.45);">
              <div class="bar-fill" style="width:99%;background:linear-gradient(90deg,#ff3b5c,#ff7188);"></div>
            </div>
          </div>

          <!-- Row 2: Real backend data bar -->
          <div>
            <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:19px;font-weight:700;margin-bottom:8px;">
              <span style="color:#8df5ff;">PROGRESO REAL DE DATOS</span>
              <span id="s1-real-pct" style="color:#00e5ff;">61%</span>
            </div>
            <div class="bar-track" style="height:24px;border-color:rgba(0,229,255,0.45);">
              <div id="s1-real-fill" class="bar-fill" style="width:61%;background:linear-gradient(90deg,#0284c7,#00e5ff);"></div>
            </div>
          </div>
        </div>

        <!-- Bottom telemetry verdict pill safely above subtitles -->
        <div id="s1-badge" style="position:absolute;left:50%;top:1148px;transform:translateX(-50%);
             display:flex;align-items:center;gap:14px;padding:18px 34px;border-radius:999px;
             background:rgba(24,8,16,0.94);border:2px solid rgba(255,59,92,0.78);
             box-shadow:0 0 34px rgba(255,59,92,0.24), 0 12px 34px rgba(0,0,0,0.68);
             white-space:nowrap;opacity:0;">
          <span style="font-family:var(--font-mono);font-size:25px;font-weight:900;color:#ff4766;">✗</span>
          <span style="font-family:var(--font-mono);font-size:23px;font-weight:800;letter-spacing:0.06em;color:#f3f7fc;">
            NO MIDE EL <span style="color:#ff4766;">PROGRESO REAL</span>
          </span>
        </div>
      </div>
    </div>
  `;

  const photo = root.querySelector("#s1-photo");
  const glow = root.querySelector("#s1-glow");
  const cadTicks = root.querySelector("#s1-cad-ticks");
  const modal = root.querySelector("#s1-modal");
  const statusDot = root.querySelector("#s1-status-dot");
  const stallChip = root.querySelector("#s1-stall-chip");
  const pctVal = root.querySelector("#s1-pct-val");
  const barTrack = root.querySelector("#s1-bar-track");
  const barFill = root.querySelector("#s1-bar-fill");
  const barShimmer = root.querySelector("#s1-bar-shimmer");
  const stepMsg = root.querySelector("#s1-step-msg");
  const etaMsg = root.querySelector("#s1-eta-msg");
  const reticle = root.querySelector("#s1-reticle");
  const dash = root.querySelector("#s1-dash");
  const ping1 = root.querySelector("#s1-ping-1");
  const ping2 = root.querySelector("#s1-ping-2");
  const xrayLink = root.querySelector("#s1-xray-link");
  const xray = root.querySelector("#s1-xray");
  const realFill = root.querySelector("#s1-real-fill");
  const realPct = root.querySelector("#s1-real-pct");
  const badge = root.querySelector("#s1-badge");

  return function render(t, timeline) {
    const end = timeline.scenes.s1_end;
    const mk = timeline.markers;
    const p = clamp(t / Math.max(0.1, end));

    photo.style.transform = `scale(${lerp(1.02, 1.16, easeInOutCubic(p)).toFixed(4)})`;
    glow.style.transform = `translate(${lerp(-20, 48, p).toFixed(1)}px, ${lerp(10, -20, p).toFixed(1)}px)`;

    cadTicks.setAttribute("opacity", easeOutCubic(norm(t, 0.25, 0.85)).toFixed(3));

    // Modal subtle entrance & upward shift once X-ray drawer slides in
    const mIn = norm(t, 0.0, 0.45);
    const shiftP = easeInOutCubic(norm(t, mk.t_mintiendo - 0.15, mk.t_mintiendo + 0.45));
    const modalTop = lerp(346, 206, shiftP);
    modal.style.top = `${modalTop.toFixed(1)}px`;
    modal.style.transform = `scale(${lerp(0.94, 1.0, easeOutBack(mIn)).toFixed(3)})`;

    // Erratic bar jumps stalling at 99%
    const tFreeze = 2.30;
    const pct = hookDisplayedPct(t, tFreeze);
    pctVal.textContent = `${Math.round(pct)}%`;
    barFill.style.width = `${pct.toFixed(2)}%`;
    barShimmer.style.backgroundPosition = `${((t * 145) % 72).toFixed(1)}px 0px`;

    const stalled = t >= tFreeze;
    if (stalled) {
      const pulse = 0.5 + 0.5 * Math.sin((t - tFreeze) * 9.0);
      modal.style.borderColor = `rgba(255,59,92,${lerp(0.58, 0.94, pulse).toFixed(3)})`;
      modal.style.boxShadow = `0 26px 70px rgba(0,0,0,0.72), 0 0 ${lerp(28, 56, pulse).toFixed(0)}px rgba(255,59,92,0.28)`;
      barTrack.style.borderColor = "rgba(255,59,92,0.72)";
      barFill.style.background = "linear-gradient(90deg,#00c4ee 0%,#ffb020 72%,#ff3b5c 100%)";
      statusDot.style.background = "#ff3b5c";
      statusDot.style.boxShadow = "0 0 14px #ff3b5c";
      stallChip.textContent = "DETENIDA 99%";
      stallChip.style.background = "rgba(255,59,92,0.18)";
      stallChip.style.borderColor = "rgba(255,59,92,0.78)";
      stallChip.style.color = "#ff9eb0";
      pctVal.style.color = "#ff4c6a";
      stepMsg.textContent = "ESPERANDO RESPUESTA...";
      etaMsg.textContent = "FALTA: ¿? SEGUNDOS";
      etaMsg.style.color = "#ff8da0";
    } else {
      modal.style.borderColor = "rgba(0,229,255,0.48)";
      barTrack.style.borderColor = "rgba(0,229,255,0.45)";
      barFill.style.background = "linear-gradient(90deg,#0099cc,#00e5ff)";
      statusDot.style.background = "#00e5ff";
      statusDot.style.boxShadow = "0 0 14px #00e5ff";
      stallChip.textContent = "ACTIVO";
      stallChip.style.background = "rgba(0,229,255,0.14)";
      stallChip.style.borderColor = "rgba(0,229,255,0.55)";
      stallChip.style.color = "#8df5ff";
      pctVal.style.color = "#ffffff";
      stepMsg.textContent = pct < 38 ? "INICIANDO PAQUETES..." : pct < 85 ? "CARGANDO RECURSOS..." : "FINALIZANDO...";
      etaMsg.textContent = `FALTA: ~${Math.max(1, Math.round((100 - pct) / 14))} s`;
      etaMsg.style.color = "#8aa2c2";
    }

    // Lock reticle right onto 99% tip synced to "mintiendo"
    const tLock = Math.max(tFreeze, mk.t_mintiendo - 0.25);
    const rP = easeOutCubic(norm(t, tLock, tLock + 0.35));
    reticle.style.opacity = rP.toFixed(3);
    dash.setAttribute("transform", `rotate(${(t * 48).toFixed(1)} 90 90)`);

    const c1 = ((t - tLock) * 1.1) % 1;
    const pp1 = c1 < 0 ? 0 : c1;
    ping1.setAttribute("r", lerp(30, 78, easeOutCubic(pp1)).toFixed(1));
    ping1.setAttribute("opacity", (rP * (1 - pp1) * 0.9).toFixed(3));

    const c2 = ((t - tLock - 0.45) * 1.1) % 1;
    const pp2 = c2 < 0 ? 0 : c2;
    ping2.setAttribute("r", lerp(30, 84, easeOutCubic(pp2)).toFixed(1));
    ping2.setAttribute("opacity", (rP * (1 - pp2) * 0.65).toFixed(3));

    // Slide open X-ray diagnostic drawer on "mintiendo"
    const xP = norm(t, mk.t_mintiendo - 0.10, mk.t_mintiendo + 0.45);
    xray.style.opacity = easeOutCubic(xP).toFixed(3);
    xray.style.top = `${lerp(660, 610, easeOutCubic(xP)).toFixed(1)}px`;
    xray.style.transform = `scale(${lerp(0.95, 1.0, easeOutBack(xP)).toFixed(3)})`;
    xrayLink.setAttribute("opacity", easeOutCubic(xP).toFixed(3));

    // Real data slowly ticks from 56% -> 61% while UI sits fake at 99%
    const rVal = lerp(56, 61, easeOutCubic(norm(t, mk.t_mintiendo, end)));
    realFill.style.width = `${rVal.toFixed(1)}%`;
    realPct.textContent = `${Math.round(rVal)}%`;

    // Bottom verdict badge synced to "miden"
    const bP = norm(t, mk.t_miden - 0.25, mk.t_miden + 0.28);
    badge.style.opacity = easeOutCubic(bP).toFixed(3);
    badge.style.transform = `translateX(-50%) translateY(${lerp(18, 0, easeOutCubic(bP)).toFixed(1)}px) scale(${lerp(0.88, 1.0, easeOutBack(bP)).toFixed(3)})`;
  };
}
