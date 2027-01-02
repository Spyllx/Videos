import * as THREE from "/vendor/three.module.min.js";
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./scenes/utils.js";

class DynamicWaveTube {
  constructor(count, radius, color, emissiveIntensity = 1.6, opacity = 1.0) {
    this.group = new THREE.Group();
    this.count = count;
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity,
      roughness: 0.22,
      metalness: 0.12,
      transparent: opacity < 1.0,
      opacity,
    });
    const sphereGeo = new THREE.SphereGeometry(radius, 8, 6);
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
      if (i > 0) {
        fnPoint((i - 1) / this.count, this._b);
        this._dir.subVectors(this._a, this._b);
        const len = Math.max(0.0001, this._dir.length());
        this._mid.addVectors(this._a, this._b).multiplyScalar(0.5);
        const seg = this.segs[i - 1];
        seg.position.copy(this._mid);
        seg.scale.set(1, len, 1);
        this._dir.normalize();
        seg.quaternion.setFromUnitVectors(this._up, this._dir);
      }
    }
  }
}

function makeShipHullShape(width, height, bowType) {
  const s = new THREE.Shape();
  const hw = width * 0.5;
  // Planform profile along X (stern -4.2 to bow +2.5), Y is beam Z
  const sternX = -4.2;
  const shoulderX = bowType === "blunt" ? 1.55 : 0.75;
  const tipX = bowType === "blunt" ? 2.55 : bowType === "sharp" ? 3.45 : 2.95;

  s.moveTo(sternX, -hw * 0.88);
  s.lineTo(shoulderX, -hw);
  if (bowType === "blunt") {
    s.quadraticCurveTo(tipX, -hw * 0.85, tipX, 0);
    s.quadraticCurveTo(tipX, hw * 0.85, shoulderX, hw);
  } else if (bowType === "sharp") {
    s.quadraticCurveTo(shoulderX + 1.4, -hw * 0.42, tipX, 0);
    s.quadraticCurveTo(shoulderX + 1.4, hw * 0.42, shoulderX, hw);
  } else {
    s.quadraticCurveTo(shoulderX + 1.35, -hw * 0.60, tipX, 0);
    s.quadraticCurveTo(shoulderX + 1.35, hw * 0.60, shoulderX, hw);
  }
  s.lineTo(sternX, hw * 0.88);
  s.closePath();
  return s;
}

