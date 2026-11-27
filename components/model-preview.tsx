"use client";

import {
  ContactShadows,
  MeshTransmissionMaterial,
  OrbitControls,
} from "@react-three/drei";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import {
  Fragment,
  forwardRef,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { LocalRoomEnvironment } from "@/components/local-room-environment";
import { useI18n } from "@/lib/i18n";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import {
  buildMedalGroup,
  disposeObject3D,
  updateMedalGroupHighlight,
} from "@/lib/model-builder";
import {
  HOME_PREVIEW_ROTATION_X,
  HOME_PREVIEW_ROTATION_Y,
} from "@/lib/preview-pose";
import type { MedalSettings } from "@/lib/types";

interface ModelPreviewProps {
  cameraViewRequest?: CameraViewRequest | null;
  isLayoutTransitioning?: boolean;
  onPathTracingError?: (message: string) => void;
  pathTracingEnabled?: boolean;
  svgText: string;
  settings: MedalSettings;
  highlightedPathIndex: number | null;
}

export interface ModelPreviewHandle {
  captureTransparentPng: () => Promise<Blob>;
}

export type CameraViewPresetId =
  | "front"
  | "upper-right"
  | "upper-left"
  | "right"
  | "left"
  | "top";

export interface CameraViewRequest {
  id: CameraViewPresetId;
  version: number;
}

const CAMERA_PRESET_DISTANCE = 10.5;
const CAMERA_VIEW_DIRECTIONS: Record<CameraViewPresetId, THREE.Vector3Tuple> = {
  front: [0, 0, 1],
  "upper-right": [-0.46, 0.34, 0.82],
  "upper-left": [0.46, 0.34, 0.82],
  right: [-0.78, 0, 0.62],
  left: [0.78, 0, 0.62],
  top: [0, 0.78, 0.62],
};

function CameraViewController({
  controlsRef,
  request,
}: {
  controlsRef: RefObject<OrbitControlsImpl | null>;
  request?: CameraViewRequest | null;
}) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const animationRef = useRef<{
    from: THREE.Vector3;
    fromUp: THREE.Vector3;
    startedAt: number;
    to: THREE.Vector3;
    toUp: THREE.Vector3;
  } | null>(null);

  useEffect(() => {
    if (!request) return;
    const modelRotation = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(HOME_PREVIEW_ROTATION_X, HOME_PREVIEW_ROTATION_Y, 0),
    );
    const to = new THREE.Vector3(...CAMERA_VIEW_DIRECTIONS[request.id])
      .normalize()
      .applyQuaternion(modelRotation)
      .multiplyScalar(CAMERA_PRESET_DISTANCE);
    const toUp = new THREE.Vector3(0, 1, 0)
      .applyQuaternion(modelRotation)
      .normalize();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.copy(to);
      camera.up.copy(toUp);
      controlsRef.current?.target.set(0, 0, 0);
      controlsRef.current?.update();
      camera.lookAt(0, 0, 0);
      animationRef.current = null;
    } else {
      animationRef.current = {
        from: camera.position.clone(),
        fromUp: camera.up.clone(),
        startedAt: performance.now(),
        to,
        toUp,
      };
    }
    invalidate();
  }, [camera, controlsRef, invalidate, request]);

  useFrame(() => {
    const animation = animationRef.current;
    if (!animation) return;
    const elapsed = performance.now() - animation.startedAt;
    const progress = Math.min(elapsed / 420, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    camera.position.lerpVectors(animation.from, animation.to, eased);
    camera.up.lerpVectors(animation.fromUp, animation.toUp, eased).normalize();
    controlsRef.current?.target.set(0, 0, 0);
    controlsRef.current?.update();
    camera.lookAt(0, 0, 0);
    invalidate();
    if (progress === 1) animationRef.current = null;
  });

  return null;
}

interface ModelBuildInput {
  settings: MedalSettings;
  svgText: string;
}

interface GlassMaterialMetadata {
  attenuationColor: string;
  attenuationDistance: number;
  clearcoat: number;
  clearcoatRoughness: number;
  color: string;
  displayColor: string;
  ior: number;
  roughness: number;
  thickness: number;
  transmission: number;
}

function getGlassMaterialMetadata(
  mesh: THREE.Mesh,
): GlassMaterialMetadata | null {
  if (Array.isArray(mesh.material)) return null;
  const metadata = mesh.material.userData.medalForgeGlass;
  if (!metadata || typeof metadata !== "object") return null;
  return metadata as GlassMaterialMetadata;
}

