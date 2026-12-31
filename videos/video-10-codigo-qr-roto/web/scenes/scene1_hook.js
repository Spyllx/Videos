import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

function buildQrRects(size = 11, cell = 36, ox = 252, oy = 112) {
  const out = [];
  const isFinder = (r, c) =>
    (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
  const isCornerHole = (r, c) => r >= 7 && c >= 7;

  // Deterministic pseudo-random matrix
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) continue;
      const hash = (r * 31 + c * 17 + r * c * 7) % 11;
      if (hash < 6) {
        const cls = isCornerHole(r, c) ? "qr-missing" : "qr-ok";
        out.push(
          `<rect class="${cls}" x="${ox + c * cell + 3}" y="${oy + r * cell + 3}" width="${cell - 6}" height="${cell - 6}" rx="4" fill="${
            isCornerHole(r, c) ? "#ff3b5c" : "#e8f6ff"
          }"/>`
        );
      }
    }
  }
  return out.join("");
}

export function mountScene1(container) {
  const cells = buildQrRects(11, 36, 252, 128);
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:28px;">
    <div style="text-align:center;">
      <div style="font-family:var(--font-mono);font-size:21px;color:var(--cyan);letter-spacing:0.16em;margin-bottom:14px;">ESTÁNDAR ISO/IEC 18004</div>
      <div style="font-family:var(--font-display);font-size:66px;font-weight:900;line-height:1.05;color:#f4f9ff;">
        ¿ROTO AL 30%<br/><span style="color:#00e5ff;text-shadow:0 0 28px rgba(0,229,255,0.45);">Y AÚN ABRE?</span>
      </div>
    </div>

    <div class="tech-card" style="width:100%;height:700px;padding:20px;border-color:rgba(0,229,255,0.48);">
      <svg viewBox="0 0 900 660" width="900" height="660">
        <!-- QR frame -->
        <rect x="224" y="100" width="452" height="452" rx="22" fill="#0d1b30" stroke="#00e5ff" stroke-width="4"/>

        <!-- 3 finder squares -->
        <g stroke="#e8f6ff" stroke-width="10" fill="none">
          <rect x="256" y="132" width="102" height="102" rx="10"/><rect x="282" y="158" width="50" height="50" rx="6" fill="#00e5ff" stroke="none"/>
          <rect x="542" y="132" width="102" height="102" rx="10"/><rect x="568" y="158" width="50" height="50" rx="6" fill="#00e5ff" stroke="none"/>
          <rect x="256" y="418" width="102" height="102" rx="10"/><rect x="282" y="444" width="50" height="50" rx="6" fill="#00e5ff" stroke="none"/>
        </g>

        <!-- Data modules -->
        <g id="v10s1-cells">${cells}</g>

        <!-- Torn red overlay chunk -->
        <g id="v10s1-hole" opacity="0.95">
          <polygon points="502,380 676,380 676,552 502,552 492,468 518,430" fill="rgba(42,10,20,0.88)" stroke="#ff3b5c" stroke-width="5" stroke-dasharray="10 8"/>
          <text x="588" y="460" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">−30%</text>
          <text x="588" y="492" text-anchor="middle" fill="#ffd2da" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800">ROTO</text>
        </g>

        <!-- Sweeping laser scanner beam -->
        <line id="v10s1-beam" x1="170" y1="120" x2="730" y2="120" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>

        <!-- Valid link badge -->
        <g id="v10s1-ok" style="opacity:0;">
          <rect x="220" y="576" width="460" height="62" rx="16" fill="rgba(8,28,22,0.96)" stroke="#22e58a" stroke-width="3"/>
          <text x="450" y="615" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">✓  ENLACE EXACTO ABIERTO</text>
        </g>
      </svg>
    </div>

    <div class="summary-strip" style="border-color:rgba(0,229,255,0.68);font-size:23px;padding:22px;">
      <span style="color:var(--cyan);">?</span>
      <span>¿CÓMO LEE UN PEDAZO QUE YA NO ESTÁ?</span>
    </div>
  </div>`;

  const beam = container.querySelector("#v10s1-beam");
  const okBadge = container.querySelector("#v10s1-ok");
  const missingEls = Array.from(container.querySelectorAll(".qr-missing"));

  return (t, timeline) => {
    const mk = timeline.markers;
    const scanY = 124 + ((t * 190) % 404);
    beam.setAttribute("y1", scanY.toFixed(1));
    beam.setAttribute("y2", scanY.toFixed(1));

    const dropP = easeOutCubic(norm(t, mk.t_tercio - 0.15, mk.t_tercio + 0.45));
    missingEls.forEach((el, idx) => {
      el.setAttribute("transform", `translate(${(dropP * (10 + (idx % 4) * 8)).toFixed(1)}, ${(dropP * (12 + (idx % 3) * 10)).toFixed(1)})`);
      el.style.opacity = lerp(0.95, 0.25, dropP).toFixed(3);
    });

    const okP = easeOutBack(norm(t, mk.t_exacto - 0.35, mk.t_exacto + 0.25));
    okBadge.style.opacity = norm(t, mk.t_exacto - 0.35, mk.t_exacto).toFixed(3);
    okBadge.setAttribute("transform", `translate(450,607) scale(${lerp(0.92, 1.0, okP).toFixed(3)}) translate(-450,-607)`);
  };
}
