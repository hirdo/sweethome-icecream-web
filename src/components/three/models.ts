import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export const BASE_MODEL_URL = "/models/icecream.glb";
export const TOPPINGS_MODEL_URL = "/models/toppings.glb";
export const INGREDIENTS_MODEL_URL = "/models/ingredients.glb";
export const SCOOP_MASK_URL = "/models/scoop-mask.webp";

export interface Part { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial }
export type Parts = Map<string, Part>;

/**
 * The GLB is quantised: vertices are small integers and the real size lives in the node's transform.
 * Baking that transform into float vertices lets each part be positioned, scaled and instanced freely.
 */
const bake = (mesh: THREE.Mesh): THREE.BufferGeometry => {
  const baked = new THREE.BufferGeometry();
  for (const [name, source] of Object.entries(mesh.geometry.attributes)) {
    const attribute = source as THREE.BufferAttribute;
    const values = new Float32Array(attribute.count * attribute.itemSize);
    for (let i = 0; i < attribute.count; i++) {
      for (let k = 0; k < attribute.itemSize; k++) values[i * attribute.itemSize + k] = attribute.getComponent(i, k);
    }
    baked.setAttribute(name, new THREE.BufferAttribute(values, attribute.itemSize));
  }
  baked.setIndex(mesh.geometry.index);
  mesh.updateWorldMatrix(true, false);
  baked.applyMatrix4(mesh.matrixWorld);
  baked.computeBoundingSphere();
  return baked;
};

const cache = new WeakMap<GLTF, Parts>();
const collectParts = (gltf: GLTF): Parts => {
  const cached = cache.get(gltf);
  if (cached) return cached;
  const parts: Parts = new Map();
  gltf.scene.traverse((object) => {
    if (object instanceof THREE.Mesh) parts.set(object.name, { geometry: bake(object), material: object.material as THREE.MeshStandardMaterial });
  });
  cache.set(gltf, parts);
  return parts;
};

// The decoder is bundled with the app: nothing is fetched from a third-party CDN at runtime.
const withDecoder = (loader: GLTFLoader) => { loader.setMeshoptDecoder(MeshoptDecoder); };

export const useParts = (url: string) => collectParts(useLoader(GLTFLoader, url, withDecoder));

export const getPart = (parts: Parts, name: string): Part => {
  const part = parts.get(name);
  if (!part) throw new Error(`Missing object "${name}" in the 3D model`);
  return part;
};
