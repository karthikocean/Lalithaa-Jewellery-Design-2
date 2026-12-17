import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  Center,
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

export type CameraPreset = 'front' | 'side' | 'back' | 'top';

interface Jewellery3DViewerProps {
  modelUrl: string;
  productName: string;
  fallbackImage: string;
  accentTone?: 'white-gold' | 'yellow-gold';
}

function isWebGLAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.WebGLRenderingContext);
}

const LoadedJewelleryModel: React.FC<{
  url: string;
  accentTone?: 'white-gold' | 'yellow-gold';
  onReady?: () => void;
}> = ({ url, accentTone = 'white-gold', onReady }) => {
  const { scene } = useGLTF(url);

  useEffect(() => {
    onReady?.();
  }, [onReady, scene]);

  const enhancedScene = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    cloned.scale.setScalar(1.65 / maxDim);

    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const hasTexture = Boolean(
          origMat && 'map' in origMat && (origMat as THREE.MeshStandardMaterial).map
        );
        if (hasTexture && origMat) {
          const tuned = origMat.clone();
          if ('envMapIntensity' in tuned) {
            (tuned as THREE.MeshStandardMaterial).envMapIntensity = 2.0;
          }
          tuned.needsUpdate = true;
          mesh.material = tuned;
          return;
        }

        const matName =
          (Array.isArray(mesh.material)
            ? mesh.material.map((m) => m.name).join(' ')
            : mesh.material?.name) || '';
        const lowerName = `${mesh.name} ${matName}`.toLowerCase();

        if (lowerName.includes('diamond') || lowerName.includes('gem') || lowerName.includes('stone')) {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#ffffff'),
            metalness: 0.0,
            roughness: 0.02,
            transmission: 0.92,
            ior: 2.417,
            thickness: 0.45,
            reflectivity: 1.0,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            envMapIntensity: 2.4,
          });
        } else if (lowerName.includes('gold') || lowerName.includes('metal') || lowerName.includes('band')) {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(accentTone === 'yellow-gold' ? '#E4B862' : '#EAE6DF'),
            metalness: 1.0,
            roughness: 0.14,
            clearcoat: 0.35,
            clearcoatRoughness: 0.1,
            envMapIntensity: 1.8,
          });
        }
      }
    });
    return cloned;
  }, [accentTone, scene]);

  return (
    <Center>
      <primitive object={enhancedScene} />
    </Center>
  );
};

const CameraRig: React.FC<{
  preset: CameraPreset | null;
  zoomStep: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}> = ({ preset, zoomStep, controlsRef }) => {
  const { camera } = useThree();

  useEffect(() => {
    if (!preset) return;
    const distance = 4.15;
    const targetPos = new THREE.Vector3(0, 0.45, distance);
    if (preset === 'side') targetPos.set(distance, 0.35, 0);
    if (preset === 'back') targetPos.set(0, 0.35, -distance);
    if (preset === 'top') targetPos.set(0, distance, 0.45);

    camera.position.copy(targetPos);
    camera.lookAt(0, 0, 0);
    controlsRef.current?.update();
  }, [camera, controlsRef, preset]);

  useEffect(() => {
    if (zoomStep === 0) return;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    camera.position.addScaledVector(dir, zoomStep * 0.35);
    controlsRef.current?.update();
  }, [camera, controlsRef, zoomStep]);

  return null;
};

