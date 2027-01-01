import * as THREE from "/vendor/three.module.min.js";
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./scenes/utils.js";

function canProfilePoints(mode = "dome", thick = false) {
  // Authentic 355 ml aluminum can profile centered around y=0 (-2.05 to +2.05)
  const r = 1.08;
  const rNeck = 0.88;
  const yBot = -2.0;
  const yTop = 2.0;
  const w = thick ? 0.16 : 0.038;

  const pts = [];
  // Outer wall going bottom -> top
  if (mode === "dome") {
    pts.push(new THREE.Vector2(0.0, yBot + 0.62));
    pts.push(new THREE.Vector2(0.32, yBot + 0.56));
    pts.push(new THREE.Vector2(0.60, yBot + 0.36));
    pts.push(new THREE.Vector2(0.80, yBot + 0.06));
    pts.push(new THREE.Vector2(0.90, yBot));
    pts.push(new THREE.Vector2(0.98, yBot + 0.07));
    pts.push(new THREE.Vector2(r, yBot + 0.30));
  } else if (mode === "flat") {
    pts.push(new THREE.Vector2(0.0, yBot));
    pts.push(new THREE.Vector2(0.92, yBot));
    pts.push(new THREE.Vector2(r, yBot + 0.16));
  } else {
    // Bulged convex failure!
    pts.push(new THREE.Vector2(0.0, yBot - 0.52));
    pts.push(new THREE.Vector2(0.38, yBot - 0.44));
    pts.push(new THREE.Vector2(0.74, yBot - 0.24));
    pts.push(new THREE.Vector2(0.95, yBot));
    pts.push(new THREE.Vector2(r, yBot + 0.20));
  }

  pts.push(new THREE.Vector2(r, yTop - 0.46));
  pts.push(new THREE.Vector2(rNeck + 0.04, yTop - 0.12));
  pts.push(new THREE.Vector2(rNeck, yTop));
  pts.push(new THREE.Vector2(rNeck + 0.05, yTop + 0.08));
  pts.push(new THREE.Vector2(rNeck - w, yTop + 0.08));
  pts.push(new THREE.Vector2(rNeck - w, yTop - 0.06));
  pts.push(new THREE.Vector2(r - w, yTop - 0.46));

  if (mode === "dome") {
    pts.push(new THREE.Vector2(r - w, yBot + 0.34));
    pts.push(new THREE.Vector2(0.90, yBot + 0.08 + w));
    pts.push(new THREE.Vector2(0.76, yBot + 0.16 + w));
    pts.push(new THREE.Vector2(0.56, yBot + 0.46 + w));
    pts.push(new THREE.Vector2(0.28, yBot + 0.64 + w));
    pts.push(new THREE.Vector2(0.0, yBot + 0.69 + w));
  } else if (mode === "flat") {
    pts.push(new THREE.Vector2(r - w, yBot + 0.18 + w));
    pts.push(new THREE.Vector2(0.90, yBot + w));
    pts.push(new THREE.Vector2(0.0, yBot + w));
  } else {
    pts.push(new THREE.Vector2(r - w, yBot + 0.22 + w));
    pts.push(new THREE.Vector2(0.90, yBot + w));
    pts.push(new THREE.Vector2(0.68, yBot - 0.18 + w));
    pts.push(new THREE.Vector2(0.32, yBot - 0.36 + w));
    pts.push(new THREE.Vector2(0.0, yBot - 0.44 + w));
  }
  return pts;
}

class ForceArrow3D {
  constructor(points, color, emissiveIntensity = 1.9, radius = 0.048) {
    this.group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity,
      roughness: 0.22,
      metalness: 0.12,
    });
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 10, false), mat);
    this.group.add(tube);
    const tip = points[points.length - 1];
    const prev = points[points.length - 2];
    const dir = new THREE.Vector3().subVectors(tip, prev).normalize();
    const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.5, radius * 5.2, 12), mat);
    head.position.copy(tip);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    this.group.add(head);
    this.mat = mat;
  }
}

