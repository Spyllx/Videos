import * as THREE from "/vendor/three.module.min.js";
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, norm } from "./scenes/utils.js";

function makeRoundedRect(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function makeFlatBlade(width, length, thickness, mat) {
  const s = makeRoundedRect(length, width, 0.04);
  const hole = new THREE.Path();
  hole.absarc(length * 0.25, 0, width * 0.16, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  // Blade extends along +X, width along Y, thickness along Z
  return new THREE.Mesh(geo, mat);
}

class PulseArcTube {
  constructor(count, radius, color, emissiveIntensity = 1.8) {
    this.group = new THREE.Group();
    this.count = count;
    this.mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity,
      roughness: 0.2,
      metalness: 0.1,
    });
    const cylGeo = new THREE.CylinderGeometry(radius, radius, 1.0, 8, 1);
    const sphGeo = new THREE.SphereGeometry(radius, 8, 6);
    this.segs = [];
    this.joints = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(cylGeo, this.mat);
      this.group.add(m);
      this.segs.push(m);
    }
    for (let i = 0; i <= count; i++) {
      const j = new THREE.Mesh(sphGeo, this.mat);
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
      this.segs[i].position.copy(this._mid);
      this.segs[i].scale.set(1, len, 1);
      this.segs[i].quaternion.setFromUnitVectors(this._up, this._dir.normalize());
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
  renderer.toneMappingExposure = 1.38;
  renderer.setClearColor(0x070b14, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b14, 0.022);

  const camera = new THREE.PerspectiveCamera(38, 1080 / 1920, 0.1, 100);
  camera.position.set(1.2, 1.4, 11.4);
  camera.lookAt(0, -0.1, 0);

  // Studio 4-point lighting
  const hemi = new THREE.HemisphereLight(0xb2e1ff, 0x162236, 1.45);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xf8fbff, 2.5);
  keyLight.position.set(5.5, 8.0, 9.0);
  scene.add(keyLight);
  const frontFill = new THREE.DirectionalLight(0xdbeafe, 1.55);
  frontFill.position.set(0.0, 2.2, 12.0);
  scene.add(frontFill);
  const rimCyan = new THREE.DirectionalLight(0x00e5ff, 2.1);
  rimCyan.position.set(-7.5, 4.5, -4.0);
  scene.add(rimCyan);
  const rimCoral = new THREE.DirectionalLight(0xff3b5c, 1.05);
  rimCoral.position.set(5.5, -3.5, -5.5);
  scene.add(rimCoral);

  // Blueprint studio floor grid
  const floorGroup = new THREE.Group();
  const grid = new THREE.GridHelper(30, 30, 0x00e5ff, 0x132840);
  grid.position.y = -2.15;
  grid.material.opacity = 0.28;
  grid.material.transparent = true;
  floorGroup.add(grid);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(2.8, 2.86, 64),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.24 }),
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = -2.14;
  floorGroup.add(floorRing);
  scene.add(floorGroup);

  // Materials
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x263449, metalness: 0.16, roughness: 0.56 });
  const rubberDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b2638, metalness: 0.14, roughness: 0.62 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6be68, metalness: 0.90, roughness: 0.20 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97b43, metalness: 0.88, roughness: 0.24 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xb6c8dc, metalness: 0.84, roughness: 0.24 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x5c728e, metalness: 0.72, roughness: 0.30 });
  const socketGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.24,
    roughness: 0.10,
    metalness: 0.12,
    depthWrite: false,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.9, roughness: 0.2 });
  const coralGlowMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xff3b5c, emissiveIntensity: 2.0, roughness: 0.2 });
  const amberGlowMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xffb703, emissiveIntensity: 1.6, roughness: 0.22 });
  const emeraldGlowMat = new THREE.MeshStandardMaterial({ color: 0x22e58a, emissive: 0x22e58a, emissiveIntensity: 1.85, roughness: 0.2 });

  // =========================================================================
  // GROUP A: NEMA 5-15P PLUG + TRANSLUCENT CUTAWAY WALL SOCKET
  // =========================================================================
  const rigAB = new THREE.Group();
  scene.add(rigAB);

  // Plug group (points toward +X)
  const plugGroup = new THREE.Group();
  rigAB.add(plugGroup);

  const plugBodyShape = makeRoundedRect(1.75, 1.38, 0.22);
  const plugBodyGeo = new THREE.ExtrudeGeometry(plugBodyShape, {
    depth: 1.06,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 3,
    curveSegments: 10,
  });
  plugBodyGeo.center();
  const plugBody = new THREE.Mesh(plugBodyGeo, rubberMat);
  plugBody.position.set(-0.92, 0.0, 0.0);
  plugGroup.add(plugBody);

  // Grip ribs on plug body
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.12, 1.24), rubberDarkMat);
    rib.position.set(-1.35 + i * 0.16, 0.0, 0.0);
    plugGroup.add(rib);
  }

  // Ground chin protrusion underneath body
  const groundChin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.65, 20), rubberMat);
  groundChin.rotation.z = Math.PI / 2;
  groundChin.position.set(-0.34, -0.50, 0.0);
  plugGroup.add(groundChin);

  // Strain relief + curved black cord
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.24 - i * 0.015, 0.24 - i * 0.015, 0.09, 18), rubberDarkMat);
    ring.rotation.z = Math.PI / 2;
    ring.position.set(-1.90 - i * 0.14, 0.0, 0.0);
    plugGroup.add(ring);
  }
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.55, 0.0, 0.0),
    new THREE.Vector3(-3.4, -0.15, -0.1),
    new THREE.Vector3(-4.2, -0.75, 0.15),
    new THREE.Vector3(-5.0, -1.35, 0.0),
  ]);
  const cordMesh = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 28, 0.17, 12, false), rubberDarkMat);
  plugGroup.add(cordMesh);

  // Prongs extending along +X from x = 0.0
  // Hot blade (narrower, z = +0.40) and Neutral blade (wider, z = -0.40)
  const bladeHot = makeFlatBlade(0.36, 1.36, 0.085, brassMat);
  bladeHot.position.set(0.68, 0.22, 0.38);
  plugGroup.add(bladeHot);

  const bladeNeutral = makeFlatBlade(0.46, 1.36, 0.085, brassMat);
  bladeNeutral.position.set(0.68, 0.22, -0.38);
  plugGroup.add(bladeNeutral);

  // Cylindrical Ground Pin (animatable length offset for Equal vs Longer!)
  const groundPinGroup = new THREE.Group();
  groundPinGroup.position.set(0.0, -0.50, 0.0);
  const gPinCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 1.36, 22), brassMat);
  gPinCyl.rotation.z = Math.PI / 2;
  gPinCyl.position.x = 0.68;
  groundPinGroup.add(gPinCyl);
  const gPinTip = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), brassMat);
  gPinTip.position.x = 1.36;
  groundPinGroup.add(gPinTip);
  const gPinRingGlow = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.024, 10, 28), emeraldGlowMat);
  gPinRingGlow.rotation.y = Math.PI / 2;
  gPinRingGlow.position.x = 1.36;
  gPinRingGlow.visible = false;
  groundPinGroup.add(gPinRingGlow);
  plugGroup.add(groundPinGroup);

  // Precision 3D Caliper on rigAB (visible in Macro Beat 2 & Scene 5 Payoff!)
  const caliperGroup = new THREE.Group();
  const calHotLine = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.48, 0.032), amberGlowMat);
  calHotLine.position.set(1.36, -0.14, 0.62);
  caliperGroup.add(calHotLine);
  const calGroundLine = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.48, 0.036), cyanGlowMat);
  calGroundLine.position.set(1.80, -0.14, 0.62);
  caliperGroup.add(calGroundLine);
  const calBar = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.055, 0.055), emeraldGlowMat);
  calBar.position.set(1.58, -0.86, 0.62);
  caliperGroup.add(calBar);
  const calTick = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.04), cyanGlowMat);
  calTick.position.set(1.58, 0.58, 0.62);
  caliperGroup.add(calTick);
  caliperGroup.visible = false;
  plugGroup.add(caliperGroup);

  // Alert rings around longer pin (Beat 4)
  const alertGroup = new THREE.Group();
  alertGroup.position.set(1.58, -0.50, 0.0);
  alertGroup.rotation.y = Math.PI / 2;
  const alertRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 10, 42), coralGlowMat);
  const alertRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.022, 10, 42), amberGlowMat);
  alertGroup.add(alertRing1, alertRing2);
  alertGroup.visible = false;
  plugGroup.add(alertGroup);

  // Translucent Cutaway Wall Socket (centered at x = +2.35)
  const socketGroup = new THREE.Group();
  socketGroup.position.set(2.35, -0.05, 0.0);
  rigAB.add(socketGroup);

  const socketShape = makeRoundedRect(1.70, 2.55, 0.24);
  const socketGeo = new THREE.ExtrudeGeometry(socketShape, {
    depth: 1.85,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 10,
  });
  socketGeo.center();
  const socketShell = new THREE.Mesh(socketGeo, socketGlassMat);
  socketShell.rotation.y = Math.PI / 2;
  socketGroup.add(socketShell);

  // Metal mounting ears
  [-1.32, 1.32].forEach((ey) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 1.25), steelMat);
    ear.position.set(-0.82, ey, 0.0);
    socketGroup.add(ear);
  });

  // Internal brass contact clips (front opening faces -X at x = -0.82 relative to socketGroup)
  const clipHot = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.44, 0.14), copperMat);
  clipHot.position.set(-0.10, 0.27, 0.38);
  socketGroup.add(clipHot);
  const clipHotGlow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.50, 0.20), coralGlowMat);
  clipHotGlow.position.set(-0.62, 0.27, 0.38);
  clipHotGlow.visible = false;
  socketGroup.add(clipHotGlow);

  const clipNeutral = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.50, 0.14), steelMat);
  clipNeutral.position.set(-0.10, 0.27, -0.38);
  socketGroup.add(clipNeutral);

  const clipGround = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.36, 0.34), brassMat);
  clipGround.position.set(-0.08, -0.45, 0.0);
  socketGroup.add(clipGround);
  const clipGroundGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.40), emeraldGlowMat);
  clipGroundGlow.position.set(-0.64, -0.45, 0.0);
  clipGroundGlow.visible = false;
  socketGroup.add(clipGroundGlow);

  // Ground wire descending to floor copper rod
  const gWire = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.65, 12), emeraldGlowMat);
  gWire.position.set(0.35, -1.28, 0.0);
  socketGroup.add(gWire);

  // Contact indicator sparks / pulses inside socket
  const hotSparkBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), coralGlowMat);
  hotSparkBall.position.set(-0.66, 0.27, 0.38);
  hotSparkBall.visible = false;
  socketGroup.add(hotSparkBall);

  const groundOkBall = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), emeraldGlowMat);
  groundOkBall.position.set(-0.66, -0.45, 0.0);
  groundOkBall.visible = false;
  socketGroup.add(groundOkBall);

  // Dynamic emerald grounding current arc (used in Scene 5 payoff!)
  const payoffFlowArc = new PulseArcTube(22, 0.05, 0x22e58a, 2.0);
  payoffFlowArc.group.visible = false;
  rigAB.add(payoffFlowArc.group);

  // =========================================================================
  // GROUP C: APPLIANCE CHASSIS + FAULT WIRE + GROUND ROD + BREAKER (Scenes 2 & 3)
  // =========================================================================
  const rigAppliance = new THREE.Group();
  rigAppliance.visible = false;
  scene.add(rigAppliance);

  // Metallic appliance enclosure (open front cutaway box)
  const appGroup = new THREE.Group();
  appGroup.position.set(-0.35, 0.42, 0.0);
  rigAppliance.add(appGroup);

  const cW = 2.4;
  const cH = 1.95;
  const cD = 1.65;
  const chassisMatDyn = chassisMat.clone();

  const cBack = new THREE.Mesh(new THREE.BoxGeometry(cW, cH, 0.12), chassisMatDyn);
  cBack.position.z = -cD / 2;
  appGroup.add(cBack);
  const cTop = new THREE.Mesh(new THREE.BoxGeometry(cW, 0.12, cD), chassisMatDyn);
  cTop.position.y = cH / 2;
  appGroup.add(cTop);
  const cBot = new THREE.Mesh(new THREE.BoxGeometry(cW, 0.12, cD), chassisMatDyn);
  cBot.position.y = -cH / 2;
  appGroup.add(cBot);
  const cLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, cH, cD), chassisMatDyn);
  cLeft.position.x = -cW / 2;
  appGroup.add(cLeft);
  const cRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, cH, cD), chassisMatDyn);
  cRight.position.x = cW / 2;
  appGroup.add(cRight);

  // Inner motor coil core
  const motorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.90, 24), copperMat);
  motorCore.rotation.z = Math.PI / 2;
  motorCore.position.set(0.0, -0.05, -0.10);
  appGroup.add(motorCore);

  // Animated loose internal live wire swinging up to touch top chassis!
  const faultWire = new PulseArcTube(20, 0.052, 0xff3b5c, 2.0);
  appGroup.add(faultWire.group);

  // Stylized warning hand sphere approaching from right
  const handGroup = new THREE.Group();
  handGroup.position.set(2.05, 0.65, 0.25);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), steelMat);
  handGroup.add(palm);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.35, 16), rubberMat);
  arm.rotation.z = -Math.PI / 2.2;
  arm.position.set(0.72, -0.12, 0.0);
  handGroup.add(arm);
  rigAppliance.add(handGroup);

  // Shock arc between chassis and hand (Scene 2)
  const shockArc = new PulseArcTube(16, 0.045, 0xff3b5c, 2.3);
  rigAppliance.add(shockArc.group);

  // Buried Copper Grounding Rod below blueprint grid floor (Scene 3)
  const earthGroup = new THREE.Group();
  const earthWire = new PulseArcTube(18, 0.055, 0x22e58a, 1.9);
  earthGroup.add(earthWire.group);
  const soilSlab = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.65, 0.14, 32),
    new THREE.MeshStandardMaterial({ color: 0x0d2830, metalness: 0.2, roughness: 0.7, transparent: true, opacity: 0.65 }),
  );
  soilSlab.position.set(-0.35, -2.14, 0.0);
  earthGroup.add(soilSlab);
  const copperRod = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.06, 1.75, 18), copperMat);
  copperRod.position.set(-0.35, -2.85, 0.0);
  earthGroup.add(copperRod);
  const groundRings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.45 + i * 0.25, 0.025, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x22e58a, transparent: true, opacity: 0.65 }),
    );
    r.rotation.x = Math.PI / 2;
    r.position.set(-0.35, -2.12, 0.0);
    earthGroup.add(r);
    groundRings.push(r);
  }
  rigAppliance.add(earthGroup);

  // 3D Circuit Breaker box & tripping lever (upper right in Scene 3!)
  const breakerGroup = new THREE.Group();
  breakerGroup.position.set(1.48, 1.22, -0.35);
  const bBox = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.56), rubberDarkMat);
  breakerGroup.add(bBox);
  const bLed = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), emeraldGlowMat.clone());
  bLed.position.set(0.0, 0.44, 0.30);
  breakerGroup.add(bLed);
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.0, -0.05, 0.28);
  const leverBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 0.28), amberGlowMat.clone());
  leverBar.position.y = 0.22;
  leverPivot.add(leverBar);
  breakerGroup.add(leverPivot);
  rigAppliance.add(breakerGroup);

  const camTarget = new THREE.Vector3();

  function setGroundExtension(ext) {
    // ext = 0.0 -> equal length (1.36); ext = 1.0 -> +0.44 longer (1.80)
    const extra = 0.44 * ext;
    gPinCyl.scale.set(1, (1.36 + extra) / 1.36, 1);
    gPinCyl.position.x = (1.36 + extra) * 0.5;
    gPinTip.position.x = 1.36 + extra;
    gPinRingGlow.position.x = 1.36 + extra;
  }

  function render3D(t, timeline) {
    const sc = timeline.scenes;
    const mk = timeline.markers;

    // Reset defaults
    rigAB.visible = true;
    socketGroup.visible = true;
    rigAppliance.visible = false;
    plugGroup.position.set(-0.78, 0.0, 0.0);
    plugGroup.rotation.set(0, 0, 0);
    setGroundExtension(1.0);
    caliperGroup.visible = false;
    alertGroup.visible = false;
    gPinRingGlow.visible = false;
    clipHotGlow.visible = false;
    clipGroundGlow.visible = false;
    hotSparkBall.visible = false;
    groundOkBall.visible = false;
    payoffFlowArc.group.visible = false;
    chassisMatDyn.emissive.setHex(0x000000);
    chassisMatDyn.emissiveIntensity = 0.0;

    // ---------------------------------------------------------------------
    // BEAT 1 (0.00 - 0.90 s): Hero 3/4 Plug & Cutaway Socket (Frame 0 Anchor!)
    // ---------------------------------------------------------------------
    if (t < 0.90) {
      const p = easeOutCubic(norm(t, 0.0, 0.90));
      plugGroup.position.set(lerp(-0.92, -0.58, p), Math.sin(t * 2.0) * 0.03, 0.0);
      camera.position.set(lerp(0.85, 0.65, p), lerp(1.95, 1.55, p), lerp(16.8, 15.6, p));
      camTarget.set(0.15, -0.05, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // BEAT 2 (0.90 - 1.80 s): Extreme 3D Macro of Prongs + Caliper (+3.4 mm)
    // ---------------------------------------------------------------------
    else if (t < 1.80) {
      socketGroup.visible = false;
      caliperGroup.visible = true;
      gPinRingGlow.visible = true;
      const p = easeOutCubic(norm(t, 0.90, 1.80));
      const snap = easeOutBack(norm(t, 0.92, 1.32));
      caliperGroup.scale.setScalar(lerp(1.32, 1.0, snap));
      plugGroup.position.set(-0.95, 0.0, 0.0);
      plugGroup.rotation.y = lerp(-0.14, 0.04, p);
      camera.position.set(0.45, 0.15, lerp(8.6, 7.6, p));
      camTarget.set(0.28, -0.08, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // BEAT 3 (1.80 - 2.70 s): Side X-Ray Cutaway inside Translucent Socket
    // ---------------------------------------------------------------------
    else if (t < 2.70) {
      socketGroup.visible = true;
      clipGroundGlow.visible = true;
      groundOkBall.visible = true;
      const p = easeOutCubic(norm(t, 1.80, 2.70));
      plugGroup.position.set(lerp(-0.45, -0.08, p), 0.0, 0.0);
      camera.position.set(0.95, 0.55, lerp(11.6, 10.6, p));
      camTarget.set(1.15, -0.10, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // BEAT 4 (2.70 - 3.65 s): High-Alert Low-Angle Lock-On Slam
    // ---------------------------------------------------------------------
    else if (t < sc.s2_start) {
      socketGroup.visible = true;
      alertGroup.visible = true;
      const p = easeOutCubic(norm(t, 2.70, sc.s2_start));
      alertRing1.scale.setScalar(1.0 + 0.12 * Math.sin((t - 2.70) * 18.0));
      alertRing2.scale.setScalar(1.0 + 0.14 * Math.cos((t - 2.70) * 15.0));
      plugGroup.position.set(-0.62, 0.0, 0.0);
      camera.position.set(lerp(0.1, 0.55, p), lerp(-0.95, -0.25, p), lerp(14.2, 13.0, p));
      camTarget.set(0.45, -0.12, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // SCENE 2 (cue_02): 2-Prong Danger! Fault Wire touches Metal Chassis
    // ---------------------------------------------------------------------
    else if (t < sc.s3_start) {
      rigAB.visible = false;
      rigAppliance.visible = true;
      earthGroup.visible = false;
      breakerGroup.visible = false;
      handGroup.visible = true;

      const faultP = easeOutCubic(norm(t, mk.t_cable_suelto - 0.35, mk.t_cable_suelto + 0.35));
      const tipY = lerp(0.18, 0.90, faultP);
      const tipX = lerp(0.15, 0.52, faultP);
      faultWire.update((u, out) => {
        out.set(
          lerp(-0.40, tipX, u),
          lerp(-0.05, tipY, u) + Math.sin(u * Math.PI) * 0.22,
          0.35 + Math.sin(u * Math.PI * 2 + t * 8.0) * 0.05 * faultP,
        );
      });

      const isLive = faultP > 0.72;
      if (isLive) {
        const pulse = 0.50 + 0.50 * Math.abs(Math.sin(t * 14.0));
        chassisMatDyn.emissive.setHex(0xff3b5c);
        chassisMatDyn.emissiveIntensity = pulse * 0.48;
      }

      const handP = easeInOutCubic(norm(t, mk.t_cable_suelto, mk.t_mano + 0.5));
      handGroup.position.set(lerp(2.55, 1.32, handP), lerp(0.75, 0.42, handP), 0.25);

      shockArc.group.visible = isLive && handP > 0.45;
      if (shockArc.group.visible) {
        shockArc.update((u, out) => {
          out.set(
            lerp(0.86, handGroup.position.x - 0.28, u),
            lerp(0.42, handGroup.position.y, u) + Math.sin(u * 16.0 + t * 30.0) * 0.14 * Math.sin(u * Math.PI),
            0.25 + Math.cos(u * 12.0 + t * 26.0) * 0.08 * Math.sin(u * Math.PI),
          );
        });
      }

      const p = norm(t, sc.s2_start, sc.s3_start);
      camera.position.set(lerp(1.2, -0.3, p), lerp(1.75, 1.25, p), lerp(16.6, 15.6, p));
      camTarget.set(0.55, 0.25, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // SCENE 3 (cue_03): Ground Rod + Breaker Trip -> "HASTA QUE queda a medias"
    // ---------------------------------------------------------------------
    else if (t < sc.s4_start) {
      const toHalfPlug = t >= mk.t_medias - 0.45;
      if (!toHalfPlug) {
        rigAB.visible = false;
        rigAppliance.visible = true;
        earthGroup.visible = true;
        breakerGroup.visible = true;
        handGroup.visible = false;
        shockArc.group.visible = false;

        faultWire.update((u, out) => {
          out.set(lerp(-0.40, 0.52, u), lerp(-0.05, 0.90, u) + Math.sin(u * Math.PI) * 0.16, 0.35);
        });
        earthWire.update((u, out) => {
          out.set(
            -0.35 + Math.sin(u * Math.PI * 3 - t * 14.0) * 0.04,
            lerp(-0.56, -2.75, u),
            0.0,
          );
        });
        groundRings.forEach((r, i) => {
          const cyc = (t * 1.4 + i * 0.33) % 1.0;
          r.scale.setScalar(0.6 + cyc * 1.8);
          r.material.opacity = (1.0 - cyc) * 0.80;
        });

        const tripP = easeOutBack(norm(t, mk.t_interruptor - 0.15, mk.t_interruptor + 0.35));
        leverPivot.rotation.x = lerp(-0.45, 0.82, tripP);
        if (tripP > 0.5) {
          bLed.material.color.setHex(0xff3b5c);
          bLed.material.emissive.setHex(0xff3b5c);
          leverBar.material.color.setHex(0xff3b5c);
          leverBar.material.emissive.setHex(0xff3b5c);
        } else {
          bLed.material.color.setHex(0x22e58a);
          bLed.material.emissive.setHex(0x22e58a);
          leverBar.material.color.setHex(0xffb703);
          leverBar.material.emissive.setHex(0xffb703);
        }

        const p = norm(t, sc.s3_start, mk.t_medias - 0.45);
        camera.position.set(lerp(-0.8, 1.15, p), lerp(1.15, 0.55, p), lerp(16.2, 15.6, p));
        camTarget.set(0.20, -0.35, 0.0);
        camera.lookAt(camTarget);
      } else {
        rigAB.visible = true;
        socketGroup.visible = true;
        setGroundExtension(0.0);
        plugGroup.position.set(-0.22, 0.0, 0.0);
        plugGroup.rotation.z = 0.09;
        clipHotGlow.visible = true;
        hotSparkBall.visible = true;
        camera.position.set(0.95, 0.4, 12.2);
        camTarget.set(1.05, -0.08, 0.0);
        camera.lookAt(camTarget);
      }
    }
    // ---------------------------------------------------------------------
    // SCENE 4 (cue_04): Equal-Length Failure (tilted insertion -> live FIRST!)
    // ---------------------------------------------------------------------
    else if (t < sc.s5_start) {
      socketGroup.visible = true;
      setGroundExtension(0.0);
      const p = norm(t, sc.s4_start, sc.s5_start);
      const tilt = Math.sin(t * 2.4) * 0.04 + 0.14;
      plugGroup.position.set(lerp(-0.28, -0.10, easeInOutCubic(Math.min(1, p * 1.4))), 0.04, 0.0);
      plugGroup.rotation.z = tilt;

      clipHotGlow.visible = true;
      hotSparkBall.visible = true;
      hotSparkBall.scale.setScalar(0.85 + 0.45 * Math.abs(Math.sin(t * 22.0)));
      clipGroundGlow.visible = false;
      groundOkBall.visible = false;

      camera.position.set(lerp(1.2, 0.65, p), lerp(0.8, 0.35, p), lerp(12.4, 11.4, p));
      camTarget.set(0.85, -0.06, 0.0);
      camera.lookAt(camTarget);
    }
    // ---------------------------------------------------------------------
    // SCENE 5 (cue_05 + cue_06): PAYOFF >= 75%! +3.4 mm First-Make, Last-Break!
    // ---------------------------------------------------------------------
    else {
      socketGroup.visible = true;
      const pGrow = easeOutBack(norm(t, sc.s5_start + 0.15, mk.t_tres_mm + 0.65));
      setGroundExtension(clamp(pGrow, 0.0, 1.0));
      caliperGroup.visible = t < mk.t_primero - 0.15;
      gPinRingGlow.visible = true;

      const cycleT = norm(t, mk.t_primero - 0.6, sc.cta_start);
      let plugX = -0.35;
      if (t < mk.t_primero - 0.6) {
        plugX = -0.68;
      } else if (cycleT < 0.55) {
        plugX = lerp(-0.56, 0.42, easeInOutCubic(cycleT / 0.55));
      } else {
        plugX = lerp(0.42, -0.22, easeInOutCubic((cycleT - 0.55) / 0.45));
      }
      plugGroup.position.set(plugX, 0.0, 0.0);
      plugGroup.rotation.z = 0.0;

      const groundConnected = plugX + 1.80 * (0.76 + 0.24 * clamp(pGrow, 0, 1)) >= 1.71;
      const hotConnected = plugX + 1.36 >= 1.73;

      clipGroundGlow.visible = groundConnected;
      groundOkBall.visible = groundConnected;
      clipHotGlow.visible = hotConnected;

      if (groundConnected && t >= mk.t_primero - 0.4) {
        payoffFlowArc.group.visible = true;
        payoffFlowArc.update((u, out) => {
          out.set(
            lerp(plugX + 0.05, 2.70, u),
            lerp(-0.50, u > 0.72 ? -1.95 : -0.50, Math.pow(Math.max(0, u - 0.55) / 0.45, 1.5)) +
              Math.sin(u * 14.0 - t * 14.0) * 0.025,
            0.0,
          );
        });
      }

      const p = norm(t, sc.s5_start, sc.cta_start);
      camera.position.set(lerp(0.85, 0.55, p), lerp(0.65, 1.15, p), lerp(11.6, 13.8, p));
      camTarget.set(lerp(0.85, 0.35, p), -0.10, 0.0);
      camera.lookAt(camTarget);
    }

    renderer.render(scene, camera);
  }

  return { render3D };
}