export const Jewellery3DViewer: React.FC<Jewellery3DViewerProps> = ({
  modelUrl,
  productName,
  fallbackImage,
  accentTone = 'white-gold',
}) => {
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [modelReady, setModelReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [preset, setPreset] = useState<CameraPreset | null>('front');
  const [zoomSignal, setZoomSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    setModelReady(false);
  }, [modelUrl]);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  if (!webglSupported) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center p-6 bg-[#F8F1E7]">
        <img
          src={fallbackImage}
          alt={productName}
          className="max-h-[320px] w-auto object-contain"
        />
        <p className="mt-3 text-xs text-[#5A4A46] text-center">
          3D WebGL preview is unavailable on this device. Showing high-resolution studio preview.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative bg-gradient-to-b from-[#FFF9F0] to-[#F4EAD9] ${
        isFullscreen ? 'w-screen h-screen' : 'w-full h-[380px] sm:h-[460px]'
      }`}
    >
      <Canvas
        dpr={[1, 1.5]}
        style={{ width: '100%', height: '100%', display: 'block' }}
        camera={{ position: [0, 0.45, 4.15], fov: 36 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.25,
        }}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 6, 5]} intensity={2.1} />
        <directionalLight position={[-4, 3, -4]} intensity={1.4} color="#fff4dc" />

        <Suspense fallback={null}>
          <Environment resolution={128} frames={1}>
            <mesh scale={30}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshBasicMaterial color="#efe4d2" side={THREE.BackSide} />
            </mesh>
            <Lightformer form="rect" intensity={3.2} position={[0, 5, -9]} scale={[12, 6, 1]} target={[0, 0, 0]} color="#fffcf2" />
            <Lightformer form="rect" intensity={2.6} position={[-5, 2, 2]} scale={[10, 5, 1]} target={[0, 0, 0]} color="#f7e6c9" />
            <Lightformer form="rect" intensity={2.4} position={[5, 3, 2]} scale={[10, 5, 1]} target={[0, 0, 0]} color="#ffffff" />
            <Lightformer form="rect" intensity={1.8} position={[0, -4, 4]} scale={[12, 6, 1]} target={[0, 0, 0]} color="#f5e9d4" />
          </Environment>
          <LoadedJewelleryModel url={modelUrl} accentTone={accentTone} onReady={handleModelReady} />
          <Sparkles
            count={18}
            scale={2.4}
            size={1.4}
            speed={0.35}
            color="#E4C488"
            opacity={0.55}
          />
          <ContactShadows
            position={[0, -0.95, 0]}
            opacity={0.35}
            scale={4}
            resolution={256}
            frames={1}
            blur={2.4}
            far={2}
            color="#490619"
          />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          enableZoom
          minDistance={2.1}
          maxDistance={7.0}
          autoRotate={autoRotate}
          autoRotateSpeed={1.6}
        />

        <CameraRig preset={preset} zoomStep={zoomSignal} controlsRef={controlsRef} />
      </Canvas>
      {!modelReady && (
        <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#FAF5EB]/85 backdrop-blur-[2px]">
          <div className="px-4 py-2.5 bg-[#FFF9F0] border border-[#C49A55]/65 text-center">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#800D2B] font-semibold">
              Loading 3D Model
            </p>
            <p className="mt-0.5 text-xs text-[#5A4A46] animate-pulse">Preparing…</p>
          </div>
        </div>
      )}

      {/* Camera View Presets */}
      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-20">
        {(['front', 'side', 'back', 'top'] as CameraPreset[]).map((view) => (
          <button
            key={view}
            type="button"
            onClick={() => setPreset(view)}
            className={`px-2.5 py-1 text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
              preset === view
                ? 'bg-[#800D2B] text-[#FFF9F0] border-[#800D2B]'
                : 'bg-[#FFF9F0]/90 text-[#490619] border-[#C49A55]/50 hover:bg-[#F8F1E7]'
            }`}
          >
            {view}
          </button>
        ))}
      </div>

      {/* Viewer Controls */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-20">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
          className="p-2 bg-[#FFF9F0]/90 border border-[#C49A55]/50 text-[#490619] hover:text-[#800D2B] cursor-pointer"
        >
          {autoRotate ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button
          type="button"
          onClick={() => setZoomSignal((n) => n + 1)}
          aria-label="Zoom in"
          className="p-2 bg-[#FFF9F0]/90 border border-[#C49A55]/50 text-[#490619] hover:text-[#800D2B] cursor-pointer"
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          onClick={() => setZoomSignal((n) => n - 1)}
          aria-label="Zoom out"
          className="p-2 bg-[#FFF9F0]/90 border border-[#C49A55]/50 text-[#490619] hover:text-[#800D2B] cursor-pointer"
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          onClick={() => {
            setPreset('front');
            controlsRef.current?.reset();
          }}
          aria-label="Reset camera view"
          className="p-2 bg-[#FFF9F0]/90 border border-[#C49A55]/50 text-[#490619] hover:text-[#800D2B] cursor-pointer"
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          className="p-2 bg-[#FFF9F0]/90 border border-[#C49A55]/50 text-[#490619] hover:text-[#800D2B] cursor-pointer"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>
    </div>
  );
};
