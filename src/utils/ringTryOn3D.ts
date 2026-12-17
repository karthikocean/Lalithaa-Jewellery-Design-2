import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Category, NormalizedLandmark } from '@mediapipe/tasks-vision';
import {
  createEnhancedTexturedJewelMaterial,
  createJewelleryMaterialSet,
  type JewelleryMaterialSet,
} from './jewelleryMaterials';

export type RingFingerId = 'ring' | 'middle' | 'index' | 'pinky';

export type HandFacingSide = 'back' | 'palm' | 'side';

export interface FingerLandmarkIndices {
  mcp: number;
  pip: number;
  dip: number;
  tip: number;
  adjacentPairs: [number, number][];
}

export const FINGER_INDEX_MAP: Record<RingFingerId, FingerLandmarkIndices> = {
  ring: {
    mcp: 13,
    pip: 14,
    dip: 15,
    tip: 16,
    adjacentPairs: [
      [9, 10],
      [17, 18],
    ],
  },
  middle: {
    mcp: 9,
    pip: 10,
    dip: 11,
    tip: 12,
    adjacentPairs: [
      [5, 6],
      [13, 14],
    ],
  },
  index: {
    mcp: 5,
    pip: 6,
    dip: 7,
    tip: 8,
    adjacentPairs: [[9, 10]],
  },
  pinky: {
    mcp: 17,
    pip: 18,
    dip: 19,
    tip: 20,
    adjacentPairs: [[13, 14]],
  },
};

export interface RingPose3D {
  visible: boolean;
  reason: 'ok' | 'no-hand' | 'finger-out-of-frame' | 'finger-occluded' | 'low-confidence';
  facingSide: HandFacingSide;
  isFolded: boolean;
  bendPipRad: number;
  fingerRadiusM: number;
  /** Center of ring in 2D pixel space */
  centerX: number;
  centerY: number;
  /** Finger inner radius in 2D pixels */
  fingerRadiusPx: number;
  /** Ring orientation in Three.js camera-aligned space */
  quaternion: THREE.Quaternion;
  /** Middle phalanx start & end in 2D pixel + Z offset relative to ring center (meters) */
  middlePhalanx: {
    startPx: { x: number; y: number };
    endPx: { x: number; y: number };
    midZRelM: number;
  };
  pixelsPerMeter: number;
}

export interface SmoothedRingPose {
  centerX: number;
  centerY: number;
  fingerRadiusPx: number;
  quaternion: THREE.Quaternion;
}

const PALM_RIGID_PAIRS: [number, number][] = [
  [0, 9],
  [0, 5],
  [0, 17],
  [5, 17],
  [9, 13],
  [13, 17],
];

