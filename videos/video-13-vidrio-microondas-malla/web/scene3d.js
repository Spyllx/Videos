import * as THREE from "/vendor/three.module.min.js";
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./scenes/utils.js";

function makePerforatedPlate(w, h, depth, cols, rows, holeR, material, curveSegments = 10) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(hw, hh) * 0.06;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const marginX = w * 0.10;
  const marginY = h * 0.12;
  const spanX = w - marginX * 2;
  const spanY = h - marginY * 2;
  const stepX = cols > 1 ? spanX / (cols - 1) : 0;
  const stepY = rows > 1 ? spanY / (rows - 1) : 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = cols > 1 ? -spanX / 2 + col * stepX : 0;
      const cy = rows > 1 ? -spanY / 2 + row * stepY : 0;
      const hole = new THREE.Path();
      hole.absarc(cx, cy, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.09,
    bevelSize: depth * 0.06,
    bevelSegments: 1,
    curveSegments,
  });
  geo.center();
  return new THREE.Mesh(geo, material);
}

function makeDoorFrame(outerW, outerH, innerW, innerH, depth, material) {
  const shape = new THREE.Shape();
  const hw = outerW / 2;
  const hh = outerH / 2;
  const rr = 0.09;
  shape.moveTo(-hw + rr, -hh);
  shape.lineTo(hw - rr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  shape.lineTo(hw, hh - rr);
  shape.quadraticCurveTo(hw, hh, hw - rr, hh);
  shape.lineTo(-hw + rr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  shape.lineTo(-hw, -hh + rr);
  shape.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);

  const iw = innerW / 2;
  const ih = innerH / 2;
  const hole = new THREE.Path();
  hole.moveTo(-iw, -ih);
  hole.lineTo(-iw, ih);
  hole.lineTo(iw, ih);
  hole.lineTo(iw, -ih);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return new THREE.Mesh(geo, material);
}

class DynamicWaveTube {
  constructor(count, radius, color, emissiveIntensity = 1.6, opacity = 1.0) {
    this.group = new THREE.Group();
    this.count = count;
    this.radius = radius;
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity,
      roughness: 0.25,
      metalness: 0.1,
      transparent: opacity < 1.0,
      opacity,
    });
    const sphereGeo = new THREE.SphereGeometry(radius, 10, 8);
    const cylGeo = new THREE.CylinderGeometry(radius, radius, 1.0, 8, 1);
    this.segs = [];
    this.joints = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(cylGeo, mat);
      this.group.add(m);
      this.segs.push(m);
    }
    for (let i = 0; i <= count; i++) {
      const j = new THREE.Mesh(sphereGeo, mat);
      this.group.add(j);
      this.joints.push(j);
    }
    this._up = new THREE.Vector3(0, 1, 0);
    this._dir = new THREE.Vector3();
    this._mid = new THREE.Vector3();
    this._a = new THREE.Vector3();
    this._b = new THREE.Vector3();
  }

  update(fnPoint) {
    for (let i = 0; i <= this.count; i++) {
      fnPoint(i / this.count, this._a);
      this.joints[i].position.copy(this._a);
    }
    for (let i = 0; i < this.count; i++) {
      this._a.copy(this.joints[i].position);
      this._b.copy(this.joints[i + 1].position);
      this._mid.addVectors(this._a, this._b).multiplyScalar(0.5);
      this._dir.subVectors(this._b, this._a);
      const len = Math.max(0.001, this._dir.length());
      const seg = this.segs[i];
      seg.position.copy(this._mid);
      seg.scale.set(1, len, 1);
      seg.quaternion.setFromUnitVectors(this._up, this._dir.normalize());
    }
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
  renderer.toneMappingExposure = 1.34;
  renderer.setClearColor(0x070b14, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b14, 0.025);

  const camera = new THREE.PerspectiveCamera(38, 1080 / 1920, 0.1, 100);
  camera.position.set(2.4, 1.35, 11.8);
  camera.lookAt(0, -0.1, 0);

  // Studio 4-point lighting with soft front fill so dark brushed metal pops cleanly
  const hemi = new THREE.HemisphereLight(0xb2e1ff, 0x162236, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xf6fbff, 2.5);
  keyLight.position.set(5.5, 7.5, 8.5);
  scene.add(keyLight);

  const frontFill = new THREE.DirectionalLight(0xdbeafe, 1.45);
  frontFill.position.set(0.6, 2.4, 11.8);
  scene.add(frontFill);

  const rimCyan = new THREE.DirectionalLight(0x00e5ff, 1.9);
  rimCyan.position.set(-7.0, 4.0, -4.0);
  scene.add(rimCyan);

  const rimCoral = new THREE.DirectionalLight(0xff3b5c, 0.95);
  rimCoral.position.set(4.0, -3.5, -6.0);
  scene.add(rimCoral);

  const cavityWarmLight = new THREE.PointLight(0xffa726, 5.6, 7.0, 1.5);
  cavityWarmLight.position.set(-0.35, 0.15, -0.05);
  scene.add(cavityWarmLight);

  // Blueprint studio floor grid
  const floorGroup = new THREE.Group();
  const grid = new THREE.GridHelper(28, 28, 0x00e5ff, 0x132840);
  grid.position.y = -1.65;
  grid.material.opacity = 0.28;
  grid.material.transparent = true;
  floorGroup.add(grid);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 2.66, 64),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.25 }),
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = -1.64;
  floorGroup.add(floorRing);
  scene.add(floorGroup);

  // Materials
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2c3f5c, metalness: 0.56, roughness: 0.34 });
  const bodyTrimMat = new THREE.MeshStandardMaterial({ color: 0x485d7a, metalness: 0.72, roughness: 0.26 });
  const cavityMat = new THREE.MeshStandardMaterial({ color: 0x4b6080, metalness: 0.68, roughness: 0.28, side: THREE.DoubleSide });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xaec4db, metalness: 0.86, roughness: 0.20 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x5d708a, metalness: 0.80, roughness: 0.26 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.1,
    transmission: 0.0,
    depthWrite: false,
  });
  const warmSoupMat = new THREE.MeshStandardMaterial({
    color: 0xffb703,
    emissive: 0xff8c00,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.08, roughness: 0.28 });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.85, roughness: 0.2 });
  const coralGlowMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xff3b5c, emissiveIntensity: 1.95, roughness: 0.2 });
  const amberGlowMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xffb703, emissiveIntensity: 1.55, roughness: 0.25 });

  // =========================================================================
  // GROUP A: 3D MICROWAVE OVEN + CUTAWAY + EXPLODABLE DOOR + VIEWER HEAD
  // =========================================================================
  const microRoot = new THREE.Group();
  scene.add(microRoot);

  // Outer shell panels (left wall removable for X-ray cutaway!)
  const bodyW = 3.6;
  const bodyH = 2.15;
  const bodyD = 2.1;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, 0.12), bodyMat);
  backWall.position.set(0, 0, -bodyD / 2 + 0.06);
  microRoot.add(backWall);

  const topWall = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.14, bodyD), bodyMat);
  topWall.position.set(0, bodyH / 2 - 0.07, 0);
  microRoot.add(topWall);

  const bottomWall = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.14, bodyD), bodyMat);
  bottomWall.position.set(0, -bodyH / 2 + 0.07, 0);
  microRoot.add(bottomWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, bodyH, bodyD), bodyMat);
  leftWall.position.set(-bodyW / 2 + 0.06, 0, 0);
  microRoot.add(leftWall);

  // Rubber feet
  [[-1.4, -0.7], [1.4, -0.7], [-1.4, 0.7], [1.4, 0.7]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 16), bodyTrimMat);
    foot.position.set(fx, -bodyH / 2 - 0.07, fz);
    microRoot.add(foot);
  });

  // Interior cavity divider & right control panel
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.08, bodyH - 0.24, bodyD - 0.18), cavityMat);
  divider.position.set(0.92, 0, -0.02);
  microRoot.add(divider);

  const controlPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, bodyH - 0.02, bodyD - 0.02), bodyMat);
  controlPanel.position.set(1.38, 0, 0.0);
  microRoot.add(controlPanel);

  // Glowing digital display + tactile buttons on front of control panel
  const clockScreen = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.05), new THREE.MeshStandardMaterial({
    color: 0x052536,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.95,
    roughness: 0.15,
  }));
  clockScreen.position.set(1.38, 0.58, bodyD / 2 + 0.01);
  microRoot.add(clockScreen);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.04), bodyTrimMat);
      btn.position.set(1.20 + col * 0.18, 0.16 - row * 0.18, bodyD / 2 + 0.015);
      microRoot.add(btn);
    }
  }
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.09, 24), steelMat);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(1.38, -0.62, bodyD / 2 + 0.04);
  microRoot.add(dial);

  // Stainless inner floor glow ring + Rotating turntable + ceramic bowl with soup
  const cavityFloor = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.04, bodyD - 0.26), cavityMat);
  cavityFloor.position.set(-0.42, -bodyH / 2 + 0.16, -0.02);
  microRoot.add(cavityFloor);

  const turntable = new THREE.Group();
  turntable.position.set(-0.42, -bodyH / 2 + 0.21, 0.0);
  const glassPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.05, 32), glassMat);
  turntable.add(glassPlate);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.28, 0.34, 28), ceramicMat);
  bowl.position.y = 0.20;
  turntable.add(bowl);

  const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 28), warmSoupMat);
  soup.position.y = 0.36;
  turntable.add(soup);
  microRoot.add(turntable);

  // Rising steam torus rings above the bowl
  const steamRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.18 + i * 0.04, 0.022, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe8b0, transparent: true, opacity: 0.45 }),
    );
    ring.rotation.x = Math.PI / 2;
    microRoot.add(ring);
    steamRings.push(ring);
  }

  // Magnetron emitter inside left cavity wall
  const magnetron = new THREE.Group();
  magnetron.position.set(-1.52, 0.08, 0.0);
  const magBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.56), darkSteelMat);
  magnetron.add(magBody);
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.62), new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.85,
      roughness: 0.28,
    }));
    fin.position.y = -0.18 + i * 0.12;
    magnetron.add(fin);
  }
  const emitterHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.18, 16), coralGlowMat);
  emitterHorn.rotation.z = Math.PI / 2;
  emitterHorn.position.x = 0.20;
  magnetron.add(emitterHorn);
  microRoot.add(magnetron);

  // Explodable 3-layer Door Assembly (centered at x = -0.44, z = bodyD / 2)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.44, 0, bodyD / 2 + 0.04);
  microRoot.add(doorPivot);

  const innerGlass = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.56, 0.045), glassMat);
  doorPivot.add(innerGlass);

  const doorMeshPlate = makePerforatedPlate(2.24, 1.54, 0.055, 9, 6, 0.072, steelMat, 10);
  doorPivot.add(doorMeshPlate);

  const outerGlass = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.56, 0.045), glassMat);
  doorPivot.add(outerGlass);

  const doorOuterFrame = makeDoorFrame(2.74, 2.04, 2.16, 1.46, 0.12, bodyTrimMat);
  doorPivot.add(doorOuterFrame);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.32, 16), steelMat);
  handle.position.set(1.16, 0, 0.18);
  doorOuterFrame.add(handle);
  [-0.50, 0.50].forEach((hy) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.18), bodyTrimMat);
    post.position.set(1.16, hy, 0.09);
    doorOuterFrame.add(post);
  });

  // Solid brushed steel replacement door (Scene 3 Option B)
  const solidDoorSlab = new THREE.Mesh(new THREE.BoxGeometry(2.28, 1.58, 0.14), steelMat);
  solidDoorSlab.visible = false;
  doorPivot.add(solidDoorSlab);

  // Alert rings around door (Beat 4) - sized to stay comfortably inside 9:16 frame
  const alertRingsGroup = new THREE.Group();
  alertRingsGroup.position.set(-0.44, 0, bodyD / 2 + 0.18);
  const aRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.028, 10, 48), coralGlowMat);
  const aRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.020, 10, 48), amberGlowMat);
  alertRingsGroup.add(aRing1, aRing2);
  alertRingsGroup.visible = false;
  microRoot.add(alertRingsGroup);

  // Stylized 3D Viewer Head / Eye Sculpture (placed outside front door for side-profile beats)
  const viewerGroup = new THREE.Group();
  viewerGroup.position.set(-0.44, -0.22, 2.85);
  viewerGroup.scale.setScalar(0.68);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.50, 28, 22), new THREE.MeshStandardMaterial({
    color: 0x3b5274,
    metalness: 0.35,
    roughness: 0.42,
  }));
  headMesh.position.y = 0.25;
  viewerGroup.add(headMesh);
  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.52, 8, 16), new THREE.MeshStandardMaterial({
    color: 0x2c3f5c,
    metalness: 0.25,
    roughness: 0.50,
  }));
  torsoMesh.position.y = -0.68;
  viewerGroup.add(torsoMesh);
  [-0.17, 0.17].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), cyanGlowMat);
    eye.position.set(ex, 0.30, -0.45);
    viewerGroup.add(eye);
  });
  viewerGroup.visible = false;
  microRoot.add(viewerGroup);

  // Animated 3D Microwave Tubes traveling along Z (silky-smooth 44 segments!)
  const mwTubes = [
    new DynamicWaveTube(44, 0.056, 0xff3b5c, 1.75),
    new DynamicWaveTube(44, 0.048, 0xff6b81, 1.55),
    new DynamicWaveTube(44, 0.052, 0xff3b5c, 1.65),
  ];
  mwTubes.forEach((wt) => microRoot.add(wt.group));

  // Animated 3D Cyan Light Rays aligned dead-center with real doorMeshPlate holes (col=2,4,6; row=1,4)
  const lightRaysGroup = new THREE.Group();
  const rayMeshes = [];
  const rayCols = [-0.448, 0.0, 0.448];
  const rayRows = [-0.351, 0.351];
  for (let r = 0; r < rayRows.length; r++) {
    for (let c = 0; c < rayCols.length; c++) {
      const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 3.6, 8), cyanGlowMat);
      ray.rotation.x = Math.PI / 2;
      ray.position.set(-0.44 + rayCols[c], rayRows[r], 1.15);
      lightRaysGroup.add(ray);
      rayMeshes.push(ray);
    }
  }
  lightRaysGroup.visible = false;
  microRoot.add(lightRaysGroup);

  // =========================================================================
  // GROUP B: 3D MACRO EXTRUDED HONEYCOMB STEEL PLATE (Beat 2 + Scene 5)
  // Unified macroRig ensures plate, glow, caliper, waves & impactRing rotate together!
  // =========================================================================
  const macroRoot = new THREE.Group();
  macroRoot.visible = false;
  scene.add(macroRoot);

  const macroRig = new THREE.Group();
  macroRoot.add(macroRig);

  // 5x5 perforated plate: center hole is exact (0, 0); row 3 is exact (0, +0.551); row 1 is exact (0, -0.551)
  const macroPlate = makePerforatedPlate(3.6, 2.9, 0.28, 5, 5, 0.16, steelMat, 16);
  macroRig.add(macroPlate);

  // Warm glow plane strictly smaller than plate so it only shines out through punched holes in Beat 2
  const macroBackGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.52),
    new THREE.MeshBasicMaterial({ color: 0xffa000, transparent: true, opacity: 0.48 }),
  );
  macroBackGlow.position.z = -0.38;
  macroRig.add(macroBackGlow);

  // 3D Measurement Caliper targeting exact center hole (0, 0) in Beat 2
  const caliperGroup = new THREE.Group();
  const targetRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 10, 36), cyanGlowMat);
  targetRing.position.z = 0.20;
  caliperGroup.add(targetRing);
  [-0.21, 0.21].forEach((cx) => {
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.48, 0.07), cyanGlowMat);
    jaw.position.set(cx, 0.24, 0.22);
    caliperGroup.add(jaw);
  });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.048, 0.07), amberGlowMat);
  topBar.position.set(0, 0.50, 0.22);
  caliperGroup.add(topBar);
  macroRig.add(caliperGroup);

  // Faraday Cage 3D Scale Wave Tubes inside macroRig (Scene 5)
  const faradayLightTube = new DynamicWaveTube(88, 0.030, 0x00e5ff, 2.0);
  const faradayMicrowaveTube = new DynamicWaveTube(44, 0.130, 0xff3b5c, 1.85);
  const faradayReflectTube = new DynamicWaveTube(44, 0.082, 0xffb703, 1.55, 0.90);
  const impactRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.040, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.85 }),
  );
  impactRing.position.set(0, -0.551, 0.22);

  macroRig.add(faradayLightTube.group, faradayMicrowaveTube.group, faradayReflectTube.group, impactRing);

  // Subtle camera helper
  const camTarget = new THREE.Vector3();

  function updateMicrowaveTubes(t, pierceOut, hideTubes) {
    mwTubes.forEach((wt, idx) => {
      wt.group.visible = !hideTubes;
      if (hideTubes) return;
      const baseX = -0.95 + idx * 0.52;
      const baseY = idx === 1 ? -0.22 : (idx === 0 ? 0.30 : 0.04);
      const zStart = -0.82;
      const zEnd = pierceOut ? 2.55 : 0.90;
      const amp = 0.22 + (idx % 2) * 0.05;
      const freq = 2.4 + idx * 0.32;
      const ph = t * 10.0 + idx * 1.9;
      wt.update((u, out) => {
        out.set(
          baseX + Math.sin(u * Math.PI * 2 * freq - ph) * amp * 0.55,
          baseY + Math.cos(u * Math.PI * 2 * freq - ph) * amp,
          lerp(zStart, zEnd, u),
        );
      });
    });
  }

  function render3D(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Turntable & steam always animate smoothly
    turntable.rotation.y = t * 0.85;
    steamRings.forEach((ring, i) => {
      const cycle = (t * 0.55 + i * 0.33) % 1.0;
      ring.position.set(-0.42 + Math.sin(t * 1.8 + i) * 0.08, -0.34 + cycle * 0.85, 0.0);
      ring.scale.setScalar(0.8 + cycle * 0.75);
      ring.material.opacity = Math.sin(cycle * Math.PI) * 0.38;
    });

    // Reset defaults
    microRoot.visible = true;
    macroRoot.visible = false;
    leftWall.visible = true;
    innerGlass.visible = true;
    doorMeshPlate.visible = true;
    outerGlass.visible = true;
    doorOuterFrame.visible = true;
    solidDoorSlab.visible = false;
    alertRingsGroup.visible = false;
    viewerGroup.visible = false;
    lightRaysGroup.visible = false;
    cavityWarmLight.intensity = 5.6;
    innerGlass.position.z = -0.05;
    doorMeshPlate.position.z = 0.0;
    outerGlass.position.z = 0.05;
    doorOuterFrame.position.z = 0.02;
    doorPivot.position.set(-0.44, 0, bodyD / 2 + 0.04);
    doorPivot.rotation.set(0, 0, 0);
    microRoot.rotation.set(0, 0, 0);

    // ---------------------------------------------------------------------
    // BEAT 1 (0.00 - 0.92 s): Hero 3/4 Microwave Oven (Frame 0 Loop Anchor!)
    // ---------------------------------------------------------------------
    if (t < 0.92) {
      const p = easeOutCubic(norm(t, 0.0, 0.92));
      camera.position.set(lerp(2.95, 2.25, p), lerp(1.60, 1.15, p), lerp(11.8, 9.9, p));
      camTarget.set(-0.02, -0.18, 0.10);
      camera.lookAt(camTarget);
      updateMicrowaveTubes(t, false, false);
    }
    // ---------------------------------------------------------------------
    // BEAT 2 (0.92 - 1.88 s): Extreme 3D Macro of Punched Steel Holes
    // ---------------------------------------------------------------------
    else if (t < 1.88) {
      microRoot.visible = false;
      macroRoot.visible = true;
      macroBackGlow.visible = true;
      caliperGroup.visible = true;
      faradayLightTube.group.visible = false;
      faradayMicrowaveTube.group.visible = false;
      faradayReflectTube.group.visible = false;
      impactRing.visible = false;

      const p = easeOutCubic(norm(t, 0.92, 1.88));
      const snap = easeOutBack(norm(t, 0.96, 1.38));
      macroRig.rotation.set(lerp(0.16, -0.03, p), lerp(-0.50, -0.18, p), 0);
      caliperGroup.scale.setScalar(lerp(1.42, 1.0, snap));
      camera.position.set(0.32, 0.22, lerp(7.4, 5.8, p));
      camTarget.set(0, -0.1, 0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // BEAT 3 (1.88 - 2.84 s): Fast 3D Side X-Ray (1.000W vs Cyan Sightlines)
    // ---------------------------------------------------------------------
    else if (t < 2.84) {
      leftWall.visible = false;
      viewerGroup.visible = true;
      lightRaysGroup.visible = true;
      innerGlass.position.z = -0.18;
      doorMeshPlate.position.z = 0.0;
      outerGlass.position.z = 0.18;
      const p = easeOutCubic(norm(t, 1.88, 2.84));
      camera.position.set(lerp(-10.8, -9.4, p), lerp(1.05, 0.72, p), lerp(6.6, 7.6, p));
      camTarget.set(-0.32, -0.15, 0.75);
      camera.lookAt(camTarget);
      updateMicrowaveTubes(t, false, false);
      rayMeshes.forEach((r, i) => {
        r.position.z = 1.08 + ((t * 4.0 + i * 0.4) % 0.5) - 0.25;
      });
    }
    // ---------------------------------------------------------------------
    // BEAT 4 (2.84 - 3.81 s): High-Alert Low-Angle Lock-On Slam
    // ---------------------------------------------------------------------
    else if (t < sc.s2_start) {
      alertRingsGroup.visible = true;
      const p = easeOutCubic(norm(t, 2.84, sc.s2_start));
      const pulse = 1.0 + 0.10 * Math.sin((t - 2.84) * 18.0);
      aRing1.scale.setScalar(pulse);
      aRing2.scale.setScalar(1.0 + 0.12 * Math.cos((t - 2.84) * 16.0));
      camera.position.set(lerp(-1.9, -0.85, p), lerp(-0.65, -0.15, p), lerp(9.8, 8.5, p));
      camTarget.set(-0.35, -0.05, 0.85);
      camera.lookAt(camTarget);
      updateMicrowaveTubes(t, false, false);
    }
    // ---------------------------------------------------------------------
    // SCENE 2 (3.81 - 13.42 s): 3/4 X-Ray Cutaway + Magnetron + Viewer Head
    // ---------------------------------------------------------------------
    else if (t < sc.s3_start) {
      leftWall.visible = false;
      viewerGroup.visible = true;
      const p = easeInOutCubic(norm(t, sc.s2_start, sc.s3_start));
      const orbitX = lerp(-8.4, -6.0, p) + Math.sin(t * 0.9) * 0.30;
      const orbitY = lerp(2.05, 1.45, p);
      const orbitZ = lerp(9.8, 10.8, p);
      camera.position.set(orbitX, orbitY, orbitZ);
      camTarget.set(-0.30, -0.22, 0.62);
      camera.lookAt(camTarget);
      updateMicrowaveTubes(t, false, false);
      emitterHorn.material.emissiveIntensity = 1.4 + 0.9 * Math.abs(Math.sin(t * 8.0));
    }
    // ---------------------------------------------------------------------
    // SCENE 3 (13.42 - 24.71 s): Plain Glass Leak -> Solid Steel Door Slam
    // ---------------------------------------------------------------------
    else if (t < sc.s4_start) {
      leftWall.visible = false;
      const tSwap = mk.t_metal - 0.15;
      const isSteel = t >= tSwap;

      if (!isSteel) {
        // Option A: plain glass only -> 3D coral waves PIERCE STRAIGHT OUT toward viewer!
        viewerGroup.visible = true;
        doorMeshPlate.visible = false;
        innerGlass.visible = true;
        outerGlass.visible = false;
        cavityWarmLight.intensity = 4.8;
        const p = norm(t, sc.s3_start, tSwap);
        camera.position.set(lerp(-9.0, -7.4, p), lerp(1.45, 1.05, p), lerp(9.8, 10.6, p));
        camTarget.set(-0.22, -0.20, 0.88);
        camera.lookAt(camTarget);
        updateMicrowaveTubes(t, true, false);
      } else {
        // Option B: Solid brushed-steel door slams shut -> unobstructed showcase, ZERO visibility!
        viewerGroup.visible = false;
        doorMeshPlate.visible = false;
        innerGlass.visible = false;
        outerGlass.visible = false;
        solidDoorSlab.visible = true;
        const slamP = easeOutBack(norm(t, tSwap, tSwap + 0.42));
        solidDoorSlab.position.set(0, lerp(2.2, 0.0, slamP), 0.02);
        cavityWarmLight.intensity = 2.0;
        const p = norm(t, tSwap, sc.s4_start);
        camera.position.set(lerp(2.6, 1.5, p), lerp(1.30, 1.05, p), lerp(11.6, 10.8, p));
        camTarget.set(-0.08, -0.16, 0.12);
        camera.lookAt(camTarget);
        updateMicrowaveTubes(t, false, false);
      }
    }
    // ---------------------------------------------------------------------
    // SCENE 4 (24.71 - 35.84 s): Exploded 3-Layer 3D Door Sandwich + Light Rays
    // Strictly 3/4 side-front arc (-0.92 -> -0.44 rad) so all 3 separated Z layers show!
    // ---------------------------------------------------------------------
    else if (t < sc.s5_start) {
      const p = norm(t, sc.s4_start, sc.s5_start);
      const ex = easeOutCubic(norm(t, sc.s4_start + 0.15, sc.s4_start + 2.0));
      innerGlass.position.z = lerp(-0.05, -0.95, ex);
      doorMeshPlate.position.z = 0.0;
      outerGlass.position.z = lerp(0.05, 0.95, ex);
      doorOuterFrame.position.z = lerp(0.02, 1.48, ex);
      doorPivot.position.set(-0.44, 0, bodyD / 2 + 0.72 * ex);

      lightRaysGroup.visible = true;
      rayMeshes.forEach((r, i) => {
        r.position.z = 1.65 + ((t * 3.0 + i * 0.33) % 0.6) - 0.3;
      });

      const angle = lerp(-0.92, -0.46, easeInOutCubic(p));
      const rDist = 11.8;
      camera.position.set(Math.sin(angle) * rDist - 0.3, lerp(1.45, 0.95, p), Math.cos(angle) * rDist + 1.0);
      camTarget.set(-0.35, -0.15, 0.85);
      camera.lookAt(camTarget);
      updateMicrowaveTubes(t, false, true);
    }
    // ---------------------------------------------------------------------
    // SCENE 5 (35.84 - 50.33 s): 3D Faraday Cage Scale Reveal!
    // Front face (+Z) tilted toward camera at +50° so both 25 holes & horizontal
    // right-to-left wave travel read clearly without clipping or penetration!
    // ---------------------------------------------------------------------
    else {
      microRoot.visible = false;
      macroRoot.visible = true;
      macroBackGlow.visible = false;
      caliperGroup.visible = false;
      faradayLightTube.group.visible = true;
      faradayMicrowaveTube.group.visible = true;
      faradayReflectTube.group.visible = true;
      impactRing.visible = true;

      const p = norm(t, sc.s5_start, sc.cta_start);
      const tPunch = mk.t_doce - 0.4;
      const showBig = easeOutBack(norm(t, tPunch, tPunch + 0.65));

      macroRig.rotation.set(0.08, 0.88 + Math.sin(t * 0.4) * 0.05, 0);

      // Upper lane (row 3, col 2 -> exact hole center y = +0.551): silky thin cyan light wave passes right through!
      faradayLightTube.update((u, out) => {
        const z = lerp(2.25, -2.25, u);
        out.set(0.0, 0.551 + Math.sin(u * Math.PI * 2 * 5.5 - t * 12.0) * 0.065, z);
      });

      // Lower lane (y = -0.551): giant coral 12.2 cm wave slams front face at z = +0.36 & reflects back right!
      const waveScale = clamp(showBig, 0.02, 1.0);
      faradayMicrowaveTube.group.visible = showBig > 0.02;
      faradayReflectTube.group.visible = showBig > 0.08;
      impactRing.visible = showBig > 0.08;

      faradayMicrowaveTube.update((u, out) => {
        const z = lerp(2.25, 0.36, u);
        out.set(
          Math.sin(u * Math.PI * 2 * 1.25 - t * 7.5) * 0.24 * waveScale,
          -0.551 + Math.cos(u * Math.PI * 2 * 1.25 - t * 7.5) * 0.46 * waveScale,
          z,
        );
      });
      faradayReflectTube.update((u, out) => {
        const z = lerp(0.36, 2.20, u);
        out.set(
          Math.sin(u * Math.PI * 2 * 1.25 - t * 7.5 + 1.4) * 0.18 * waveScale,
          -0.551 - Math.cos(u * Math.PI * 2 * 1.25 - t * 7.5 + 1.4) * 0.36 * waveScale,
          z,
        );
      });

      const ringPulse = 0.85 + 0.32 * ((t * 2.2) % 1.0);
      impactRing.position.set(0, -0.551, 0.22);
      impactRing.scale.setScalar(ringPulse * waveScale);
      impactRing.material.opacity = (1.0 - ((t * 2.2) % 1.0)) * 0.85 * waveScale;

      camera.position.set(lerp(0.15, 0.35, p), lerp(1.15, 0.88, p), lerp(12.2, 11.2, p));
      camTarget.set(0.0, -0.35, 0.0);
      camera.lookAt(camTarget);
    }

    renderer.render(scene, camera);
  }

  return { render3D };
}
