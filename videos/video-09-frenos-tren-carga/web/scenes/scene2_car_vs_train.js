import { easeOutBack, easeOutCubic, lerp, norm } from "./utils.js";

export function mountScene2(container) {
  container.innerHTML = `
  <div class="scene-canvas" style="display:flex;flex-direction:column;justify-content:center;gap:26px;">
    <!-- Card 1: Car -->
    <div class="tech-card" style="width:100%;height:420px;padding:22px;border-color:rgba(255,59,92,0.55);">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;margin-bottom:10px;">
        <span style="color:var(--coral);letter-spacing:0.1em;">AUTOMÓVIL CONVENCIONAL</span>
        <span style="color:var(--coral);font-weight:800;">PRESIÓN = FRENAR</span>
      </div>
      <svg viewBox="0 0 900 320" width="900" height="320">
        <!-- Fluid pipe broken -->
        <rect x="110" y="130" width="210" height="24" rx="12" fill="#2c3e54"/>
        <rect x="400" y="130" width="210" height="24" rx="12" fill="#2c3e54"/>
        <text x="360" y="110" text-anchor="middle" fill="#ff3b5c" font-family="JetBrains Mono, monospace" font-size="22" font-weight="900">FUGA</text>
        <path d="M 355 152 L 340 205 M 365 152 L 382 205" stroke="#ff3b5c" stroke-width="5" stroke-linecap="round"/>
        <!-- Brake wheel spinning free -->
        <circle cx="715" cy="145" r="88" fill="#182436" stroke="#ff3b5c" stroke-width="6"/>
        <text x="715" y="153" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="20" font-weight="800">SIN FRENO</text>
        <!-- Bottom tag -->
        <rect x="120" y="242" width="660" height="54" rx="14" fill="rgba(42,12,22,0.94)" stroke="#ff3b5c" stroke-width="2.5"/>
        <text x="450" y="278" text-anchor="middle" fill="#ffd8de" font-family="JetBrains Mono, monospace" font-size="23" font-weight="800">✕  PIERDES PRESIÓN → SIGUES DE LARGO</text>
      </svg>
    </div>

    <!-- Card 2: Freight Train -->
    <div id="v9s2-train-card" class="tech-card" style="width:100%;height:460px;padding:22px;border-color:rgba(34,229,138,0.58);opacity:0;">
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:20px;margin-bottom:10px;">
        <span style="color:var(--emerald);letter-spacing:0.1em;">TREN DE CARGA · 10,000 TON</span>
        <span style="color:var(--amber);font-weight:800;">¿QUÉ PASA?</span>
      </div>
      <svg viewBox="0 0 900 350" width="900" height="350">
        <!-- 4 linked cars -->
        <line x1="20" y1="224" x2="880" y2="224" stroke="#6d86a8" stroke-width="6"/>
        <g id="v9s2-cars">
          <rect x="40" y="102" width="175" height="92" rx="10" fill="#172a45" stroke="#00e5ff" stroke-width="3"/>
          <text x="127" y="156" text-anchor="middle" fill="#e8f6ff" font-family="JetBrains Mono, monospace" font-size="20" font-weight="800">LOCO</text>
          <rect x="255" y="102" width="175" height="92" rx="10" fill="#15243b" stroke="#6ea8d8" stroke-width="3"/>
          <rect x="470" y="102" width="175" height="92" rx="10" fill="#15243b" stroke="#6ea8d8" stroke-width="3"/>
          <rect x="685" y="102" width="175" height="92" rx="10" fill="#15243b" stroke="#6ea8d8" stroke-width="3"/>
          <!-- Wheels clamping -->
          <circle cx="90" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <circle cx="165" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <circle cx="305" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <circle cx="380" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <circle cx="520" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <circle cx="595" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <circle cx="735" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <circle cx="810" cy="204" r="18" fill="#2c3e54" stroke="#22e58a" stroke-width="4"/>
          <!-- Cut sign -->
          <line x1="450" y1="74" x2="450" y2="178" stroke="#ff3b5c" stroke-width="5" stroke-dasharray="8 8"/>
          <rect x="372" y="32" width="156" height="44" rx="12" fill="rgba(42,12,22,0.95)" stroke="#ff3b5c" stroke-width="2.5"/>
          <text x="450" y="61" text-anchor="middle" fill="#ff738b" font-family="JetBrains Mono, monospace" font-size="20" font-weight="900">ROTURA</text>
        </g>

        <rect x="115" y="256" width="670" height="62" rx="14" fill="rgba(8,28,22,0.96)" stroke="#22e58a" stroke-width="3"/>
        <text x="450" y="295" text-anchor="middle" fill="#22e58a" font-family="JetBrains Mono, monospace" font-size="24" font-weight="900">✓  SE CLAVA EN SECO SIN TOCAR NADA</text>
      </svg>
    </div>

    <div id="v9s2-pill" class="summary-strip" style="border-color:rgba(0,229,255,0.65);font-size:23px;padding:22px;opacity:0;">
      <span style="color:var(--cyan);">!</span>
      <span>¿CÓMO PUEDE UNA FUGA FRENAR 10,000 TONELADAS?</span>
    </div>
  </div>`;

  const trainCard = container.querySelector("#v9s2-train-card");
  const pill = container.querySelector("#v9s2-pill");

  return (t, timeline) => {
    const mk = timeline.markers;
    const tcP = easeOutBack(norm(t, mk.t_toneladas - 0.35, mk.t_toneladas + 0.35));
    trainCard.style.opacity = norm(t, mk.t_toneladas - 0.35, mk.t_toneladas + 0.05).toFixed(3);
    trainCard.style.transform = `translateY(${lerp(24, 0, easeOutCubic(norm(t, mk.t_toneladas - 0.35, mk.t_toneladas + 0.2))).toFixed(1)}px) scale(${lerp(0.95, 1.0, tcP).toFixed(3)})`;

    pill.style.opacity = norm(t, mk.t_detiene - 0.2, mk.t_detiene + 0.25).toFixed(3);
  };
}
