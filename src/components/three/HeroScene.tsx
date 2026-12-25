import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { FlavorLook } from "@/lib/iceCream/flavors";
import { GARNISHES, type Garnish, type GarnishId } from "@/lib/iceCream/garnishes";
import { SceneCanvas } from "./SceneCanvas";
import { getPart, INGREDIENTS_MODEL_URL, TOPPINGS_MODEL_URL, useParts } from "./models";

export const HERO_PHOTO = "/images/hero-icecream.webp";
const HERO_MASK = "/images/hero-icecream-mask.webp";
/** The canvas is larger than the photo by this share on each side, so ingredients can drift outside it. */
export const HERO_BLEED = 0.14;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/*
 * Mask channels: R = splash and drips, G = ice cream, B = approximate depth.
 * The photo keeps its own light and shadow; only the hue of those two regions is replaced.
 */
const fragmentShader = /* glsl */ `
  uniform sampler2D uPhoto, uMask;
  uniform vec3 uFromCream, uFromSauce, uToCream, uToSauce;
  uniform float uFromKeep, uToKeep, uProgress;
  uniform vec2 uPointer;
  varying vec2 vUv;

  const vec3 LUMA = vec3(0.30, 0.59, 0.11);

  vec3 dye(vec3 photo, vec3 color, float reference) {
    float t = dot(photo, LUMA) / reference;
    float shade = min(t, 1.0);
    vec3 body = pow(color, vec3(1.0 + 0.8 * (1.0 - shade))) * pow(shade, 0.85); // shadows get richer, not greyer
    float shine = smoothstep(1.0, 1.36, t) * (0.30 + 0.45 * dot(color, LUMA));
    return mix(body, vec3(1.0), shine);
  }

  vec3 flavour(vec3 photo, vec2 region, vec3 cream, vec3 sauce, float keep) {
    vec3 dyed = mix(photo, dye(photo, sauce, 0.70), region.r);
    dyed = mix(dyed, dye(photo, cream, 0.80), region.g);
    return mix(dyed, photo, keep);
  }

  void main() {
    float depth = texture2D(uMask, vUv).b;
    vec2 uv = vUv - uPointer * (depth - 0.45) * 0.022;
    vec4 photo = texture2D(uPhoto, uv);
    if (photo.a < 0.004) discard;
    vec3 color = photo.rgb / photo.a; // the texture is premultiplied so its edges stay clean
    vec2 region = texture2D(uMask, uv).rg;

    vec3 before = flavour(color, region, uFromCream, uFromSauce, uFromKeep);
    vec3 after = flavour(color, region, uToCream, uToSauce, uToKeep);
    float line = (1.0 - uv.y) + 0.030 * sin(uv.x * 15.0) + 0.016 * sin(uv.x * 37.0 + 2.0);
    float front = uProgress * 1.3 - 0.15;
    gl_FragColor = vec4(mix(after, before, smoothstep(front - 0.05, front + 0.05, line)) * photo.a, photo.a);
  }
`;

const raw = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace); // shader works on display values

type Pointer = MutableRefObject<THREE.Vector2>;

