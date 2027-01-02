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

  let pill = "BULTO BAJO EL AGUA · ¿PARA QUÉ?";
  let pillCls = "accent-cyan";
  let kicker = "";
  let main = "";
  let cCls = "callout-cyan";

  if (loopBlend > 0.45) {
    pill = "BULTO BAJO EL AGUA · ¿PARA QUÉ?";
    pillCls = "accent-cyan";
  } else if (t >= sc.s5_start) {
    if (t >= mk.t_interferencia - 0.35) {
      pill = "BULBO DE PROA · -12% A -15% COMBUSTIBLE";
      pillCls = "accent-emerald";
      kicker = "INTERFERENCIA DESTRUCTIVA";
      main = "CRESTA (+) + VALLE (−) = MAR PLANO";
      cCls = "callout-emerald";
    } else {
      pill = "OLA ADELANTADA · FASE OPUESTA";
      pillCls = "accent-emerald";
      kicker = "SEÑAL ANTES DEL CASCO";
      main = "El bulbo crea un valle bajo la cresta";
      cCls = "callout-cyan";
    }
  } else if (t >= sc.s4_start) {
    if (t >= mk.t_mira - 0.25) {
      pill = "ÚLTIMA PISTA · ANTES DE LA PROA";
      pillCls = "accent-coral";
      kicker = "OBSERVA EL AGUA";
      main = "Algo ocurre medio segundo antes del casco";
      cCls = "callout-coral";
    } else {
      pill = "MÁS SUPERFICIE · ¿MENOS CONSUMO?";
      pillCls = "accent-amber";
      kicker = "PARADOJA HIDRODINÁMICA";
      main = "Más área mojada = más fricción… ¿o no?";
      cCls = "callout-amber";
    }
  } else if (t >= sc.s3_start) {
    if (t >= mk.t_esfera - 0.2) {
      pill = "GIRO INESPERADO · NARIZ ESFÉRICA";
      pillCls = "accent-cyan";
      kicker = "CONTRA TODO INSTINTO";
      main = "Añaden un bulto redondo bajo el agua";
      cCls = "callout-cyan";
    } else {
      pill = "PROA AFILADA · SIGUE LEVANTANDO OLA";
      pillCls = "accent-amber";
      kicker = "PRUEBA DE CUCHILLO";
      main = "Corta mejor · igual genera cresta alta";
      cCls = "callout-amber";
    }
  } else if (t >= sc.s2_start) {
    if (t >= mk.t_ola - 0.15) {
      pill = "RESISTENCIA POR OLAS · GASTO BRUTAL";
      pillCls = "accent-coral";
      kicker = "ENERGÍA DESPERDICIADA";
      main = "Empujar agua hacia arriba frena el buque";
      cCls = "callout-coral";
    } else {
      pill = "NI PARACHOQUES · NI TANQUE";
      pillCls = "accent-amber";
      kicker = "MITO DESCARTADO";
      main = "✕ No es un choque ni bodega extra";
      cCls = "callout-amber";
    }
  } else if (t >= 2.70) {
    pill = "¿POR QUÉ AÑADIR UN BULTO?";
    pillCls = "accent-coral";
    kicker = "MISTERIO NAVAL";
    main = "Escondido en casi todo buque gigante";
    cCls = "callout-coral";
  } else if (t >= 1.80) {
    pill = "CORTE TRANSVERSAL · LÍNEA DE AGUA";
    pillCls = "accent-coral";
    kicker = "HIDRODINÁMICA 3D";
    main = "Bajo la superficie nace una segunda ola";
    cCls = "callout-coral";
  } else if (t >= 0.90) {
    pill = "MACRO 3D · PROA SUMERGIDA";
    pillCls = "accent-amber";
    kicker = "BAJO EL CASCO";
    main = "Esfera de acero 100% bajo el agua";
    cCls = "callout-amber";
  }

  if (elStepText.textContent !== pill) elStepText.textContent = pill;
  elStepPill.className = `step-pill ${pillCls}`;

  if (main && t >= 0.90 && loopBlend < 0.25 && t < sc.cta_start) {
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
  if (t >= 0.90 && t < 0.99) {
    a = (1 - norm(t, 0.90, 0.99)) * 0.42;
    col = "#00e5ff";
  } else if (t >= 1.80 && t < 1.89) {
    a = (1 - norm(t, 1.80, 1.89)) * 0.44;
    col = "#f8fbff";
  } else if (t >= 2.70 && t < 2.79) {
    a = (1 - norm(t, 2.70, 2.79)) * 0.40;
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
