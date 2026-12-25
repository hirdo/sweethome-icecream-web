import * as THREE from "three";

/** Seconds. The stream reaches the scoop, the sauce spreads and runs down, then the stream runs out. */
const LANDS_AT = 0.26, SPREAD_FOR = 1.7, STREAM_ENDS_AT = 1.15, STREAM_TAIL = 0.28;
export const POUR_SECONDS = LANDS_AT + SPREAD_FOR;
const STREAM_HEIGHT = 5;

const declarations = /* glsl */ `
  uniform float uFront, uReach, uCovered, uSink;
  varying float vFlow;
  // 0 at the top of the scoop, 1 at the tip of the longest drip; wavy so the edge is never a perfect ring.
  float sauceFlow(vec3 p) {
    vec3 d = normalize(p);
    float around = atan(d.z, d.x);
    return acos(clamp(d.y, -1.0, 1.0)) / uReach + 0.045 * sin(around * 5.0 + 1.3) + 0.025 * sin(around * 11.0);
  }
  float lip(float flow) { float x = (flow - uFront + 0.07) / 0.06; return exp(-x * x); }
`;

/** Sauce that has not arrived yet waits just under the surface of the scoop; the leading edge is a thick bead. */
const displace = /* glsl */ `
  #include <begin_vertex>
  vFlow = sauceFlow(position);
  float laid = max(uCovered, 1.0 - smoothstep(uFront - 0.10, uFront, vFlow));
  transformed *= mix(0.92, 1.0, laid * (1.0 - uSink)) + 0.022 * lip(vFlow) * (1.0 - uSink);
`;

/** Drives one scoop's sauce: `pour` starts it, `drain` removes it, `update` moves it every frame. */
export class SaucePour {
  readonly material: THREE.MeshStandardMaterial;
  /** Same movement for the shadow, so sauce that has not arrived casts none. */
  readonly depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  readonly streamMaterial: THREE.MeshStandardMaterial;

  private readonly uniforms = {
    uFront: { value: -0.2 }, uReach: { value: 1 }, uCovered: { value: 0 }, uSink: { value: 1 },
    uOldColor: { value: new THREE.Color() }, uTime: { value: 0 },
  };
  private time = Infinity;
  private active = false;

  constructor(source: THREE.MeshStandardMaterial, geometry: THREE.BufferGeometry, private readonly still: boolean) {
    const point = new THREE.Vector3(), { position } = geometry.attributes;
    let reach = 0;
    for (let i = 0; i < position.count; i++) reach = Math.max(reach, Math.acos(THREE.MathUtils.clamp(point.fromBufferAttribute(position, i).normalize().y, -1, 1)));
    this.uniforms.uReach.value = reach;

    this.material = source.clone();
    this.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${declarations}`)
        .replace("#include <begin_vertex>", displace);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uFront, uCovered; uniform vec3 uOldColor; varying float vFlow;")
        .replace("#include <color_fragment>", "#include <color_fragment>\nif (uCovered < 0.5 && vFlow > uFront) discard; // still under the surface, where dents in the scoop would show it\ndiffuseColor.rgb = mix(diffuseColor.rgb, uOldColor, uCovered * smoothstep(uFront - 0.02, uFront + 0.01, vFlow));");
    };
    this.material.customProgramCacheKey = () => "sauce";
    this.depthMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${declarations}`).replace("#include <begin_vertex>", displace);
    };

    this.streamMaterial = source.clone();
    this.streamMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.xz *= 1.0 + 0.16 * sin(position.y * 34.0 + uTime * 17.0);\ntransformed.x += 0.014 * sin(position.y * 13.0 + uTime * 9.0);");
    };
    this.streamMaterial.customProgramCacheKey = () => "sauce-stream";
  }

  pour(color: string, delay: number) {
    const midPour = this.active && this.time < POUR_SECONDS;
    if (!midPour) {
      // A new sauce runs over the old one, which stays visible until it is covered.
      this.uniforms.uCovered.value = this.active ? 1 : 0;
      this.uniforms.uOldColor.value.copy(this.material.color);
      this.time = this.still ? Infinity : -delay;
    }
    this.active = true;
    this.uniforms.uSink.value = 0;
    this.material.color.set(color);
    this.streamMaterial.color.set(color);
  }

  drain() {
    this.active = false;
    this.time = Infinity;
  }

  /** Returns whether the sauce is visible, and the ends of the falling stream (heights above the scoop) if there is one. */
  update(delta: number): { visible: boolean; stream: { from: number; to: number } | null } {
    const { uniforms } = this;
    this.time += delta;
    uniforms.uTime.value += delta;
    const spread = THREE.MathUtils.clamp((this.time - LANDS_AT) / SPREAD_FOR, 0, 1);
    uniforms.uFront.value = -0.15 + 1.45 * (1 - Math.pow(1 - spread, 1.9)); // quick over the top, slow down the sides
    if (!this.active) uniforms.uSink.value = this.still ? 1 : Math.min(1, uniforms.uSink.value + delta / 0.3);

    const falling = this.active && this.time > 0 && this.time < STREAM_ENDS_AT + STREAM_TAIL;
    const head = THREE.MathUtils.clamp(this.time / LANDS_AT, 0, 1), tail = THREE.MathUtils.clamp((this.time - STREAM_ENDS_AT) / STREAM_TAIL, 0, 1);
    return {
      visible: uniforms.uSink.value < 1,
      stream: falling ? { from: STREAM_HEIGHT * (1 - head * head), to: STREAM_HEIGHT * (1 - tail * tail) } : null,
    };
  }

  dispose() {
    this.material.dispose();
    this.depthMaterial.dispose();
    this.streamMaterial.dispose();
  }
}