const Photo = ({ look, pointer, still, onReady }: { look: FlavorLook; pointer: Pointer; still: boolean; onReady: () => void }) => {
  const [photo, mask] = useLoader(THREE.TextureLoader, [HERO_PHOTO, HERO_MASK]);
  const mesh = useRef<THREE.Mesh>(null);
  const height = useThree((state) => state.viewport.height);
  const gl = useThree((state) => state.gl);

  const material = useMemo(() => {
    photo.premultiplyAlpha = true;
    photo.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    photo.needsUpdate = true;
    return new THREE.ShaderMaterial({
      vertexShader, fragmentShader, transparent: true, premultipliedAlpha: true, depthWrite: false,
      uniforms: {
        uPhoto: { value: photo }, uMask: { value: mask }, uPointer: { value: new THREE.Vector2() }, uProgress: { value: 1 },
        uFromCream: { value: raw(look.cream) }, uFromSauce: { value: raw(look.sauce) }, uFromKeep: { value: look.isOriginalPhoto ? 1 : 0 },
        uToCream: { value: raw(look.cream) }, uToSauce: { value: raw(look.sauce) }, uToKeep: { value: look.isOriginalPhoto ? 1 : 0 },
      },
    });
    // The first look is only the starting point; later changes are animated by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, mask, gl]);
  useEffect(() => () => material.dispose(), [material]);

  const current = useRef(look);
  useEffect(() => {
    if (current.current === look) return;
    current.current = look;
    const u = material.uniforms;
    u.uFromCream.value.copy(u.uToCream.value); u.uFromSauce.value.copy(u.uToSauce.value); u.uFromKeep.value = u.uToKeep.value;
    u.uToCream.value.copy(raw(look.cream)); u.uToSauce.value.copy(raw(look.sauce)); u.uToKeep.value = look.isOriginalPhoto ? 1 : 0;
    u.uProgress.value = still ? 1 : 0;
  }, [look, material, still]);

  const ready = useRef(false);
  useFrame((_, delta) => {
    const u = material.uniforms;
    u.uProgress.value = Math.min(1, u.uProgress.value + Math.min(delta, 0.05) / 0.9);
    u.uPointer.value.copy(pointer.current);
    mesh.current?.rotation.set(-pointer.current.y * 0.05, pointer.current.x * 0.09, 0);
    if (!ready.current) { ready.current = true; requestAnimationFrame(onReady); }
  });

  const size = height / (1 + HERO_BLEED * 2);
  return <mesh ref={mesh} material={material} scale={size} renderOrder={1}><planeGeometry /></mesh>;
};

/** Position around the photo (1 = half its size), depth, size, and which of the flavour's 3 garnishes to use. */
const SLOTS: { x: number; y: number; z: number; size: number; kind: 0 | 1 | 2 }[] = [
  { x: -0.84, y: 0.18, z: 1.1, size: 1.15, kind: 0 }, { x: 0.84, y: -0.30, z: 1.3, size: 1.3, kind: 0 },
  { x: -0.52, y: -0.90, z: 1.2, size: 0.95, kind: 0 }, { x: 0.50, y: 0.94, z: -0.9, size: 1.0, kind: 0 },
  { x: -0.40, y: 0.90, z: -0.8, size: 1.05, kind: 1 }, { x: 1.02, y: 0.34, z: -0.6, size: 1.0, kind: 1 },
  { x: -1.04, y: -0.26, z: -0.5, size: 1.0, kind: 1 }, { x: 0.60, y: -0.76, z: 1.4, size: 1.0, kind: 1 },
  { x: -0.76, y: 0.74, z: 0.9, size: 0.85, kind: 2 }, { x: 0.16, y: 1.06, z: -0.4, size: 0.8, kind: 2 },
  { x: -0.86, y: -0.62, z: 0.9, size: 0.85, kind: 2 }, { x: 0.92, y: 0.76, z: 0.7, size: 0.8, kind: 2 },
];

const Floating = ({ slot, index, id, unit, pointer, still }: { slot: (typeof SLOTS)[number]; index: number; id: GarnishId; unit: number; pointer: Pointer; still: boolean }) => {
  const toppings = useParts(TOPPINGS_MODEL_URL);
  const ingredients = useParts(INGREDIENTS_MODEL_URL);
  const group = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(id);
  const pop = useRef(0);

  const { meshes, center, scale, bestSide } = useMemo(() => {
    const { file, nodes, bestSide }: Garnish = GARNISHES[shown];
    const meshes = nodes.map((node) => getPart(file === "toppings" ? toppings : ingredients, node));
    const sphere = meshes[0].geometry.boundingSphere!.clone();
    meshes.slice(1).forEach((part) => sphere.union(part.geometry.boundingSphere!));
    // Evens out sizes: a chocolate chip is enlarged, a long wafer is reduced.
    return { meshes, bestSide, center: sphere.center.clone().negate(), scale: Math.pow(0.36 / sphere.radius, 0.55) };
  }, [toppings, ingredients, shown]);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05), t = still ? 0 : clock.elapsedTime, phase = index * 1.9;
    if (shown !== id) {
      pop.current = Math.max(0, pop.current - dt * (still ? 100 : 5));
      if (pop.current === 0) setShown(id);
    } else pop.current = Math.min(1, pop.current + dt * (still ? 100 : 1.8 - (index % 4) * 0.25));
    const k = pop.current - 1, eased = pop.current <= 0 ? 0 : 1 + 2.2 * k * k * k + 1.2 * k * k; // slight overshoot
    g.scale.setScalar(Math.max(0.0001, unit * 0.2 * slot.size * scale * eased));
    g.position.set(
      slot.x * unit * 0.5 + pointer.current.x * slot.z * 0.12 + Math.sin(t * 0.5 + phase) * 0.05,
      slot.y * unit * 0.5 + pointer.current.y * slot.z * 0.08 + Math.sin(t * 0.8 + phase * 1.3) * 0.09,
      slot.z,
    );
    const spin = phase + t * 0.3 * (index % 2 ? 1 : -1), sway = Math.sin(t * 0.35 + phase), rock = Math.cos(t * 0.3 + phase);
    if (bestSide === "top") g.rotation.set(1.05 + sway * 0.25, spin, rock * 0.25); // turns about its own axis, facing us
    else if (bestSide === "side") g.rotation.set(0.15 + sway * 0.2, rock * 0.5, spin);
    else g.rotation.set(0.5 + sway * 0.45, spin, rock * 0.4);
  });

  return (
    <group ref={group} scale={0.0001}>
      {meshes.map((part, i) => <mesh key={i} geometry={part.geometry} material={part.material} position={center} />)}
    </group>
  );
};

const Contents = ({ look, pointerTarget, still, onReady }: { look: FlavorLook; pointerTarget: Pointer; still: boolean; onReady: () => void }) => {
  const height = useThree((state) => state.viewport.height);
  const unit = height / (1 + HERO_BLEED * 2);
  const pointer = useRef(new THREE.Vector2());
  useFrame(({ clock }, delta) => {
    const target = pointerTarget.current;
    // Without a mouse (phones) the scene sways gently by itself.
    const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.6) * 0.25;
    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, still ? 0 : target.x + sway, 4, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, still ? 0 : target.y, 4, delta);
  });
  return (
    <>
      <directionalLight position={[3, 5, 6]} intensity={2} color="#fff4e6" />
      <directionalLight position={[-5, 1, -2]} intensity={1.2} color="#ffd9c2" />
      <Photo look={look} pointer={pointer} still={still} onReady={onReady} />
      {SLOTS.map((slot, i) => <Floating key={i} slot={slot} index={i} id={look.garnish[slot.kind]} unit={unit} pointer={pointer} still={still} />)}
    </>
  );
};

/** The hero photo inside a 3D scene: its ingredients drift in front of and behind it, and its flavour can change. */
const HeroScene = ({ look, still, onReady, onError }: { look: FlavorLook; still: boolean; onReady: () => void; onError: () => void }) => {
  const pointer = useRef(new THREE.Vector2());
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.set((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <SceneCanvas camera={{ position: [0, 0, 11], fov: 28 }} onError={onError} style={{ pointerEvents: "none" }}>
      <Contents look={look} pointerTarget={pointer} still={still} onReady={onReady} />
    </SceneCanvas>
  );
};

export default HeroScene;