export function GlassMaterialPortals({ group }: { group: THREE.Group }) {
  const transmissionBackground = useMemo(
    () => new THREE.Color("#f8f5ed"),
    [],
  );
  const glassMeshes = useMemo(() => {
    const meshes: Array<{
      mesh: THREE.Mesh;
      metadata: GlassMaterialMetadata;
    }> = [];

    group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const metadata = getGlassMaterialMetadata(object);
      if (metadata) meshes.push({ mesh: object, metadata });
    });

    return meshes;
  }, [group]);

  return glassMeshes.map(({ mesh, metadata }) => (
    <Fragment key={mesh.uuid}>
      {createPortal(
        <MeshTransmissionMaterial
          anisotropicBlur={0.08}
          attenuationColor={metadata.attenuationColor}
          attenuationDistance={metadata.attenuationDistance}
          background={transmissionBackground}
          backside
          backsideEnvMapIntensity={1.4}
          backsideResolution={256}
          backsideThickness={metadata.thickness * 1.35}
          chromaticAberration={0.006}
          clearcoat={metadata.clearcoat}
          clearcoatRoughness={metadata.clearcoatRoughness}
          color={metadata.displayColor}
          emissive={metadata.displayColor}
          emissiveIntensity={0.62}
          envMapIntensity={1.8}
          ior={metadata.ior}
          resolution={384}
          roughness={metadata.roughness}
          samples={6}
          thickness={metadata.thickness}
          transmission={metadata.transmission}
        />,
        mesh,
      )}
    </Fragment>
  ));
}

function MedalModel({
  svgText,
  settings,
  highlightedPathIndex,
  pathTracingEnabled,
}: ModelPreviewProps) {
  const invalidate = useThree((state) => state.invalidate);
  const group = useMemo(
    () => buildMedalGroup(svgText, settings),
    [settings, svgText],
  );

  useEffect(() => {
    updateMedalGroupHighlight(group, highlightedPathIndex);
    invalidate();
  }, [group, highlightedPathIndex, invalidate]);

  useEffect(() => {
    return () => disposeObject3D(group);
  }, [group]);

  return (
    <>
      <primitive object={group} />
      {!pathTracingEnabled ? <GlassMaterialPortals group={group} /> : null}
    </>
  );
}

