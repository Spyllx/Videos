import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

const HOLE_X = 536;
const HOLE_Y = 1191;

function rivetStrip(xStart, xEnd, y, step = 46) {
  let s = "";
  for (let x = xStart; x <= xEnd; x += step) {
    s += `<circle cx="${x}" cy="${y}" r="3" fill="#89a0bd" opacity="0.7"/>`;
  }
  return s;
}

export function mountScene5(root) {
  root.innerHTML = `
    <!-- Sub-beat 5A: Pressure Equalization Breakthrough -->
    <div id="s5a-panel" class="scene-canvas">
      <!-- Top anti-frost / equilibrium pill row -->
      <div style="position:absolute;left:0;top:12px;width:952px;display:flex;justify-content:space-between;align-items:center;">
        <div style="padding:12px 24px;border-radius:999px;background:rgba(12,26,28,0.92);
             border:1.8px solid rgba(34,229,138,0.65);font-family:var(--font-mono);font-size:19px;font-weight:800;color:#22e58a;">
          ✓ ANTI-ESCARCHA · CERO VAPOR
        </div>
        <div id="s5a-dp-badge" style="padding:12px 24px;border-radius:999px;background:rgba(0,229,255,0.14);
             border:1.8px solid rgba(0,229,255,0.72);font-family:var(--font-mono);font-size:20px;font-weight:800;color:#8df5ff;">
          PANEL 2: ΔP = 0 kPa
        </div>
      </div>

      <div class="tech-card" style="position:absolute;left:0;top:86px;width:952px;height:820px;
           border-color:rgba(34,229,138,0.52);padding:20px 26px;box-shadow:0 0 46px rgba(34,229,138,0.14), 0 22px 54px rgba(0,0,0,0.58);">
        <svg viewBox="0 0 900 780" width="900" height="780" style="display:block;margin:0 auto;">
          <defs>
            <linearGradient id="s5PaneCyan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.34"/>
              <stop offset="45%" stop-color="#7ce8ff" stop-opacity="0.54"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.28"/>
            </linearGradient>
            <linearGradient id="s5PaneEmerald" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#10b981" stop-opacity="0.34"/>
              <stop offset="50%" stop-color="#34d399" stop-opacity="0.58"/>
              <stop offset="100%" stop-color="#6ee7b7" stop-opacity="0.28"/>
            </linearGradient>
            <linearGradient id="s5PaneAmber" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.36"/>
              <stop offset="50%" stop-color="#fcd34d" stop-opacity="0.58"/>
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.30"/>
            </linearGradient>
            <linearGradient id="s5FrameMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#475569"/>
              <stop offset="50%" stop-color="#2c3a4f"/>
              <stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
            <marker id="s5ArrowCyan" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
              <path d="M 0 1 L 9 5 L 0 9 Z" fill="#00e5ff"/>
            </marker>
          </defs>

          <!-- Zone Headers -->
          <text x="86" y="34" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="18" font-weight="800">CABINA</text>
          <text x="814" y="34" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="18" font-weight="800">EXTERIOR</text>

          <!-- Aluminum Frame -->
          <rect x="118" y="60" width="664" height="62" rx="14" fill="url(#s5FrameMetal)" stroke="#64748b" stroke-width="2.5"/>
          <rect x="118" y="596" width="664" height="62" rx="14" fill="url(#s5FrameMetal)" stroke="#64748b" stroke-width="2.5"/>
          ${rivetStrip(154, 750, 91, 46)}
          ${rivetStrip(154, 750, 627, 46)}

          <!-- Equalized air chambers softly filled cyan -->
          <rect x="236" y="122" width="188" height="474" fill="rgba(0,229,255,0.08)"/>
          <rect id="s5a-chamber-2" x="476" y="122" width="172" height="474" fill="rgba(0,229,255,0.0)"/>

          <!-- Pressure Readout Chip LEFT of Panel 2 -->
          <g transform="translate(330, 178)">
            <rect x="-72" y="0" width="144" height="68" rx="16" fill="rgba(7,12,24,0.92)" stroke="#00e5ff" stroke-width="2.2"/>
            <text x="0" y="26" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="13" font-weight="700">CÁMARA 1</text>
            <text x="0" y="54" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="24" font-weight="800">75 kPa</text>
          </g>

          <!-- Pressure Readout Chip RIGHT of Panel 2 (equalizes dynamically!) -->
          <g transform="translate(562, 178)">
            <rect id="s5a-c2-box" x="-72" y="0" width="144" height="68" rx="16" fill="rgba(7,12,24,0.92)" stroke="#ffb020" stroke-width="2.2"/>
            <text x="0" y="26" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono" font-size="13" font-weight="700">CÁMARA 2</text>
            <text id="s5a-c2-val" x="0" y="54" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="24" font-weight="800">26 kPa</text>
          </g>

          <!-- Exterior Ambient Pressure Chip -->
          <g transform="translate(796, 178)">
            <rect x="-66" y="0" width="132" height="68" rx="16" fill="rgba(28,10,18,0.92)" stroke="#ff3b5c" stroke-width="2"/>
            <text x="0" y="26" text-anchor="middle" fill="#ff9eb0" font-family="JetBrains Mono" font-size="13" font-weight="700">AFUERA</text>
            <text x="0" y="54" text-anchor="middle" fill="#ff4c6a" font-family="JetBrains Mono" font-size="24" font-weight="800">26 kPa</text>
          </g>

          <!-- Equals badge centered over Panel 2 -->
          <g id="s5a-eq-sign" transform="translate(450, 212)" opacity="0">
            <circle r="24" fill="#071a18" stroke="#22e58a" stroke-width="3"/>
            <text x="0" y="9" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono" font-size="30" font-weight="900">=</text>
          </g>

          <!-- PANEL 1 (Interior) -->
          <rect x="206" y="122" width="28" height="474" rx="6" fill="url(#s5PaneCyan)" stroke="#00e5ff" stroke-width="2.5"/>

          <!-- PANEL 2 (Middle - shifts to emerald backup!) -->
          <rect id="s5a-p2-top" x="426" y="122" width="48" height="354" rx="6" fill="url(#s5PaneEmerald)" stroke="#22e58a" stroke-width="3.2"/>
          <rect id="s5a-p2-bot" x="426" y="494" width="48" height="102" rx="6" fill="url(#s5PaneEmerald)" stroke="#22e58a" stroke-width="3.2"/>
          <rect x="424" y="476" width="52" height="18" fill="rgba(7,11,20,0.94)"/>
          <line x1="426" y1="476" x2="474" y2="476" stroke="#00e5ff" stroke-width="3"/>
          <line x1="426" y1="494" x2="474" y2="494" stroke="#00e5ff" stroke-width="3"/>

          <!-- PANEL 3 (Exterior - glows amber bearing 100% load!) -->
          <rect id="s5a-p3" x="650" y="122" width="58" height="474" rx="6" fill="url(#s5PaneAmber)" stroke="#ffb020" stroke-width="4"/>

          <!-- Smooth pressure-equalizing streamlines flowing through the bleed hole! -->
          <g id="s5a-streams" opacity="0">
            <path d="M 252 380 C 316 380, 344 485, 450 485 C 534 485, 558 390, 628 390"
                  fill="none" stroke="#00e5ff" stroke-width="4.5" stroke-dasharray="14 10" stroke-linecap="round" marker-end="url(#s5ArrowCyan)"/>
            <path d="M 252 485 L 450 485 L 628 485"
                  fill="none" stroke="#22e58a" stroke-width="5" stroke-dasharray="16 10" stroke-linecap="round" marker-end="url(#s5ArrowCyan)"/>
            <path d="M 252 558 C 316 558, 344 485, 450 485 C 534 485, 558 552, 628 552"
                  fill="none" stroke="#00e5ff" stroke-width="4.5" stroke-dasharray="14 10" stroke-linecap="round" marker-end="url(#s5ArrowCyan)"/>
            <!-- Animated tracer dots traveling through the bleed hole -->
            <circle id="s5a-dot-0" r="7" fill="#a5f3fc"/>
            <circle id="s5a-dot-1" r="7" fill="#22e58a"/>
            <circle id="s5a-dot-2" r="7" fill="#a5f3fc"/>
          </g>

          <!-- Load vector arrows pressing ONLY against Panel 3 (Outer receives 100%) -->
          <g id="s5a-load-arrows" opacity="0">
            <line x1="560" y1="312" x2="634" y2="312" stroke="#ffb020" stroke-width="7" stroke-linecap="round"/>
            <polygon points="648,312 624,298 624,326" fill="#ffb020"/>
            <line x1="560" y1="436" x2="634" y2="436" stroke="#ffb020" stroke-width="7" stroke-linecap="round"/>
            <polygon points="648,436 624,422 624,450" fill="#ffb020"/>
            <rect x="720" y="340" width="166" height="84" rx="16" fill="rgba(42,28,8,0.92)" stroke="#ffb020" stroke-width="2.5"/>
            <text x="803" y="376" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="22" font-weight="800">100%</text>
            <text x="803" y="405" text-anchor="middle" fill="#f3f7fc" font-family="JetBrains Mono" font-size="14" font-weight="700">DE LA CARGA</text>
          </g>

          <!-- Bottom status badges -->
          <g transform="translate(220, 678)">
            <rect x="-82" y="0" width="164" height="72" rx="14" fill="rgba(0,229,255,0.12)" stroke="#00e5ff" stroke-width="2"/>
            <text x="0" y="30" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="16" font-weight="800">PANEL 1</text>
            <text x="0" y="55" text-anchor="middle" fill="#dce8f8" font-family="JetBrains Mono" font-size="14" font-weight="700">PROTECTOR</text>
          </g>
          <g id="s5a-b2" transform="translate(450, 678)">
            <rect x="-94" y="0" width="188" height="72" rx="14" fill="rgba(34,229,138,0.18)" stroke="#22e58a" stroke-width="2.5"/>
            <text x="0" y="30" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono" font-size="16" font-weight="800">PANEL 2 · LIBRE</text>
            <text x="0" y="55" text-anchor="middle" fill="#e6fff4" font-family="JetBrains Mono" font-size="14" font-weight="800">RESPALDO ✓</text>
          </g>
          <g transform="translate(679, 678)">
            <rect x="-94" y="0" width="188" height="72" rx="14" fill="rgba(255,176,32,0.18)" stroke="#ffb020" stroke-width="2.5"/>
            <text x="0" y="30" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono" font-size="16" font-weight="800">PANEL 3 · ACTIVO</text>
            <text x="0" y="55" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono" font-size="14" font-weight="800">CARGA TOTAL</text>
          </g>
        </svg>
      </div>

      <!-- Dual takeaway strip below diagram -->
      <div id="s5a-summary" style="position:absolute;left:0;right:0;top:936px;display:flex;gap:18px;opacity:0;">
        <div class="tech-card" style="flex:1;padding:24px 22px;border-color:rgba(255,176,32,0.65);text-align:center;">
          <div style="font-family:var(--font-mono);font-size:17px;font-weight:700;color:#ffd98a;">CAPA EXTERIOR</div>
          <div style="font-family:var(--font-display);font-size:28px;font-weight:900;color:#ffffff;margin-top:6px;">ABSORBE EL 100%</div>
        </div>
        <div class="tech-card" style="flex:1;padding:24px 22px;border-color:rgba(34,229,138,0.65);text-align:center;">
          <div style="font-family:var(--font-mono);font-size:17px;font-weight:700;color:#22e58a;">CAPA CENTRAL</div>
          <div style="font-family:var(--font-display);font-size:28px;font-weight:900;color:#ffffff;margin-top:6px;">RESPALDO INTACTO ✓</div>
        </div>
      </div>
    </div>

    <!-- Sub-beat 5B: Return to Macro Window Photo + Final Verdict -->
    <div id="s5b-panel" style="position:absolute;inset:0;overflow:hidden;opacity:0;">
      <img id="s5-photo" src="assets/scene1_window.png" alt="Ventana de avión con anillo de seguridad"
           style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:${HOLE_X}px ${HOLE_Y}px;filter:contrast(1.06) saturate(1.08);" />
      <div style="position:absolute;inset:0;background:
           linear-gradient(180deg, rgba(5,9,18,0.92) 0%, rgba(5,9,18,0.72) 40%, rgba(5,9,18,0.18) 62%, rgba(5,9,18,0.88) 84%, rgba(5,9,18,0.96) 100%);
           pointer-events:none;"></div>

      <!-- Schematic emerald ring locked on the real bleed hole -->
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;inset:0;pointer-events:none;">
        <g id="s5b-reticle" transform="translate(${HOLE_X}, ${HOLE_Y})">
          <circle id="s5b-ping" r="48" fill="none" stroke="#22e58a" stroke-width="3.5" opacity="0.7"/>
          <circle id="s5b-dash" r="68" fill="none" stroke="#22e58a" stroke-width="3.2" stroke-dasharray="14 10"/>
          <circle id="s5b-inner" r="46" fill="none" stroke="#00e5ff" stroke-width="3.5"/>
        </g>
        <!-- Clean dashed connector going from hero card bottom down to hole ring -->
        <line id="s5b-conn" x1="536" y1="728" x2="536" y2="1116" stroke="#22e58a" stroke-width="3.5" stroke-dasharray="9 8" opacity="0"/>
        <circle id="s5b-conn-dot" cx="536" cy="728" r="6" fill="#22e58a" opacity="0"/>
      </svg>

      <!-- Upper Sky Verdict Stack (never blocks hole at y=1191 or subtitles below 1600) -->
      <div style="position:absolute;left:70px;right:70px;top:296px;display:flex;flex-direction:column;align-items:center;gap:28px;">
        <!-- Rejected myth pill -->
        <div id="s5b-myth" style="display:inline-flex;align-items:center;gap:14px;padding:18px 34px;border-radius:999px;
             background:rgba(36,10,18,0.92);border:2px solid rgba(255,59,92,0.82);
             font-family:var(--font-mono);font-size:25px;font-weight:800;color:#ff9eb0;
             box-shadow:0 12px 34px rgba(0,0,0,0.55);opacity:0;">
          <span>✗</span><span>NO ES PARA DEJAR PASAR AIRE</span>
        </div>

        <!-- Final Hero Verdict Card -->
        <div id="s5b-verdict" class="tech-card" style="width:940px;padding:44px 42px;text-align:center;
             background:rgba(8,22,26,0.92);border:2.5px solid rgba(34,229,138,0.85);
             box-shadow:0 0 58px rgba(34,229,138,0.24), 0 24px 62px rgba(0,0,0,0.68);opacity:0;">
          <div style="font-family:var(--font-mono);font-size:22px;font-weight:800;letter-spacing:0.14em;color:#22e58a;margin-bottom:14px;">
            ⚡ LA VERDADERA FUNCIÓN
          </div>
          <div style="font-family:var(--font-display);font-size:58px;font-weight:900;line-height:1.08;color:#ffffff;letter-spacing:-0.01em;">
            FUSIBLE DE PRESIÓN
          </div>
          <div style="height:3px;width:160px;margin:24px auto;border-radius:99px;background:linear-gradient(90deg,#00e5ff,#22e58a);"></div>
          <div style="font-family:var(--font-display);font-size:32px;font-weight:800;line-height:1.28;color:#d6f5ec;">
            EVITA QUE TODA LA VENTANA<br/>
            <span style="color:#ff5b77;">EXPLOTE HACIA AFUERA</span> EN PLENO VUELO
          </div>
        </div>
      </div>

      <!-- Quiet bottom telemetry tag -->
      <div id="s5b-foot" style="position:absolute;left:50%;top:1412px;transform:translateX(-50%);
           padding:14px 30px;border-radius:999px;background:rgba(7,12,24,0.90);
           border:1.8px solid rgba(34,229,138,0.65);font-family:var(--font-mono);font-size:22px;
           font-weight:800;letter-spacing:0.08em;color:#22e58a;white-space:nowrap;opacity:0;">
        ✓ AGUJERO DE PURGA · SEGURIDAD EN VUELO
      </div>
    </div>
  `;

  const p5a = root.querySelector("#s5a-panel");
  const chamber2 = root.querySelector("#s5a-chamber-2");
  const c2Box = root.querySelector("#s5a-c2-box");
  const c2Val = root.querySelector("#s5a-c2-val");
  const dpBadge = root.querySelector("#s5a-dp-badge");
  const eqSign = root.querySelector("#s5a-eq-sign");
  const streams = root.querySelector("#s5a-streams");
  const dot0 = root.querySelector("#s5a-dot-0");
  const dot1 = root.querySelector("#s5a-dot-1");
  const dot2 = root.querySelector("#s5a-dot-2");
  const loadArrows = root.querySelector("#s5a-load-arrows");
  const summary = root.querySelector("#s5a-summary");

  const p5b = root.querySelector("#s5b-panel");
  const photo = root.querySelector("#s5-photo");
  const dashRing = root.querySelector("#s5b-dash");
  const innerRing = root.querySelector("#s5b-inner");
  const ping = root.querySelector("#s5b-ping");
  const conn = root.querySelector("#s5b-conn");
  const connDot = root.querySelector("#s5b-conn-dot");
  const mythPill = root.querySelector("#s5b-myth");
  const verdict = root.querySelector("#s5b-verdict");
  const foot = root.querySelector("#s5b-foot");

  function flowPoint(u, lane) {
    // Parametric curve through bleed hole (450, 485)
    if (u < 0.5) {
      const k = u * 2;
      const startY = lane === 0 ? 380 : lane === 1 ? 485 : 558;
      return [lerp(252, 450, k), lerp(startY, 485, easeInOutCubic(k))];
    } else {
      const k = (u - 0.5) * 2;
      const endY = lane === 0 ? 390 : lane === 1 ? 485 : 552;
      return [lerp(450, 628, k), lerp(485, endY, easeInOutCubic(k))];
    }
  }

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // 5A -> 5B crossfade
    const sw = easeInOutCubic(norm(t, sc.s5b_start - 0.16, sc.s5b_start + 0.34));
    p5a.style.opacity = (1 - sw).toFixed(3);
    p5b.style.opacity = sw.toFixed(3);

    // Beat 5A: Equalization animation triggered at "equilibra"
    const eqP = easeInOutCubic(norm(t, mk.t_equilibra - 0.12, mk.t_equilibra + 1.35));
    const c2Kpa = Math.round(lerp(26, 75, eqP));
    const dp = Math.max(0, 75 - c2Kpa);
    c2Val.textContent = `${c2Kpa} kPa`;
    chamber2.setAttribute("fill", `rgba(0,229,255,${(eqP * 0.10).toFixed(3)})`);
    c2Val.setAttribute("fill", eqP > 0.72 ? "#22e58a" : "#ffb020");
    c2Box.setAttribute("stroke", eqP > 0.72 ? "#22e58a" : "#ffb020");
    dpBadge.textContent = dp === 0 ? "PANEL 2: ΔP = 0 kPa ✓" : `PANEL 2: ΔP = ${dp} kPa`;
    if (dp === 0) {
      dpBadge.style.borderColor = "rgba(34,229,138,0.8)";
      dpBadge.style.color = "#22e58a";
    }

    const eqSignIn = norm(t, mk.t_equilibra + 0.85, mk.t_equilibra + 1.25);
    eqSign.setAttribute("opacity", easeOutCubic(eqSignIn).toFixed(3));

    const stIn = easeOutCubic(norm(t, sc.s5_start, sc.s5_start + 0.55));
    streams.setAttribute("opacity", stIn.toFixed(3));
    [dot0, dot1, dot2].forEach((dot, idx) => {
      const u = ((t * 0.52) + idx * 0.333) % 1;
      const [x, y] = flowPoint(u, idx);
      dot.setAttribute("cx", x.toFixed(1));
      dot.setAttribute("cy", y.toFixed(1));
    });

    const loadIn = easeOutCubic(norm(t, mk.t_carga - 0.65, mk.t_carga));
    loadArrows.setAttribute("opacity", loadIn.toFixed(3));

    const sumIn = norm(t, mk.t_respaldo - 0.55, mk.t_respaldo + 0.05);
    summary.style.opacity = easeOutCubic(sumIn).toFixed(3);
    summary.style.transform = `translateY(${lerp(20, 0, easeOutCubic(sumIn)).toFixed(1)}px)`;

    // Beat 5B: Return to macro window photo with slow pull-back
    const p5bDur = Math.max(1.0, sc.s5_end - sc.s5b_start);
    const p5bNorm = norm(t, sc.s5b_start, sc.s5_end);
    const zoom = lerp(1.16, 1.02, easeOutCubic(p5bNorm));
    photo.style.transform = `scale(${zoom.toFixed(4)})`;

    const rInner = 40 * zoom;
    innerRing.setAttribute("r", rInner.toFixed(1));
    dashRing.setAttribute("r", (rInner + 24).toFixed(1));
    dashRing.setAttribute("transform", `rotate(${(t * 32).toFixed(1)})`);

    const pingCycle = (t * 0.72) % 1;
    ping.setAttribute("r", lerp(rInner, rInner + 86, easeOutCubic(pingCycle)).toFixed(1));
    ping.setAttribute("opacity", ((1 - pingCycle) * 0.75).toFixed(3));

    // Myth pill pops on "aire"
    const mP = norm(t, mk.t_aire - 0.65, mk.t_aire - 0.15);
    mythPill.style.opacity = easeOutCubic(mP).toFixed(3);
    mythPill.style.transform = `scale(${lerp(0.88, 1.0, easeOutBack(mP)).toFixed(3)})`;

    // Hero verdict pops on "fusible"
    const vP = norm(t, mk.t_fusible - 0.35, mk.t_fusible + 0.18);
    verdict.style.opacity = easeOutCubic(vP).toFixed(3);
    verdict.style.transform = `translateY(${lerp(22, 0, easeOutCubic(vP)).toFixed(1)}px) scale(${lerp(0.92, 1.0, easeOutBack(vP)).toFixed(3)})`;

    conn.setAttribute("opacity", easeOutCubic(vP).toFixed(3));
    connDot.setAttribute("opacity", easeOutCubic(vP).toFixed(3));

    const fP = norm(t, mk.t_explote - 0.15, mk.t_explote + 0.45);
    foot.style.opacity = easeOutCubic(fP).toFixed(3);
  };
}
