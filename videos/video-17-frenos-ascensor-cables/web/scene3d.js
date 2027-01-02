import * as THREE from "/vendor/three.module.min.js";
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./scenes/utils.js";

function makeTRail(height, steelMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, height, 0.14), steelMat);
  const web = new THREE.Mesh(new THREE.BoxGeometry(0.14, height, 0.42), steelMat);
  web.position.z = 0.0;
  g.add(base, web);
  return g;
}

function makeCoilSpring(radius, height, turns, mat) {
  const pts = [];
  const steps = turns * 18;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = u * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, u * height, Math.sin(a) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, steps, 0.055, 8, false), mat);
}

function makeArrowDown(mat) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 10), mat);
  shaft.position.y = 0.36;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 12), mat);
  cone.rotation.z = Math.PI;
  cone.position.y = -0.05;
  g.add(shaft, cone);
  return g;
}

export function createScene3D(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(1080, 1920, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x070b14, 0.020);

  const camera = new THREE.PerspectiveCamera(37, 1080 / 1920, 0.1, 90);
  const camTarget = new THREE.Vector3(0.0, 0.1, 0.0);

  // Studio 4-point lighting
  const hemi = new THREE.HemisphereLight(0xa4c8ff, 0x0b1525, 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.35);
  keyLight.position.set(7.2, 10.5, 9.8);
  scene.add(keyLight);

  const frontFill = new THREE.DirectionalLight(0xb2dbff, 0.95);
  frontFill.position.set(-5.8, 3.0, 10.2);
  scene.add(frontFill);

  const cyanRim = new THREE.PointLight(0x00e5ff, 6.2, 22, 1.5);
  cyanRim.position.set(4.5, 1.5, 4.2);
  scene.add(cyanRim);

  const coralRim = new THREE.PointLight(0xff3b5c, 5.0, 18, 1.6);
  coralRim.position.set(-4.6, 2.8, -3.2);
  scene.add(coralRim);

  // Blueprint Grid Floor
  const grid = new THREE.GridHelper(24, 24, 0x165a7a, 0x0d2638);
  grid.position.y = -3.85;
  scene.add(grid);

  // Materials
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x384354, roughness: 0.85, metalness: 0.12 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc2d0e0, roughness: 0.28, metalness: 0.82 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x2a3545, roughness: 0.42, metalness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x7fd8f5, roughness: 0.12, metalness: 0.18, transparent: true, opacity: 0.26, depthWrite: false,
  });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x9aa8ba, roughness: 0.36, metalness: 0.85 });
  const govRopeMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff, emissive: 0x00b4d8, emissiveIntensity: 0.85, roughness: 0.28, metalness: 0.35,
  });
  const wedgeMat = new THREE.MeshStandardMaterial({
    color: 0x22e58a, emissive: 0x16a364, emissiveIntensity: 0.55, roughness: 0.28, metalness: 0.65,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xffb703, emissive: 0xff9f00, emissiveIntensity: 0.55, roughness: 0.32, metalness: 0.55,
  });
  const coralMat = new THREE.MeshStandardMaterial({
    color: 0xff3b5c, emissive: 0xff294d, emissiveIntensity: 1.0, roughness: 0.26, metalness: 0.3,
  });

  // -----------------------------------------------------------------
  // Cutaway Elevator Shaft + T-Rails + Pit Springs
  // -----------------------------------------------------------------
  const shaftGroup = new THREE.Group();
  scene.add(shaftGroup);

  const wallGeo = new THREE.BoxGeometry(0.32, 9.6, 2.9);
  const backLeftWall = new THREE.Mesh(wallGeo, concreteMat);
  backLeftWall.position.set(-2.65, 1.0, -1.25);
  shaftGroup.add(backLeftWall);

  const backRightWall = new THREE.Mesh(wallGeo, concreteMat);
  backRightWall.position.set(2.65, 1.0, -1.25);
  shaftGroup.add(backRightWall);

  const backCenter = new THREE.Mesh(new THREE.BoxGeometry(5.1, 9.6, 0.24), new THREE.MeshStandardMaterial({
    color: 0x1b2433, roughness: 0.88, metalness: 0.1,
  }));
  backCenter.position.set(0, 1.0, -2.55);
  shaftGroup.add(backCenter);

  const pitFloor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 3.2), concreteMat);
  pitFloor.position.set(0, -3.72, -1.0);
  shaftGroup.add(pitFloor);

  // Two vertical T-shaped steel guide rails
  const railHeight = 9.5;
  const leftRail = makeTRail(railHeight, steelMat);
  leftRail.position.set(-1.82, 1.0, 0.0);
  leftRail.rotation.y = -Math.PI / 2;
  shaftGroup.add(leftRail);

  const rightRail = makeTRail(railHeight, steelMat);
  rightRail.position.set(1.82, 1.0, 0.0);
  rightRail.rotation.y = Math.PI / 2;
  shaftGroup.add(rightRail);

  // Rail brackets
  for (let by = -2.6; by <= 4.4; by += 2.3) {
    const bL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.22), darkSteelMat);
    bL.position.set(-2.22, by, -0.15);
    const bR = bL.clone();
    bR.position.x = 2.22;
    shaftGroup.add(bL, bR);
  }

  // Pit buffer springs (debunked in Scene 3!)
  const springsGroup = new THREE.Group();
  const sprL = makeCoilSpring(0.32, 1.15, 6, amberMat);
  sprL.position.set(-0.78, -3.58, -0.1);
  const sprR = makeCoilSpring(0.32, 1.15, 6, amberMat);
  sprR.position.set(0.78, -3.58, -0.1);
  const sprCapGeo = new THREE.CylinderGeometry(0.40, 0.40, 0.10, 20);
  const capL = new THREE.Mesh(sprCapGeo, darkSteelMat);
  capL.position.set(-0.78, -2.43, -0.1);
  const capR = capL.clone();
  capR.position.x = 0.78;
  springsGroup.add(sprL, sprR, capL, capR);
  shaftGroup.add(springsGroup);

  // Top traction beam
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.34, 2.2), darkSteelMat);
  topBeam.position.set(0, 5.2, -0.2);
  shaftGroup.add(topBeam);

  // -----------------------------------------------------------------
  // Elevator Cabin + Under-floor Safety Gear (Paracaídas Progresivo)
  // -----------------------------------------------------------------
  const cabinGroup = new THREE.Group();
  scene.add(cabinGroup);

  const cabW = 2.86;
  const cabH = 2.85;
  const cabD = 2.12;

  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.18, 0.22, cabD + 0.18), darkSteelMat);
  cabFloor.position.y = -cabH * 0.5;
  cabinGroup.add(cabFloor);

  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.18, 0.20, cabD + 0.18), darkSteelMat);
  cabRoof.position.y = cabH * 0.5;
  cabinGroup.add(cabRoof);

  // Warm interior floor light pad
  const floorPad = new THREE.Mesh(
    new THREE.BoxGeometry(cabW - 0.18, 0.05, cabD - 0.18),
    new THREE.MeshStandardMaterial({ color: 0x3b485c, emissive: 0x22384f, emissiveIntensity: 0.4, roughness: 0.5 }),
  );
  floorPad.position.y = -cabH * 0.5 + 0.12;
  cabinGroup.add(floorPad);

  const ceilingLight = new THREE.Mesh(
    new THREE.BoxGeometry(cabW - 0.5, 0.06, cabD - 0.5),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xddf2ff, emissiveIntensity: 1.4, roughness: 0.2 }),
  );
  ceilingLight.position.y = cabH * 0.5 - 0.12;
  cabinGroup.add(ceilingLight);

  // Corner brushed-steel pillars
  const pillarGeo = new THREE.BoxGeometry(0.16, cabH, 0.16);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(pillarGeo, steelMat);
      col.position.set(sx * (cabW * 0.5), 0, sz * (cabD * 0.5));
      cabinGroup.add(col);
    }
  }

  // Crosshead lifting beam on cabin roof
  const crosshead = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.55, 0.26, 0.42), steelMat);
  crosshead.position.set(0, cabH * 0.5 + 0.26, 0);
  cabinGroup.add(crosshead);

  // Glass enclosure walls (front + sides)
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.12, cabH - 0.22, 0.05), glassMat);
  frontGlass.position.set(0, 0, cabD * 0.5);
  const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, cabH - 0.22, cabD - 0.12), glassMat);
  leftGlass.position.set(-cabW * 0.5, 0, 0);
  const rightGlass = leftGlass.clone();
  rightGlass.position.x = cabW * 0.5;
  cabinGroup.add(frontGlass, leftGlass, rightGlass);

  // Center door seam bar
  const doorBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, cabH - 0.24, 0.07), steelMat);
  doorBar.position.set(0, 0, cabD * 0.5 + 0.02);
  cabinGroup.add(doorBar);

  // Under-floor safety gear housing & progressive wedges!
  const safetyBeam = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.22, 0.55), darkSteelMat);
  safetyBeam.position.set(0, -cabH * 0.5 - 0.24, 0);
  cabinGroup.add(safetyBeam);

  // Trip lever rod connecting right governor rope to both wedge blocks
  const leverBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.85, 10), govRopeMat);
  leverBar.rotation.z = Math.PI / 2;
  leverBar.position.set(0.22, -cabH * 0.5 - 0.34, 0.32);
  cabinGroup.add(leverBar);

  // Two serrated wedge housing blocks around T-rails
  const blockGeo = new THREE.BoxGeometry(0.54, 0.72, 0.62);
  const blockL = new THREE.Mesh(blockGeo, darkSteelMat);
  blockL.position.set(-1.82, -cabH * 0.5 - 0.28, 0.0);
  const blockR = blockL.clone();
  blockR.position.x = 1.82;
  cabinGroup.add(blockL, blockR);

  // Movable glowing emerald steel wedges!
  const wedgeGeo = new THREE.ConeGeometry(0.22, 0.64, 4);
  const wedgeL = new THREE.Mesh(wedgeGeo, wedgeMat);
  wedgeL.rotation.set(0, Math.PI / 4, 0);
  wedgeL.position.set(-1.50, -cabH * 0.5 - 0.45, 0.22);
  const wedgeR = new THREE.Mesh(wedgeGeo, wedgeMat);
  wedgeR.rotation.set(0, Math.PI / 4, 0);
  wedgeR.position.set(1.50, -cabH * 0.5 - 0.45, 0.22);
  cabinGroup.add(wedgeL, wedgeR);

  // Gravity clamping force arrows (Scene 5 payoff)
  const gravArrows = new THREE.Group();
  const gaL = makeArrowDown(wedgeMat);
  gaL.position.set(-1.12, -cabH * 0.5 + 0.55, 0.65);
  const gaR = makeArrowDown(wedgeMat);
  gaR.position.set(1.12, -cabH * 0.5 + 0.55, 0.65);
  gravArrows.add(gaL, gaR);
  gravArrows.visible = false;
  cabinGroup.add(gravArrows);

  // -----------------------------------------------------------------
  // Hoist Cables (single vs 6 independent) + Spark Bursts
  // -----------------------------------------------------------------
  const singleCable = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 4.6, 12), cableMat);
  singleCable.position.set(0, 3.6, 0);
  scene.add(singleCable);

  const multiCablesGroup = new THREE.Group();
  const multiCableMeshes = [];
  for (let i = 0; i < 6; i++) {
    const cx = lerp(-0.78, 0.78, i / 5);
    const mc = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.6, 8), cableMat);
    mc.position.set(cx, 3.6, 0);
    multiCablesGroup.add(mc);
    multiCableMeshes.push(mc);
  }
  scene.add(multiCablesGroup);

  // Sparks when cables snap!
  const sparksGroup = new THREE.Group();
  const sparkGeo = new THREE.SphereGeometry(0.11, 8, 6);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffc83b });
  const sparks = [];
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.userData = {
      vx: Math.cos(i * 1.9) * (1.1 + (i % 4) * 0.42),
      vy: Math.sin(i * 2.3) * (1.0 + (i % 3) * 0.45),
      vz: Math.sin(i * 1.1) * 0.7,
    };
    sparksGroup.add(s);
    sparks.push(s);
  }
  sparksGroup.visible = false;
  scene.add(sparksGroup);

  // -----------------------------------------------------------------
  // Centrifugal Overspeed Governor (top-right shaft wall) + Thin Cyan Rope
  // -----------------------------------------------------------------
  const govGroup = new THREE.Group();
  govGroup.position.set(2.38, 4.05, 0.35);
  scene.add(govGroup);

  const govWheel = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 12, 32), steelMat);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 16), darkSteelMat);
  hub.rotation.x = Math.PI / 2;
  const spokeA = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.07, 0.07), steelMat);
  const spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.06, 0.07), steelMat);
  govWheel.add(rim, hub, spokeA, spokeB);

  // Centrifugal flyweights that fling OUT when speed >= 115%!
  const weightGeo = new THREE.BoxGeometry(0.22, 0.30, 0.14);
  const wTop = new THREE.Mesh(weightGeo, amberMat);
  const wBot = new THREE.Mesh(weightGeo, amberMat);
  govWheel.add(wTop, wBot);
  govGroup.add(govWheel);

  // Locking jaw pawl
  const jawPawl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.24), coralMat);
  jawPawl.position.set(0.72, 0.0, 0.0);
  govGroup.add(jawPawl);

  // Thin independent cyan governor rope running straight down to the lever!
  const govRope = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 8.2, 8), govRopeMat);
  govRope.position.set(2.38, 0.0, 0.35);
  scene.add(govRope);

  // Alert ring for last door / tension check
  const alertRingMat = new THREE.MeshBasicMaterial({
    color: 0xff3b5c, transparent: true, opacity: 0.0, side: THREE.DoubleSide,
  });
  const alertRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.06, 10, 42), alertRingMat);
  alertRing.position.set(0.0, 0.0, 1.35);
  scene.add(alertRing);

  function updateSparks(cx, cy, localT, show) {
    sparksGroup.visible = show;
    if (!show) return;
    const p = (localT * 2.4) % 1.0;
    sparks.forEach((s) => {
      s.position.set(cx + s.userData.vx * p, cy + s.userData.vy * p, s.userData.vz * p);
      s.scale.setScalar(Math.max(0.1, 1.0 - p));
    });
  }

  function render3D(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Reset dynamic defaults
    let cabY = 0.0 + Math.sin(t * 1.4) * 0.06;
    let wedgeEngage = 0.0;
    let govSpinRate = 2.2;
    let flyOut = 0.0;
    let snapGap = 0.0;

    singleCable.visible = false;
    multiCablesGroup.visible = true;
    multiCableMeshes.forEach((mc, i) => {
      mc.position.set(lerp(-0.78, 0.78, i / 5), 3.6, 0);
      mc.scale.y = 1.0;
      mc.rotation.z = 0;
    });
    sparksGroup.visible = false;
    gravArrows.visible = false;
    alertRingMat.opacity = 0.0;
    wedgeMat.emissiveIntensity = 0.55;
    amberMat.emissiveIntensity = 0.55;
    govRopeMat.emissiveIntensity = 0.85;
    jawPawl.position.x = 0.78;

    // -----------------------------------------------------------------
    // SCENE 1 (0 - s2_start): 4 Rapid Opening Cuts!
    // -----------------------------------------------------------------
    if (t < sc.s2_start) {
      if (t < 0.88) {
        // Beat 1: Hero 3/4 shaft + cabin (captured in Frame 0 -> #loop-anchor)
        const p = norm(t, 0.0, 0.88);
        camera.position.set(lerp(7.6, 7.0, p), lerp(2.2, 1.9, p), lerp(15.2, 14.2, p));
        camTarget.set(0.2, 0.55, 0.0);
      } else if (t < 1.76) {
        // Beat 2: Tight macro onto snapping hoist cables with sparks!
        const p = norm(t, 0.88, 1.76);
        snapGap = 0.42;
        multiCableMeshes.forEach((mc, i) => {
          mc.position.y = 3.9 + snapGap;
          mc.scale.y = 0.65;
          mc.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.06;
        });
        updateSparks(0.0, 2.75, t - 0.88, true);
        camera.position.set(lerp(3.2, 2.7, p), lerp(3.2, 2.9, p), lerp(7.2, 6.4, p));
        camTarget.set(0.0, 2.55, 0.0);
      } else if (t < 2.64) {
        // Beat 3: X-ray low-angle zoom under floor onto emerald wedges!
        const p = norm(t, 1.76, 2.64);
        wedgeEngage = 0.85;
        wedgeMat.emissiveIntensity = 1.45;
        camera.position.set(lerp(-3.2, -2.6, p), lerp(-2.2, -1.9, p), lerp(9.4, 8.6, p));
        camTarget.set(0.0, -1.65, 0.0);
      } else {
        // Beat 4: Dramatic lock-on alert full shaft
        const p = norm(t, 2.64, sc.s2_start);
        alertRingMat.opacity = 0.58;
        alertRing.scale.setScalar(1.0 + 0.12 * Math.sin(t * 14.0));
        camera.position.set(lerp(7.8, 7.2, p), lerp(1.0, 1.4, p), lerp(15.0, 14.2, p));
        camTarget.set(0.15, 0.35, 0.0);
      }
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 2 (s2_start - s3_start): Escalada 1 (1 cable -> 6 cables -> all snap!)
    // -----------------------------------------------------------------
    else if (t < sc.s3_start) {
      const tCuatro = mk.t_cuatro ?? (sc.s2_start + 4.4);
      const tTodos = mk.t_todos ?? (sc.s2_start + 10.6);

      if (t < tCuatro) {
        singleCable.visible = true;
        multiCablesGroup.visible = false;
        const p = norm(t, sc.s2_start, tCuatro);
        if (p > 0.55) {
          singleCable.position.y = 4.25;
          singleCable.scale.y = 0.58;
          cabY = lerp(0.2, -0.85, norm(p, 0.55, 1.0));
          updateSparks(0.0, 2.85, t - sc.s2_start, true);
        }
        camera.position.set(lerp(6.4, 5.4, p), lerp(2.8, 2.9, p), lerp(14.2, 13.0, p));
        camTarget.set(0.0, 1.2, 0.0);
      } else if (t < tTodos) {
        singleCable.visible = false;
        multiCablesGroup.visible = true;
        const p = norm(t, tCuatro, tTodos);
        cabY = 0.15;
        camera.position.set(lerp(6.6, 5.8, p), lerp(3.0, 2.4, p), lerp(13.8, 13.0, p));
        camTarget.set(0.0, 1.5, 0.0);
      } else {
        const p = norm(t, tTodos, sc.s3_start);
        multiCableMeshes.forEach((mc, i) => {
          mc.position.y = 4.05;
          mc.scale.y = 0.62;
          mc.rotation.z = (i - 2.5) * 0.08;
        });
        cabY = lerp(0.15, -1.05, easeInOutCubic(p));
        updateSparks(0.0, 2.65, t - tTodos, true);
        alertRingMat.opacity = 0.5;
        camera.position.set(lerp(6.2, 6.8, p), lerp(2.4, 0.9, p), lerp(14.2, 14.8, p));
        camTarget.set(0.0, 0.6, 0.0);
      }
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 3 (s3_start - s4_start): Springs debunked -> Centrifugal Governor!
    // -----------------------------------------------------------------
    else if (t < sc.s4_start) {
      const tRueda = mk.t_rueda ?? (sc.s3_start + 5.0);
      multiCableMeshes.forEach((mc) => { mc.scale.y = 0.55; mc.position.y = 4.35; });

      if (t < tRueda) {
        // Show pit buffer springs bouncing cabin weakly
        const p = norm(t, sc.s3_start, tRueda);
        cabY = -0.85 + Math.abs(Math.sin(t * 7.0)) * 0.45;
        springsGroup.scale.y = 0.85 + 0.25 * Math.abs(Math.sin(t * 7.0));
        amberMat.emissiveIntensity = 1.25;
        camera.position.set(lerp(5.8, 4.9, p), lerp(-2.2, -1.7, p), lerp(11.4, 10.6, p));
        camTarget.set(0.0, -2.0, 0.0);
      } else {
        // Pan straight UP to spinning centrifugal overspeed governor!
        const p = norm(t, tRueda, sc.s4_start);
        springsGroup.scale.y = 1.0;
        govSpinRate = lerp(3.0, 12.0, easeOutCubic(p));
        flyOut = easeOutBack(norm(p, 0.35, 0.85));
        jawPawl.position.x = lerp(0.82, 0.54, clamp(flyOut, 0, 1));
        govRopeMat.emissiveIntensity = 1.5;
        cabY = lerp(0.2, -0.35, p);
        camera.position.set(lerp(5.4, 3.8, p), lerp(3.9, 4.15, p), lerp(8.2, 6.2, p));
        camTarget.set(2.15, 3.95, 0.35);
      }
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 4 (s4_start - s5_start): Escalada 3 (thin rope tension!) + Last Door
    // -----------------------------------------------------------------
    else if (t < sc.s5_start) {
      const p = norm(t, sc.s4_start, sc.s5_start);
      multiCableMeshes.forEach((mc) => { mc.scale.y = 0.48; mc.position.y = 4.6; });
      govSpinRate = 0.0; // locked!
      flyOut = 1.0;
      jawPawl.position.x = 0.54;
      govRopeMat.emissiveIntensity = 1.65 + Math.sin(t * 14.0) * 0.3;
      cabY = lerp(-0.15, -0.55, p);
      alertRingMat.opacity = 0.35 + 0.30 * Math.abs(Math.sin(t * 6.0));
      alertRing.position.set(2.25, 0.2, 0.65);
      alertRing.scale.setScalar(0.55 + 0.15 * Math.sin(t * 10.0));

      camera.position.set(lerp(7.6, 6.8, p), lerp(1.3, 0.4, p), lerp(12.2, 13.0, p));
      camTarget.set(0.85, 0.15, 0.1);
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 5 (s5_start - end): Payoff — Thin rope yanks lever -> STEEL WEDGES JAM!
    // -----------------------------------------------------------------
    else {
      const p = norm(t, sc.s5_start, sc.cta_start);
      const tCunas = (mk.t_cunas ?? (sc.s5_start + 3.8)) - 0.3;
      const slamP = easeOutBack(norm(t, tCunas, tCunas + 0.55));
      multiCableMeshes.forEach((mc) => { mc.scale.y = 0.45; mc.position.y = 4.7; });
      govSpinRate = 0.0;
      flyOut = 1.0;
      jawPawl.position.x = 0.54;

      // Cabin stops dead solid once wedges jam into T-rails!
      cabY = lerp(0.0, -0.45, easeOutCubic(norm(t, sc.s5_start, tCunas + 0.35)));
      wedgeEngage = clamp(slamP, 0.0, 1.0);
      wedgeMat.emissiveIntensity = 1.2 + 0.5 * wedgeEngage;
      gravArrows.visible = wedgeEngage > 0.35;
      gravArrows.position.y = -0.14 * ((t * 2.2) % 1.0);

      // Lever tilts upward pulled by the locked thin cyan rope
      leverBar.position.y = -cabH * 0.5 - 0.34 + 0.18 * wedgeEngage;

      // Start wide enough under the floor that BOTH emerald wedges show, then pull back smoothly for CTA!
      if (t < sc.cta_start - 0.3) {
        const zP = easeInOutCubic(norm(t, sc.s5_start, sc.cta_start - 0.3));
        camera.position.set(lerp(-2.2, 2.8, zP), lerp(-2.0, -0.65, zP), lerp(10.8, 12.6, zP));
        camTarget.set(0.0, -1.65, 0.0);
      } else {
        const cP = easeInOutCubic(norm(t, sc.cta_start - 0.3, sc.cta_start + 1.2));
        camera.position.set(lerp(2.8, 6.8, cP), lerp(-0.65, 1.75, cP), lerp(12.6, 14.8, cP));
        camTarget.set(0.2, 0.45, 0.0);
      }
      camera.lookAt(camTarget);
    }

    // Apply shared transforms
    cabinGroup.position.y = cabY;
    wedgeL.position.x = lerp(-1.38, -1.68, wedgeEngage);
    wedgeL.position.y = -cabH * 0.5 - lerp(0.54, 0.24, wedgeEngage);
    wedgeR.position.x = lerp(1.38, 1.68, wedgeEngage);
    wedgeR.position.y = -cabH * 0.5 - lerp(0.54, 0.24, wedgeEngage);

    govWheel.rotation.z += govSpinRate * 0.016;
    const fDist = lerp(0.24, 0.50, clamp(flyOut, 0, 1));
    wTop.position.set(0, fDist, 0.06);
    wBot.position.set(0, -fDist, 0.06);

    renderer.render(scene, camera);
  }

  return { render3D };
}
