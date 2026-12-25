import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { FlavorLook } from "@/lib/iceCream/flavors";
import { arrange, createSurfaceRadius, type Arrangement, type Piece, type ScoopPlacement } from "@/lib/iceCream/layout";
import type { Mix } from "@/lib/iceCream/mix";
import { createRandom } from "@/lib/iceCream/random";
import { TOPPING_BY_ID, type ToppingId } from "@/lib/iceCream/toppings";
import { CreamMaterial } from "./creamMaterial";
import { BASE_MODEL_URL, getPart, SCOOP_MASK_URL, TOPPINGS_MODEL_URL, useParts } from "./models";
import { SaucePour } from "./sauceMaterial";
import { SceneCanvas } from "./SceneCanvas";

const FOV = 26;

/** 0 → 1 with a small overshoot, for things that land on the ice cream. */
const land = (t: number) => { const k = THREE.MathUtils.clamp(t, 0, 1) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };

const Scoop = ({ placement, look, still, onSelect }: { placement: ScoopPlacement; look: FlavorLook; still: boolean; onSelect: () => void }) => {
  const { geometry, material: baked } = getPart(useParts(BASE_MODEL_URL), "scoop");
  const mask = useLoader(THREE.TextureLoader, SCOOP_MASK_URL);
  const group = useRef<THREE.Group>(null);
  const age = useRef(still ? 9 : 0);
  const material = useMemo(() => {
    mask.flipY = false; // glTF UV convention
    mask.needsUpdate = true;
    return new CreamMaterial(baked, mask, look);
    // Later flavours are eased in by setLook, without rebuilding the material.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baked, mask]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => material.setLook(look), [material, look]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    material.update(delta);
    age.current += Math.min(delta, 0.05);
    const k = Math.min(1, age.current / 0.45), damp = still ? Infinity : 9;
    g.position.set(
      THREE.MathUtils.damp(g.position.x, placement.position.x, damp, delta),
      placement.position.y + (1 - k * k) * 2.6,
      THREE.MathUtils.damp(g.position.z, placement.position.z, damp, delta),
    );
    // Squash on landing, then settle.
    const settle = Math.max(0, age.current - 0.45), squash = k < 1 ? 0 : Math.exp(-settle * 9) * Math.cos(settle * 26) * 0.09;
    g.scale.set(placement.scale * (1 + squash * 0.6), placement.scale * (1 - squash), placement.scale * (1 + squash * 0.6));
  });

  return (
    <group ref={group} position={placement.position} rotation-y={placement.rotation}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow
        onClick={(event: ThreeEvent<MouseEvent>) => { if (event.delta < 6) { event.stopPropagation(); onSelect(); } }} />
    </group>
  );
};

/** One unit tall, standing on its base, a little thicker where it lands. */
const STREAM = new THREE.CylinderGeometry(0.045, 0.062, 1, 14, 60, true).translate(0, 0.5, 0);

/** Poured from above: a stream falls, spreads over the top, then runs down the sides. */
const Sauce = ({ placement, color, order, still }: { placement: ScoopPlacement; color: string | undefined; order: number; still: boolean }) => {
  const { geometry, material: source } = getPart(useParts(BASE_MODEL_URL), "sauce");
  const mesh = useRef<THREE.Mesh>(null), stream = useRef<THREE.Mesh>(null);
  const pour = useMemo(() => new SaucePour(source, geometry, still), [source, geometry, still]);
  useEffect(() => () => pour.dispose(), [pour]);
  const crown = useMemo(() => { geometry.computeBoundingBox(); return geometry.boundingBox!.max.y * 0.97; }, [geometry]);

  const age = useRef(0);
  useEffect(() => {
    // On a scoop that is still dropping into place, the sauce waits until it has landed.
    if (color) pour.pour(color, Math.max(0, 0.55 - age.current) + order * 0.22);
    else pour.drain();
  }, [pour, color, order]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    age.current += dt;
    const { visible, stream: falling } = pour.update(dt);
    if (mesh.current) mesh.current.visible = visible;
    if (!stream.current) return;
    stream.current.visible = !!falling;
    if (falling) {
      stream.current.position.y = crown * placement.scale + falling.from;
      stream.current.scale.y = Math.max(0.001, falling.to - falling.from);
    }
  });

  return (
    <group position={placement.position}>
      <mesh ref={mesh} visible={false} geometry={geometry} material={pour.material} customDepthMaterial={pour.depthMaterial} rotation-y={placement.rotation} scale={placement.scale} castShadow receiveShadow />
      <mesh ref={stream} visible={false} geometry={STREAM} material={pour.streamMaterial} />
    </group>
  );
};