const FINGER_CURL_CHAINS: [number, number, number][] = [
  [5, 6, 7],
  [9, 10, 11],
  [13, 14, 15],
  [17, 18, 19],
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function inFrame(l: NormalizedLandmark, margin = 0.015): boolean {
  return l.x >= margin && l.x <= 1 - margin && l.y >= margin && l.y <= 1 - margin;
}

function toThreeWorldVec(w: NormalizedLandmark, mirrored: boolean): THREE.Vector3 {
  // MediaPipe worldLandmarks: +x right, +y down, +z into screen (away from camera).
  // Three.js camera space: +x right, +y up, +z toward camera.
  return new THREE.Vector3(mirrored ? -w.x : w.x, -w.y, -w.z);
}

/**
 * Analyzes MediaPipe 2D + 3D landmarks and handedness to produce an anatomically accurate
 * 3D ring pose with visibility gating, palm/dorsal side detection, and folded-finger handling.
 */
export function analyzeRingFingerPose(params: {
  landmarks: NormalizedLandmark[] | null | undefined;
  worldLandmarks: NormalizedLandmark[] | null | undefined;
  handedness: Category[] | null | undefined;
  frameWidth: number;
  frameHeight: number;
  mirrored: boolean;
  fingerId: RingFingerId;
}): RingPose3D {
  const {
    landmarks,
    worldLandmarks,
    handedness,
    frameWidth: W,
    frameHeight: H,
    mirrored,
    fingerId,
  } = params;

  const hiddenBase = (
    reason: RingPose3D['reason']
  ): RingPose3D => ({
    visible: false,
    reason,
    facingSide: 'back',
    isFolded: false,
    bendPipRad: 0,
    fingerRadiusM: 0.0085,
    centerX: W * 0.5,
    centerY: H * 0.5,
    fingerRadiusPx: 24,
    quaternion: new THREE.Quaternion(),
    middlePhalanx: {
      startPx: { x: 0, y: 0 },
      endPx: { x: 0, y: 0 },
      midZRelM: 0,
    },
    pixelsPerMeter: 1000,
  });

  if (!landmarks || landmarks.length < 21 || !worldLandmarks || worldLandmarks.length < 21) {
    return hiddenBase('no-hand');
  }

  const handCat = handedness?.[0];
  const handScore = handCat?.score ?? 0;
  if (handScore < 0.52) {
    return hiddenBase('low-confidence');
  }

  const indices = FINGER_INDEX_MAP[fingerId];
  const lMcp = landmarks[indices.mcp];
  const lPip = landmarks[indices.pip];
  const lDip = landmarks[indices.dip];
  const lWrist = landmarks[0];

  // Ensure the target finger knuckle & PIP joint are genuinely inside the camera frame
  if (!inFrame(lMcp, 0.012) || !inFrame(lPip, 0.012) || !inFrame(lWrist, -0.05)) {
    return hiddenBase('finger-out-of-frame');
  }

  const pt = (idx: number) => {
    const l = landmarks[idx];
    return {
      x: (mirrored ? 1 - l.x : l.x) * W,
      y: l.y * H,
    };
  };

  const pWrist = pt(0);
  const pMidMcp = pt(9);
  const palmPx = Math.hypot(pMidMcp.x - pWrist.x, pMidMcp.y - pWrist.y);
  if (palmPx < 24) {
    return hiddenBase('finger-occluded');
  }

  const W3 = worldLandmarks.map((w) => toThreeWorldVec(w, mirrored));

  // Perspective-corrected pixelsPerMeter from rigid palm segments
  let sumPx = 0;
  let sumWorldXY = 0;
  for (const [a, b] of PALM_RIGID_PAIRS) {
    const pa = pt(a);
    const pb = pt(b);
    sumPx += Math.hypot(pb.x - pa.x, pb.y - pa.y);
    sumWorldXY += Math.hypot(W3[b].x - W3[a].x, W3[b].y - W3[a].y);
  }
  const pixelsPerMeter = sumWorldXY > 1e-4 ? sumPx / sumWorldXY : palmPx / 0.095;

  // Estimate anatomical finger radius from adjacent knuckle spacing in 3D meters
  const spacing9_13 = W3[9].distanceTo(W3[13]);
  const spacing13_17 = W3[13].distanceTo(W3[17]);
  const spacing5_9 = W3[5].distanceTo(W3[9]);
  let fingerDiameterFactor = 0.78;
  let refSpacingM = spacing9_13;
  if (fingerId === 'middle') {
    refSpacingM = Math.min(spacing5_9, spacing9_13);
    fingerDiameterFactor = 0.82;
  } else if (fingerId === 'index') {
    refSpacingM = spacing5_9;
    fingerDiameterFactor = 0.78;
  } else if (fingerId === 'pinky') {
    refSpacingM = spacing13_17;
    fingerDiameterFactor = 0.68;
  }
  const fingerRadiusM = refSpacingM * fingerDiameterFactor * 0.5;
  const fingerRadiusPx = clamp(fingerRadiusM * pixelsPerMeter, 7, Math.min(W, H) * 0.14);

  // Palm outward normal (pointing out of the palmar surface toward viewer when palm faces camera).
  // Note: MediaPipe HandLandmarker predicts handedness assuming selfie-mirror orientation,
  // so raw non-mirrored frames invert Left/Right relative to subject anatomy.
  const handLabel = handCat?.categoryName ?? 'Right';
  const vA = W3[5].clone().sub(W3[0]);
  const vB = W3[17].clone().sub(W3[0]);
  const palmSign = (handLabel === 'Right' ? 1 : -1) * (mirrored ? -1 : 1);
  const palmNormal = vA.cross(vB).multiplyScalar(palmSign);
  if (palmNormal.lengthSq() < 1e-8) {
    return hiddenBase('finger-occluded');
  }
  palmNormal.normalize();

  // Anatomical sanity check: when fingers curl significantly, they always flex toward the palm
  let curlDotPalm = 0;
  let totalCurlWeight = 0;
  for (const [mcpIdx, pipIdx, dipIdx] of FINGER_CURL_CHAINS) {
    const b1 = W3[pipIdx].clone().sub(W3[mcpIdx]);
    const b2 = W3[dipIdx].clone().sub(W3[pipIdx]);
    if (b1.lengthSq() < 1e-6 || b2.lengthSq() < 1e-6) continue;
    b1.normalize();
    b2.normalize();
    const bend = b2.clone().sub(b1.clone().multiplyScalar(b2.dot(b1)));
    const mag = bend.length();
    if (mag > 0.25) {
      curlDotPalm += bend.dot(palmNormal);
      totalCurlWeight += mag;
    }
  }
  if (totalCurlWeight > 0.65 && curlDotPalm / totalCurlWeight < -0.35) {
    palmNormal.negate();
  }

  const dorsalNormal = palmNormal.clone().negate();

  let facingSide: HandFacingSide = 'side';
  if (dorsalNormal.z > 0.2) facingSide = 'back';
  else if (palmNormal.z > 0.2) facingSide = 'palm';

  // Proximal phalanx 2D + 3D direction (fused so lateral alignment matches visible finger edges)
  const pMcp = pt(indices.mcp);
  const pPip = pt(indices.pip);
  const pDip = pt(indices.dip);
  const dxPx = pPip.x - pMcp.x;
  const dyPx = -(pPip.y - pMcp.y); // Three.js Y-up
  const len2DPx = Math.hypot(dxPx, dyPx);

  const rawProx3D = W3[indices.pip].clone().sub(W3[indices.mcp]);
  const proxLenM = rawProx3D.length();
  if (proxLenM < 1e-4) {
    return hiddenBase('finger-occluded');
  }
  const proxUnit3D = rawProx3D.clone().divideScalar(proxLenM);

  // Check finger curl / folded state
  const palmBoneDir = W3[indices.mcp].clone().sub(W3[0]).normalize();
  const midBoneDir = W3[indices.dip].clone().sub(W3[indices.pip]).normalize();
  const mcpDot = clamp(palmBoneDir.dot(proxUnit3D), -1, 1);
  const pipDot = clamp(proxUnit3D.dot(midBoneDir), -1, 1);
  const bendMcpRad = Math.acos(mcpDot);
  const bendPipRad = Math.acos(pipDot);
  const isFolded = bendMcpRad > 0.85 || bendPipRad > 0.9;

  // Hide ring if proximal finger bone is heavily foreshortened / tucked behind knuckles or palm
  if (len2DPx < fingerRadiusPx * 0.65) {
    return hiddenBase('finger-occluded');
  }
  if (facingSide === 'back' && proxUnit3D.z < -0.84 && len2DPx < fingerRadiusPx * 0.9) {
    return hiddenBase('finger-occluded');
  }
  if (facingSide === 'palm' && bendMcpRad > 1.75 && bendPipRad > 1.25 && len2DPx < fingerRadiusPx * 1.15) {
    // Tightly curled fist hiding proximal phalanx behind distal/middle phalanges
    return hiddenBase('finger-occluded');
  }
  // If distal/dip landmark is completely out of frame and bone is tiny, avoid floating ring
  if (!inFrame(lDip, -0.08) && len2DPx < fingerRadiusPx) {
    return hiddenBase('finger-out-of-frame');
  }

  // Fuse exact 2D projected finger direction with 3D Z tilt
  const zSlope = clamp(proxUnit3D.z, -0.94, 0.94);
  const xyMag = Math.sqrt(Math.max(0.02, 1 - zSlope * zSlope));
  const zRing = new THREE.Vector3(
    (dxPx / len2DPx) * xyMag,
    (dyPx / len2DPx) * xyMag,
    zSlope
  ).normalize();

  // Construct anatomical orthonormal ring basis [xRing, yRing, zRing]:
  // - zRing: along proximal phalanx (MCP -> PIP)
  // - xRing: across knuckle hinge (invariant to finger curl)
  // - yRing: dorsal surface normal of the proximal phalanx (where ring crown sits)
  const palmUp = W3[9].clone().sub(W3[0]).normalize();
  const hingeX = dorsalNormal.clone().cross(palmUp);
  if (hingeX.lengthSq() < 1e-5) {
    hingeX.copy(W3[17]).sub(W3[5]);
  }
  hingeX.normalize();

  const xRing = hingeX.clone().sub(zRing.clone().multiplyScalar(hingeX.dot(zRing)));
  if (xRing.lengthSq() < 1e-5) {
    xRing.set(1, 0, 0);
  }
  xRing.normalize();

  const yRing = zRing.clone().cross(xRing).normalize();
  // Re-orthogonalize xRing to guarantee det = +1 right-handed basis
  xRing.copy(yRing).cross(zRing).normalize();

  const rotMat = new THREE.Matrix4().makeBasis(xRing, yRing, zRing);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(rotMat);

  // Place ring centered on the visible base of the proximal phalanx (past metacarpal knuckle 13, below PIP 14)
  const tAlong = isFolded ? 0.52 : 0.55;
  const centerX = pMcp.x + (pPip.x - pMcp.x) * tAlong;
  const centerY = pMcp.y + (pPip.y - pMcp.y) * tAlong;

  const midStartPx = {
    x: pPip.x + (pDip.x - pPip.x) * 0.25,
    y: pPip.y + (pDip.y - pPip.y) * 0.25,
  };
  const midEndPx = pDip;
  const ringCenterWorldZ = W3[indices.mcp].z + (W3[indices.pip].z - W3[indices.mcp].z) * tAlong;
  const midZRelM = (W3[indices.pip].z + W3[indices.dip].z) * 0.5 - ringCenterWorldZ;

  return {
    visible: true,
    reason: 'ok',
    facingSide,
    isFolded,
    bendPipRad,
    fingerRadiusM,
    centerX,
    centerY,
    fingerRadiusPx,
    quaternion,
    middlePhalanx: {
      startPx: midStartPx,
      endPx: midEndPx,
      midZRelM,
    },
    pixelsPerMeter,
  };
}

export function smoothRingPose(
  prev: SmoothedRingPose | null,
  next: RingPose3D,
  alpha = 0.44
): SmoothedRingPose {
  if (!prev) {
    return {
      centerX: next.centerX,
      centerY: next.centerY,
      fingerRadiusPx: next.fingerRadiusPx,
      quaternion: next.quaternion.clone(),
    };
  }
  const q = prev.quaternion.clone().slerp(next.quaternion, alpha);
  return {
    centerX: prev.centerX + (next.centerX - prev.centerX) * alpha,
    centerY: prev.centerY + (next.centerY - prev.centerY) * alpha,
    fingerRadiusPx: prev.fingerRadiusPx + (next.fingerRadiusPx - prev.fingerRadiusPx) * alpha,
    quaternion: q,
  };
}

interface NormalizedRingTemplate {
  group: THREE.Group;
  holeRx: number;
  holeRy: number;
  texturedMaterials: THREE.MeshPhysicalMaterial[];
  materialSet: JewelleryMaterialSet;
}

const KNOWN_RING_MEASUREMENTS: Record<string, { holeCenterY: number; rx: number; ry: number }> = {
  '/models/eternal-solitaire-diamond-ring.glb': { holeCenterY: 0, rx: 0.742, ry: 0.742 },
  '/models/forever-diamond-eternity-ring.glb': { holeCenterY: 0, rx: 0.792, ry: 0.792 },
  '/assets/products-3d/emerald-floral-gold-ring.glb': { holeCenterY: -0.124, rx: 0.627, ry: 0.728 },
  '/assets/products-3d/rose-gold-diamond-ring.glb': { holeCenterY: -0.235, rx: 0.614, ry: 0.598 },
  '/assets/products-3d/rose-gold-emerald-halo-ring.glb': { holeCenterY: -0.245, rx: 0.615, ry: 0.615 },
};

function measureRingHoleFromRoot(root: THREE.Object3D): {
  holeCenterY: number;
  rx: number;
  ry: number;
} {
  root.updateMatrixWorld(true);
  const invRoot = root.matrixWorld.clone().invert();
  const v = new THREE.Vector3();

  let minY = Infinity;
  const pts: Array<{ x: number; y: number; z: number }> = [];

  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const pos = mesh.geometry.getAttribute('position');
    if (!pos) return;
    const mat = mesh.matrixWorld.clone().premultiply(invRoot);
    const step = Math.max(1, Math.floor(pos.count / 12000));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mat);
      if (v.y < minY) minY = v.y;
      if (Math.abs(v.z) < 0.14) {
        pts.push({ x: v.x, y: v.y, z: v.z });
      }
    }
  });

  if (pts.length === 0 || !Number.isFinite(minY)) {
    return { holeCenterY: 0, rx: 0.72, ry: 0.72 };
  }

  let holeBottomY = -Infinity;
  for (const p of pts) {
    if (Math.abs(p.x) < 0.1 && Math.abs(p.z) < 0.1 && p.y < minY + 0.38) {
      if (p.y > holeBottomY) holeBottomY = p.y;
    }
  }
  let holeTopY = Infinity;
  for (const p of pts) {
    if (Math.abs(p.x) < 0.1 && Math.abs(p.z) < 0.1 && p.y > holeBottomY + 0.25) {
      if (p.y < holeTopY) holeTopY = p.y;
    }
  }

  if (!Number.isFinite(holeBottomY) || !Number.isFinite(holeTopY) || holeTopY <= holeBottomY) {
    return { holeCenterY: 0, rx: 0.72, ry: 0.72 };
  }

  const holeCenterY = (holeBottomY + holeTopY) * 0.5;
  let leftX = -Infinity;
  let rightX = Infinity;
  for (const p of pts) {
    if (Math.abs(p.y - holeCenterY) < 0.14 && Math.abs(p.z) < 0.1) {
      if (p.x < 0 && p.x > leftX) leftX = p.x;
      if (p.x > 0 && p.x < rightX) rightX = p.x;
    }
  }

  const rx = Number.isFinite(leftX) && Number.isFinite(rightX) ? (rightX - leftX) * 0.5 : 0.65;
  const ry = (holeTopY - holeBottomY) * 0.5;
  return {
    holeCenterY,
    rx: clamp(rx, 0.35, 0.95),
    ry: clamp(ry, 0.35, 0.95),
  };
}