function PathTracingRenderer({
  onError,
  onSamplesChange,
  sceneKey,
}: {
  onError?: (message: string) => void;
  onSamplesChange: (samples: number) => void;
  sceneKey: string;
}) {
  const maxSamples = 256;
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const getThreeState = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  const scene = useThree((state) => state.scene);
  const tracerRef = useRef<
    import("three-gpu-pathtracer").WebGLPathTracer | null
  >(null);
  const cameraMatrixRef = useRef(new THREE.Matrix4());
  const environmentRef = useRef<THREE.Texture | null>(null);
  const originalEnvironmentRef = useRef<THREE.Texture | null>(null);
  const originalEnvironmentIntensityRef = useRef(1);
  const pathEnvironmentRef = useRef<THREE.Texture | null>(null);
  const lastReportedAtRef = useRef(0);
  const lastReportedSamplesRef = useRef(-1);

  useEffect(() => {
    let cancelled = false;
    const tracingScene = getThreeState().scene;

    async function setupPathTracer() {
      try {
        const { GradientEquirectTexture, WebGLPathTracer } = await import(
          "three-gpu-pathtracer"
        );
        if (cancelled) return;

        const studioEnvironment = new GradientEquirectTexture(128);
        studioEnvironment.topColor.set("#fffdf7");
        studioEnvironment.bottomColor.set("#aeb8c5");
        studioEnvironment.exponent = 1.6;
        studioEnvironment.update();
        originalEnvironmentRef.current = tracingScene.environment;
        originalEnvironmentIntensityRef.current = tracingScene.environmentIntensity;
        pathEnvironmentRef.current = studioEnvironment;
        tracingScene.environment = studioEnvironment;
        tracingScene.environmentIntensity = 1.35;

        const tracer = new WebGLPathTracer(gl);
        tracer.bounces = 8;
        tracer.transmissiveBounces = 12;
        tracer.tiles.set(2, 2);
        tracer.renderScale = 0.72;
        tracer.dynamicLowRes = true;
        tracer.lowResScale = 0.25;
        tracer.minSamples = 1;
        tracer.renderDelay = 0;
        tracer.fadeDuration = 180;
        tracer.filterGlossyFactor = 0.08;
        tracer.rasterizeScene = true;
        tracer.setScene(tracingScene, camera);
        cameraMatrixRef.current.copy(camera.matrixWorld);
        environmentRef.current = tracingScene.environment;
        tracerRef.current = tracer;
        onSamplesChange(0);
        invalidate();
      } catch (error) {
        if (!cancelled) {
          onError?.(
            error instanceof Error ? error.message : "Unknown renderer error",
          );
        }
      }
    }

    void setupPathTracer();

    return () => {
      cancelled = true;
      tracerRef.current?.dispose();
      tracerRef.current = null;
      if (tracingScene.environment === pathEnvironmentRef.current) {
        tracingScene.environment = originalEnvironmentRef.current;
        tracingScene.environmentIntensity = originalEnvironmentIntensityRef.current;
      }
      pathEnvironmentRef.current?.dispose();
      pathEnvironmentRef.current = null;
      originalEnvironmentRef.current = null;
      gl.setRenderTarget(null);
      invalidate();
    };
  }, [camera, getThreeState, gl, invalidate, onError, onSamplesChange]);

  useEffect(() => {
    const tracer = tracerRef.current;
    if (!tracer) return;
    tracer.setScene(scene, camera);
    cameraMatrixRef.current.copy(camera.matrixWorld);
    environmentRef.current = scene.environment;
    onSamplesChange(0);
  }, [camera, onSamplesChange, scene, sceneKey]);

  useFrame(() => {
    const tracer = tracerRef.current;
    if (!tracer) {
      gl.render(scene, camera);
      return;
    }

    camera.updateMatrixWorld();
    if (!cameraMatrixRef.current.equals(camera.matrixWorld)) {
      cameraMatrixRef.current.copy(camera.matrixWorld);
      tracer.updateCamera();
      tracer.reset();
      onSamplesChange(0);
    }

    if (environmentRef.current !== scene.environment) {
      environmentRef.current = scene.environment;
      tracer.setScene(scene, camera);
    }

    if (tracer.samples < maxSamples) {
      tracer.renderSample();
    }
    const now = performance.now();
    if (
      tracer.samples !== lastReportedSamplesRef.current &&
      now - lastReportedAtRef.current >= 250
    ) {
      lastReportedAtRef.current = now;
      lastReportedSamplesRef.current = tracer.samples;
      onSamplesChange(Math.min(maxSamples, Math.floor(tracer.samples)));
    }
  }, 1);

  return null;
}

function AnimatedCameraResizer({ active }: { active: boolean }) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!active) return undefined;
    const element = gl.domElement.closest(".model-preview-slot");
    if (!element) return undefined;
    let frame = 0;

    const resize = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (camera instanceof THREE.PerspectiveCamera) {
            camera.aspect = rect.width / rect.height;
            camera.updateProjectionMatrix();
          }
          invalidate();
        }
      });
    };

    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [active, camera, gl, invalidate]);

  return null;
}

function FloorGrid() {
  return (
    <gridHelper
      args={[8, 16, "#4a5462", "#242d38"]}
      position={[0, 0, -0.56]}
      rotation={[Math.PI / 2, 0, 0]}
      userData={{ excludeFromTransparentPng: true }}
    />
  );
}

function DirectionalShadowCatcher() {
  return (
    <mesh
      position={[0, 0, -0.59]}
      receiveShadow
      userData={{ excludeFromTransparentPng: true }}
    >
      <planeGeometry args={[16, 16]} />
      <shadowMaterial opacity={0.24} transparent />
    </mesh>
  );
}

function PathTracingStudioBackdrop() {
  return (
    <mesh
      position={[0, 0, -0.72]}
      receiveShadow
      userData={{ excludeFromTransparentPng: true }}
    >
      <planeGeometry args={[24, 24]} />
      <meshStandardMaterial color="#f4f2ec" metalness={0} roughness={0.92} />
    </mesh>
  );
}