/** Every piece of one topping, drawn with one instanced mesh per part of the model. */
const ToppingPieces = ({ id, pieces, still }: { id: ToppingId; pieces: Piece[]; still: boolean }) => {
  const parts = useParts(TOPPINGS_MODEL_URL);
  const topping = TOPPING_BY_ID.get(id)!;
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([]);
  const age = useRef(still ? 9 : 0);
  const delays = useMemo(() => { const random = createRandom(pieces.length); return pieces.map(() => 0.25 + random() * 0.5); }, [pieces]);

  const materials = useMemo(() => topping.nodes.map((node) => {
    const { material } = getPart(parts, node);
    if (!topping.colors) return material;
    const white = material.clone(); // the instance colour does the tinting
    white.color.set("#ffffff");
    return white;
  }), [parts, topping]);

  const scratch = useMemo(() => ({ matrix: new THREE.Matrix4(), position: new THREE.Vector3(), scale: new THREE.Vector3() }), []);
  const write = (time: number) => {
    pieces.forEach((piece, i) => {
      const t = (time - delays[i]) / 0.42, fall = THREE.MathUtils.clamp(t, 0, 1);
      scratch.position.copy(piece.position);
      scratch.position.y += (1 - fall * fall) * 2.4;
      scratch.scale.setScalar(piece.scale * (t <= 0 ? 0.0001 : Math.max(0.0001, land(t * 1.4))));
      scratch.matrix.compose(scratch.position, piece.quaternion, scratch.scale);
      meshes.current.forEach((mesh) => mesh?.setMatrixAt(i, scratch.matrix));
    });
    meshes.current.forEach((mesh) => { if (mesh) mesh.instanceMatrix.needsUpdate = true; });
  };

  useLayoutEffect(() => {
    if (topping.colors) {
      const color = new THREE.Color();
      meshes.current.forEach((mesh) => {
        if (!mesh) return;
        pieces.forEach((_, i) => mesh.setColorAt(i, color.set(topping.colors![i % topping.colors!.length])));
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      });
    }
    write(age.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pieces, topping]);

  useFrame((_, delta) => {
    if (age.current > 1.4) return;
    age.current += Math.min(delta, 0.05);
    write(age.current);
  });

  return (
    <>
      {topping.nodes.map((node, i) => (
        <instancedMesh key={`${node}-${pieces.length}`} ref={(mesh) => { meshes.current[i] = mesh; }}
          args={[getPart(parts, node).geometry, materials[i], pieces.length]} frustumCulled={false} castShadow receiveShadow />
      ))}
    </>
  );
};

const Vessel = ({ kind }: { kind: Mix["vessel"] }) => {
  const parts = useParts(BASE_MODEL_URL);
  const names = kind === "cone" ? ["cone", "cone_tip"] : ["cup"];
  return <>{names.map((name) => { const { geometry, material } = getPart(parts, name); return <mesh key={name} geometry={geometry} material={material} castShadow receiveShadow />; })}</>;
};

/** Soft blob of shade under the object. */
const GroundShadow = ({ y, size }: { y: number; size: number }) => {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(110,55,20,.42)"); gradient.addColorStop(0.45, "rgba(110,55,20,.18)"); gradient.addColorStop(1, "rgba(110,55,20,0)");
    context.fillStyle = gradient; context.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position-y={y} rotation-x={-Math.PI / 2} scale={size}><planeGeometry /><meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} /></mesh>;
};

