import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { GalleryAnglePreset } from '../data/diamondCollection';
import {
  createEnhancedTexturedJewelMaterial,
  createJewelleryMaterialSet,
} from './jewelleryMaterials';

export type SnapshotMap = Partial<Record<GalleryAnglePreset, string>>;

const snapshotCache = new Map<string, SnapshotMap>();
const inflightRequests = new Map<string, Promise<SnapshotMap>>();

const ANGLE_VECTORS: Record<GalleryAnglePreset, [number, number, number]> = {
  'left-45': [-2.35, 0.72, 2.35],
  'right-45': [2.35, 0.72, 2.35],
  side: [3.25, 0.35, 0.15],
  rear: [0.15, 0.45, -3.25],
  top: [0.05, 3.25, 0.75],
};

let queue: Promise<void> = Promise.resolve();

function isWebGLSupported(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function renderMultiAngleSnapshots(
  modelUrl: string,
  metalColor: string
): Promise<SnapshotMap> {
  if (typeof window === 'undefined' || !isWebGLSupported()) {
    return Promise.resolve({});
  }

  const key = `${modelUrl}::${metalColor}`;
  const cached = snapshotCache.get(key);
  if (cached) return Promise.resolve(cached);

  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const task = new Promise<SnapshotMap>((resolve) => {
    queue = queue.then(async () => {
      try {
        const result = await generateAllAngles(modelUrl, metalColor);
        snapshotCache.set(key, result);
        resolve(result);
      } catch {
        resolve({});
      } finally {
        inflightRequests.delete(key);
      }
    });
  });

  inflightRequests.set(key, task);
  return task;
}

async function generateAllAngles(
  modelUrl: string,
  metalColor: string
): Promise<SnapshotMap> {
  const width = 920;
  const height = 740;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#FAF5EB');
  scene.environment = envTex;

  const keyLight = new THREE.DirectionalLight('#fff8ed', 2.45);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#f4dfc0', 1.55);
  rimLight.position.set(-4, 2.5, -4);
  scene.add(rimLight);

  const ambient = new THREE.AmbientLight('#ffffff', 0.4);
  scene.add(ambient);

  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(modelUrl);
  const root = gltf.scene;

  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const normScale = 1.85 / maxDim;
  root.position.sub(center);
  root.scale.setScalar(normScale);

  const materialSet = createJewelleryMaterialSet(metalColor, false);
  const texturedMaterials: THREE.Material[] = [];

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const hasTexture = Boolean(
        origMat && 'map' in origMat && (origMat as THREE.MeshStandardMaterial).map
      );
      if (hasTexture && origMat) {
        const enhanced = createEnhancedTexturedJewelMaterial(origMat, metalColor, {
          envMapIntensity: 2.25,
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
      } else if (lower.includes('pearl')) {
        mesh.material = materialSet.pearl;
      } else if (lower.includes('diamond') || lower.includes('gem')) {
        mesh.material = materialSet.diamond;
      } else {
        mesh.material = materialSet.metal;
      }
    }
  });

  scene.add(root);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
  const snapshots: SnapshotMap = {};

  (Object.keys(ANGLE_VECTORS) as GalleryAnglePreset[]).forEach((preset) => {
    const [x, y, z] = ANGLE_VECTORS[preset];
    camera.position.set(x, y, z);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    snapshots[preset] = renderer.domElement.toDataURL('image/webp', 0.9);
  });

  materialSet.dispose();
  texturedMaterials.forEach((m) => m.dispose());
  envTex.dispose();
  pmrem.dispose();
  renderer.dispose();
  renderer.forceContextLoss();

  return snapshots;
}
