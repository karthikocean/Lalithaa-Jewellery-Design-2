import React, { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  Center,
  ContactShadows,
  CubeCamera,
  Environment,
  Float,
  Lightformer,
  MeshRefractionMaterial,
  OrbitControls,
  Sparkles,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

export type StudioCameraPreset = 'front' | 'side' | 'rear' | 'top';

interface Diamond3DStageProps {
  modelUrl: string;
  productName: string;
  fallbackImage: string;
  metalColor: string;
  metalLabel: string;
}

function hasWebGLRuntime(): boolean {
  return typeof window !== 'undefined' && Boolean(window.WebGLRenderingContext);
}

class ModelErrorBoundary extends Component<
  {
    onError?: (message: string) => void;
    fallback: (errorMessage: string | null) => React.ReactNode;
    children: React.ReactNode;
  },
  { hasError: boolean; errorMessage: string | null }
> {
  state: { hasError: boolean; errorMessage: string | null } = {
    hasError: false,
    errorMessage: null,
  };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error?.message || 'Unable to initialize 3D view' };
  }
  componentDidCatch(error: Error) {
    console.error('[Diamond3DStage] 3D render error:', error);
    this.props.onError?.(error?.message || 'Unable to initialize 3D view');
  }
  render() {
    if (this.state.hasError) return this.props.fallback(this.state.errorMessage);
    return this.props.children;
  }
}

interface ExtractedMesh {
  geometry: THREE.BufferGeometry;
  matrix: THREE.Matrix4;
  kind: 'diamond' | 'emerald' | 'pearl' | 'metal' | 'textured';
  texturedMaterial?: THREE.Material;
}

const LoadedJewelMeshes: React.FC<{
  url: string;
  metalColor: string;
  reducedMotion: boolean;
  onReady?: () => void;
}> = ({ url, metalColor, reducedMotion, onReady }) => {
  const { scene } = useGLTF(url);

  useEffect(() => {
    onReady?.();
  }, [onReady, scene]);

  const { meshes, normScale, centerOffset } = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 1.65 / maxDim;

    const extracted: ExtractedMesh[] = [];
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        const origMat = Array.isArray(m.material) ? m.material[0] : m.material;
        const hasTexture = Boolean(
          origMat && 'map' in origMat && (origMat as THREE.MeshStandardMaterial).map
        );

        if (hasTexture && origMat) {
          const tuned = origMat.clone();
          if ('envMapIntensity' in tuned) {
            (tuned as THREE.MeshStandardMaterial).envMapIntensity = 2.0;
          }
          tuned.needsUpdate = true;
          extracted.push({
            geometry: m.geometry,
            matrix: m.matrixWorld.clone(),
            kind: 'textured',
            texturedMaterial: tuned,
          });
          return;
        }

        const matName =
          (Array.isArray(m.material)
            ? m.material.map((x) => x.name).join(' ')
            : m.material?.name) || '';
        const lower = `${m.name} ${matName}`.toLowerCase();

        let kind: ExtractedMesh['kind'] = 'metal';
        if (lower.includes('emerald')) kind = 'emerald';
        else if (lower.includes('pearl')) kind = 'pearl';
        else if (lower.includes('diamond') || lower.includes('gem') || lower.includes('stone')) {
          kind = 'diamond';
        }

        extracted.push({
          geometry: m.geometry,
          matrix: m.matrixWorld.clone(),
          kind,
        });
      }
    });

    return {
      meshes: extracted,
      normScale: scale,
      centerOffset: [-center.x * scale, -center.y * scale, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [scene]);

  const metalMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(metalColor),
        metalness: 1.0,
        roughness: 0.14,
        clearcoat: 0.35,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.95,
      }),
    [metalColor]
  );

  const emeraldMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#0c7b48'),
        metalness: 0.0,
        roughness: 0.04,
        transmission: 0.8,
        ior: 1.58,
        thickness: 0.45,
        clearcoat: 1.0,
        envMapIntensity: 2.2,
      }),
    []
  );

  const pearlMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#FBF4E9'),
        metalness: 0.06,
        roughness: 0.16,
        clearcoat: 0.85,
        iridescence: 0.65,
        envMapIntensity: 1.45,
      }),
    []
  );

  const diamondItems = useMemo(
    () => meshes.filter((item) => item.kind === 'diamond'),
    [meshes]
  );
  const nonDiamondItems = useMemo(
    () => meshes.filter((item) => item.kind !== 'diamond'),
    [meshes]
  );

  const content = (
    <Center>
      <group scale={normScale} position={centerOffset}>
        {nonDiamondItems.map((item, idx) => {
          const mat =
            item.kind === 'textured' && item.texturedMaterial
              ? item.texturedMaterial
              : item.kind === 'emerald'
              ? emeraldMaterial
              : item.kind === 'pearl'
              ? pearlMaterial
              : metalMaterial;
          return (
            <mesh
              key={`nd-${idx}`}
              geometry={item.geometry}
              material={mat}
              matrixAutoUpdate={false}
              matrix={item.matrix}
            />
          );
        })}

        {diamondItems.length > 0 && (
          <CubeCamera resolution={256} frames={1}>
            {(envMap) => (
              <group>
                {diamondItems.map((item, idx) => (
                  <mesh
                    key={`dia-${idx}`}
                    geometry={item.geometry}
                    matrixAutoUpdate={false}
                    matrix={item.matrix}
                  >
                    <MeshRefractionMaterial
                      envMap={envMap}
                      bounces={3}
                      ior={2.417}
                      fresnel={0.12}
                      aberrationStrength={0.015}
                      color="#ffffff"
                      fastChroma
                      toneMapped={false}
                    />
                  </mesh>
                ))}
              </group>
            )}
          </CubeCamera>
        )}
      </group>
    </Center>
  );

  if (reducedMotion) return content;

  return (
    <Float speed={1.25} rotationIntensity={0.08} floatIntensity={0.14}>
      {content}
    </Float>
  );
};