/** Drag to turn (left/right) and tilt (up/down with a mouse); keeps the whole object in view. */
const Turntable = ({ arrangement, tilt, still, children }: { arrangement: Arrangement; tilt: number; still: boolean; children: ReactNode }) => {
  const spin = useRef<THREE.Group>(null), lean = useRef<THREE.Group>(null), offset = useRef<THREE.Group>(null);
  const canvas = useThree((state) => state.gl.domElement);
  const drag = useRef({ active: false, x: 0, y: 0, velocity: 0, tilt: 0, idle: 9 });

  useEffect(() => {
    const d = drag.current;
    const down = (e: PointerEvent) => { d.active = true; d.x = e.clientX; d.y = e.clientY; d.idle = 0; };
    const move = (e: PointerEvent) => {
      if (!d.active) return;
      d.velocity = (e.clientX - d.x) * 0.5;
      if (spin.current) spin.current.rotation.y += (e.clientX - d.x) * 0.009;
      if (e.pointerType === "mouse") d.tilt = THREE.MathUtils.clamp(d.tilt + (e.clientY - d.y) * 0.005, -0.35, 0.55);
      d.x = e.clientX; d.y = e.clientY;
    };
    const up = () => { d.active = false; };
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [canvas]);

  const first = useRef(true);
  useFrame(({ camera, size }, delta) => {
    const d = drag.current, dt = Math.min(delta, 0.05);
    if (!spin.current || !lean.current || !offset.current) return;
    if (!d.active) {
      d.velocity *= Math.exp(-dt * 4);
      d.idle += dt;
      const auto = still || d.idle < 2.5 ? 0 : 0.22;
      spin.current.rotation.y += (d.velocity * 0.35 + auto) * dt;
    }
    const jump = first.current || still;
    const ease = (from: number, to: number) => (jump ? to : THREE.MathUtils.damp(from, to, 5, dt));
    lean.current.rotation.x = ease(lean.current.rotation.x, tilt + d.tilt);
    const { bottom, top, width } = arrangement, height = top - bottom;
    offset.current.position.y = ease(offset.current.position.y, -(top + bottom) / 2);
    const reach = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const distance = Math.max((height * 1.12) / 2 / reach, (width * 1.2) / 2 / (reach * (size.width / size.height))) + width / 2;
    camera.position.z = ease(camera.position.z, distance);
    first.current = false;
  });

  return <group ref={lean} rotation-x={tilt}><group ref={spin} rotation-y={-0.35}><group ref={offset}>{children}</group></group></group>;
};

interface MixerSceneProps { mix: Mix; looks: FlavorLook[]; still: boolean; onSelectScoop: (index: number) => void }

const Contents = ({ mix, looks, still, onSelectScoop }: MixerSceneProps) => {
  const scoop = getPart(useParts(BASE_MODEL_URL), "scoop");
  const surface = useMemo(() => createSurfaceRadius(scoop.geometry), [scoop]);
  // Flavours do not affect positions, so changing one must not rearrange the toppings.
  const { vessel, toppings } = mix, count = mix.scoops.length;
  const arrangement = useMemo(() => arrange({ vessel, toppings, scoops: Array.from({ length: count }, () => "") }, surface), [vessel, toppings, count, surface]);
  const sauce = toppings.map((id) => TOPPING_BY_ID.get(id)?.sauce).find(Boolean);
  const isCone = vessel === "cone";

  return (
    <Turntable arrangement={arrangement} tilt={isCone ? 0.14 : 0.42} still={still}>
      <Vessel kind={vessel} />
      {arrangement.scoops.map((placement, i) => <Scoop key={`${vessel}-${i}`} placement={placement} look={looks[i]} still={still} onSelect={() => onSelectScoop(i)} />)}
      {arrangement.sauced.map((i, order) => <Sauce key={`${vessel}-${i}`} placement={arrangement.scoops[i]} color={sauce} order={order} still={still} />)}
      {[...arrangement.pieces].map(([id, pieces]) => <ToppingPieces key={id} id={id} pieces={pieces} still={still} />)}
      <GroundShadow y={arrangement.bottom - 0.02} size={isCone ? 1.8 : 4.6} />
    </Turntable>
  );
};

const MixerScene = ({ unsupported, ...props }: MixerSceneProps & { unsupported: ReactNode }) => (
  <SceneCanvas camera={{ position: [0, 0, 14], fov: FOV }} shadows unsupported={unsupported} style={{ touchAction: "pan-y" }}>
    <directionalLight position={[3.5, 7, 6]} intensity={2.3} color="#fff4e6" castShadow
      shadow-mapSize={[1024, 1024]} shadow-normalBias={0.03} shadow-radius={5}
      shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} />
    <directionalLight position={[-5, 2, -4]} intensity={1.5} color="#ffd9c2" />
    <Contents {...props} />
  </SceneCanvas>
);

export default MixerScene;
