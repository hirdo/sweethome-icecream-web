/**
 * Topping catalogue. Each `node` is the name of an object in /models/toppings.glb
 * (sauces reuse the `sauce` object in /models/icecream.glb).
 */
export type ToppingGroup = "fruit" | "nut" | "sweet" | "sauce";

export type ToppingId =
  | "strawberry" | "blueberry" | "raspberry" | "cherry" | "banana" | "kiwi" | "mango"
  | "almond" | "peanut" | "pistachio" | "coconut"
  | "cookie" | "wafer" | "stick" | "marshmallow" | "sprinkle" | "candy" | "chips" | "brownie" | "whip"
  | "sauce-chocolate" | "sauce-caramel" | "sauce-strawberry";

export interface Topping {
  id: ToppingId;
  name: string;
  name_en: string;
  group: ToppingGroup;
  /** Objects in the GLB that make up one piece. Empty for sauces. */
  nodes: string[];
  /** Pieces added per selection. */
  count: number;
  /** Footprint used to keep pieces from overlapping (1 = scoop radius). */
  radius: number;
  /** Allowed angle from the top of the scoop, in radians. */
  polar: [number, number];
  scale?: number;
  /** How far the piece is pushed into the ice cream. */
  sink?: number;
  /** "surface" lies flat, "stand" leans toward upright, "crown" sits on the very top. */
  pose?: "surface" | "stand" | "crown";
  /** Per-piece colours for multi-coloured toppings. */
  colors?: string[];
  /** Colour of a poured sauce. */
  sauce?: string;
}

const CANDY = ["#ef4f8b", "#ffc928", "#3f8efc", "#36c275", "#ff7a1a", "#8b5cf6"];

export const TOPPINGS: Topping[] = [
  { id: "strawberry", name: "Dâu tây", name_en: "Strawberry", group: "fruit", nodes: ["strawberry", "strawberry__leaf"], count: 2, radius: 0.3, polar: [0.45, 0.95], sink: 0.1, scale: 0.85 },
  { id: "blueberry", name: "Việt quất", name_en: "Blueberry", group: "fruit", nodes: ["blueberry"], count: 9, radius: 0.15, polar: [0.3, 1.25], sink: 0.03 },
  { id: "raspberry", name: "Phúc bồn tử", name_en: "Raspberry", group: "fruit", nodes: ["raspberry"], count: 4, radius: 0.2, polar: [0.35, 1.0], sink: 0.05 },
  { id: "cherry", name: "Cherry", name_en: "Cherry", group: "fruit", nodes: ["cherry", "cherry__stem"], count: 1, radius: 0.24, polar: [0, 0], sink: 0.05, pose: "crown" },
  { id: "banana", name: "Chuối lát", name_en: "Banana slices", group: "fruit", nodes: ["banana"], count: 4, radius: 0.25, polar: [0.5, 1.1], sink: -0.03 },
  { id: "kiwi", name: "Kiwi", name_en: "Kiwi", group: "fruit", nodes: ["kiwi"], count: 3, radius: 0.3, polar: [0.5, 1.05], sink: -0.03, scale: 0.9 },
  { id: "mango", name: "Xoài hạt lựu", name_en: "Diced mango", group: "fruit", nodes: ["mango"], count: 4, radius: 0.24, polar: [0.4, 1.0], sink: 0.03, scale: 0.9 },
  { id: "almond", name: "Hạnh nhân", name_en: "Almonds", group: "nut", nodes: ["almond"], count: 6, radius: 0.19, polar: [0.35, 1.2], sink: 0.02, scale: 0.8 },
  { id: "peanut", name: "Đậu phộng", name_en: "Peanuts", group: "nut", nodes: ["peanut"], count: 14, radius: 0.12, polar: [0.2, 1.3], sink: 0.02, scale: 0.85 },
  { id: "pistachio", name: "Hạt dẻ cười", name_en: "Pistachios", group: "nut", nodes: ["pistachio"], count: 10, radius: 0.13, polar: [0.25, 1.25], sink: 0.02, scale: 0.9 },
  { id: "coconut", name: "Dừa sấy", name_en: "Coconut flakes", group: "nut", nodes: ["coconut"], count: 18, radius: 0.1, polar: [0.15, 1.3], sink: -0.01 },
  { id: "cookie", name: "Bánh quy sô-cô-la", name_en: "Chocolate cookie", group: "sweet", nodes: ["cookie", "cookie__cream"], count: 2, radius: 0.28, polar: [0.55, 0.85], sink: 0.14, pose: "stand" },
  { id: "wafer", name: "Bánh quế cuộn", name_en: "Rolled wafer", group: "sweet", nodes: ["wafer"], count: 2, radius: 0.13, polar: [0.5, 0.62], pose: "stand" },
  { id: "stick", name: "Que sô-cô-la", name_en: "Chocolate stick", group: "sweet", nodes: ["stick", "stick__choc"], count: 3, radius: 0.09, polar: [0.4, 0.62], pose: "stand" },
  { id: "marshmallow", name: "Marshmallow", name_en: "Marshmallows", group: "sweet", nodes: ["marshmallow"], count: 5, radius: 0.18, polar: [0.35, 1.1], sink: 0.03 },
  { id: "sprinkle", name: "Cốm màu", name_en: "Sprinkles", group: "sweet", nodes: ["sprinkle"], count: 70, radius: 0.05, polar: [0.05, 1.4], sink: 0.005, colors: CANDY },
  { id: "candy", name: "Kẹo viên màu", name_en: "Candy buttons", group: "sweet", nodes: ["candy"], count: 10, radius: 0.13, polar: [0.25, 1.2], sink: 0.02, colors: CANDY },
  { id: "chips", name: "Sô-cô-la chip", name_en: "Chocolate chips", group: "sweet", nodes: ["chips"], count: 16, radius: 0.1, polar: [0.15, 1.3], sink: 0.015 },
  { id: "brownie", name: "Bánh brownie", name_en: "Brownie bites", group: "sweet", nodes: ["brownie"], count: 5, radius: 0.2, polar: [0.35, 1.05], sink: 0.05, scale: 0.95 },
  { id: "whip", name: "Kem tươi", name_en: "Whipped cream", group: "sauce", nodes: ["whip"], count: 1, radius: 0.42, polar: [0, 0], sink: 0.04, pose: "crown" },
  { id: "sauce-chocolate", name: "Sốt sô-cô-la", name_en: "Chocolate sauce", group: "sauce", nodes: [], count: 0, radius: 0, polar: [0, 0], sauce: "#3d1a0c" },
  { id: "sauce-caramel", name: "Sốt caramel", name_en: "Caramel sauce", group: "sauce", nodes: [], count: 0, radius: 0, polar: [0, 0], sauce: "#b8600f" },
  { id: "sauce-strawberry", name: "Sốt dâu", name_en: "Strawberry sauce", group: "sauce", nodes: [], count: 0, radius: 0, polar: [0, 0], sauce: "#c4122f" },
];

export const TOPPING_GROUPS: ToppingGroup[] = ["fruit", "nut", "sweet", "sauce"];
export const TOPPING_BY_ID = new Map(TOPPINGS.map((topping) => [topping.id, topping]));
export const isToppingId = (value: string): value is ToppingId => TOPPING_BY_ID.has(value as ToppingId);
