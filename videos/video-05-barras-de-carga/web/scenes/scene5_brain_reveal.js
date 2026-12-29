import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

function calmWavePath(phase) {
  let d = "";
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const x = 16 + u * 508;
    const y = 66 + Math.sin(u * Math.PI * 4.0 + phase) * 16 + Math.sin(u * Math.PI * 2.0 + phase * 0.5) * 6;
    d += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d.trim();
}

function stressWavePath(phase) {
  let d = "";
  for (let i = 0; i <= 72; i++) {
    const u = i / 72;
    const x = 16 + u * 508;
    const spike = Math.sin(u * Math.PI * 19.0 + phase * 2.8) * 28 + Math.cos(u * Math.PI * 31.0 - phase * 1.9) * 14;
    const y = 66 + spike;
    d += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d.trim();
}

// Clean minimalist vector brain silhouette icon
const BRAIN_SVG_PATHS = `
  <path d="M 46 28 C 32 28, 22 39, 22 52 C 16 56, 14 66, 19 74 C 17 85, 25 96, 37 96 C 41 102, 52 104, 58 98 L 58 29 C 54 28, 50 28, 46 28 Z" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
  <path d="M 74 28 C 88 28, 98 39, 98 52 C 104 56, 106 66, 101 74 C 103 85, 95 96, 83 96 C 79 102, 68 104, 62 98 L 62 29 C 66 28, 70 28, 74 28 Z" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
  <path d="M 38 48 Q 48 54 44 66 M 34 74 Q 46 72 48 84 M 82 48 Q 72 54 76 66 M 86 74 Q 74 72 72 84" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
`;

export function mountScene5(root) {
  root.innerHTML = `
    <div class="scene-canvas">
      <!-- Sub-beat 5A: Software Waiting = Perception -->
      <div id="s5a-panel" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;">
        <div class="tech-card" style="width:920px;padding:70px 54px;border-color:rgba(34,229,138,0.62);
             box-shadow:0 0 64px rgba(34,229,138,0.18), 0 24px 60px rgba(0,0,0,0.62);text-align:center;">
          <div style="font-family:var(--font-mono);font-size:21px;font-weight:800;letter-spacing:0.15em;color:#22e58a;margin-bottom:32px;">
            REGLA CLAVE DE DISEÑO UX
          </div>
          <div style="font-family:var(--font-mono);font-size:48px;font-weight:800;color:#9bb0cb;margin-bottom:26px;">
            ESPERA <span style="color:#ff4766;">≠</span> TIEMPO REAL
          </div>
          <div id="s5a-percep" style="display:inline-block;padding:24px 44px;border-radius:24px;
               background:rgba(34,229,138,0.14);border:2.5px solid #22e58a;
               font-family:var(--font-display);font-size:58px;font-weight:900;color:#ffffff;
               box-shadow:0 0 42px rgba(34,229,138,0.28);opacity:0;">
            ESPERA = <span style="color:#22e58a;">PERCEPCIÓN</span>
          </div>
        </div>
      </div>

      <!-- Sub-beat 5B: Brain EEG Perception Graph (Calm 60s vs Stressed Seconds) -->
      <div id="s5b-panel" style="position:absolute;inset:0;opacity:0;">
        <!-- CARD 1: Calm Brain / Moving Bar / Tolerates 1 Minute -->
        <div id="s5b-card-calm" class="tech-card" style="position:absolute;left:0;top:24px;width:952px;height:434px;
             border-color:rgba(34,229,138,0.65);padding:28px 34px;
             box-shadow:0 0 48px rgba(34,229,138,0.16), 0 22px 52px rgba(0,0,0,0.58);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;">
            <span style="font-family:var(--font-mono);font-size:20px;font-weight:800;letter-spacing:0.1em;color:#22e58a;">
              ● BARRA CON MOVIMIENTO CONSTANTE
            </span>
            <span style="padding:8px 20px;border-radius:999px;background:rgba(34,229,138,0.16);border:1.8px solid #22e58a;
                 font-family:var(--font-mono);font-size:19px;font-weight:900;color:#86efac;">
              TOLERA 60 s ✓
            </span>
          </div>

          <div style="display:flex;align-items:center;gap:28px;margin-bottom:28px;">
            <div style="width:152px;height:152px;border-radius:30px;background:rgba(34,229,138,0.10);border:2px solid rgba(34,229,138,0.55);
                 display:flex;align-items:center;justify-content:center;color:#22e58a;flex-shrink:0;">
              <svg viewBox="0 0 120 120" width="124" height="124">${BRAIN_SVG_PATHS}</svg>
            </div>
            <div style="flex:1;background:rgba(4,12,20,0.82);border:1.5px solid rgba(34,229,138,0.34);border-radius:20px;padding:10px 14px;">
              <div style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:#86efac;letter-spacing:0.1em;margin-bottom:2px;">
                RITMO CEREBRAL · EN CALMA
              </div>
              <svg viewBox="0 0 540 132" width="540" height="132" style="width:100%;height:112px;display:block;">
                <line x1="16" y1="66" x2="524" y2="66" stroke="rgba(34,229,138,0.2)" stroke-dasharray="6 6"/>
                <path id="s5b-wave-calm" d="" fill="none" stroke="#22e58a" stroke-width="5" stroke-linecap="round"/>
              </svg>
            </div>
          </div>

          <div class="bar-track" style="height:40px;border-color:rgba(34,229,138,0.58);margin-bottom:20px;">
            <div id="s5b-bar-calm" class="bar-fill" style="width:74%;background:linear-gradient(90deg,#00c4ee,#22e58a);">
              <div id="s5b-shimmer-calm" class="bar-shimmer"></div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:21px;font-weight:800;">
            <span style="color:#86efac;">“SIGUE AVANZANDO…”</span>
            <span style="color:#ffffff;">PACIENCIA: <span style="color:#22e58a;">1 MINUTO</span></span>
          </div>
        </div>

        <!-- CARD 2: Impatient Brain / Stopped Bar / Abandons in Seconds -->
        <div id="s5b-card-stress" class="tech-card" style="position:absolute;left:0;top:488px;width:952px;height:434px;
             border-color:rgba(255,59,92,0.68);padding:28px 34px;
             box-shadow:0 0 48px rgba(255,59,92,0.18), 0 22px 52px rgba(0,0,0,0.58);opacity:0.25;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;">
            <span style="font-family:var(--font-mono);font-size:20px;font-weight:800;letter-spacing:0.1em;color:#ff4c6a;">
              ● BARRA DETENIDA · FALTA LO MISMO
            </span>
            <span style="padding:8px 20px;border-radius:999px;background:rgba(255,59,92,0.18);border:1.8px solid #ff3b5c;
                 font-family:var(--font-mono);font-size:19px;font-weight:900;color:#ff9eb0;">
              ABANDONA &lt; 5 s ✗
            </span>
          </div>

          <div style="display:flex;align-items:center;gap:28px;margin-bottom:28px;">
            <div style="width:152px;height:152px;border-radius:30px;background:rgba(255,59,92,0.12);border:2px solid rgba(255,59,92,0.62);
                 display:flex;align-items:center;justify-content:center;color:#ff4766;flex-shrink:0;">
              <svg viewBox="0 0 120 120" width="124" height="124">${BRAIN_SVG_PATHS}</svg>
            </div>
            <div style="flex:1;background:rgba(16,6,12,0.84);border:1.5px solid rgba(255,59,92,0.40);border-radius:20px;padding:10px 14px;">
              <div style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:#ff9eb0;letter-spacing:0.1em;margin-bottom:2px;">
                RITMO CEREBRAL · IMPACIENTE
              </div>
              <svg viewBox="0 0 540 132" width="540" height="132" style="width:100%;height:112px;display:block;">
                <line x1="16" y1="66" x2="524" y2="66" stroke="rgba(255,59,92,0.22)" stroke-dasharray="6 6"/>
                <path id="s5b-wave-stress" d="" fill="none" stroke="#ff4766" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>

          <div class="bar-track" style="height:40px;border-color:rgba(255,59,92,0.62);margin-bottom:20px;">
            <div style="width:74%;height:100%;border-radius:999px;background:linear-gradient(90deg,#be123c,#ff4766);"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:21px;font-weight:800;">
            <span style="color:#ff9eb0;">“SE CONGELÓ…”</span>
            <span style="color:#ffffff;">PACIENCIA: <span style="color:#ff4766;">SEGUNDOS</span></span>
          </div>
        </div>

        <!-- Final Closing Verdict Strip -->
        <div id="s5b-verdict" class="summary-strip" style="position:absolute;left:0;right:0;top:964px;
             padding:24px 28px;border-color:rgba(34,229,138,0.75);
             background:linear-gradient(90deg,rgba(8,28,26,0.96),rgba(28,10,18,0.96));
             box-shadow:0 0 42px rgba(34,229,138,0.18), 0 18px 42px rgba(0,0,0,0.6);opacity:0;">
          <span style="color:#22e58a;">MOVIMIENTO = PACIENCIA</span>
          <span style="color:#64748b;">·</span>
          <span style="color:#ff4766;">QUIETUD = ABANDONO</span>
        </div>
      </div>
    </div>
  `;

  const p5a = root.querySelector("#s5a-panel");
  const percep = root.querySelector("#s5a-percep");
  const p5b = root.querySelector("#s5b-panel");
  const cardCalm = root.querySelector("#s5b-card-calm");
  const cardStress = root.querySelector("#s5b-card-stress");
  const waveCalm = root.querySelector("#s5b-wave-calm");
  const waveStress = root.querySelector("#s5b-wave-stress");
  const barCalm = root.querySelector("#s5b-bar-calm");
  const shimmerCalm = root.querySelector("#s5b-shimmer-calm");
  const verdict = root.querySelector("#s5b-verdict");

  return function render(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // 5A reveal
    const pPercep = norm(t, mk.t_percepcion - 0.30, mk.t_percepcion + 0.25);
    percep.style.opacity = easeOutCubic(pPercep).toFixed(3);
    percep.style.transform = `scale(${lerp(0.86, 1.0, easeOutBack(pPercep)).toFixed(3)})`;

    // Crossfade 5A -> 5B
    const sw = easeInOutCubic(norm(t, sc.s5b_start - 0.14, sc.s5b_start + 0.26));
    p5a.style.opacity = (1 - sw).toFixed(3);
    p5a.style.transform = `scale(${lerp(1.0, 0.96, sw).toFixed(3)})`;
    p5b.style.opacity = sw.toFixed(3);
    p5b.style.transform = `translateY(${lerp(24, 0, easeOutCubic(sw)).toFixed(1)}px)`;

    // Live brain wave animations
    waveCalm.setAttribute("d", calmWavePath(t * 2.8));
    waveStress.setAttribute("d", stressWavePath(t * 2.8));

    // Calm bar moves smoothly from 28% -> 88%
    const cp = norm(t, sc.s5b_start, sc.s5_end - 0.4);
    barCalm.style.width = `${lerp(32, 92, easeOutCubic(cp)).toFixed(1)}%`;
    shimmerCalm.style.backgroundPosition = `${((t * 170) % 72).toFixed(1)}px 0px`;

    // Spotlight Calm first, then ignite Stressed card on "abandona"
    const sCalm = easeOutCubic(norm(t, sc.s5b_start, sc.s5b_start + 0.5));
    cardCalm.style.transform = `scale(${lerp(0.96, 1.0, sCalm).toFixed(3)})`;

    const sStress = easeOutCubic(norm(t, mk.t_abandona - 0.30, mk.t_abandona + 0.25));
    cardStress.style.opacity = lerp(0.24, 1.0, sStress).toFixed(3);
    cardStress.style.transform = `scale(${lerp(0.96, 1.0, easeOutBack(sStress)).toFixed(3)})`;

    // Closing verdict strip holds cleanly through end fade
    const vP = norm(t, mk.t_mismo_5 - 0.55, mk.t_mismo_5 + 0.05);
    verdict.style.opacity = easeOutCubic(vP).toFixed(3);
    verdict.style.transform = `translateY(${lerp(18, 0, easeOutCubic(vP)).toFixed(1)}px) scale(${lerp(0.94, 1.0, easeOutBack(vP)).toFixed(3)})`;
  };
}
