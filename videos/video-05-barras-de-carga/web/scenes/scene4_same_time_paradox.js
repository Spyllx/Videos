import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene4(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Sub-beat 4A: Twin 30.00 s Stopwatches -->
      <div id="s4a-panel" style="position:absolute;inset:0;">
        <div style="text-align:center;margin-top:26px;margin-bottom:32px;">
          <div style="font-family:var(--font-mono);font-size:21px;font-weight:800;letter-spacing:0.16em;color:#ffb020;">
            PRUEBA DE CRONÓMETRO
          </div>
          <div style="font-family:var(--font-display);font-size:46px;font-weight:900;color:#ffffff;margin-top:8px;">
            Mismo tiempo real, distinta sensación
          </div>
        </div>

        <div style="display:flex;gap:24px;width:952px;">
          <!-- Left: Honest Linear Bar -->
          <div class="tech-card" style="flex:1;padding:38px 28px;border-color:rgba(255,59,92,0.56);text-align:center;">
            <div style="font-family:var(--font-mono);font-size:19px;font-weight:800;letter-spacing:0.1em;color:#ff9eb0;">
              PANTALLA A · REAL
            </div>
            <div id="s4a-time-a" style="font-family:var(--font-mono);font-size:74px;font-weight:900;color:#ffffff;margin:34px 0 10px;line-height:1;">
              0.00 s
            </div>
            <div style="font-family:var(--font-mono);font-size:16px;color:#8aa2c2;margin-bottom:30px;">TIEMPO EXACTO</div>

            <div class="bar-track" style="height:28px;border-color:rgba(255,59,92,0.45);margin-bottom:26px;">
              <div id="s4a-bar-a" class="bar-fill" style="width:0%;background:linear-gradient(90deg,#be123c,#ff4766);"></div>
            </div>

            <div id="s4a-feel-a" style="padding:16px 18px;border-radius:16px;background:rgba(255,59,92,0.14);border:1.8px solid rgba(255,59,92,0.68);
                 font-family:var(--font-mono);font-size:20px;font-weight:800;color:#ff9eb0;opacity:0;">
              SE SIENTE ETERNA ✗
            </div>
          </div>

          <!-- Right: UX Trick Bar -->
          <div class="tech-card" style="flex:1;padding:38px 28px;border-color:rgba(34,229,138,0.56);text-align:center;">
            <div style="font-family:var(--font-mono);font-size:19px;font-weight:800;letter-spacing:0.1em;color:#86efac;">
              PANTALLA B · TRUCADA
            </div>
            <div id="s4a-time-b" style="font-family:var(--font-mono);font-size:74px;font-weight:900;color:#ffffff;margin:34px 0 10px;line-height:1;">
              0.00 s
            </div>
            <div style="font-family:var(--font-mono);font-size:16px;color:#8aa2c2;margin-bottom:30px;">TIEMPO EXACTO</div>

            <div class="bar-track" style="height:28px;border-color:rgba(34,229,138,0.48);margin-bottom:26px;">
              <div id="s4a-bar-b" class="bar-fill" style="width:0%;background:linear-gradient(90deg,#00c4ee,#22e58a);">
                <div id="s4a-shimmer-b" class="bar-shimmer"></div>
              </div>
            </div>

            <div id="s4a-feel-b" style="padding:16px 18px;border-radius:16px;background:rgba(34,229,138,0.14);border:1.8px solid rgba(34,229,138,0.72);
                 font-family:var(--font-mono);font-size:20px;font-weight:800;color:#86efac;opacity:0;">
              SE SIENTE RÁPIDA ✓
            </div>
          </div>
        </div>

        <!-- Synchronized Diff Strip -->
        <div id="s4a-diff" class="tech-card" style="margin-top:34px;padding:30px 40px;border-color:rgba(0,229,255,0.68);
             box-shadow:0 0 44px rgba(0,229,255,0.18);display:flex;justify-content:space-between;align-items:center;opacity:0;">
          <div>
            <div style="font-family:var(--font-mono);font-size:17px;font-weight:700;color:#8df5ff;">DIFERENCIA REAL (Δt)</div>
            <div style="font-family:var(--font-display);font-size:34px;font-weight:900;color:#ffffff;margin-top:4px;">Dura exactamente lo mismo</div>
          </div>
          <div style="padding:14px 28px;border-radius:18px;background:rgba(0,229,255,0.14);border:2px solid #00e5ff;
               font-family:var(--font-mono);font-size:38px;font-weight:900;color:#00e5ff;">
            0.00 s
          </div>
        </div>

        <!-- Visual Equalizer Icons -->
        <div style="display:flex;justify-content:center;gap:28px;margin-top:52px;opacity:0.85;">
          <div style="padding:14px 28px;border-radius:999px;background:rgba(255,176,32,0.12);border:1.5px solid rgba(255,176,32,0.52);
               font-family:var(--font-mono);font-size:20px;font-weight:800;color:#ffd98a;">
            30.00 s = 30.00 s
          </div>
        </div>
      </div>

      <!-- Sub-beat 4B: High-Tension Mystery Gate -->
      <div id="s4b-panel" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;opacity:0;">
        <div class="tech-card" style="width:920px;padding:74px 56px;border-color:rgba(255,59,92,0.68);
             box-shadow:0 0 70px rgba(255,59,92,0.22), 0 26px 64px rgba(0,0,0,0.66);text-align:center;overflow:visible;">
          <!-- Pulsing mystery rings behind text -->
          <svg viewBox="0 0 420 420" width="420" height="420"
               style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;opacity:0.20;z-index:0;">
            <circle id="s4b-ring-1" cx="210" cy="210" r="110" fill="none" stroke="#ff3b5c" stroke-width="2.5"/>
            <circle id="s4b-ring-2" cx="210" cy="210" r="160" fill="none" stroke="#ffb020" stroke-width="2" stroke-dasharray="10 10"/>
          </svg>

          <div style="position:relative;display:inline-flex;align-items:center;gap:12px;padding:12px 26px;border-radius:999px;
               background:rgba(255,176,32,0.16);border:1.8px solid rgba(255,176,32,0.72);
               font-family:var(--font-mono);font-size:22px;font-weight:800;color:#ffd98a;margin-bottom:36px;">
            AHORRO REAL: 0.0 SEGUNDOS
          </div>

          <div style="position:relative;font-family:var(--font-display);font-size:66px;font-weight:900;line-height:1.10;color:#ffffff;">
            ¿POR QUÉ PROGRAMAR<br/><span style="color:#ff4766;text-shadow:0 0 32px rgba(255,59,92,0.55);">UNA MENTIRA?</span>
          </div>

          <div id="s4b-chip" style="position:relative;margin-top:46px;display:inline-block;padding:16px 32px;border-radius:999px;
               background:rgba(0,229,255,0.14);border:1.8px solid rgba(0,229,255,0.68);
               font-family:var(--font-mono);font-size:21px;font-weight:800;color:#8df5ff;opacity:0;">
            LA RESPUESTA NO ESTÁ EN EL CÓDIGO →
          </div>
        </div>
      </div>
    </div>
  `;

  const p4a = root.querySelector("#s4a-panel");
  const p4b = root.querySelector("#s4b-panel");
  const timeA = root.querySelector("#s4a-time-a");
  const timeB = root.querySelector("#s4a-time-b");
  const barA = root.querySelector("#s4a-bar-a");
  const barB = root.querySelector("#s4a-bar-b");
  const shimmerB = root.querySelector("#s4a-shimmer-b");
  const feelA = root.querySelector("#s4a-feel-a");
  const feelB = root.querySelector("#s4a-feel-b");
  const diff = root.querySelector("#s4a-diff");
  const r1 = root.querySelector("#s4b-ring-1");
  const r2 = root.querySelector("#s4b-ring-2");
  const chip = root.querySelector("#s4b-chip");

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Crossfade 4A -> 4B
    const sw = easeInOutCubic(norm(t, sc.s4b_start - 0.14, sc.s4b_start + 0.24));
    p4a.style.opacity = (1 - sw).toFixed(3);
    p4a.style.transform = `scale(${lerp(1.0, 0.96, sw).toFixed(3)})`;
    p4b.style.opacity = sw.toFixed(3);
    p4b.style.transform = `scale(${lerp(0.92, 1.0, easeOutBack(sw)).toFixed(3)})`;

    // Twin stopwatches race synchronously to 30.00 s
    const tp = norm(t, sc.s4_start + 0.15, mk.t_mismo_4 + 0.25);
    const secs = lerp(0, 30.0, easeOutCubic(tp));
    timeA.textContent = `${secs.toFixed(2)} s`;
    timeB.textContent = `${secs.toFixed(2)} s`;

    // Bar A stalls around 65% visually, Bar B flows fast to 99%
    barA.style.width = `${lerp(0, 68, Math.min(1, tp * 1.15)).toFixed(1)}%`;
    barB.style.width = `${Math.min(99, 100 * (1 - Math.exp(-3.8 * tp))).toFixed(1)}%`;
    shimmerB.style.backgroundPosition = `${((t * 175) % 72).toFixed(1)}px 0px`;

    const fp = easeOutCubic(norm(t, mk.t_mismo_4 - 0.35, mk.t_mismo_4 + 0.20));
    feelA.style.opacity = fp.toFixed(3);
    feelB.style.opacity = fp.toFixed(3);
    diff.style.opacity = fp.toFixed(3);
    diff.style.transform = `translateY(${lerp(16, 0, fp).toFixed(1)}px)`;

    // 4B mystery radar pulse
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.0);
    r1.setAttribute("r", lerp(100, 155, pulse).toFixed(1));
    r2.setAttribute("transform", `rotate(${(t * 28).toFixed(1)} 210 210)`);
    const cP = easeOutCubic(norm(t, mk.t_mentira - 0.45, mk.t_mentira + 0.15));
    chip.style.opacity = cP.toFixed(3);
    chip.style.transform = `translateY(${lerp(12, 0, cP).toFixed(1)}px)`;
  };
}