function TransparentPngExporter({
  register,
}: {
  register: (capture: (() => Promise<Blob>) | null) => void;
}) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    register(async () => {
      const background = scene.background;
      const clearAlpha = gl.getClearAlpha();
      const hiddenObjects: THREE.Object3D[] = [];

      scene.traverse((object) => {
        if (object.visible && object.userData.excludeFromTransparentPng) {
          hiddenObjects.push(object);
          object.visible = false;
        }
      });

      try {
        scene.background = null;
        gl.setClearAlpha(0);
        gl.render(scene, camera);

        return await new Promise<Blob>((resolve, reject) => {
          gl.domElement.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Could not encode the viewport as PNG"));
          }, "image/png");
        });
      } finally {
        scene.background = background;
        gl.setClearAlpha(clearAlpha);
        hiddenObjects.forEach((object) => {
          object.visible = true;
        });
        invalidate();
      }
    });

    return () => register(null);
  }, [camera, gl, invalidate, register, scene]);

  return null;
}

function getKeyLightPosition(
  azimuthDegrees: number,
  elevationDegrees: number,
): THREE.Vector3Tuple {
  const azimuth = THREE.MathUtils.degToRad(azimuthDegrees);
  const elevation = THREE.MathUtils.degToRad(elevationDegrees);
  const horizontalDistance = 8 * Math.cos(elevation);

  return [
    horizontalDistance * Math.cos(azimuth),
    horizontalDistance * Math.sin(azimuth),
    8 * Math.sin(elevation),
  ];
}

function CanvasSettingsInvalidator({
  backgroundColor,
  lightAzimuth,
  lightElevation,
  showGrid,
  showShadows,
}: {
  backgroundColor: string;
  lightAzimuth: number;
  lightElevation: number;
  showGrid: boolean;
  showShadows: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
    const frame = window.requestAnimationFrame(() => invalidate());
    return () => window.cancelAnimationFrame(frame);
  }, [backgroundColor, invalidate, lightAzimuth, lightElevation, showGrid, showShadows]);

  return null;
}