function extrudeHullBand(width, height, bowType, mat) {
  const shape = makeShipHullShape(width, height, bowType);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.rotateX(Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}

function buildContainers(group) {
  const colors = [0x246b94, 0xc45a28, 0x2e805a, 0x4b5c72, 0x3b78a8, 0xa83b44];
  const cGeo = new THREE.BoxGeometry(0.92, 0.42, 0.42);
  const rows = [
    { x: -2.4, stacks: 3 },
    { x: -1.42, stacks: 4 },
    { x: -0.44, stacks: 3 },
    { x: 0.54, stacks: 2 },
  ];
  let idx = 0;
  for (const r of rows) {
    for (let zCol = -1; zCol <= 1; zCol++) {
      const hCount = r.stacks - (Math.abs(zCol) === 1 && r.x > 0 ? 1 : 0);
      for (let st = 0; st < hCount; st++) {
        const mat = new THREE.MeshStandardMaterial({
          color: colors[idx % colors.length],
          roughness: 0.58,
          metalness: 0.25,
        });
        const m = new THREE.Mesh(cGeo, mat);
        m.position.set(r.x, 1.48 + st * 0.44, zCol * 0.46);
        group.add(m);
        idx++;
      }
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
  renderer.setSize(1080, 1920, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x070b14, 0.022);

  const camera = new THREE.PerspectiveCamera(37, 1080 / 1920, 0.1, 90);
  const camTarget = new THREE.Vector3(0.4, 0.0, 0.0);

  // Studio 4-point lighting
  const hemi = new THREE.HemisphereLight(0x88bfff, 0x0b1628, 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.3);
  keyLight.position.set(7.5, 11.0, 9.5);
  scene.add(keyLight);

  const frontFill = new THREE.DirectionalLight(0xbce0ff, 1.45);
  frontFill.position.set(-4.0, 5.0, 12.0);
  scene.add(frontFill);

  const cyanRim = new THREE.PointLight(0x00e5ff, 7.5, 26, 1.5);
  cyanRim.position.set(4.5, -1.0, 5.2);
  scene.add(cyanRim);

  const coralRim = new THREE.PointLight(0xff3b5c, 5.8, 20, 1.6);
  coralRim.position.set(4.8, -1.0, -3.6);
  scene.add(coralRim);

  // Blueprint Grid Floor
  const grid = new THREE.GridHelper(30, 30, 0x165a7a, 0x0d2638);
  grid.position.y = -2.82;
  scene.add(grid);

  // Ship Root
  const shipGroup = new THREE.Group();
  scene.add(shipGroup);

  const upperMat = new THREE.MeshStandardMaterial({
    color: 0x325272,
    roughness: 0.36,
    metalness: 0.56,
  });
  const lowerMat = new THREE.MeshStandardMaterial({
    color: 0xb0283a,
    roughness: 0.36,
    metalness: 0.35,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x2a3b4f,
    roughness: 0.72,
    metalness: 0.25,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xb8c7d9,
    roughness: 0.30,
    metalness: 0.78,
  });

  // Main upper/lower hull variants
  const hullNormal = new THREE.Group();
  const hNormalUp = extrudeHullBand(2.05, 1.25, "normal", upperMat);
  hNormalUp.position.y = 1.25;
  hullNormal.add(hNormalUp);
  const hNormalLow = extrudeHullBand(1.86, 1.55, "normal", lowerMat);
  hNormalLow.position.y = 0.0;
  hullNormal.add(hNormalLow);
  shipGroup.add(hullNormal);

  const hullBlunt = new THREE.Group();
  const hBluntUp = extrudeHullBand(2.15, 1.25, "blunt", upperMat);
  hBluntUp.position.y = 1.25;
  hullBlunt.add(hBluntUp);
  const hBluntLow = extrudeHullBand(2.05, 1.55, "blunt", lowerMat);
  hBluntLow.position.y = 0.0;
  hullBlunt.add(hBluntLow);
  hullBlunt.visible = false;
  shipGroup.add(hullBlunt);

  const hullSharp = new THREE.Group();
  const hSharpUp = extrudeHullBand(2.05, 1.25, "sharp", upperMat);
  hSharpUp.position.y = 1.25;
  hullSharp.add(hSharpUp);
  const hSharpLow = extrudeHullBand(1.80, 1.55, "sharp", lowerMat);
  hSharpLow.position.y = 0.0;
  hullSharp.add(hSharpLow);
  hullSharp.visible = false;
  shipGroup.add(hullSharp);

  // Deck details, containers, bridge & mast
  const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.72), deckMat);
  deckPlate.position.set(-1.1, 1.26, 0);
  shipGroup.add(deckPlate);
  buildContainers(shipGroup);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 1.52), steelMat);
  bridge.position.set(-3.45, 1.98, 0);
  shipGroup.add(bridge);
  const bridgeVisor = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 1.38),
    new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b4d8, emissiveIntensity: 0.7, roughness: 0.2 }),
  );
  bridgeVisor.position.set(-2.96, 2.42, 0);
  shipGroup.add(bridgeVisor);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.35, 10), steelMat);
  mast.position.set(1.65, 1.92, 0);
  shipGroup.add(mast);

  // Glowing crimson/coral Bulbous Bow assembly
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xe63950,
    emissive: 0xff2a4b,
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.45,
  });
  const bulbGroup = new THREE.Group();
  const bulbNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.35, 24), bulbMat);
  bulbNeck.rotation.z = Math.PI / 2;
  bulbNeck.position.set(2.85, -1.02, 0);
  bulbGroup.add(bulbNeck);
  const bulbHead = new THREE.Mesh(new THREE.SphereGeometry(0.54, 28, 20), bulbMat);
  bulbHead.scale.set(1.38, 0.96, 0.88);
  bulbHead.position.set(3.52, -1.02, 0);
  bulbGroup.add(bulbHead);

  // Subtle highlight rings on bulb when active
  const bulbHaloMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const bulbHalo = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.78, 36), bulbHaloMat);
  bulbHalo.rotation.y = Math.PI / 2;
  bulbHalo.position.set(3.85, -1.02, 0);
  bulbGroup.add(bulbHalo);
  shipGroup.add(bulbGroup);

  // Water Cutaway Cube & Dynamic Wave Surface
  const tankW = 11.8;
  const tankD = 5.6;
  const tankH = 2.65;
  const waterGeo = new THREE.PlaneGeometry(tankW, tankD, 60, 22);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0f5c78,
    emissive: 0x062c42,
    emissiveIntensity: 0.55,
    roughness: 0.14,
    metalness: 0.38,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
  });
  const waterSurface = new THREE.Mesh(waterGeo, waterMat);
  waterSurface.position.set(0.45, 0.0, 0);
  scene.add(waterSurface);

  // Tank glass volume + blueprint frame lines
  const tankBoxGeo = new THREE.BoxGeometry(tankW, tankH, tankD);
  const tankGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0c3e5a,
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const tankGlass = new THREE.Mesh(tankBoxGeo, tankGlassMat);
  tankGlass.position.set(0.45, -tankH * 0.5, 0);
  scene.add(tankGlass);

  const tankEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(tankBoxGeo),
    new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.42 }),
  );
  tankEdges.position.copy(tankGlass.position);
  scene.add(tankEdges);

  // Friction drag dots for Scene 4
  const dragGroup = new THREE.Group();
  const dragDotGeo = new THREE.ConeGeometry(0.11, 0.42, 8);
  dragDotGeo.rotateZ(Math.PI / 2);
  const dragDotMat = new THREE.MeshStandardMaterial({
    color: 0xffb703,
    emissive: 0xffb703,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const dragArrows = [];
  for (let i = 0; i < 8; i++) {
    const a = new THREE.Mesh(dragDotGeo, dragDotMat);
    dragGroup.add(a);
    dragArrows.push(a);
  }
  dragGroup.visible = false;
  scene.add(dragGroup);

  // Bow resistance warning rings (Scene 2)
  const waveWarnMat = new THREE.MeshBasicMaterial({
    color: 0xff3b5c,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const waveWarnRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 10, 42), waveWarnMat);
  waveWarnRing.position.set(3.2, 0.35, 0);
  waveWarnRing.rotation.y = Math.PI / 2;
  scene.add(waveWarnRing);

  // 3D Wave Interference Curves (clear floating visual overlay in front of hull cutaway)
  const bowWaveTube = new DynamicWaveTube(44, 0.068, 0xffb703, 1.75, 1.0);
  const bulbWaveTube = new DynamicWaveTube(44, 0.068, 0x00e5ff, 1.75, 1.0);
  const sumWaveTube = new DynamicWaveTube(44, 0.088, 0x22e58a, 1.9, 1.0);
  scene.add(bowWaveTube.group);
  scene.add(bulbWaveTube.group);
  scene.add(sumWaveTube.group);

  // Floating water particles moving past hull
  const streamCount = 34;
  const streamGeo = new THREE.BoxGeometry(0.45, 0.032, 0.032);
  const streamMat = new THREE.MeshBasicMaterial({ color: 0x62f0ff, transparent: true, opacity: 0.45 });
  const streamLines = [];
  for (let i = 0; i < streamCount; i++) {
    const m = new THREE.Mesh(streamGeo, streamMat);
    m.userData = {
      y: -0.35 - (i % 7) * 0.30,
      z: (i % 2 === 0 ? 1 : -1) * (1.25 + (i % 5) * 0.25),
      off: i * 0.71,
    };
    scene.add(m);
    streamLines.push(m);
  }

  function deformWater(t, bowAmp, bulbAmp, bulbPhaseShift) {
    const pos = waterGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i); // relative to waterSurface x=+0.45
      const lz = pos.getZ(i);
      const wx = lx + 0.45;
      // Gentle background ocean ripple
      let h = Math.sin(wx * 0.9 + t * 2.2) * 0.045 + Math.cos(lz * 1.1 - t * 1.7) * 0.035;
      // Main bow wave crest centered around x = 2.65
      const dBow = wx - 2.65;
      const envBow = Math.exp(-0.18 * (dBow * dBow) - 0.14 * (lz * lz));
      h += bowAmp * envBow * Math.cos(dBow * 1.85 - t * 3.8);
      // Submerged bulb counter-wave starting slightly ahead at x = 3.55
      const dBulb = wx - 3.55;
      const envBulb = Math.exp(-0.18 * (dBulb * dBulb) - 0.14 * (lz * lz));
      h += bulbAmp * envBulb * Math.cos(dBulb * 1.85 - t * 3.8 + bulbPhaseShift);
      pos.setY(i, h);
    }
    pos.needsUpdate = true;
    waterGeo.computeVertexNormals();
  }

  function updateStreams(t, speed = 2.6) {
    for (const s of streamLines) {
      const raw = ((t * speed + s.userData.off) % 10.6) / 10.6;
      s.position.set(lerp(5.8, -4.8, raw), s.userData.y, s.userData.z);
    }
  }

  function render3D(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Default visibility resets
    hullNormal.visible = true;
    hullBlunt.visible = false;
    hullSharp.visible = false;
    bulbGroup.visible = true;
    bulbGroup.scale.setScalar(1.0);
    bulbMat.emissiveIntensity = 0.42;
    bulbHaloMat.opacity = 0.0;
    waveWarnMat.opacity = 0.0;
    dragGroup.visible = false;
    bowWaveTube.group.visible = false;
    bulbWaveTube.group.visible = false;
    sumWaveTube.group.visible = false;

    const pitch = Math.sin(t * 1.45) * 0.012;
    shipGroup.position.set(0.0, Math.sin(t * 1.8) * 0.04, 0.0);
    shipGroup.rotation.set(Math.sin(t * 1.1) * 0.015, 0.0, pitch);

    updateStreams(t, 2.5);

    // -----------------------------------------------------------------
    // SCENE 1 (0 - s2_start): 4 Rapid Opening Cuts!
    // -----------------------------------------------------------------
    if (t < sc.s2_start) {
      deformWater(t, 0.34, 0.28, Math.PI * 0.92);
      if (t < 0.90) {
        // Beat 1: Hero 3/4 view (captured in Frame 0 -> #loop-anchor)
        const p = norm(t, 0.0, 0.90);
        camera.position.set(lerp(12.2, 11.4, p), lerp(4.6, 4.1, p), lerp(16.8, 15.8, p));
        camTarget.set(0.35, -0.25, 0.0);
        bulbMat.emissiveIntensity = 0.65;
      } else if (t < 1.80) {
        // Beat 2: Tight macro underwater onto glowing red bulbous bow
        const p = norm(t, 0.90, 1.80);
        camera.position.set(lerp(8.2, 7.5, p), lerp(-0.85, -0.75, p), lerp(6.8, 6.2, p));
        camTarget.set(3.25, -0.95, 0.0);
        bulbMat.emissiveIntensity = 1.05;
        bulbHaloMat.opacity = 0.55;
      } else if (t < 2.70) {
        // Beat 3: Clean cross-section side waterline showing bow & submerged bulb
        const p = norm(t, 1.80, 2.70);
        camera.position.set(lerp(1.2, 1.8, p), lerp(0.15, 0.05, p), lerp(17.5, 16.5, p));
        camTarget.set(0.95, -0.40, 0.0);
        bowWaveTube.group.visible = true;
        bulbWaveTube.group.visible = true;
        bowWaveTube.update((u, out) => {
          const x = lerp(-2.4, 5.0, u);
          out.set(x, 0.48 + Math.sin(x * 1.9 - t * 4.5) * 0.28, 3.15);
        });
        bulbWaveTube.update((u, out) => {
          const x = lerp(-2.4, 5.0, u);
          out.set(x, -1.05 + Math.sin(x * 1.9 - t * 4.5 + Math.PI) * 0.24, 3.15);
        });
      } else {
        // Beat 4: Dramatic low-front lock-on with coral alert
        const p = norm(t, 2.70, sc.s2_start);
        camera.position.set(lerp(12.8, 12.0, p), lerp(0.6, 1.0, p), lerp(9.4, 10.2, p));
        camTarget.set(2.15, -0.55, 0.0);
        bulbMat.emissiveIntensity = 1.15 + Math.sin(t * 16.0) * 0.2;
        waveWarnMat.opacity = 0.62;
        waveWarnRing.position.set(3.95, -1.02, 0.0);
        waveWarnRing.scale.setScalar(0.95 + 0.14 * Math.sin(t * 12.0));
      }
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 2 (s2_start - s3_start): Blunt bow slams into water -> HUGE wave drag
    // -----------------------------------------------------------------
    else if (t < sc.s3_start) {
      hullNormal.visible = false;
      hullBlunt.visible = true;
      bulbGroup.visible = false;
      const p = norm(t, sc.s2_start, sc.s3_start);
      const waveH = lerp(0.55, 0.92, easeOutCubic(p));
      deformWater(t, waveH, 0.0, 0.0);

      waveWarnMat.opacity = 0.42 + 0.35 * Math.abs(Math.sin(t * 5.0));
      waveWarnRing.position.set(3.15, 0.72, 0.0);
      waveWarnRing.scale.setScalar(0.75 + 0.24 * ((t * 1.4) % 1.0));

      bowWaveTube.group.visible = true;
      bowWaveTube.update((u, out) => {
        const x = lerp(-2.6, 5.2, u);
        out.set(x, 0.48 + Math.sin(x * 1.85 - t * 4.2) * 0.44, 3.15);
      });

      camera.position.set(lerp(12.2, 10.8, p), lerp(3.8, 2.9, p), lerp(16.8, 15.8, p));
      camTarget.set(0.75, 0.05, 0.0);
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 3 (s3_start - s4_start): Sharp Knife Bow -> Bulb attaches with pop!
    // -----------------------------------------------------------------
    else if (t < sc.s4_start) {
      const tBulb = (mk.t_esfera ?? (sc.s3_start + 7.2)) - 0.15;
      const hasBulb = t >= tBulb;

      if (!hasBulb) {
        hullNormal.visible = false;
        hullSharp.visible = true;
        bulbGroup.visible = false;
        deformWater(t, 0.68, 0.0, 0.0);
        const p = norm(t, sc.s3_start, tBulb);
        bowWaveTube.group.visible = true;
        bowWaveTube.update((u, out) => {
          const x = lerp(-2.6, 5.2, u);
          out.set(x, 0.42 + Math.sin(x * 1.9 - t * 4.4) * 0.36, 3.15);
        });
        camera.position.set(lerp(12.6, 11.4, p), lerp(4.1, 2.5, p), lerp(14.8, 16.0, p));
        camTarget.set(0.85, -0.05, 0.0);
      } else {
        hullNormal.visible = true;
        bulbGroup.visible = true;
        const pop = easeOutBack(norm(t, tBulb, tBulb + 0.55));
        bulbGroup.scale.setScalar(clamp(pop, 0.05, 1.15));
        bulbMat.emissiveIntensity = 1.15;
        bulbHaloMat.opacity = 0.65;
        deformWater(t, 0.56, 0.25 * clamp(pop, 0, 1), Math.PI * 0.85);
        const p = norm(t, tBulb, sc.s4_start);
        camera.position.set(lerp(10.6, 9.4, p), lerp(1.2, 0.1, p), lerp(16.6, 14.8, p));
        camTarget.set(1.5, -0.55, 0.0);
      }
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 4 (s4_start - s5_start): Friction arrows + zoom ahead of bow!
    // -----------------------------------------------------------------
    else if (t < sc.s5_start) {
      const p = norm(t, sc.s4_start, sc.s5_start);
      const tMira = mk.t_mira ?? (sc.s4_start + 8.0);
      const isMira = t >= tMira - 0.2;

      deformWater(t, 0.52, 0.44, Math.PI * 0.92);
      dragGroup.visible = !isMira;
      dragArrows.forEach((a, i) => {
        const ang = (i / dragArrows.length) * Math.PI * 2;
        const cyc = ((t * 1.4 + i * 0.19) % 1.0);
        a.position.set(
          lerp(4.2, 2.35, cyc),
          -1.02 + Math.sin(ang) * 0.66,
          Math.cos(ang) * 0.64,
        );
      });

      bulbMat.emissiveIntensity = isMira ? 1.25 : 0.72;
      bulbHaloMat.opacity = isMira ? 0.75 : 0.25;
      bulbWaveTube.group.visible = true;
      bulbWaveTube.update((u, out) => {
        const x = lerp(-2.4, 5.2, u);
        out.set(x, -0.95 + Math.sin(x * 1.9 - t * 4.4 + Math.PI) * 0.28, 3.15);
      });

      if (!isMira) {
        camera.position.set(lerp(8.2, 6.4, p), lerp(0.15, 0.85, p), lerp(16.2, 16.8, p));
        camTarget.set(1.1, -0.55, 0.0);
      } else {
        const pm = norm(t, tMira - 0.2, sc.s5_start);
        camera.position.set(lerp(7.2, 6.2, pm), lerp(1.2, 0.95, pm), lerp(16.2, 17.6, pm));
        camTarget.set(1.6, -0.25, 0.0);
      }
      camera.lookAt(camTarget);
    }
    // -----------------------------------------------------------------
    // SCENE 5 (s5_start - end): Destructive Interference Payoff + Calm Ocean!
    // -----------------------------------------------------------------
    else {
      const p = norm(t, sc.s5_start, sc.cta_start);
      const tInt = (mk.t_interferencia ?? (sc.s5_start + 3.2)) - 0.35;
      const cancelP = easeInOutCubic(norm(t, tInt, tInt + 1.8));

      // Actual 3D water surface visibly cancels down to near-flat!
      deformWater(t, 0.62 * (1 - 0.85 * cancelP), 0.58 * (1 - 0.85 * cancelP), Math.PI);

      bowWaveTube.group.visible = true;
      bulbWaveTube.group.visible = true;
      sumWaveTube.group.visible = cancelP > 0.05;

      const phase = t * 4.0;
      const showBowY = 3.25;
      const showBulbY = 1.95;

      // Render cleanly opaque stacked waves (zero alpha joint overlap artifacts!)
      bowWaveTube.group.children.forEach((c) => {
        if (c.material) c.material.opacity = 1.0;
      });
      bulbWaveTube.group.children.forEach((c) => {
        if (c.material) c.material.opacity = 1.0;
      });

      bowWaveTube.update((u, out) => {
        const x = lerp(-3.0, 4.6, u);
        out.set(x, showBowY + Math.sin(x * 1.75 - phase) * 0.40, 2.8);
      });
      bulbWaveTube.update((u, out) => {
        const x = lerp(-3.0, 4.6, u);
        out.set(x, showBulbY + Math.sin(x * 1.75 - phase + Math.PI) * 0.40, 2.8);
      });
      sumWaveTube.update((u, out) => {
        const x = lerp(-3.0, 4.6, u);
        const resid = Math.sin(x * 1.75 - phase) * 0.40 * (1 - 0.94 * cancelP);
        out.set(x, 0.08 + resid, 3.35);
      });

      bulbMat.emissiveIntensity = 0.95;
      bulbHaloMat.opacity = 0.45 + 0.25 * Math.sin(t * 4.0);

      // Gentle pull-back for final CTA clarity
      camera.position.set(lerp(3.2, 6.2, easeInOutCubic(p)), lerp(2.1, 2.85, easeInOutCubic(p)), lerp(19.2, 18.2, easeInOutCubic(p)));
      camTarget.set(0.45, 0.25, 0.0);
      camera.lookAt(camTarget);
    }

    renderer.render(scene, camera);
  }

  return { render3D };
}
