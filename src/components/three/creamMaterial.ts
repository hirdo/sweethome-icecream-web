import * as THREE from "three";
import type { FlavorLook } from "@/lib/iceCream/flavors";

/**
 * One scoop model, any flavour: the baked texture is neutral, and this material dyes it and mixes in
 * ribbons, chunks and specks from the mask (R = ripple, G = chunks, B = specks).
 */
export class CreamMaterial extends THREE.MeshPhysicalMaterial {
  private readonly flavour = {
    uMask: { value: null as THREE.Texture | null },
    uRipple: { value: new THREE.Color() }, uChunks: { value: new THREE.Color() }, uSpecks: { value: new THREE.Color() },
    uAmounts: { value: new THREE.Vector3() },
  };
  private readonly goal = { cream: new THREE.Color(), ripple: new THREE.Color(), chunks: new THREE.Color(), specks: new THREE.Color(), amounts: new THREE.Vector3() };

  constructor(baked: THREE.MeshStandardMaterial, mask: THREE.Texture, look: FlavorLook) {
    super({
      map: baked.map, normalMap: baked.normalMap, normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.52, sheen: 0.35, sheenRoughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.45,
    });
    this.flavour.uMask.value = mask;
    this.setLook(look);
    this.update(Infinity);
  }

  setLook(look: FlavorLook) {
    const { goal } = this;
    goal.cream.set(look.cream);
    goal.ripple.set(look.ripple ?? look.cream);
    goal.chunks.set(look.chunks ?? look.cream);
    goal.specks.set(look.specks ?? look.cream);
    goal.amounts.set(look.ripple ? 0.85 : 0, look.chunks ? 0.92 : 0, look.specks ? 0.8 : 0);
  }

  /** Eases toward the current look. Call once per frame. */
  update(delta: number) {
    const k = 1 - Math.exp(-delta * 7), { goal, flavour } = this;
    this.color.lerp(goal.cream, k);
    this.emissive.copy(this.color).multiplyScalar(0.09); // light scattering inside the cream
    flavour.uRipple.value.lerp(goal.ripple, k);
    flavour.uChunks.value.lerp(goal.chunks, k);
    flavour.uSpecks.value.lerp(goal.specks, k);
    flavour.uAmounts.value.lerp(goal.amounts, k);
  }

  onBeforeCompile(shader: THREE.WebGLProgramParametersWithUniforms) {
    Object.assign(shader.uniforms, this.flavour);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2D uMask; uniform vec3 uRipple, uChunks, uSpecks, uAmounts;`)
      .replace("#include <map_fragment>", `
        vec3 creamShade = texture2D(map, vMapUv).rgb;
        vec3 creamMask = texture2D(uMask, vMapUv).rgb * uAmounts;
        diffuseColor.rgb = mix(diffuseColor.rgb, uRipple, creamMask.r);
        diffuseColor.rgb = mix(diffuseColor.rgb, uSpecks, creamMask.b);
        diffuseColor.rgb = mix(diffuseColor.rgb, uChunks, creamMask.g) * creamShade;`);
  }

  customProgramCacheKey() { return "cream"; }
}
