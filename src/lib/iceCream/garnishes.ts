/**
 * What floats around the hero photo. Each entry lists the objects that make it up in the GLB files:
 * real ingredients live in ingredients.glb, and toppings are reused from toppings.glb.
 */
export interface Garnish {
  file: "ingredients" | "toppings";
  nodes: string[];
  /** The side worth looking at, which is kept toward the viewer: "top" for a cut fruit or a flower, "side" for a slice. */
  bestSide?: "top" | "side";
}

const ingredient = (...nodes: string[]): Garnish => ({ file: "ingredients", nodes });
const topping = (...nodes: string[]): Garnish => ({ file: "toppings", nodes });
const facing = (bestSide: Garnish["bestSide"], garnish: Garnish): Garnish => ({ ...garnish, bestSide });

export const GARNISHES = {
  "strawberry": topping("strawberry", "strawberry__leaf"),
  "strawberry-half": facing("top", ingredient("strawberry_half")),
  "blueberry": topping("blueberry"),
  "raspberry": topping("raspberry"),
  "banana": ingredient("banana_whole"),
  "banana-slice": facing("top", topping("banana")),
  "mango-half": facing("top", ingredient("mango_half")),
  "mango-cubes": topping("mango"),
  "peach": ingredient("peach"),
  "peach-slice": facing("side", ingredient("peach_slice")),
  "passion-fruit": ingredient("passion"),
  "passion-fruit-half": facing("top", ingredient("passion_half", "passion_half__pulp")),
  "coconut-half": facing("top", ingredient("coconut_half")),
  "coconut-flakes": topping("coconut"),
  "pistachio": topping("pistachio"),
  "pistachio-shell": ingredient("pistachio_shell"),
  "mint": facing("top", ingredient("mint")),
  "leaf": facing("top", ingredient("leaf")),
  "tea-leaf": facing("top", ingredient("tea_leaf")),
  "white-blossom": facing("top", ingredient("blossom_white")),
  "pink-blossom": facing("top", ingredient("blossom_pink")),
  "vanilla-flower": facing("top", ingredient("blossom_vanilla")),
  "vanilla-pod": facing("top", ingredient("vanilla_pod")),
  "chocolate-bar": facing("top", ingredient("choc_block")),
  "chocolate-chips": topping("chips"),
  "brownie": topping("brownie"),
  "coffee-beans": facing("top", ingredient("coffee_bean")),
  "ladyfinger": ingredient("ladyfinger"),
  "caramel": ingredient("caramel"),
  "sea-salt": ingredient("salt"),
  "mochi": ingredient("mochi"),
  "cookie": facing("top", topping("cookie", "cookie__cream")),
  "whipped-cream": topping("whip"),
} satisfies Record<string, Garnish>;

export type GarnishId = keyof typeof GARNISHES;
