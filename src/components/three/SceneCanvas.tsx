import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree, type CanvasProps } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import ErrorBoundary from "../ErrorBoundary";

/** Reflections and soft light generated on the GPU, so no HDR file has to be downloaded. */
const Studio = ({ intensity }: { intensity: number }) => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = intensity;
    return () => { scene.environment = null; environment.dispose(); pmrem.dispose(); };
  }, [gl, scene, intensity]);
  return null;
};

let webglSupport: boolean | undefined;
const hasWebGL = () => {
  if (webglSupport === undefined) {
    try { webglSupport = !!document.createElement("canvas").getContext("webgl2"); } catch { webglSupport = false; }
  }
  return webglSupport;
};

interface SceneCanvasProps extends Omit<CanvasProps, "fallback"> {
  /** Shown when WebGL is unavailable or a model cannot be loaded. */
  unsupported?: ReactNode;
  onError?: () => void;
  environmentIntensity?: number;
}

/** Shared canvas set-up: transparent, colour-accurate, and paused while it is off screen. */
export const SceneCanvas = ({ unsupported = null, onError, environmentIntensity = 0.6, children, ...props }: SceneCanvasProps) => {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);

  const supported = hasWebGL();
  useEffect(() => {
    if (!supported) onError?.();
    // Reported once: support cannot change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!supported) return <>{unsupported}</>;
  return (
    <div ref={host} className="w-full h-full">
      <ErrorBoundary fallback={unsupported} onError={onError}>
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={[1, 1.75]}
          // Parents are animated with CSS transforms; offsetSize keeps those out of the measurement.
          resize={{ offsetSize: true }}
          gl={{ alpha: true, antialias: true, toneMapping: THREE.NeutralToneMapping }}
          {...props}
        >
          <Studio intensity={environmentIntensity} />
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
};