export function createScene3D(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.38;
  renderer.setClearColor(0x070b14, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b14, 0.022);

  const camera = new THREE.PerspectiveCamera(38, 1080 / 1920, 0.1, 100);
  camera.position.set(1.6, 0.4, 10.6);
  camera.lookAt(0, -0.1, 0);

  // Studio 4-point lighting
  const hemi = new THREE.HemisphereLight(0xc2e6ff, 0x162236, 1.55);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
  keyLight.position.set(5.5, 8.0, 9.0);
  scene.add(keyLight);
  const frontFill = new THREE.DirectionalLight(0xe0f2fe, 1.6);
  frontFill.position.set(-1.0, 1.5, 11.5);
  scene.add(frontFill);
  const rimCyan = new THREE.DirectionalLight(0x00e5ff, 2.2);
  rimCyan.position.set(-7.5, 3.5, -4.5);
  scene.add(rimCyan);
  const rimCoral = new THREE.DirectionalLight(0xff3b5c, 1.15);
  rimCoral.position.set(6.0, -4.5, -4.5);
  scene.add(rimCoral);

  // Blueprint studio floor grid
  const grid = new THREE.GridHelper(30, 30, 0x00e5ff, 0x132840);
  grid.position.y = -2.25;
  grid.material.opacity = 0.28;
  grid.material.transparent = true;
  scene.add(grid);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(1.85, 1.92, 64),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.28 }),
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = -2.24;
  scene.add(floorRing);

  // Materials
  const alumMat = new THREE.MeshStandardMaterial({
    color: 0xd0dce8,
    metalness: 0.90,
    roughness: 0.22,
    side: THREE.DoubleSide,
  });
  const alumThickMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.72,
    roughness: 0.30,
    emissive: 0x78350f,
    emissiveIntensity: 0.45,
    side: THREE.DoubleSide,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.85, roughness: 0.2 });
  const coralGlowMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xff3b5c, emissiveIntensity: 1.95, roughness: 0.2 });
  const amberGlowMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xffb703, emissiveIntensity: 1.65, roughness: 0.22 });
  const emeraldGlowMat = new THREE.MeshStandardMaterial({ color: 0x22e58a, emissive: 0x22e58a, emissiveIntensity: 1.9, roughness: 0.2 });

  const canRoot = new THREE.Group();
  scene.add(canRoot);

  // Full 360-degree Hero Can (Beats 1-2 & Loop Anchor!)
  const fullCan = new THREE.Group();
  const fullCanGeo = new THREE.LatheGeometry(canProfilePoints("dome", false), 64);
  fullCan.add(new THREE.Mesh(fullCanGeo, alumMat));
  const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.06, 48), alumMat);
  lidDisc.position.y = 2.02;
  fullCan.add(lidDisc);
  const pullTab = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 10, 24), alumMat);
  pullTab.rotation.x = Math.PI / 2;
  pullTab.scale.set(0.85, 1.35, 1.0);
  pullTab.position.set(0.0, 2.08, -0.05);
  fullCan.add(pullTab);
  // Subtle glowing ring highlighting bottom concave chime rim
  const rimHighlight = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.025, 10, 64), cyanGlowMat);
  rimHighlight.rotation.x = Math.PI / 2;
  rimHighlight.position.y = -2.01;
  fullCan.add(rimHighlight);
  canRoot.add(fullCan);

  // Cutaway Half-Can (shows clean architectural cross-section!)
  const cutAngleStart = Math.PI * 0.42;
  const cutAngleLen = Math.PI * 1.18;
  const cutDomeCan = new THREE.Group();
  const cutDomeMesh = new THREE.Mesh(new THREE.LatheGeometry(canProfilePoints("dome", false), 56, cutAngleStart, cutAngleLen), alumMat);
  cutDomeCan.add(cutDomeMesh);
  const cutDomeRimGlow = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.032, 10, 56, cutAngleLen), cyanGlowMat);
  cutDomeRimGlow.rotation.x = Math.PI / 2;
  cutDomeRimGlow.rotation.z = -cutAngleStart + Math.PI / 2;
  cutDomeRimGlow.position.y = -1.96;
  cutDomeCan.add(cutDomeRimGlow);
  canRoot.add(cutDomeCan);

  // Bulged Flat-Bottom Failure Cutaway Can (Scene 3A)
  const cutBulgeCan = new THREE.Group();
  const cutBulgeMesh = new THREE.Mesh(new THREE.LatheGeometry(canProfilePoints("bulge", false), 56, cutAngleStart, cutAngleLen), alumMat);
  cutBulgeCan.add(cutBulgeMesh);
  const bulgeRim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.036, 10, 48), coralGlowMat);
  bulgeRim.rotation.x = Math.PI / 2;
  bulgeRim.position.y = -2.28;
  cutBulgeCan.add(bulgeRim);
  cutBulgeCan.visible = false;
  canRoot.add(cutBulgeCan);

  // Thick-Wall High-Cost Cutaway Can (Scene 3B)
  const cutThickCan = new THREE.Group();
  const cutThickMesh = new THREE.Mesh(new THREE.LatheGeometry(canProfilePoints("dome", true), 56, cutAngleStart, cutAngleLen), alumThickMat);
  cutThickCan.add(cutThickMesh);
  cutThickCan.visible = false;
  canRoot.add(cutThickCan);

  // Carbonated Fizzy CO2 Bubbles inside cutaway cavity
  const bubblesGroup = new THREE.Group();
  const bubbleGeo = new THREE.SphereGeometry(0.055, 10, 8);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xa5f3fc,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.75,
    transparent: true,
    opacity: 0.78,
    roughness: 0.1,
  });
  const bubbles = [];
  for (let i = 0; i < 34; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const seed = i * 1.37;
    b.userData = {
      angle: seed * 2.1,
      rad: 0.12 + (i % 7) * 0.11,
      yBase: (i / 34) * 3.0 - 1.25,
      speed: 0.65 + (i % 5) * 0.24,
      scale: 0.55 + (i % 4) * 0.30,
    };
    b.scale.setScalar(b.userData.scale);
    bubblesGroup.add(b);
    bubbles.push(b);
  }
  canRoot.add(bubblesGroup);

  // Internal Downward Pressure Arrows (Beats 3-4 & Scene 2 & Scene 3A)
  const downArrows = new THREE.Group();
  [-0.45, 0.0, 0.45].forEach((ax) => {
    const arr = new ForceArrow3D([
      new THREE.Vector3(ax, 0.85, 0.18),
      new THREE.Vector3(ax, 0.15, 0.18),
      new THREE.Vector3(ax, -0.88, 0.18),
    ], 0xff3b5c, 2.0, 0.044);
    downArrows.add(arr.group);
  });
  downArrows.visible = false;
  canRoot.add(downArrows);

  // Deflected Arch-Vault Force Arrows (Scene 5 PAYOFF!)
  const archArrows = new THREE.Group();
  const leftDeflect = new ForceArrow3D([
    new THREE.Vector3(-0.22, 0.65, 0.25),
    new THREE.Vector3(-0.24, -0.58, 0.25),
    new THREE.Vector3(-0.56, -1.25, 0.25),
    new THREE.Vector3(-0.90, -1.78, 0.25),
  ], 0x22e58a, 2.1, 0.048);
  const rightDeflect = new ForceArrow3D([
    new THREE.Vector3(0.22, 0.65, 0.25),
    new THREE.Vector3(0.24, -0.58, 0.25),
    new THREE.Vector3(0.56, -1.25, 0.25),
    new THREE.Vector3(0.90, -1.78, 0.25),
  ], 0x22e58a, 2.1, 0.048);
  const centerSplitL = new ForceArrow3D([
    new THREE.Vector3(-0.04, -0.95, 0.25),
    new THREE.Vector3(-0.36, -1.26, 0.25),
    new THREE.Vector3(-0.82, -1.78, 0.25),
  ], 0x00e5ff, 2.0, 0.040);
  const centerSplitR = new ForceArrow3D([
    new THREE.Vector3(0.04, -0.95, 0.25),
    new THREE.Vector3(0.36, -1.26, 0.25),
    new THREE.Vector3(0.82, -1.78, 0.25),
  ], 0x00e5ff, 2.0, 0.040);
  archArrows.add(leftDeflect.group, rightDeflect.group, centerSplitL.group, centerSplitR.group);
  archArrows.visible = false;
  canRoot.add(archArrows);

  // Translucent Emerald 3D Keystone Arch Hologram aligned with dome (Scene 5)
  const archHolo = new THREE.Group();
  const archTorus = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.065, 14, 48, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0.72,
    }),
  );
  archTorus.position.set(0.0, -2.02, 0.25);
  archHolo.add(archTorus);
  archHolo.visible = false;
  canRoot.add(archHolo);

  // Alert Rings around bottom dome (Beat 4 & Scene 2)
  const alertRings = new THREE.Group();
  alertRings.position.set(0.0, -1.85, 0.0);
  const aR1 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.032, 10, 56), coralGlowMat);
  aR1.rotation.x = Math.PI / 2;
  const aR2 = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.022, 10, 56), amberGlowMat);
  aR2.rotation.x = Math.PI / 2;
  alertRings.add(aR1, aR2);
  alertRings.visible = false;
  canRoot.add(alertRings);

  // Precision 3D Thickness Caliper framing bottom dome 0.29 mm (Scene 4)
  const caliper = new THREE.Group();
  caliper.position.set(0.0, -1.32, 0.42);
  const jawTop = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.042, 0.042), cyanGlowMat);
  jawTop.position.set(0.0, 0.16, 0.0);
  const jawBot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.042, 0.042), emeraldGlowMat);
  jawBot.position.set(0.0, -0.16, 0.0);
  const calStem = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.48, 0.042), cyanGlowMat);
  calStem.position.set(-0.36, 0.0, 0.0);
  caliper.add(jawTop, jawBot, calStem);
  caliper.visible = false;
  canRoot.add(caliper);

  // Stylized Car Tire Comparison Ring (Scene 2: > 2× tire pressure!)
  const tireGroup = new THREE.Group();
  tireGroup.position.set(1.75, -0.2, -0.6);
  const tireMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.24, 16, 40),
    new THREE.MeshStandardMaterial({ color: 0x263449, metalness: 0.25, roughness: 0.72 }),
  );
  const rimDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.18, 24), alumMat);
  rimDisc.rotation.x = Math.PI / 2;
  tireGroup.add(tireMesh, rimDisc);
  tireGroup.visible = false;
  scene.add(tireGroup);

  const camTarget = new THREE.Vector3();

  function updateBubbles(t, speedMul = 1.0) {
    bubbles.forEach((b) => {
      const d = b.userData;
      const y = ((d.yBase + t * d.speed * speedMul + 1.35) % 2.95) - 1.30;
      const wobble = Math.sin(t * 2.5 + d.angle) * 0.06;
      b.position.set(Math.cos(d.angle) * d.rad + wobble, y, Math.sin(d.angle) * d.rad * 0.45);
    });
  }

  function render3D(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Reset defaults
    canRoot.position.set(0.0, 0.05, 0.0);
    canRoot.rotation.set(0.0, 0.0, 0.0);
    fullCan.visible = false;
    cutDomeCan.visible = false;
    cutBulgeCan.visible = false;
    cutThickCan.visible = false;
    bubblesGroup.visible = false;
    downArrows.visible = false;
    archArrows.visible = false;
    archHolo.visible = false;
    alertRings.visible = false;
    caliper.visible = false;
    tireGroup.visible = false;

    // ---------------------------------------------------------------------
    // BEAT 1 (0.00 - 0.85 s): Hero 3/4 Floating Can tilting up (Frame 0!)
    // ---------------------------------------------------------------------
    if (t < 0.85) {
      fullCan.visible = true;
      const p = easeOutCubic(norm(t, 0.0, 0.85));
      canRoot.rotation.set(lerp(-0.46, -0.58, p), lerp(0.30, 0.55, p), 0.14);
      canRoot.position.y = 0.20 + Math.sin(t * 2.0) * 0.04;
      camera.position.set(0.0, lerp(-1.2, -1.6, p), lerp(10.6, 9.6, p));
      camTarget.set(0.0, -0.15, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // BEAT 2 (0.85 - 1.70 s): Extreme Macro looking into Concave Dome
    // ---------------------------------------------------------------------
    else if (t < 1.70) {
      fullCan.visible = true;
      const p = easeOutCubic(norm(t, 0.85, 1.70));
      canRoot.rotation.set(-0.92, lerp(0.4, 0.9, p), 0.0);
      canRoot.position.set(0.0, 0.55, 0.0);
      camera.position.set(0.0, lerp(-2.2, -2.0, p), lerp(6.6, 5.6, p));
      camTarget.set(0.0, -0.85, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // BEAT 3 (1.70 - 2.55 s): Architectural 3D Cutaway + Downward Gas Vectors
    // ---------------------------------------------------------------------
    else if (t < 2.55) {
      cutDomeCan.visible = true;
      bubblesGroup.visible = true;
      downArrows.visible = true;
      updateBubbles(t, 1.5);
      canRoot.position.y = -0.35;
      const p = easeOutCubic(norm(t, 1.70, 2.55));
      camera.position.set(lerp(0.8, 0.3, p), lerp(0.15, -0.25, p), lerp(12.2, 11.4, p));
      camTarget.set(0.0, -0.35, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // BEAT 4 (2.55 - 3.45 s): High-Alert Lock-On Pressure Rings
    // ---------------------------------------------------------------------
    else if (t < sc.s2_start) {
      cutDomeCan.visible = true;
      bubblesGroup.visible = true;
      downArrows.visible = true;
      alertRings.visible = true;
      updateBubbles(t, 2.0);
      canRoot.position.y = -0.35;
      aR1.scale.setScalar(1.0 + 0.14 * Math.sin((t - 2.55) * 18.0));
      aR2.scale.setScalar(1.0 + 0.16 * Math.cos((t - 2.55) * 15.0));
      camera.position.set(0.2, -0.65, lerp(12.4, 11.6, norm(t, 2.55, sc.s2_start)));
      camTarget.set(0.0, -0.40, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // SCENE 2 (cue_02): > 2× Tire Pressure (6.2 bar / +6 atm)
    // ---------------------------------------------------------------------
    else if (t < sc.s3_start) {
      cutDomeCan.visible = true;
      bubblesGroup.visible = true;
      downArrows.visible = true;
      alertRings.visible = t >= mk.t_seis_atm - 0.25;
      tireGroup.visible = t >= mk.t_seis_atm - 0.5;
      updateBubbles(t, 2.4);

      const p = norm(t, sc.s2_start, sc.s3_start);
      canRoot.position.set(tireGroup.visible ? -1.15 : 0.0, -0.32, 0.0);
      tireGroup.position.set(1.42, -0.35, -0.35);
      tireGroup.rotation.y = t * 0.6;
      camera.position.set(lerp(0.5, 0.1, p), lerp(0.45, 0.15, p), lerp(14.8, 14.2, p));
      camTarget.set(0.15, -0.22, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // SCENE 3 (cue_03): Flat Bottom Bulge Wobble -> Thick Wall Cost Fail
    // ---------------------------------------------------------------------
    else if (t < sc.s4_start) {
      const isThick = t >= mk.t_grueso - 0.2;
      if (!isThick) {
        cutBulgeCan.visible = true;
        bubblesGroup.visible = true;
        downArrows.visible = true;
        updateBubbles(t, 2.8);
        const wobble = Math.sin((t - sc.s3_start) * 5.2) * 0.20;
        canRoot.rotation.z = wobble;
        canRoot.position.y = -0.10 + Math.abs(Math.sin((t - sc.s3_start) * 5.2)) * 0.08;
        camera.position.set(0.45, -0.25, 13.0);
        camTarget.set(0.0, -0.35, 0.0);
        camera.lookAt(camTarget);
      } else {
        cutThickCan.visible = true;
        const slam = easeOutBack(norm(t, mk.t_grueso - 0.2, mk.t_grueso + 0.35));
        canRoot.position.y = lerp(0.4, -0.42, slam);
        canRoot.rotation.y = Math.sin(t * 0.9) * 0.22;
        camera.position.set(0.85, 0.25, 12.6);
        camTarget.set(0.0, -0.20, 0.0);
        camera.lookAt(camTarget);
      }
    }
    // ---------------------------------------------------------------------
    // SCENE 4 (cue_04): Last Door — Ultra-thin 0.29 mm Caliper Macro
    // ---------------------------------------------------------------------
    else if (t < sc.s5_start) {
      cutDomeCan.visible = true;
      bubblesGroup.visible = true;
      caliper.visible = true;
      updateBubbles(t, 1.3);
      canRoot.position.y = -0.20;
      const p = norm(t, sc.s4_start, sc.s5_start);
      const snap = easeOutBack(norm(t, sc.s4_start + 0.15, sc.s4_start + 0.65));
      caliper.scale.setScalar(lerp(1.45, 1.0, snap));
      camera.position.set(lerp(0.65, 0.15, p), lerp(-0.85, -1.05, p), lerp(7.8, 6.8, p));
      camTarget.set(0.0, -1.30, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // SCENE 5 (cue_05 + cue_06): PAYOFF >= 75%! Inverted Arch Vault!
    // ---------------------------------------------------------------------
    else {
      cutDomeCan.visible = true;
      bubblesGroup.visible = true;
      archArrows.visible = true;
      archHolo.visible = true;
      updateBubbles(t, 1.0);
      canRoot.position.y = -0.35;

      const p = norm(t, sc.s5_start, sc.cta_start);
      const pop = easeOutBack(norm(t, sc.s5_start + 0.1, sc.s5_start + 0.75));
      archArrows.scale.setScalar(clamp(pop, 0.05, 1.0));
      archHolo.scale.setScalar(clamp(pop, 0.05, 1.0));
      const glow = 1.45 + 0.55 * Math.sin(t * 6.0);
      archHolo.children[0].material.emissiveIntensity = glow;

      camera.position.set(lerp(0.25, 0.55, p), lerp(-0.55, -0.25, p), lerp(11.6, 12.2, p));
      camTarget.set(0.0, -0.55, 0.0);
      camera.lookAt(camTarget);
    }

    renderer.render(scene, camera);
  }

  return { render3D };
}
