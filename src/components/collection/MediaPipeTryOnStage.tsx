import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FaceLandmarker,
  FilesetResolver,
  HandLandmarker,
  type Category,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';
import {
  Camera,
  CameraOff,
  Download,
  ImagePlus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  METAL_CATALOG,
  type DiamondCollectionProduct,
  type MetalOption,
} from '../../data/diamondCollection';
import { prepareTryOnCutout, type TryOnPreparedAsset } from '../../utils/tryOnCutout';
import {
  analyzeRingFingerPose,
  RingTryOn3DEngine,
  smoothRingPose,
  type RingFingerId,
  type SmoothedRingPose,
} from '../../utils/ringTryOn3D';

interface MediaPipeTryOnStageProps {
  product: DiamondCollectionProduct;
  selectedMetal?: MetalOption;
}

type InputSource = 'camera' | 'photo';

interface SmoothedTransform {
  x: number;
  y: number;
  width: number;
  angle: number;
  opacity: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function smoothState(
  prev: SmoothedTransform | null,
  next: SmoothedTransform,
  alpha = 0.34
): SmoothedTransform {
  if (!prev) return next;
  return {
    x: lerp(prev.x, next.x, alpha),
    y: lerp(prev.y, next.y, alpha),
    width: lerp(prev.width, next.width, alpha),
    angle: lerpAngle(prev.angle, next.angle, alpha),
    opacity: lerp(prev.opacity, next.opacity, 0.3),
  };
}

function isHandCategory(cat: DiamondCollectionProduct['category']): boolean {
  return cat === 'rings' || cat === 'bracelets' || cat === 'bangles' || cat === 'cuffs';
}

const FINGER_OPTIONS: { id: RingFingerId; label: string }[] = [
  { id: 'ring', label: 'Ring Finger' },
  { id: 'middle', label: 'Middle' },
  { id: 'index', label: 'Index' },
  { id: 'pinky', label: 'Pinky' },
];

export const MediaPipeTryOnStage: React.FC<MediaPipeTryOnStageProps> = ({
  product,
  selectedMetal,
}) => {
  const handMode = isHandCategory(product.category);
  const ringModelUrl =
    product.category === 'rings' ? product.modelUrl ?? product.tryOnModelUrl ?? null : null;
  const use3DRing = Boolean(ringModelUrl);
  const activeMetal = selectedMetal ?? METAL_CATALOG[product.defaultMetalId];
  const needsPairSplit = product.id === 'pearl-blossom-diamond-jhumkas';
  const needsVelvetStrip = product.id === 'royal-emerald-bridal-necklace';

  const [sourceMode, setSourceMode] = useState<InputSource>('camera');
  const [modelReady, setModelReady] = useState(false);
  const [ring3DReady, setRing3DReady] = useState(!use3DRing);
  const [cameraActive, setCameraActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Initializing Google MediaPipe AI…');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showAdjust, setShowAdjust] = useState(true);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [selectedFinger, setSelectedFinger] = useState<RingFingerId>('ring');

  // Manual fine-adjustment offsets stacked smoothly on top of AI auto-placement
  const [scaleAdj, setScaleAdj] = useState(1);
  const [offsetXAdj, setOffsetXAdj] = useState(0);
  const [offsetYAdj, setOffsetYAdj] = useState(0);
  const [angleAdjDeg, setAngleAdjDeg] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const spriteRef = useRef<TryOnPreparedAsset | null>(null);
  const ringEngineRef = useRef<RingTryOn3DEngine | null>(null);
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const smoothPrimaryRef = useRef<SmoothedTransform | null>(null);
  const smoothSecondaryRef = useRef<SmoothedTransform | null>(null);
  const smoothRingRef = useRef<SmoothedRingPose | null>(null);
  const lastHandDetectionRef = useRef<{
    landmarks: NormalizedLandmark[];
    worldLandmarks: NormalizedLandmark[];
    handedness: Category[];
  } | null>(null);
  const lastFaceDetectionRef = useRef<NormalizedLandmark[] | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const runningModeRef = useRef<'VIDEO' | 'IMAGE'>('VIDEO');

  // Keep latest sliders & finger selection accessible inside animation loop without restarting detectors
  const adjRef = useRef({ scaleAdj, offsetXAdj, offsetYAdj, angleAdjDeg, selectedFinger });
  adjRef.current = { scaleAdj, offsetXAdj, offsetYAdj, angleAdjDeg, selectedFinger };

  const handleResetAdjustments = () => {
    setScaleAdj(1);
    setOffsetXAdj(0);
    setOffsetYAdj(0);
    setAngleAdjDeg(0);
  };

  const tryOnSrc = product.tryOnImage ?? product.image;

  // 1a. Prepare 3D Ring Try-On Engine & GLB model when product is a ring
  useEffect(() => {
    if (!use3DRing || !ringModelUrl) {
      setRing3DReady(true);
      return;
    }

    let active = true;
    setRing3DReady(false);
    smoothRingRef.current = null;

    if (!ringEngineRef.current) {
      try {
        ringEngineRef.current = new RingTryOn3DEngine();
      } catch {
        setRing3DReady(false);
        return;
      }
    }

    ringEngineRef.current
      .loadModel(ringModelUrl, activeMetal.metalColor)
      .then(() => {
        if (active) setRing3DReady(true);
      })
      .catch(() => {
        if (active) setRing3DReady(false);
      });

    return () => {
      active = false;
    };
  }, [activeMetal.metalColor, ringModelUrl, use3DRing]);

  // Dispose 3D ring engine cleanly on unmount
  useEffect(() => {
    return () => {
      ringEngineRef.current?.dispose();
      ringEngineRef.current = null;
    };
  }, []);

  // Update 3D metal color live without reloading GLB
  useEffect(() => {
    if (use3DRing && ringEngineRef.current) {
      ringEngineRef.current.setMetalColor(activeMetal.metalColor);
    }
  }, [activeMetal.metalColor, use3DRing]);

  // 1b. Prepare transparent jewel sprite cutout for non-3D-ring categories
  useEffect(() => {
    let active = true;
    smoothPrimaryRef.current = null;
    smoothSecondaryRef.current = null;
    smoothRingRef.current = null;
    lastHandDetectionRef.current = null;
    lastFaceDetectionRef.current = null;
    setScaleAdj(1);
    setOffsetXAdj(0);
    setOffsetYAdj(0);
    setAngleAdjDeg(0);
    setSnapshotUrl(null);

    if (use3DRing) {
      spriteRef.current = null;
      return () => {
        active = false;
      };
    }

    prepareTryOnCutout(tryOnSrc, {
      splitPair: needsPairSplit,
      stripVelvet: needsVelvetStrip,
    })
      .then((asset) => {
        if (active) spriteRef.current = asset;
      })
      .catch(() => {
        if (active) spriteRef.current = null;
      });

    return () => {
      active = false;
    };
  }, [needsPairSplit, needsVelvetStrip, tryOnSrc, use3DRing]);

  // 2. Initialize Google MediaPipe FaceLandmarker or HandLandmarker
  useEffect(() => {
    let disposed = false;
    setModelReady(false);
    setErrorMessage(null);
    setStatusMessage(
      handMode
        ? 'Loading Google MediaPipe Hand Tracking…'
        : 'Loading Google MediaPipe Face Tracking…'
    );

    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        if (disposed) return;

        if (handMode) {
          let hand: HandLandmarker;
          try {
            hand = await HandLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: '/mediapipe/models/hand_landmarker.task',
                delegate: 'GPU',
              },
              runningMode: 'VIDEO',
              numHands: 1,
              minHandDetectionConfidence: 0.55,
              minHandPresenceConfidence: 0.55,
              minTrackingConfidence: 0.55,
            });
          } catch {
            hand = await HandLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: '/mediapipe/models/hand_landmarker.task',
                delegate: 'CPU',
              },
              runningMode: 'VIDEO',
              numHands: 1,
              minHandDetectionConfidence: 0.55,
              minHandPresenceConfidence: 0.55,
              minTrackingConfidence: 0.55,
            });
          }
          if (disposed) {
            hand.close();
            return;
          }
          handLandmarkerRef.current = hand;
          runningModeRef.current = 'VIDEO';
        } else {
          let face: FaceLandmarker;
          try {
            face = await FaceLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: '/mediapipe/models/face_landmarker.task',
                delegate: 'GPU',
              },
              runningMode: 'VIDEO',
              numFaces: 1,
            });
          } catch {
            face = await FaceLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath: '/mediapipe/models/face_landmarker.task',
                delegate: 'CPU',
              },
              runningMode: 'VIDEO',
              numFaces: 1,
            });
          }
          if (disposed) {
            face.close();
            return;
          }
          faceLandmarkerRef.current = face;
          runningModeRef.current = 'VIDEO';
        }

        setModelReady(true);
        setStatusMessage(
          handMode
            ? 'AI ready — hold your hand clearly in view'
            : 'AI ready — face centered for automatic fit'
        );
      } catch (err) {
        if (!disposed) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Could not initialize MediaPipe AI engine.'
          );
        }
      }
    };

    void init();

    return () => {
      disposed = true;
      faceLandmarkerRef.current?.close();
      faceLandmarkerRef.current = null;
      handLandmarkerRef.current?.close();
      handLandmarkerRef.current = null;
    };
  }, [handMode]);

  // Draw helper for 3D Ring Try-On with occlusion & visibility gating
  const draw3DRingFromHand = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      W: number,
      H: number,
      hand: {
        landmarks: NormalizedLandmark[];
        worldLandmarks: NormalizedLandmark[];
        handedness: Category[];
      } | null,
      mirrored: boolean,
      advanceSmooth: boolean
    ): { visible: boolean; status: string } => {
      const engine = ringEngineRef.current;
      if (!engine || !engine.isReady()) {
        return { visible: false, status: 'Loading 3D ring model…' };
      }
      if (!hand) {
        smoothRingRef.current = null;
        return {
          visible: false,
          status: 'No hand detected — show your finger clearly to fit the 3D ring',
        };
      }

      const {
        scaleAdj: sAdj,
        offsetXAdj: ox,
        offsetYAdj: oy,
        angleAdjDeg: aDeg,
        selectedFinger: fingerId,
      } = adjRef.current;

      const pose = analyzeRingFingerPose({
        landmarks: hand.landmarks,
        worldLandmarks: hand.worldLandmarks,
        handedness: hand.handedness,
        frameWidth: W,
        frameHeight: H,
        mirrored,
        fingerId,
      });

      if (!pose.visible) {
        smoothRingRef.current = null;
        const msg =
          pose.reason === 'finger-out-of-frame'
            ? 'Keep your entire finger inside the frame to fit the 3D ring'
            : pose.reason === 'finger-occluded'
              ? 'Finger hidden or folded tightly — open hand slightly to fit the 3D ring'
              : 'Hold your hand steady in clear light to track the finger';
        return { visible: false, status: msg };
      }

      const nextSmoothed = advanceSmooth
        ? smoothRingPose(smoothRingRef.current, pose, 0.44)
        : smoothRingRef.current ?? smoothRingPose(null, pose, 1);
      smoothRingRef.current = nextSmoothed;

      const webglCanvas = engine.render({
        width: W,
        height: H,
        pose: nextSmoothed,
        rawPose: pose,
        adjustments: {
          scaleAdj: sAdj,
          offsetXAdj: ox,
          offsetYAdj: oy,
          angleAdjDeg: aDeg,
        },
      });

      if (webglCanvas) {
        ctx.save();
        ctx.shadowColor = 'rgba(28, 10, 8, 0.24)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.drawImage(webglCanvas, 0, 0, W, H);
        ctx.restore();
      }

      const sideLabel =
        pose.facingSide === 'back'
          ? 'Back of Hand'
          : pose.facingSide === 'palm'
            ? 'Palm Side'
            : 'Side Profile';
      const foldNote = pose.isFolded ? ' • Folded Fit' : '';
      return {
        visible: true,
        status: `3D Ring Fitted (${sideLabel}${foldNote}) • ${activeMetal.label}`,
      };
    },
    [activeMetal.label]
  );

  // Draw helper given detected landmarks + frame dimensions (2D sprite items & fallback)
  const drawOverlayFromLandmarks = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      W: number,
      H: number,
      landmarks: NormalizedLandmark[] | null,
      mirrored: boolean
    ) => {
      const asset = spriteRef.current;
      if (!asset || !landmarks || landmarks.length === 0) return;

      const { scaleAdj: sAdj, offsetXAdj: ox, offsetYAdj: oy, angleAdjDeg: aDeg } =
        adjRef.current;
      const radAdj = (aDeg * Math.PI) / 180;

      const pt = (idx: number) => {
        const l = landmarks[idx];
        return {
          x: (mirrored ? 1 - l.x : l.x) * W,
          y: l.y * H,
        };
      };

      const drawSprite = (
        sprite: TryOnPreparedAsset['primary'],
        tr: SmoothedTransform,
        anchorYRatio = 0.5
      ) => {
        const w = tr.width * sAdj;
        const h = w * (sprite.height / Math.max(1, sprite.width));
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, tr.opacity));
        ctx.translate(tr.x + ox, tr.y + oy);
        ctx.rotate(tr.angle + radAdj);
        ctx.shadowColor = 'rgba(33, 12, 18, 0.28)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(sprite.canvas, -w / 2, -h * anchorYRatio, w, h);
        ctx.restore();
      };

      if (handMode) {
        if (product.category === 'rings') {
          // Ring finger base knuckle (13) & middle joint (14), middle MCP (9) for width
          const mcp = pt(13);
          const pip = pt(14);
          const midMcp = pt(9);

          const cx = lerp(mcp.x, pip.x, 0.46);
          const cy = lerp(mcp.y, pip.y, 0.46);
          const fingerSpan = Math.hypot(midMcp.x - mcp.x, midMcp.y - mcp.y);
          const fingerAngle = Math.atan2(pip.y - mcp.y, pip.x - mcp.x) + Math.PI / 2;

          const smoothed = smoothState(smoothPrimaryRef.current, {
            x: cx,
            y: cy,
            width: Math.max(24, fingerSpan * 1.18),
            angle: fingerAngle,
            opacity: 1,
          });
          smoothPrimaryRef.current = smoothed;
          drawSprite(asset.primary, smoothed, 0.5);
        } else {
          // Wrist (0), index MCP (5), pinky MCP (17), middle MCP (9)
          const wrist = pt(0);
          const idxMcp = pt(5);
          const pinkyMcp = pt(17);
          const midMcp = pt(9);

          const wristSpan = Math.hypot(pinkyMcp.x - idxMcp.x, pinkyMcp.y - idxMcp.y);
          const palmDirX = midMcp.x - wrist.x;
          const palmDirY = midMcp.y - wrist.y;
          const wristAngle = Math.atan2(pinkyMcp.y - idxMcp.y, pinkyMcp.x - idxMcp.x);

          // Shift slightly below wrist bone toward forearm
          const cx = wrist.x - palmDirX * 0.14;
          const cy = wrist.y - palmDirY * 0.14;

          const widthMult =
            product.category === 'bangles' || product.category === 'cuffs' ? 1.28 : 1.18;

          const smoothed = smoothState(smoothPrimaryRef.current, {
            x: cx,
            y: cy,
            width: Math.max(48, wristSpan * widthMult),
            angle: wristAngle,
            opacity: 1,
          });
          smoothPrimaryRef.current = smoothed;
          drawSprite(asset.primary, smoothed, 0.5);
        }
        return;
      }

      // Face-based placement (Necklaces, Chokers, Pendants, Earrings)
      const top = pt(10);
      const chin = pt(152);
      const leftCheek = pt(234);
      const rightCheek = pt(454);
      const nose = pt(1);

      // Ensure left/right ordering remains consistent even in mirrored mode
      const lSide = leftCheek.x <= rightCheek.x ? leftCheek : rightCheek;
      const rSide = leftCheek.x <= rightCheek.x ? rightCheek : leftCheek;

      const jawW = Math.hypot(rSide.x - lSide.x, rSide.y - lSide.y);
      const faceH = Math.hypot(chin.x - top.x, chin.y - top.y);
      const headAngle = Math.atan2(rSide.y - lSide.y, rSide.x - lSide.x);

      if (product.category === 'earrings') {
        const lLow = pt(177);
        const rLow = pt(401);
        const lJawLow = lSide === leftCheek ? lLow : rLow;
        const rJawLow = rSide === rightCheek ? rLow : lLow;

        // Horizontal yaw visibility ratio
        const spanX = Math.max(1, rSide.x - lSide.x);
        const yawRatio = (nose.x - lSide.x) / spanX; // ~0.5 facing straight

        const leftVis = Math.max(0.15, Math.min(1, yawRatio * 1.9));
        const rightVis = Math.max(0.15, Math.min(1, (1 - yawRatio) * 1.9));

        const earScale = needsPairSplit ? 0.26 : 0.21;
        const earW = Math.max(22, faceH * earScale);

        const lx = lerp(lSide.x, lJawLow.x, 0.62) - jawW * 0.045;
        const ly = lerp(lSide.y, lJawLow.y, 0.62) + faceH * 0.02;

        const rx = lerp(rSide.x, rJawLow.x, 0.62) + jawW * 0.045;
        const ry = lerp(rSide.y, rJawLow.y, 0.62) + faceH * 0.02;

        const smL = smoothState(smoothPrimaryRef.current, {
          x: lx,
          y: ly,
          width: earW,
          angle: headAngle * 0.45,
          opacity: leftVis,
        });
        const smR = smoothState(smoothSecondaryRef.current, {
          x: rx,
          y: ry,
          width: earW,
          angle: headAngle * 0.45,
          opacity: rightVis,
        });

        smoothPrimaryRef.current = smL;
        smoothSecondaryRef.current = smR;

        drawSprite(asset.primary, smL, 0.14);
        drawSprite(asset.secondary ?? asset.primary, smR, 0.14);
      } else {
        // Necklaces, Chokers & Pendants
        const downX = -Math.sin(headAngle);
        const downY = Math.cos(headAngle);

        let dropFactor = 0.52;
        let widthFactor = 1.38;
        if (product.category === 'chokers') {
          dropFactor = 0.34;
          widthFactor = 1.08;
        } else if (product.category === 'pendants') {
          dropFactor = 0.5;
          widthFactor = 0.56;
        }

        const cx = chin.x + downX * (faceH * dropFactor);
        const cy = chin.y + downY * (faceH * dropFactor);

        const sm = smoothState(smoothPrimaryRef.current, {
          x: cx,
          y: cy,
          width: Math.max(64, jawW * widthFactor),
          angle: headAngle,
          opacity: 1,
        });
        smoothPrimaryRef.current = sm;
        drawSprite(asset.primary, sm, 0.42);
      }
    },
    [handMode, needsPairSplit, product.category]
  );

  // 3. Manage Webcam Stream
  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setErrorMessage(null);
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        await v.play();
      }
      setCameraActive(true);
    } catch {
      setCameraActive(false);
      setErrorMessage(
        'Camera access was blocked or unavailable. You can upload a photo below to try this jewellery with Google MediaPipe AI.'
      );
    }
  }, [stopCamera]);

  useEffect(() => {
    if (sourceMode === 'camera') {
      void startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [sourceMode, startCamera, stopCamera]);

  // 4. Real-time Video Loop when in Camera mode
  useEffect(() => {
    if (sourceMode !== 'camera' || !cameraActive || !modelReady) return;
    let active = true;

    const ensureVideoMode = async () => {
      if (runningModeRef.current !== 'VIDEO') {
        if (handMode && handLandmarkerRef.current) {
          await handLandmarkerRef.current.setOptions({ runningMode: 'VIDEO' });
        } else if (!handMode && faceLandmarkerRef.current) {
          await faceLandmarkerRef.current.setOptions({ runningMode: 'VIDEO' });
        }
        runningModeRef.current = 'VIDEO';
      }
    };

    const tick = async () => {
      if (!active) return;
      await ensureVideoMode();
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      const vw = video.videoWidth || 960;
      const vh = video.videoHeight || 720;
      if (canvas.width !== vw || canvas.height !== vh) {
        canvas.width = vw;
        canvas.height = vh;
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw mirrored selfie video frame
        ctx.save();
        ctx.translate(vw, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, vw, vh);
        ctx.restore();

        const nowMs = performance.now();
        const isNewFrame = video.currentTime !== lastVideoTimeRef.current;

        if (isNewFrame) {
          lastVideoTimeRef.current = video.currentTime;
          if (handMode && handLandmarkerRef.current) {
            const res = handLandmarkerRef.current.detectForVideo(video, nowMs);
            const handLms = res.landmarks?.[0] ?? null;
            const worldLms = res.worldLandmarks?.[0] ?? null;
            const handed = res.handednesses?.[0] ?? [];

            if (handLms && worldLms) {
              lastHandDetectionRef.current = {
                landmarks: handLms,
                worldLandmarks: worldLms,
                handedness: handed,
              };
            } else {
              lastHandDetectionRef.current = null;
              smoothRingRef.current = null;
              smoothPrimaryRef.current = null;
            }

            if (use3DRing) {
              const out = draw3DRingFromHand(
                ctx,
                vw,
                vh,
                lastHandDetectionRef.current,
                true,
                true
              );
              setStatusMessage(out.status);
            } else if (handLms) {
              setStatusMessage('Hand tracked • Auto-aligned to your silhouette');
              drawOverlayFromLandmarks(ctx, vw, vh, handLms, true);
            } else {
              setStatusMessage('Hold your wrist in view for automatic sizing');
            }
          } else if (!handMode && faceLandmarkerRef.current) {
            const res = faceLandmarkerRef.current.detectForVideo(video, nowMs);
            const faceLms = res.faceLandmarks?.[0] ?? null;
            lastFaceDetectionRef.current = faceLms;
            if (faceLms) {
              setStatusMessage('Face tracked • Auto-scaled & aligned in real time');
              drawOverlayFromLandmarks(ctx, vw, vh, faceLms, true);
            } else {
              smoothPrimaryRef.current = null;
              smoothSecondaryRef.current = null;
              setStatusMessage('Center your face & shoulders for automatic fit');
            }
          }
        } else {
          // Redraw latest tracked state smoothly between camera frames without flicker
          if (handMode) {
            if (use3DRing) {
              if (lastHandDetectionRef.current) {
                draw3DRingFromHand(ctx, vw, vh, lastHandDetectionRef.current, true, false);
              }
            } else if (lastHandDetectionRef.current) {
              drawOverlayFromLandmarks(
                ctx,
                vw,
                vh,
                lastHandDetectionRef.current.landmarks,
                true
              );
            }
          } else if (lastFaceDetectionRef.current) {
            drawOverlayFromLandmarks(ctx, vw, vh, lastFaceDetectionRef.current, true);
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [
    cameraActive,
    draw3DRingFromHand,
    drawOverlayFromLandmarks,
    handMode,
    modelReady,
    product.category,
    sourceMode,
    use3DRing,
  ]);

  // 5. Render Uploaded Photo with MediaPipe IMAGE detection whenever sliders, metal, or photo change
  const renderUploadedPhoto = useCallback(async () => {
    const img = photoImgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas || !modelReady) return;

    const maxW = 1080;
    const scale = Math.min(1, maxW / Math.max(img.naturalWidth, img.naturalHeight));
    const W = Math.max(320, Math.round(img.naturalWidth * scale));
    const H = Math.max(240, Math.round(img.naturalHeight * scale));
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, W, H);

    if (runningModeRef.current !== 'IMAGE') {
      if (handMode && handLandmarkerRef.current) {
        await handLandmarkerRef.current.setOptions({ runningMode: 'IMAGE' });
      } else if (!handMode && faceLandmarkerRef.current) {
        await faceLandmarkerRef.current.setOptions({ runningMode: 'IMAGE' });
      }
      runningModeRef.current = 'IMAGE';
    }

    smoothPrimaryRef.current = null;
    smoothSecondaryRef.current = null;
    smoothRingRef.current = null;

    if (handMode && handLandmarkerRef.current) {
      const res = handLandmarkerRef.current.detect(img);
      const handLms = res.landmarks?.[0] ?? null;
      const worldLms = res.worldLandmarks?.[0] ?? null;
      const handed = res.handednesses?.[0] ?? [];

      if (use3DRing) {
        const handPayload =
          handLms && worldLms
            ? { landmarks: handLms, worldLandmarks: worldLms, handedness: handed }
            : null;
        const out = draw3DRingFromHand(ctx, W, H, handPayload, false, false);
        setStatusMessage(
          out.visible
            ? `${out.status} • Use sliders below to fine-tune`
            : out.status
        );
      } else if (handLms) {
        setStatusMessage('Hand landmarks detected • Use sliders below to fine-tune');
        drawOverlayFromLandmarks(ctx, W, H, handLms, false);
      } else {
        setStatusMessage('No hand detected in photo — try a clear hand/wrist photo');
      }
    } else if (!handMode && faceLandmarkerRef.current) {
      const res = faceLandmarkerRef.current.detect(img);
      const faceLms = res.faceLandmarks?.[0] ?? null;
      if (faceLms) {
        setStatusMessage('Face landmarks detected • Use sliders below to fine-tune');
        drawOverlayFromLandmarks(ctx, W, H, faceLms, false);
      } else {
        setStatusMessage('No face detected in photo — try a front portrait photo');
      }
    }
  }, [draw3DRingFromHand, drawOverlayFromLandmarks, handMode, modelReady, use3DRing]);

  useEffect(() => {
    if (sourceMode === 'photo' && uploadedPhotoUrl && modelReady) {
      void renderUploadedPhoto();
    }
  }, [
    activeMetal.metalColor,
    angleAdjDeg,
    modelReady,
    offsetXAdj,
    offsetYAdj,
    renderUploadedPhoto,
    ring3DReady,
    scaleAdj,
    selectedFinger,
    sourceMode,
    uploadedPhotoUrl,
  ]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      photoImgRef.current = img;
      setUploadedPhotoUrl(url);
      setSourceMode('photo');
      setErrorMessage(null);
    };
    img.src = url;
  };

  const handleCaptureSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setSnapshotUrl(dataUrl);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${product.slug}-tryon.png`;
    a.click();
  };

  return (
    <div className="w-full bg-[#FAF5EB]">
      {/* Hidden source video for MediaPipe webcam frames */}
      <video ref={videoRef} playsInline muted className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* Main Composite Stage */}
      <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[580px] bg-[#1F070E] flex items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain"
        />

        {/* Top AI Status Pill */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FAF5EB]/92 border border-[#C9A46A]/65 text-[11px] font-medium text-[#490619]">
            <Sparkles size={13} className="text-[#740D2B]" />
            <span>Google MediaPipe AI • {statusMessage}</span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSourceMode('camera')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider border cursor-pointer transition-colors ${
                sourceMode === 'camera'
                  ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                  : 'bg-[#FAF5EB]/92 text-[#490619] border-[#C9A46A]/60 hover:border-[#740D2B]'
              }`}
            >
              <Camera size={13} />
              <span>Live Camera</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider border cursor-pointer transition-colors ${
                sourceMode === 'photo'
                  ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                  : 'bg-[#FAF5EB]/92 text-[#490619] border-[#C9A46A]/60 hover:border-[#740D2B]'
              }`}
            >
              <ImagePlus size={13} />
              <span>Upload Photo</span>
            </button>
          </div>
        </div>

        {/* Fallback overlay when Camera isn't granted & no photo uploaded */}
        {sourceMode === 'camera' && !cameraActive && (
          <div className="absolute inset-0 z-10 bg-[#FAF5EB]/96 flex flex-col items-center justify-center p-6 text-center">
            <CameraOff size={34} className="text-[#740D2B] mb-3" />
            <h3 className="font-display text-2xl font-semibold text-[#490619]">
              Virtual AI Jewellery Try-On
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#5A4A46] max-w-md leading-relaxed">
              {errorMessage ||
                'Allow camera access or upload a photo to preview this creation scaled & fitted automatically via Google MediaPipe.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void startCamera()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#740D2B] text-[#FAF5EB] text-xs uppercase tracking-[0.18em] cursor-pointer hover:bg-[#5E0A22]"
              >
                <Camera size={14} />
                <span>Enable Camera</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#740D2B] text-[#740D2B] text-xs uppercase tracking-[0.18em] cursor-pointer hover:bg-[#740D2B]/8"
              >
                <ImagePlus size={14} />
                <span>Try With a Photo</span>
              </button>
            </div>
          </div>
        )}

        {/* Bottom-right Quick Actions */}
        {(cameraActive || (sourceMode === 'photo' && uploadedPhotoUrl)) && (
          <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdjust((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF5EB]/95 border border-[#C9A46A]/65 text-[11px] uppercase tracking-wider text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
            >
              <SlidersHorizontal size={13} />
              <span>{showAdjust ? 'Hide Adjust' : 'Adjust Fit'}</span>
            </button>

            <button
              type="button"
              onClick={handleCaptureSnapshot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#740D2B] border border-[#C9A46A]/60 text-[11px] uppercase tracking-wider text-[#FAF5EB] hover:bg-[#5E0A22] transition-colors cursor-pointer"
            >
              <Download size={13} />
              <span>Capture Look</span>
            </button>
          </div>
        )}
      </div>

      {/* Live Fine-Adjust Controls Bar (Finger Picker, Size, Up/Down, Left/Right, Rotation + Auto-Fit Reset) */}
      {showAdjust && (
        <div className="border-t border-[#C9A46A]/35 bg-[#F6EFE2] px-4 py-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#740D2B] font-semibold">
              {use3DRing
                ? '3D Ring Fit & Finger Controls'
                : 'Fine-Tune Fit (Auto-Adjusted by AI)'}
            </span>

            <div className="flex items-center gap-2">
              {use3DRing && (
                <div className="flex items-center gap-1">
                  {FINGER_OPTIONS.map((f) => {
                    const active = selectedFinger === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          smoothRingRef.current = null;
                          setSelectedFinger(f.id);
                        }}
                        className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                            : 'bg-[#FAF5EB] text-[#490619] border-[#C9A46A]/55 hover:border-[#740D2B]'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={handleResetAdjustments}
                className="inline-flex items-center gap-1 text-[11px] text-[#740D2B] hover:underline cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Reset Auto-Fit</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-[#490619]">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Size</span>
                <span className="font-semibold">{Math.round(scaleAdj * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.02}
                value={scaleAdj}
                onChange={(e) => setScaleAdj(Number(e.target.value))}
                className="w-full accent-[#740D2B] cursor-pointer"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Up / Down</span>
                <span className="font-semibold">{offsetYAdj}px</span>
              </div>
              <input
                type="range"
                min={-120}
                max={120}
                step={2}
                value={offsetYAdj}
                onChange={(e) => setOffsetYAdj(Number(e.target.value))}
                className="w-full accent-[#740D2B] cursor-pointer"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Left / Right</span>
                <span className="font-semibold">{offsetXAdj}px</span>
              </div>
              <input
                type="range"
                min={-120}
                max={120}
                step={2}
                value={offsetXAdj}
                onChange={(e) => setOffsetXAdj(Number(e.target.value))}
                className="w-full accent-[#740D2B] cursor-pointer"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Tilt</span>
                <span className="font-semibold">{angleAdjDeg}°</span>
              </div>
              <input
                type="range"
                min={-35}
                max={35}
                step={1}
                value={angleAdjDeg}
                onChange={(e) => setAngleAdjDeg(Number(e.target.value))}
                className="w-full accent-[#740D2B] cursor-pointer"
              />
            </label>
          </div>

          {snapshotUrl && (
            <p className="text-[11px] text-[#740D2B]">
              Snapshot downloaded cleanly as <span className="font-medium">{product.slug}-tryon.png</span>.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