const CameraController: React.FC<{
  preset: StudioCameraPreset | null;
  presetTick: number;
  zoomStep: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}> = ({ preset, presetTick, zoomStep, controlsRef }) => {
  const { camera } = useThree();

  useEffect(() => {
    if (!preset) return;
    const dist = 4.15;
    const nextPos = new THREE.Vector3(0, 0.55, dist);
    if (preset === 'side') nextPos.set(dist, 0.45, 0.1);
    if (preset === 'rear') nextPos.set(0, 0.45, -dist);
    if (preset === 'top') nextPos.set(0, dist, 0.5);

    camera.position.copy(nextPos);
    camera.lookAt(0, 0, 0);
    controlsRef.current?.update();
  }, [camera, controlsRef, preset, presetTick]);

  useEffect(() => {
    if (zoomStep === 0) return;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const next = camera.position.clone().addScaledVector(dir, zoomStep > 0 ? 0.35 : -0.35);
    if (next.length() >= 2.1 && next.length() <= 7.0) {
      camera.position.copy(next);
      controlsRef.current?.update();
    }
  }, [camera, controlsRef, zoomStep]);

  return null;
};

export const Diamond3DStage: React.FC<Diamond3DStageProps> = ({
  modelUrl,
  productName,
  fallbackImage,
  metalColor,
  metalLabel,
}) => {
  const [webglOk] = useState(() => hasWebGLRuntime());
  const [modelReady, setModelReady] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const [preset, setPreset] = useState<StudioCameraPreset>('front');
  const [presetTick, setPresetTick] = useState(0);
  const [zoomSignal, setZoomSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    setModelReady(false);
  }, [modelUrl]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  const handleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const renderFallbackView = (errorMessage: string | null) => (
    <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[590px] flex flex-col items-center justify-center p-8 bg-[#FAF5EB]">
      <img
        src={fallbackImage}
        alt={productName}
        className="max-h-[300px] w-auto object-contain drop-shadow-[0_18px_32px_rgba(116,13,43,0.16)]"
      />
      <p className="mt-4 text-xs text-[#5A4A46] text-center max-w-sm">
        Showing studio preview ({metalLabel}).{' '}
        {errorMessage
          ? `3D initialization paused: ${errorMessage}.`
          : 'Real-time 3D WebGL viewing is unavailable on this browser.'}
      </p>
      {webglOk && (
        <button
          type="button"
          onClick={() => {
            setModelReady(false);
            setRetryKey((k) => k + 1);
          }}
          className="mt-3 px-4 py-1.5 bg-[#740D2B] text-[#FAF5EB] text-[11px] uppercase tracking-[0.16em] hover:bg-[#5E0A22] transition-colors cursor-pointer"
        >
          Retry 3D View
        </button>
      )}
    </div>
  );

  if (!webglOk) return renderFallbackView(null);

  return (
    <div
      ref={stageRef}
      className={`relative bg-gradient-to-b from-[#FAF5EB] via-[#F7EFE2] to-[#EFE4D2] select-none overflow-hidden ${
        isFullscreen ? 'w-screen h-screen' : 'w-full h-[460px] sm:h-[540px] lg:h-[590px]'
      }`}
    >
      <ModelErrorBoundary key={`${modelUrl}-${retryKey}`} fallback={renderFallbackView}>
        <Canvas
          dpr={[1, 1.5]}
          style={{ width: '100%', height: '100%', display: 'block' }}
          camera={{ position: [0, 0.55, 4.15], fov: 36 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.25,
          }}
        >
          <color attach="background" args={['#FAF5EB']} />
          <ambientLight intensity={0.95} />
          <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fffcf5" />
          <directionalLight position={[-4, 3, -4]} intensity={1.5} color="#f8ebd2" />
          <directionalLight position={[0, -3, 4]} intensity={1.0} color="#fff9ee" />

          {/* Self-contained warm studio HDRI dome (standard mesh sphere avoids black reflections) */}
          <Environment resolution={128} frames={1}>
            <mesh scale={30}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshBasicMaterial color="#efe4d2" side={THREE.BackSide} />
            </mesh>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={3.4}
                position={[0, 5, -9]}
                scale={[14, 6, 1]}
                target={[0, 0, 0]}
                color="#fffcf2"
              />
              <Lightformer
                form="rect"
                intensity={2.8}
                position={[-5, 2, -2]}
                scale={[10, 5, 1]}
                target={[0, 0, 0]}
                color="#f7e6c9"
              />
              <Lightformer
                form="rect"
                intensity={2.6}
                position={[5, 3, 2]}
                scale={[10, 5, 1]}
                target={[0, 0, 0]}
                color="#ffffff"
              />
              <Lightformer
                form="rect"
                intensity={2.0}
                position={[0, -4, 4]}
                scale={[12, 6, 1]}
                target={[0, 0, 0]}
                color="#f5e9d4"
              />
              <Lightformer
                form="ring"
                intensity={1.8}
                position={[0, 8, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={10}
                color="#fff8ea"
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <LoadedJewelMeshes
              url={modelUrl}
              metalColor={metalColor}
              reducedMotion={reducedMotion}
              onReady={handleModelReady}
            />
            <Sparkles
              count={22}
              scale={2.6}
              size={1.4}
              speed={0.35}
              color="#E2BF7D"
              opacity={0.55}
            />
            <ContactShadows
              position={[0, -1.08, 0]}
              opacity={0.28}
              scale={4.5}
              resolution={256}
              frames={1}
              blur={2.5}
              far={2.2}
              color="#740D2B"
            />
          </Suspense>

          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableZoom
            minDistance={2.1}
            maxDistance={7.0}
            minPolarAngle={0.18}
            maxPolarAngle={Math.PI - 0.18}
            autoRotate={autoRotate}
            autoRotateSpeed={1.4}
          />

          <CameraController
            preset={preset}
            presetTick={presetTick}
            zoomStep={zoomSignal}
            controlsRef={controlsRef}
          />
        </Canvas>

        {!modelReady && (
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#FAF5EB]/85 backdrop-blur-[2px]">
            <div className="px-5 py-3 bg-[#FAF5EB] border border-[#C9A46A]/65 shadow-sm text-center">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#740D2B] font-semibold">
                Loading 3D Showcase
              </p>
              <p className="mt-1 text-xs text-[#5A4A46] animate-pulse">
                Preparing high-detail geometry…
              </p>
            </div>
          </div>
        )}
      </ModelErrorBoundary>

      {/* Camera View Presets (Top Left) */}
      <div className="absolute top-4 left-4 flex flex-wrap gap-1.5 z-20">
        {(['front', 'side', 'rear', 'top'] as StudioCameraPreset[]).map((view) => (
          <button
            key={view}
            type="button"
            onClick={() => {
              setPreset(view);
              setPresetTick((n) => n + 1);
            }}
            aria-label={`Set camera to ${view} view`}
            className={`px-3 py-1 text-[10.5px] uppercase tracking-[0.2em] border transition-colors cursor-pointer ${
              preset === view
                ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                : 'bg-[#FAF5EB]/90 text-[#490619] border-[#C9A46A]/55 hover:border-[#740D2B]'
            }`}
          >
            {view}
          </button>
        ))}
      </div>

      {/* Live Metal Pill (Top Right) */}
      <div className="hidden sm:flex items-center gap-2 absolute top-4 right-4 z-20 px-3 py-1 bg-[#FAF5EB]/90 border border-[#C9A46A]/50 text-[11px] text-[#490619]">
        <span
          className="w-2.5 h-2.5 rounded-full border border-[#740D2B]/30"
          style={{ backgroundColor: metalColor }}
        />
        <span>{metalLabel}</span>
      </div>

      {/* Minimal Animated Circular 360° Rotation Indicator & Instruction */}
      <div className="pointer-events-none absolute bottom-4 left-4 sm:left-1/2 sm:-translate-x-1/2 z-20 flex items-center gap-2.5 px-3.5 py-1.5 bg-[#FAF5EB]/90 border border-[#C9A46A]/45">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`text-[#740D2B] ${autoRotate && !reducedMotion ? 'animate-[spin_6s_linear_infinite]' : ''}`}
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="#C9A46A"
            strokeWidth="1.4"
            strokeDasharray="36 12"
          />
          <path d="M16 4.5L19 7L15.5 8.5" stroke="#740D2B" strokeWidth="1.4" />
        </svg>
        <span className="text-[11.5px] tracking-wide text-[#490619] font-medium whitespace-nowrap">
          Drag to discover every detail.
        </span>
      </div>

      {/* Interactive Controls (Bottom Right) */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1.5 z-20">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          aria-label={autoRotate ? 'Pause automatic rotation' : 'Play automatic rotation'}
          title={autoRotate ? 'Pause rotation' : 'Play rotation'}
          className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
        >
          {autoRotate ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button
          type="button"
          onClick={() => setZoomSignal((n) => (n >= 0 ? n + 1 : 1))}
          aria-label="Zoom in"
          title="Zoom in"
          className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          onClick={() => setZoomSignal((n) => (n <= 0 ? n - 1 : -1))}
          aria-label="Zoom out"
          title="Zoom out"
          className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          onClick={() => {
            setPreset('front');
            setPresetTick((n) => n + 1);
            controlsRef.current?.reset();
          }}
          aria-label="Reset camera position"
          title="Reset camera"
          className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          onClick={handleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen 360° view'}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          className="p-2 bg-[#FAF5EB]/95 border border-[#C9A46A]/60 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>
    </div>
  );
};