/**
 * Self-contained Three.js WebGL renderer for 3D Virtual Ring Try-On.
 * Renders an invisible 3D depth-mask finger occluder (plus bent middle phalanx & adjacent fingers)
 * followed by the normalized 3D GLB ring so front/back halves cut cleanly around the real finger.
 */
export class RingTryOn3DEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmrem: THREE.PMREMGenerator;
  private envTex: THREE.Texture;

  private ringMount: THREE.Group;
  private worldOccludersGroup: THREE.Group;
  private proximalOccluder: THREE.Mesh;
  private middleOccluder: THREE.Mesh;
  private occluderMat: THREE.MeshBasicMaterial;

  private loader = new GLTFLoader();
  private loadedUrl: string | null = null;
  private activeTemplate: NormalizedRingTemplate | null = null;
  private loadSeq = 0;

  private readonly camDist = 10;
  private readonly fovDeg = 40;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(this.fovDeg, 16 / 9, 0.05, 50);
    this.camera.position.set(0, 0, this.camDist);
    this.camera.lookAt(0, 0, 0);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = this.pmrem.fromScene(new RoomEnvironment(), 0.025).texture;
    this.scene.environment = this.envTex;

    // Balanced jewellery studio lights (high specular contrast, controlled ambient)
    const ambient = new THREE.AmbientLight('#FFF7EA', 0.45);
    this.scene.add(ambient);

    const key = new THREE.DirectionalLight('#FFFFFF', 2.4);
    key.position.set(3.5, 5.5, 7.0);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight('#F9E7C8', 1.35);
    fill.position.set(-4.5, 2.0, 5.5);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight('#FFF3DC', 1.45);
    rim.position.set(0, -4.0, 4.0);
    this.scene.add(rim);

    // Depth-only invisible finger occluder material
    this.occluderMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
      depthTest: true,
      side: THREE.FrontSide,
    });

    this.ringMount = new THREE.Group();
    this.scene.add(this.ringMount);

    // Compact finger cylinder inside ringMount (local Z = finger axis)
    // Kept compact along Z so tilting the hand never cuts into the raised crown/halo
    const proxGeom = new THREE.CylinderGeometry(0.84, 0.86, 1.5, 28, 1, false);
    proxGeom.rotateX(Math.PI / 2); // Align cylinder along Z axis
    this.proximalOccluder = new THREE.Mesh(proxGeom, this.occluderMat);
    this.proximalOccluder.renderOrder = 0;
    this.ringMount.add(this.proximalOccluder);

    // World-space occluder for deeply folded middle phalanx
    this.worldOccludersGroup = new THREE.Group();
    this.scene.add(this.worldOccludersGroup);

    const unitCapsGeom = new THREE.CylinderGeometry(0.82, 0.86, 1.0, 20, 1, false);
    this.middleOccluder = new THREE.Mesh(unitCapsGeom, this.occluderMat);
    this.middleOccluder.renderOrder = 0;

    this.worldOccludersGroup.add(this.middleOccluder);
  }

  public async loadModel(modelUrl: string, metalColor: string): Promise<void> {
    if (this.loadedUrl === modelUrl && this.activeTemplate) {
      this.setMetalColor(metalColor);
      return;
    }

    const seq = ++this.loadSeq;
    const gltf = await this.loader.loadAsync(modelUrl);
    if (seq !== this.loadSeq) return;

    this.clearCurrentModel();

    const root = gltf.scene.clone(true);

    // Clear pre-tilted display rotation on procedural ring GLBs so ring hole aligns along Z & crown at +Y
    if (
      modelUrl.includes('eternal-solitaire-diamond-ring') ||
      modelUrl.includes('forever-diamond-eternity-ring')
    ) {
      if (root.children.length === 1) {
        const inner = root.children[0];
        inner.position.set(0, 0, 0);
        inner.quaternion.identity();
        inner.scale.set(1, 1, 1);
      }
    }

    const measured = KNOWN_RING_MEASUREMENTS[modelUrl] ?? measureRingHoleFromRoot(root);
    const scaleFactor = 1 / measured.rx;

    const materialSet = createJewelleryMaterialSet(metalColor, true);
    const texturedMaterials: THREE.MeshPhysicalMaterial[] = [];

    root.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.renderOrder = 2;

      const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const hasTexture = Boolean(
        origMat && 'map' in origMat && (origMat as THREE.MeshStandardMaterial).map
      );

      if (hasTexture && origMat) {
        const enhanced = createEnhancedTexturedJewelMaterial(origMat, metalColor, {
          envMapIntensity: 2.45,
        });
        texturedMaterials.push(enhanced);
        mesh.material = enhanced;
        return;
      }

      const matName =
        (Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.name).join(' ')
          : mesh.material?.name) || '';
      const lower = `${mesh.name} ${matName}`.toLowerCase();

      if (lower.includes('emerald')) {
        mesh.material = materialSet.emerald;
      } else if (lower.includes('ruby')) {
        mesh.material = materialSet.ruby;
      } else if (lower.includes('pearl')) {
        mesh.material = materialSet.pearl;
      } else if (lower.includes('diamond') || lower.includes('gem') || lower.includes('stone')) {
        mesh.material = materialSet.diamond;
      } else {
        mesh.material = materialSet.metal;
      }
    });

    const normalizedGroup = new THREE.Group();
    root.position.set(0, -measured.holeCenterY * scaleFactor, 0);
    root.scale.setScalar(scaleFactor);
    normalizedGroup.add(root);

    // Keep proximal occluder slightly inset inside the inner band wall so visible shoulders never clip unfairly
    const occluderRx = 0.86;
    const occluderRy = Math.min(0.84, (measured.ry / measured.rx) * 0.82);
    this.proximalOccluder.scale.set(occluderRx, occluderRy, 1);

    this.ringMount.add(normalizedGroup);
    this.loadedUrl = modelUrl;
    this.activeTemplate = {
      group: normalizedGroup,
      holeRx: measured.rx,
      holeRy: measured.ry,
      texturedMaterials,
      materialSet,
    };
  }

  public setMetalColor(metalColor: string): void {
    if (!this.activeTemplate) return;
    this.activeTemplate.materialSet.metal.color.set(metalColor);
    for (const mat of this.activeTemplate.texturedMaterials) {
      const uniform = mat.userData.uTargetMetalColor as { value: THREE.Color } | undefined;
      if (uniform) {
        uniform.value.set(metalColor);
      }
    }
  }

  public isReady(): boolean {
    return Boolean(this.activeTemplate);
  }

  public render(params: {
    width: number;
    height: number;
    pose: SmoothedRingPose;
    rawPose: RingPose3D;
    adjustments: {
      scaleAdj: number;
      offsetXAdj: number;
      offsetYAdj: number;
      angleAdjDeg: number;
    };
  }): HTMLCanvasElement | null {
    if (!this.activeTemplate) return null;

    const { width: W, height: H, pose, rawPose, adjustments } = params;
    if (W <= 0 || H <= 0) return null;

    const curSize = this.renderer.getSize(new THREE.Vector2());
    if (curSize.x !== W || curSize.y !== H) {
      this.renderer.setSize(W, H, false);
      this.camera.aspect = W / H;
      this.camera.updateProjectionMatrix();
    }

    const visibleWorldH = 2 * this.camDist * Math.tan((this.fovDeg * Math.PI) / 360);
    const worldPerPx = visibleWorldH / H;

    const pxX = pose.centerX + adjustments.offsetXAdj;
    const pxY = pose.centerY + adjustments.offsetYAdj;
    const worldX = (pxX - W * 0.5) * worldPerPx;
    const worldY = -(pxY - H * 0.5) * worldPerPx;

    const ringScale = pose.fingerRadiusPx * adjustments.scaleAdj * worldPerPx;

    this.ringMount.position.set(worldX, worldY, 0);
    this.ringMount.scale.setScalar(ringScale);

    // Apply user Tilt adjustment around finger's local Y or view Z
    if (adjustments.angleAdjDeg !== 0) {
      const tiltQuat = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 0, 1),
        (adjustments.angleAdjDeg * Math.PI) / 180
      );
      this.ringMount.quaternion.copy(tiltQuat).multiply(pose.quaternion);
    } else {
      this.ringMount.quaternion.copy(pose.quaternion);
    }

    // Position world-space occluders for bent middle phalanx & adjacent fingers
    const placeSegmentOccluder = (
      mesh: THREE.Mesh,
      startPx: { x: number; y: number },
      endPx: { x: number; y: number },
      zWorldOffset: number,
      radiusWorld: number
    ) => {
      const dx = (endPx.x - startPx.x) * worldPerPx;
      const dy = -(endPx.y - startPx.y) * worldPerPx;
      const len2D = Math.hypot(dx, dy);
      if (len2D < 1e-4) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const mx = ((startPx.x + endPx.x) * 0.5 - W * 0.5) * worldPerPx;
      const my = -((startPx.y + endPx.y) * 0.5 - H * 0.5) * worldPerPx;
      mesh.position.set(mx, my, zWorldOffset);
      const dir = new THREE.Vector3(dx, dy, 0).normalize();
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      mesh.scale.set(radiusWorld, len2D * 1.05, radiusWorld);
    };

    const fingerWorldRadius = pose.fingerRadiusPx * worldPerPx * 0.82;
    // Middle phalanx occluder active only when curled deeply (>65 deg) in front of the ring
    const midZWorld = rawPose.middlePhalanx.midZRelM * rawPose.pixelsPerMeter * worldPerPx;
    if (rawPose.bendPipRad > 1.15 && rawPose.middlePhalanx.midZRelM > rawPose.fingerRadiusM * 1.4) {
      placeSegmentOccluder(
        this.middleOccluder,
        rawPose.middlePhalanx.startPx,
        rawPose.middlePhalanx.endPx,
        midZWorld,
        fingerWorldRadius
      );
    } else {
      this.middleOccluder.visible = false;
    }

    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement;
  }

  private clearCurrentModel(): void {
    if (!this.activeTemplate) return;
    this.ringMount.remove(this.activeTemplate.group);
    this.activeTemplate.materialSet.dispose();
    for (const mat of this.activeTemplate.texturedMaterials) {
      mat.dispose();
    }
    this.activeTemplate = null;
    this.loadedUrl = null;
  }

  public dispose(): void {
    this.clearCurrentModel();
    this.proximalOccluder.geometry.dispose();
    this.middleOccluder.geometry.dispose();
    this.occluderMat.dispose();
    this.envTex.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }
}
