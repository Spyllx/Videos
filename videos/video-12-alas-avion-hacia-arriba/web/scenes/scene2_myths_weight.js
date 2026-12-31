import { easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--amber);letter-spacing:0.16em;margin-bottom:12px;">DESCARTANDO MITOS COMUNES</div>
      <div style="font-family:var(--font-display);font-size:56px;font-weight:900;line-height:1.06;color:#f4f9ff;">
        NO ES ESTÉTICA<br/><span style="color:#ffb020;">NI UN PARARRAYOS</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:34px;border-color:rgba(255,176,32,0.44);display:flex;flex-direction:column;justify-content:space-between;">
      <!-- Myth 1 -->
      <div id="v12s2-m1" style="display:flex;align-items:center;justify-content:space-between;padding:28px 34px;border-radius:22px;background:rgba(20,28,44,0.9);border:2px solid rgba(255,59,92,0.55);">
        <div>
          <div style="font-family:var(--font-mono);font-size:20px;color:#ff8ea4;font-weight:800;letter-spacing:0.08em;">MITO 01</div>
          <div style="font-size:38px;font-weight:900;color:#f4f9ff;margin-top:6px;">SOLO ESTÉTICA MODERNA</div>
        </div>
        <div style="font-family:var(--font-mono);font-size:48px;font-weight:900;color:#ff3b5c;">✕</div>
      </div>

      <!-- Myth 2 -->
      <div id="v12s2-m2" style="display:flex;align-items:center;justify-content:space-between;padding:28px 34px;border-radius:22px;background:rgba(20,28,44,0.9);border:2px solid rgba(255,59,92,0.55);opacity:0;">
        <div>
          <div style="font-family:var(--font-mono);font-size:20px;color:#ff8ea4;font-weight:800;letter-spacing:0.08em;">MITO 02</div>
          <div style="font-size:38px;font-weight:900;color:#f4f9ff;margin-top:6px;">PARARRAYOS DE NUBES</div>
        </div>
        <div style="font-family:var(--font-mono);font-size:48px;font-weight:900;color:#ff3b5c;">✕</div>
      </div>

      <!-- Cost impact bar -->
      <div id="v12s2-cost" style="padding:30px 34px;border-radius:22px;background:rgba(42,14,22,0.92);border:2px solid #ff3b5c;opacity:0;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;">
          <span style="font-family:var(--font-mono);font-size:22px;color:#ffd2da;font-weight:800;">COSTO DE PESO EXTRA / AÑO</span>
          <span id="v12s2-liters" style="font-family:var(--font-mono);font-size:38px;color:#ff3b5c;font-weight:900;">+0 L</span>
        </div>
        <div style="margin-top:20px;width:100%;height:26px;border-radius:99px;background:#121722;overflow:hidden;border:1.5px solid rgba(255,59,92,0.4);">
          <div id="v12s2-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#ffb020,#ff3b5c);"></div>
        </div>
        <div style="font-family:var(--font-mono);font-size:20px;color:#ff9dad;margin-top:16px;">SI NO AHORRARA ENERGÍA, NINGUNA AEROLÍNEA LA USARÍA</div>
      </div>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,176,32,0.58);font-size:22px;">
      <span style="color:var(--amber);">!</span>
      <span>CADA KILO EXTRA CUESTA MILES DE LITROS</span>
    </div>
  </div>`;

  const m2 = container.querySelector("#v12s2-m2");
  const cost = container.querySelector("#v12s2-cost");
  const bar = container.querySelector("#v12s2-bar");
  const liters = container.querySelector("#v12s2-liters");

  return (t, timeline) => {
    const mk = timeline.markers;
    const sc = timeline.scenes;
    m2.style.opacity = norm(t, sc.s2_start + 0.9, mk.t_pararrayos + 0.25).toFixed(3);
    cost.style.opacity = norm(t, mk.t_litros - 0.8, mk.t_litros).toFixed(3);
    const bp = easeOutCubic(norm(t, mk.t_litros - 0.5, mk.t_litros + 1.2));
    bar.style.width = `${(bp * 88).toFixed(1)}%`;
    liters.textContent = `+${Math.round(lerp(0, 48000, bp)).toLocaleString("en-US")} L`;
  };
}
