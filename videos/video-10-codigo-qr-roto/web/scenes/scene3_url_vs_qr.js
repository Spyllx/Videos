import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene3(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <!-- Top card: written URL fails immediately -->
    <div class="tech-card" style="width:100%;height:350px;padding:24px;border-color:rgba(255,59,92,0.58);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;margin-bottom:14px;">
        <span style="color:var(--coral);letter-spacing:0.1em;">ENLACE WEB ESCRITO</span>
        <span style="color:var(--coral);font-weight:900;">−2 LETRAS</span>
      </div>
      <svg viewBox="0 0 900 240" width="900" height="240">
        <rect x="60" y="34" width="780" height="86" rx="18" fill="#131e30" stroke="#4f749c" stroke-width="3"/>
        <text x="450" y="90" text-anchor="middle" fill="#e8f6ff" font-family="JetBrains Mono, monospace" font-size="36" font-weight="800">
          aprende<tspan fill="#ff3b5c" text-decoration="line-through">ra</tspan>pido.com/guia
        </text>
        <rect x="200" y="146" width="500" height="66" rx="16" fill="rgba(42,10,20,0.96)" stroke="#ff3b5c" stroke-width="3"/>
        <text x="450" y="188" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="26" font-weight="900">✕  ERROR 404 · ROTO</text>
      </svg>
    </div>

    <!-- Bottom card: QR missing dozens of cells -->
    <div class="tech-card" style="width:100%;height:420px;padding:24px;border-color:rgba(255,176,32,0.62);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;margin-bottom:10px;">
        <span style="color:var(--amber);letter-spacing:0.1em;">CÓDIGO QR · SIN CONEXIÓN EXTRA</span>
        <span style="color:var(--emerald);font-weight:900;">OK ✓</span>
      </div>
      <svg viewBox="0 0 900 320" width="900" height="320">
        <g id="v10s3-dots" transform="translate(345, 22)">
          <rect x="-12" y="-12" width="234" height="234" rx="14" fill="#0d1b30" stroke="#00e5ff" stroke-width="3"/>
          <rect x="0" y="0" width="54" height="54" fill="none" stroke="#e8f6ff" stroke-width="7"/>
          <rect x="156" y="0" width="54" height="54" fill="none" stroke="#e8f6ff" stroke-width="7"/>
          <rect x="0" y="156" width="54" height="54" fill="none" stroke="#e8f6ff" stroke-width="7"/>
          <!-- Missing bottom-right chunk -->
          <rect x="112" y="112" width="98" height="98" rx="8" fill="rgba(42,10,20,0.9)" stroke="#ff3b5c" stroke-width="3.5" stroke-dasharray="8 8"/>
          <text x="161" y="168" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="28" font-weight="900">?</text>
          <!-- Some intact cells -->
          <rect x="74" y="18" width="22" height="22" fill="#e8f6ff"/>
          <rect x="108" y="18" width="22" height="22" fill="#e8f6ff"/>
          <rect x="74" y="66" width="22" height="22" fill="#e8f6ff"/>
          <rect x="120" y="66" width="22" height="22" fill="#e8f6ff"/>
          <rect x="166" y="66" width="22" height="22" fill="#e8f6ff"/>
          <rect x="20" y="84" width="22" height="22" fill="#e8f6ff"/>
          <rect x="74" y="118" width="22" height="22" fill="#e8f6ff"/>
          <rect x="74" y="166" width="22" height="22" fill="#e8f6ff"/>
        </g>

        <g id="v10s3-question" style="opacity:0;">
          <rect x="78" y="246" width="744" height="62" rx="16" fill="rgba(34,24,8,0.97)" stroke="#ffb020" stroke-width="3"/>
          <text x="450" y="286" text-anchor="middle" fill="#ffe7b0" font-family="JetBrains Mono, monospace" font-size="23" font-weight="900">¿CÓMO RECONSTRUYE LO QUE YA NO ESTÁ?</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(255,176,32,0.72);font-size:23px;padding:22px;background:rgba(28,18,8,0.92);">
      <span style="color:var(--amber);">?</span>
      <span>FALTAN DECENAS DE PUNTOS… PERO NO HAY NI UN ERROR</span>
    </div>
  </div>`;

  const qBox = container.querySelector("#v10s3-question");

  return (t, timeline) => {
    const mk = timeline.markers;
    const qp = easeOutBack(norm(t, mk.t_recupera - 0.35, mk.t_recupera + 0.25));
    qBox.style.opacity = norm(t, mk.t_recupera - 0.35, mk.t_recupera).toFixed(3);
    qBox.setAttribute("transform", `translate(450,277) scale(${lerp(0.92, 1.0, qp).toFixed(3)}) translate(-450,-277)`);
  };
}
