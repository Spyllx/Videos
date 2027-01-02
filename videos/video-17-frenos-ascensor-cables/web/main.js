import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./scenes/utils.js";
import { createScene3D } from "./scene3d.js";

let timeline = null;
let stage3D = null;

const elCanvas3D = document.getElementById("canvas-3d");
const elLoopAnchor = document.getElementById("loop-anchor");
const elFlash = document.getElementById("fx-flash");
const elStepPill = document.getElementById("step-pill");
const elStepText = document.getElementById("step-pill-text");
const elCallout = document.getElementById("callout-card");
const elCalloutKicker = document.getElementById("callout-kicker");
const elCalloutMain = document.getElementById("callout-main");
const elSubPill = document.getElementById("subtitle-pill");
const elSubText = document.getElementById("subtitle-text");
const elCtaPill = document.getElementById("subscribe-pill");
const elCtaBell = elCtaPill.querySelector(".sub-bell");
const elTimeFill = document.getElementById("timeline-fill");

function escapeHTML(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function updateHudAndCallouts(t, loopBlend) {
  const sc = timeline.scenes;
  const mk = timeline.markers;

  let pill = "CABLES CORTADOS · ¿POR QUÉ NO CAE?";
  let pillCls = "accent-cyan";
  let kicker = "";
  let main = "";
  let cCls = "callout-cyan";

  if (loopBlend > 0.45) {
    pill = "CABLES CORTADOS · ¿POR QUÉ NO CAE?";
    pillCls = "accent-cyan";
  } else if (t >= sc.s5_start) {
    if (t >= mk.t_cunas - 0.30) {
      pill = "PARACAÍDAS PROGRESIVO · SIN ELECTRICIDAD";
      pillCls = "accent-emerald";
      kicker = "FRENO AUTOBLOCANTE";
      main = "Tu propia caída aprieta las cuñas";
      cCls = "callout-emerald";
    } else {
      pill = "PALANCA BAJO EL PISO · ACTIVADA";
      pillCls = "accent-emerald";
      kicker = "NO CARGA EL PESO";
      main = "El cable fino solo activa el freno";
      cCls = "callout-cyan";
    }
  } else if (t >= sc.s4_start) {
    if (t >= mk.t_detiene - 0.25) {
      pill = "¿QUÉ TE DETIENE SIN CABLES?";
      pillCls = "accent-coral";
      kicker = "ÚLTIMA PUERTA";
      main = "Cero electricidad · toneladas cayendo";
      cCls = "callout-coral";
    } else {
      pill = "HASTA QUE… MIRAS EL GROSOR";
      pillCls = "accent-amber";
      kicker = "PROBLEMA FÍSICO";
      main = "Ese cable delgado se partiría solo";
      cCls = "callout-amber";
    }
  } else if (t >= sc.s3_start) {
    if (t >= mk.t_limitador - 0.45) {
      pill = "LIMITADOR DE VELOCIDAD · ≥ 115%";
      pillCls = "accent-cyan";
      kicker = "RUEDA CENTRÍFUGA";
      main = "Pesas se abren y traban el cable fino";
      cCls = "callout-cyan";
    } else if (t >= mk.t_rueda - 0.25) {
      pill = "CABLE APARTE · CON PESAS ARRIBA";
      pillCls = "accent-amber";
      kicker = "CONTROL MECÁNICO";
      main = "Si baja +15% rápido, se bloquea";
      cCls = "callout-amber";
    } else {
      pill = "RESORTES ABAJO · INSUFICIENTE";
      pillCls = "accent-coral";
      kicker = "OPCIÓN DESCARTADA";
      main = "Solo amortiguan un desliz leve";
      cCls = "callout-coral";
    }
  } else if (t >= sc.s2_start) {
    if (t >= mk.t_todos - 0.2) {
      pill = "HASTA QUE… SE CORTAN TODOS";
      pillCls = "accent-coral";
      kicker = "FALLO EXTREMO";
      main = "Cero cables de carga disponibles";
      cCls = "callout-coral";
    } else if (t >= mk.t_cuatro - 0.2) {
      pill = "4 A 8 CABLES INDEPENDIENTES";
      pillCls = "accent-cyan";
      kicker = "ESCALADA 1 · REDUNDANCIA";
      main = "Cada cable aguanta la cabina llena";
      cCls = "callout-cyan";
    } else {
      pill = "1 SOLO CABLE · CAÍDA LIBRE";
      pillCls = "accent-coral";
      kicker = "FALLO INICIAL";
      main = "Si se rompe, no había respaldo";
      cCls = "callout-coral";
    }
  } else if (t >= 2.64) {
    pill = "FRENO OCULTO · SIN ELECTRICIDAD";
    pillCls = "accent-coral";
    kicker = "MISTERIO MECÁNICO";
    main = "¿Cómo se frena una cabina de toneladas?";
    cCls = "callout-coral";
  } else if (t >= 1.76) {
    pill = "RAYOS X 3D · BAJO EL PISO";
    pillCls = "accent-emerald";
    kicker = "CORTE TRANSVERSAL";
    main = "Cuñas de acero sobre los rieles en T";
    cCls = "callout-emerald";
  } else if (t >= 0.88) {
    pill = "MACRO 3D · CABLES CORTADOS";
    pillCls = "accent-amber";
    kicker = "ESCENARIO CRÍTICO";
    main = "Todos los cables de acero fallan";
    cCls = "callout-amber";
  }

  if (elStepText.textContent !== pill) elStepText.textContent = pill;
  elStepPill.className = `step-pill ${pillCls}`;

  if (main && t >= 0.88 && loopBlend < 0.25 && t < sc.cta_start) {
    if (elCalloutKicker.textContent !== kicker) elCalloutKicker.textContent = kicker;
    if (elCalloutMain.textContent !== main) elCalloutMain.textContent = main;
    elCallout.className = cCls;
    elCallout.style.opacity = (1 - norm(loopBlend, 0.0, 0.25)).toFixed(3);
  } else {
    elCallout.style.opacity = "0";
  }
}

function updateFlash(t) {
  let a = 0;
  let col = "#00e5ff";
  if (t >= 0.88 && t < 0.97) {
    a = (1 - norm(t, 0.88, 0.97)) * 0.42;
    col = "#ffb703";
  } else if (t >= 1.76 && t < 1.85) {
    a = (1 - norm(t, 1.76, 1.85)) * 0.44;
    col = "#22e58a";
  } else if (t >= 2.64 && t < 2.73) {
    a = (1 - norm(t, 2.64, 2.73)) * 0.40;
    col = "#ff3b5c";
  }
  elFlash.style.background = col;
  elFlash.style.opacity = a.toFixed(3);
}

function updateSubtitleAndCta(t, loopBlend) {
  const sc = timeline.scenes;
  const ctaStart = sc.cta_start ?? (timeline.duration - 4.8);
  const fadeOutEnd = timeline.duration - 0.16;

  if (t >= ctaStart && t <= fadeOutEnd) {
    const pIn = norm(t, ctaStart, ctaStart + 0.30);
    const pOut = 1 - norm(t, fadeOutEnd - 0.40, fadeOutEnd);
    const alpha = Math.min(easeOutCubic(pIn), Math.max(0, pOut));
    const scVal = lerp(0.90, 1.0, easeOutBack(pIn));
    const ty = lerp(18, 0, easeOutCubic(pIn));
    const swing = Math.sin((t - ctaStart) * 14.0) * 11.0 * Math.exp(-(t - ctaStart) * 1.1);
    elCtaPill.style.opacity = alpha.toFixed(3);
    elCtaPill.style.transform = `translateY(${ty.toFixed(1)}px) scale(${scVal.toFixed(3)})`;
    elCtaBell.style.transform = `rotate(${swing.toFixed(1)}deg)`;
  } else {
    elCtaPill.style.opacity = "0";
  }

  const subs = timeline.subtitles;
  let active = null;
  for (let i = 0; i < subs.length; i++) {
    if (t >= subs[i].start && t <= subs[i].end) {
      active = subs[i];
      break;
    }
  }
  if (!active || loopBlend > 0.72) {
    elSubPill.style.opacity = "0";
    return;
  }
  const pIn = norm(t, active.start, active.start + 0.14);
  const pOut = 1 - norm(t, active.end - 0.08, active.end);
  const loopFade = loopBlend > 0 ? 1 - norm(loopBlend, 0.25, 0.72) : 1;
  const alpha = Math.min(easeOutCubic(pIn), pOut < 0.01 ? 0 : 1) * loopFade;
  const scale = lerp(0.93, 1.0, easeOutBack(pIn));
  const ty = lerp(12, 0, easeOutCubic(pIn));
  const html = active.segments
    .map((seg) => {
      const txt = escapeHTML(seg.text);
      if (seg.hl === "cyan") return `<span class="hl-cyan">${txt}</span>`;
      if (seg.hl === "coral") return `<span class="hl-coral">${txt}</span>`;
      if (seg.hl === "amber") return `<span class="hl-amber">${txt}</span>`;
      if (seg.hl === "emerald") return `<span class="hl-emerald">${txt}</span>`;
      return txt;
    })
    .join(" ");
  if (elSubText.dataset.key !== active.text) {
    elSubText.innerHTML = html;
    elSubText.dataset.key = active.text;
  }
  elSubPill.className = `sub-accent-${active.accent || "default"}`;
  elSubPill.style.opacity = alpha.toFixed(3);
  elSubPill.style.transform = `translateY(${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`;
}

function renderFrame(t) {
  if (!timeline || !stage3D) return;
  const sc = timeline.scenes;
  const loopStart = sc.loop_start ?? (timeline.duration - 0.70);
  const loopBlend = t >= loopStart ? easeInOutCubic(norm(t, loopStart, timeline.duration - 0.04)) : 0;

  stage3D.render3D(t, timeline);
  elLoopAnchor.style.opacity = loopBlend.toFixed(3);

  updateFlash(t);
  updateHudAndCallouts(t, loopBlend);
  updateSubtitleAndCta(t, loopBlend);

  const pct = loopBlend > 0
    ? lerp(99.0, 0.0, loopBlend)
    : Math.max(0, Math.min(100, (t / Math.max(0.01, loopStart)) * 99.0));
  elTimeFill.style.width = `${pct.toFixed(2)}%`;
}

async function init() {
  const res = await fetch("timeline.json", { cache: "no-store" });
  timeline = await res.json();
  stage3D = createScene3D(elCanvas3D);
  await document.fonts.ready;

  stage3D.render3D(0.0, timeline);
  const ctx = elLoopAnchor.getContext("2d");
  ctx.drawImage(elCanvas3D, 0, 0);

  window.renderFrame = renderFrame;
  renderFrame(0);
  window.__stageReady = true;
}

window.__stageReady = false;
init().catch((err) => {
  console.error("3D stage init failed:", err);
  throw err;
});