export const ModelPreview = forwardRef<ModelPreviewHandle, ModelPreviewProps>(
function ModelPreview(props, ref) {
  const { t } = useI18n();
  const { onPathTracingError } = props;
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [pathTracingError, setPathTracingError] = useState<string | null>(null);
  const [pathTracingSamples, setPathTracingSamples] = useState(0);
  const capturePngRef = useRef<(() => Promise<Blob>) | null>(null);
  const registerPngCapture = useCallback(
    (capture: (() => Promise<Blob>) | null) => {
      capturePngRef.current = capture;
    },
    [],
  );
  const handlePathTracingSamples = useCallback((samples: number) => {
    setPathTracingError(null);
    setPathTracingSamples(samples);
  }, []);
  const handlePathTracingError = useCallback(
    (message: string) => {
      setPathTracingError(message);
      onPathTracingError?.(message);
    },
    [onPathTracingError],
  );

  const lightAzimuth =
    props.settings.canvas.lightAzimuth ?? DEFAULT_SETTINGS.canvas.lightAzimuth;
  const lightElevation =
    props.settings.canvas.lightElevation ?? DEFAULT_SETTINGS.canvas.lightElevation;
  const keyLightPosition = useMemo(
    () => getKeyLightPosition(lightAzimuth, lightElevation),
    [lightAzimuth, lightElevation],
  );

  useImperativeHandle(
    ref,
    () => ({
      captureTransparentPng: async () => {
        if (!capturePngRef.current) {
          throw new Error("The 3D preview is not ready");
        }
        return capturePngRef.current();
      },
    }),
    [],
  );
  const modelSettings = useMemo<MedalSettings>(
    () => ({
      modelSize: props.settings.modelSize,
      canvas: DEFAULT_SETTINGS.canvas,
      dome: props.settings.dome,
      quality: props.settings.quality,
      shapeSettings: props.settings.shapeSettings,
    }),
    [
      props.settings.dome,
      props.settings.modelSize,
      props.settings.quality,
      props.settings.shapeSettings,
    ],
  );
  const [buildInput, setBuildInput] = useState<ModelBuildInput>(
    () => ({
      settings: modelSettings,
      svgText: props.svgText,
    }),
  );
  const latestBuildInputRef = useRef<ModelBuildInput>(buildInput);
  const buildFrameRef = useRef<number | null>(null);

  useEffect(() => {
    latestBuildInputRef.current = {
      settings: modelSettings,
      svgText: props.svgText,
    };

    if (buildFrameRef.current !== null) {
      return;
    }

    buildFrameRef.current = window.requestAnimationFrame(() => {
      buildFrameRef.current = null;
      const nextInput = latestBuildInputRef.current;
      setBuildInput((current) =>
        current.settings === nextInput.settings &&
        current.svgText === nextInput.svgText
          ? current
          : nextInput,
      );
    });
  }, [modelSettings, props.svgText]);

  useEffect(
    () => () => {
      if (buildFrameRef.current !== null) {
        window.cancelAnimationFrame(buildFrameRef.current);
        // Strict Mode replays this cleanup before mounting the effect again.
        buildFrameRef.current = null;
      }
    },
    [],
  );

  const shadowKey = useMemo(
    () => `${buildInput.svgText}\n${JSON.stringify(buildInput.settings)}`,
    [buildInput],
  );
  const pathTracingSceneKey = `${shadowKey}\n${props.settings.canvas.backgroundColor}\n${lightAzimuth}\n${lightElevation}`;

  return (
    <div className="canvas-wrap">
      <Canvas
        camera={{ position: [0, -7, 5.2], fov: 38 }}
        dpr={[1, 2]}
        frameloop={
          props.pathTracingEnabled || props.isLayoutTransitioning
            ? "always"
            : "demand"
        }
        gl={{ alpha: true, antialias: true }}
        resize={{ offsetSize: true }}
        shadows={props.settings.canvas.showShadows}
        style={{ height: "100%", width: "100%" }}
      >
        <CanvasSettingsInvalidator
          backgroundColor={props.settings.canvas.backgroundColor}
          lightAzimuth={lightAzimuth}
          lightElevation={lightElevation}
          showGrid={props.settings.canvas.showGrid}
          showShadows={props.settings.canvas.showShadows}
        />
        <color attach="background" args={[props.settings.canvas.backgroundColor]} />
        <ambientLight intensity={0.62} />
        <directionalLight
          castShadow={props.settings.canvas.showShadows}
          intensity={2.2}
          position={keyLightPosition}
          shadow-bias={-0.0002}
          shadow-camera-bottom={-5}
          shadow-camera-far={20}
          shadow-camera-left={-5}
          shadow-camera-near={0.1}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-mapSize-height={1536}
          shadow-mapSize-width={1536}
        />
        <directionalLight intensity={0.65} position={[-5, 3, 4]} />
        <AnimatedCameraResizer active={Boolean(props.isLayoutTransitioning)} />
        <CameraViewController
          controlsRef={controlsRef}
          request={props.cameraViewRequest}
        />
        <TransparentPngExporter register={registerPngCapture} />
        <group rotation={[HOME_PREVIEW_ROTATION_X, HOME_PREVIEW_ROTATION_Y, 0]}>
          <MedalModel
            highlightedPathIndex={
              props.pathTracingEnabled ? null : props.highlightedPathIndex
            }
            pathTracingEnabled={props.pathTracingEnabled}
            settings={buildInput.settings}
            svgText={buildInput.svgText}
          />
        </group>
        {!props.pathTracingEnabled ? <LocalRoomEnvironment /> : null}
        {props.settings.canvas.showShadows && !props.pathTracingEnabled ? (
          <DirectionalShadowCatcher />
        ) : null}
        {props.settings.canvas.showShadows && !props.pathTracingEnabled ? (
          <ContactShadows
            frames={1}
            key={shadowKey}
            opacity={0.34}
            position={[0, 0, -0.54]}
            scale={8}
            blur={2.4}
            far={4}
            userData={{ excludeFromTransparentPng: true }}
          />
        ) : null}
        {props.settings.canvas.showGrid && !props.pathTracingEnabled ? (
          <FloorGrid />
        ) : null}
        {props.pathTracingEnabled ? <PathTracingStudioBackdrop /> : null}
        {props.pathTracingEnabled ? (
          <PathTracingRenderer
            onError={handlePathTracingError}
            onSamplesChange={handlePathTracingSamples}
            sceneKey={pathTracingSceneKey}
          />
        ) : null}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={2.5}
          maxDistance={12}
        />
      </Canvas>
      {props.pathTracingEnabled ? (
        <div className="path-tracing-status" role="status">
          <span aria-hidden="true" className="path-tracing-status-dot" />
          <span>
            {pathTracingError
              ? `${t("Path tracing failed")}: ${pathTracingError}`
              : pathTracingSamples >= 256
              ? t("Path tracing complete · {count} samples", {
                  count: pathTracingSamples,
                })
              : pathTracingSamples > 0
              ? t("Path tracing · {count} samples", { count: pathTracingSamples })
              : t("Initializing path tracing")}
          </span>
        </div>
      ) : null}
    </div>
  );
});
