import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;gap:28px;justify-content:center;">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;width:100%;">
      <!-- Left: Round -->
      <div class="tech-card" style="padding:28px 22px;border-color:rgba(0,229,255,0.48);text-align:center;">
        <div style="font-family:var(--font-mono);font-size:21px;color:var(--cyan);font-weight:800;margin-bottom:20px;">TAPA REDONDA</div>
        <svg viewBox="0 0 320 300" width="320" height="300" style="margin:0 auto;display:block;">
          <circle cx="160" cy="140" r="108" fill="rgba(0,229,255,0.12)" stroke="#00e5ff" stroke-width="5"/>
          <circle cx="160" cy="140" r="68" fill="none" stroke="rgba(0,229,255,0.45)" stroke-width="2.5" stroke-dasharray="10 8"/>
          <text x="160" y="286" text-anchor="middle" fill="#9bb0cb" font-family="JetBrains Mono, monospace" font-size="20">MÁS DESPERDICIO</text>
        </svg>
        <div style="margin-top:18px;font-family:var(--font-mono);font-size:21px;color:#ffb020;font-weight:700;">“¿SOLO POR RODARLA?”</div>
      </div>

      <!-- Right: Square -->
      <div id="v8s2-sqcard" class="tech-card" style="padding:28px 22px;border-color:rgba(34,229,138,0.58);text-align:center;">
        <div style="font-family:var(--font-mono);font-size:21px;color:var(--emerald);font-weight:800;margin-bottom:20px;">TAPA CUADRADA</div>
        <svg viewBox="0 0 320 300" width="320" height="300" style="margin:0 auto;display:block;">
          <rect x="52" y="32" width="216" height="216" rx="10" fill="rgba(34,229,138,0.12)" stroke="#22e58a" stroke-width="5"/>
          <line x1="52" y1="140" x2="268" y2="140" stroke="rgba(34,229,138,0.35)" stroke-width="2.5" stroke-dasharray="8 8"/>
          <line x1="160" y1="32" x2="160" y2="248" stroke="rgba(34,229,138,0.35)" stroke-width="2.5" stroke-dasharray="8 8"/>
          <text x="160" y="286" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="20" font-weight="700">-COSTO · CORTE RECTO</text>
        </svg>
        <div style="margin-top:18px;font-family:var(--font-mono);font-size:21px;color:var(--emerald);font-weight:800;">MÁS BARATA ✓</div>
      </div>
    </div>

    <div id="v8s2-cost" class="tech-card" style="width:100%;padding:32px;border-color:rgba(255,176,32,0.52);">
      <div style="font-family:var(--font-mono);font-size:20px;color:var(--amber);letter-spacing:0.1em;margin-bottom:16px;">COMPARATIVA DE FABRICACIÓN</div>
      <div style="display:flex;flex-direction:column;gap:18px;">
        <div>
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:21px;margin-bottom:8px;">
            <span>CORTE EN ASFALTO (CUADRADA)</span><span style="color:var(--emerald);">FÁCIL</span>
          </div>
          <div class="bar-track"><div id="v8s2-b1" class="bar-fill" style="background:linear-gradient(90deg,#16a34a,#22e58a);width:85%;"></div></div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:21px;margin-bottom:8px;">
            <span>APROVECHAMIENTO DE MOLDE</span><span style="color:var(--cyan);">+21%</span>
          </div>
          <div class="bar-track"><div id="v8s2-b2" class="bar-fill" style="background:linear-gradient(90deg,#0284c7,#00e5ff);width:78%;"></div></div>
        </div>
      </div>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,176,32,0.68);font-size:24px;">
      <span style="color:var(--amber);">?</span>
      <span>ENTONCES, ¿POR QUÉ CASI NADIE USA CUADRADAS?</span>
    </div>
  </div>`;

  const b1 = container.querySelector("#v8s2-b1");
  const b2 = container.querySelector("#v8s2-b2");
  const sq = container.querySelector("#v8s2-sqcard");

  return (t, timeline) => {
    const mk = timeline.markers;
    const p1 = easeOutCubic(norm(t, timeline.scenes.s2_start + 0.2, mk.t_barata + 0.3));
    b1.style.width = `${lerp(10, 88, p1).toFixed(1)}%`;
    b2.style.width = `${lerp(10, 79, p1).toFixed(1)}%`;
    const pop = easeOutBack(norm(t, mk.t_cuadrada - 0.2, mk.t_cuadrada + 0.35));
    sq.style.transform = `scale(${lerp(0.95, 1.0, pop).toFixed(3)})`;
  };
}
