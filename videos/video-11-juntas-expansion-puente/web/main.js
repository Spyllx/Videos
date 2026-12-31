import { easeOutBack, easeOutCubic, lerp, norm, windowAlpha } from "./scenes/utils.js";
import { mountScene1 } from "./scenes/scene1_hook.js";
import { mountScene2 } from "./scenes/scene2_thermal_gap.js";
import { mountScene3 } from "./scenes/scene3_comb_joint.js";
import { mountScene4 } from "./scenes/scene4_winter_salt.js";
import { mountScene5 } from "./scenes/scene5_elastomeric_reveal.js";

let timeline = null;
let renderers = null;

const elS1 = document.getElementById("scene-1");
const elS2 = document.getElementById("scene-2");
const elS3 = document.getElementById("scene-3");
const elS4 = document.getElementById("scene-4");
const elS5 = document.getElementById("scene-5");
const elStepPill = document.getElementById("step-pill");
const elStepText = document.getElementById("step-pill-text");
const elSubPill = document.getElementById("subtitle-pill");
const elSubText = document.getElementById("subtitle-text");
const elCtaPill = document.getElementById("subscribe-pill");
const elCtaBell = elCtaPill.querySelector(".sub-bell");
const elTimeFill = document.getElementById("timeline-fill");

function escapeHTML(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function updateTopPill(t) {
  const sc = timeline.scenes;
  let label = "PUENTE CONTINUO · SIN HUECOS";
  let cls = "accent-cyan";

  if (t >= sc.s5_start) {
    label = t >= timeline.markers.t_patina ? "PATINA SOBRE COJINES · AASHTO" : "APOYOS ELASTOMÉRICOS + DRENAJE";
    cls = "accent-emerald";
  } else if (t >= sc.s4_start) {
    label = t >= timeline.markers.t_arranca ? "LA ÚLTIMA PUERTA" : "INVIERNO + SAL CORROSIVA";
    cls = "accent-coral";
  } else if (t >= sc.s3_start) {
    label = t >= timeline.markers.t_peine ? "JUNTA DE DILATACIÓN EN PEINE" : "IMPACTO A 100 KM/H";
    cls = t >= timeline.markers.t_peine ? "accent-emerald" : "accent-amber";
  } else if (t >= sc.s2_start) {
    label = "40 °C · EXPANSIÓN TÉRMICA";
    cls = "accent-coral";
  }

  if (elStepText.textContent !== label) elStepText.textContent = label;
  elStepPill.className = `step-pill ${cls}`;
}

function updateSubtitleAndCta(t) {
  const sc = timeline.scenes;
  const pillStart = sc.cta_pill_start ?? (timeline.duration - 2.1);
  const ctaActive = t >= pillStart;

  if (ctaActive) {
    elSubPill.style.opacity = "0";
    const p = norm(t, pillStart, pillStart + 0.28);
    const scVal = lerp(0.90, 1.0, easeOutBack(p));
    const ty = lerp(22, 0, easeOutCubic(p));
    const swing = Math.sin((t - pillStart) * 14.0) * 12.0 * Math.exp(-(t - pillStart) * 1.1);
    elCtaPill.style.opacity = easeOutCubic(p).toFixed(3);
    elCtaPill.style.transform = `translateY(${ty.toFixed(1)}px) scale(${scVal.toFixed(3)})`;
    elCtaBell.style.transform = `rotate(${swing.toFixed(1)}deg)`;
    return;
  }

  elCtaPill.style.opacity = "0";
  const subs = timeline.subtitles;
  let active = null;
  for (let i = 0; i < subs.length; i++) {
    if (t >= subs[i].start && t <= subs[i].end) {
      active = subs[i];
      break;
    }
  }
  if (!active) {
    elSubPill.style.opacity = "0";
    return;
  }
  const pIn = norm(t, active.start, active.start + 0.14);
  const pOut = 1 - norm(t, active.end - 0.10, active.end);
  const alpha = Math.min(easeOutCubic(pIn), pOut < 0.01 ? 0 : 1);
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
  if (!timeline || !renderers) return;
  const sc = timeline.scenes;
  const a1 = windowAlpha(t, sc.s1_start, sc.s1_end, 0.0, 0.32);
  const a2 = windowAlpha(t, sc.s2_start, sc.s2_end, 0.28, 0.32);
  const a3 = windowAlpha(t, sc.s3_start, sc.s3_end, 0.28, 0.32);
  const a4 = windowAlpha(t, sc.s4_start, sc.s4_end, 0.28, 0.30);
  const a5 = windowAlpha(t, sc.s5_start, sc.s5_end + 1.0, 0.28, 0.0);

  elS1.style.opacity = a1.toFixed(3);
  elS2.style.opacity = a2.toFixed(3);
  elS3.style.opacity = a3.toFixed(3);
  elS4.style.opacity = a4.toFixed(3);
  elS5.style.opacity = a5.toFixed(3);

  elS1.style.transform = `scale(${lerp(1.015, 1.0, a1).toFixed(4)})`;
  elS2.style.transform = `scale(${lerp(0.985, 1.0, a2).toFixed(4)})`;
  elS3.style.transform = `scale(${lerp(0.988, 1.0, a3).toFixed(4)})`;
  elS4.style.transform = `scale(${lerp(0.990, 1.0, a4).toFixed(4)})`;
  elS5.style.transform = `scale(${lerp(0.992, 1.0, a5).toFixed(4)})`;

  if (a1 > 0.001) renderers.s1(t, timeline);
  if (a2 > 0.001) renderers.s2(t, timeline);
  if (a3 > 0.001) renderers.s3(t, timeline);
  if (a4 > 0.001) renderers.s4(t, timeline);
  if (a5 > 0.001) renderers.s5(t, timeline);

  updateTopPill(t);
  updateSubtitleAndCta(t);
  const pct = Math.max(0, Math.min(100, (t / Math.max(0.01, timeline.duration)) * 100));
  elTimeFill.style.width = `${pct.toFixed(2)}%`;
}

async function init() {
  const res = await fetch("timeline.json", { cache: "no-store" });
  timeline = await res.json();
  renderers = {
    s1: mountScene1(elS1),
    s2: mountScene2(elS2),
    s3: mountScene3(elS3),
    s4: mountScene4(elS4),
    s5: mountScene5(elS5),
  };
  await document.fonts.ready;
  window.renderFrame = renderFrame;
  renderFrame(0);
  window.__stageReady = true;
}

window.__stageReady = false;
init().catch((err) => {
  console.error("Stage init failed:", err);
  throw err;
});
