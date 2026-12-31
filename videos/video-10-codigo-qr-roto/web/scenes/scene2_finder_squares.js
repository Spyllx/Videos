import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <div class="tech-card" style="width:100%;height:740px;padding:24px;border-color:rgba(255,176,32,0.55);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;">
        <span style="color:var(--amber);letter-spacing:0.1em;">FUNCIÓN DE LOS 3 CUADROS GUÍA</span>
        <span style="color:var(--coral);font-weight:800;">NO ES IA</span>
      </div>
      <svg viewBox="0 0 900 640" width="900" height="640">
        <!-- Myth crossed out at top -->
        <rect x="130" y="34" width="640" height="60" rx="14" fill="rgba(42,12,22,0.94)" stroke="#ff3b5c" stroke-width="2.5"/>
        <text x="450" y="73" text-anchor="middle" fill="#ff94a6" font-family="JetBrains Mono, monospace" font-size="23" font-weight="900">✕  LA CÁMARA NO "ADIVINA" EL ENLACE</text>

        <!-- Rotating QR outline showing 3 corner finder squares -->
        <g id="v10s2-qr" transform="translate(450, 326) rotate(0)">
          <rect x="-155" y="-155" width="310" height="310" rx="18" fill="#0d1b30" stroke="#4f749c" stroke-width="4"/>
          <!-- 3 finder squares glowing cyan -->
          <rect x="-132" y="-132" width="76" height="76" rx="8" fill="none" stroke="#00e5ff" stroke-width="9"/>
          <rect x="-112" y="-112" width="36" height="36" rx="4" fill="#00e5ff"/>
          <rect x="56" y="-132" width="76" height="76" rx="8" fill="none" stroke="#00e5ff" stroke-width="9"/>
          <rect x="76" y="-112" width="36" height="36" rx="4" fill="#00e5ff"/>
          <rect x="-132" y="56" width="76" height="76" rx="8" fill="none" stroke="#00e5ff" stroke-width="9"/>
          <rect x="-112" y="76" width="36" height="36" rx="4" fill="#00e5ff"/>

          <!-- Broken bottom-right data corner -->
          <rect x="28" y="28" width="114" height="114" rx="12" fill="rgba(48,12,24,0.92)" stroke="#ff3b5c" stroke-width="4" stroke-dasharray="8 8"/>
          <text x="85" y="92" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="21" font-weight="900">ROTO</text>

          <!-- Orientation lock labels -->
          <path d="M -94 -150 L -94 -180 M 94 -150 L 94 -180" stroke="#00e5ff" stroke-width="3"/>
        </g>

        <!-- Bottom note -->
        <rect x="92" y="544" width="716" height="68" rx="16" fill="rgba(7,22,36,0.96)" stroke="#ffb020" stroke-width="3"/>
        <text x="450" y="587" text-anchor="middle" fill="#ffe7b0" font-family="JetBrains Mono, monospace" font-size="23" font-weight="800">3 ESQUINAS = ORIENTACIÓN · ESQUINA 4 = ¡DATOS!</text>
      </svg>
    </div>

    <div id="v10s2-strip" class="summary-strip" style="border-color:rgba(255,59,92,0.72);font-size:23px;padding:22px;opacity:0;">
      <span style="color:var(--coral);">!</span>
      <span>EL PEDAZO ARRANCADO SÍ CONTENÍA PARTE DEL ENLACE</span>
    </div>
  </div>`;

  const qr = container.querySelector("#v10s2-qr");
  const strip = container.querySelector("#v10s2-strip");

  return (t, timeline) => {
    const sc = timeline.scenes;
    const mk = timeline.markers;
    const local = Math.max(0, t - sc.s2_start);
    const angle = Math.sin(local * 1.4) * 26 * (1 - norm(t, mk.t_angulo + 0.5, mk.t_angulo + 1.4));
    qr.setAttribute("transform", `translate(450, 326) rotate(${angle.toFixed(1)})`);

    const sp = easeOutCubic(norm(t, mk.t_arrancado - 0.3, mk.t_arrancado + 0.25));
    strip.style.opacity = sp.toFixed(3);
  };
}
