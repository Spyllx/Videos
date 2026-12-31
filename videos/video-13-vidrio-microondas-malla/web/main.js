import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm, windowAlpha } from "./scenes/utils.js";
import { mountScene1 } from "./scenes/scene1_hook.js";
import { mountScene2 } from "./scenes/scene2_myths_power.js";
import { mountScene3 } from "./scenes/scene3_glass_vs_metal.js";
import { mountScene4 } from "./scenes/scene4_mesh_paradox.js";
import { mountScene5 } from "./scenes/scene5_wavelength_reveal.js";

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

function updateTopPill(t, loopBlend) {
  const sc = timeline.scenes;
  let label = "REJILLA CON HUECOS · ¿PARA QUÉ?";
  let cls = "accent-cyan";

  if (loopBlend > 0.5) {
    label = "REJILLA CON HUECOS · ¿PARA QUÉ?";
    cls = "accent-cyan";
  } else if (t >= sc.s5_start) {
    label = t >= timeline.markers.t_doce ? "JAULA DE FARADAY · 12.2 CM VS 1 MM" : "ESCALA DE ONDAS · LUZ VS MICROONDA";
    cls = "accent-emerald";
  } else if (t >= sc.s4_start) {
    label = t >= timeline.markers.t_espera ? "LA PARADOJA DE LA LUZ" : "MALLA METÁLICA · AGUJEROS DE 1 MM";
    cls = t >= timeline.markers.t_espera ? "accent-coral" : "accent-cyan";
  } else if (t >= sc.s3_start) {
    label = t >= timeline.markers.t_metal ? "METAL SÓLIDO · NO VES NADA" : "VIDRIO COMÚN · INVISIBLE A ONDAS";
    cls = t >= timeline.markers.t_metal ? "accent-amber" : "accent-coral";
  } else if (t >= sc.s2_start) {
    label = "1.000 VATIOS DETRÁS DEL VIDRIO";
    cls = "accent-amber";
  } else if (t >= 2.84) {
    label = "¿CÓMO TE PROTEGE UN HUECO?";
    cls = "accent-coral";
  } else if (t >= 1.88) {
    label = "⚡ 1.000 W VS TU VISTA";
    cls = "accent-coral";
  } else if (t >= 0.92) {
    label = "ZOOM 5× · HUECOS DE 1 MM";
    cls = "accent-amber";
  }

  if (elStepText.textContent !== label) elStepText.textContent = label;
  elStepPill.className = `step-pill ${cls}`;
}

function updateSubtitleAndCta(t, loopBlend) {
  const sc = timeline.scenes;
  const ctaStart = sc.cta_start ?? (timeline.duration - 4.8);
  const fadeOutEnd = timeline.duration - 0.16;

  // CTA pill sits cleanly above subtitles during cue_06 and fades smoothly out before Frame N-1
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
  if (!timeline || !renderers) return;
  const sc = timeline.scenes;
  const loopStart = sc.loop_start ?? (timeline.duration - 0.70);
  const loopBlend = t >= loopStart ? easeInOutCubic(norm(t, loopStart, timeline.duration - 0.04)) : 0;

  let a1 = windowAlpha(t, sc.s1_start, sc.s1_end, 0.0, 0.12);
  const a2 = windowAlpha(t, sc.s2_start, sc.s2_end, 0.12, 0.30);
  const a3 = windowAlpha(t, sc.s3_start, sc.s3_end, 0.26, 0.30);
  const a4 = windowAlpha(t, sc.s4_start, sc.s4_end, 0.26, 0.28);
  let a5 = windowAlpha(t, sc.s5_start, sc.s5_end + 1.0, 0.26, 0.0);

  if (loopBlend > 0) {
    a1 = loopBlend;
    a5 = a5 * (1 - loopBlend);
  }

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

  // Render Scene 1 at exact t=0.0 during final loop crossfade so Frame N-1 matches Frame 0!
  if (a1 > 0.001) renderers.s1(loopBlend > 0 ? 0.0 : t, timeline);
  if (a2 > 0.001) renderers.s2(t, timeline);
  if (a3 > 0.001) renderers.s3(t, timeline);
  if (a4 > 0.001) renderers.s4(t, timeline);
  if (a5 > 0.001) renderers.s5(t, timeline);

  updateTopPill(t, loopBlend);
  updateSubtitleAndCta(t, loopBlend);

  const pct = loopBlend > 0
    ? lerp(99.0, 0.0, loopBlend)
    : Math.max(0, Math.min(100, (t / Math.max(0.01, loopStart)) * 99.0));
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
