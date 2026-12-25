import type { ToppingId } from "./toppings";

/** How a flavour looks. Colours are plain CSS hex so they can be shared by the UI and the shaders. */
export interface FlavorLook {
  cream: string;
  /** Sauce/splash colour in the hero photo. */
  sauce: string;
  /** Ribbons running through the scoop (caramel, raspberry...). */
  ripple?: string;
  /** Larger bits: chocolate chips, cookie, fruit. */
  chunks?: string;
  /** Tiny dots: vanilla seeds, cookie crumbs. */
  specks?: string;
  /** Toppings that float around the hero photo for this flavour. */
  pairsWith: [ToppingId, ToppingId, ToppingId];
  /** The hero photo already has these colours, so it is shown untouched. */
  isOriginalPhoto?: boolean;
}

export interface CatalogFlavor {
  /** Stable, URL-safe id derived from the English name. */
  id: string;
  name: string;
  name_en: string;
  look: FlavorLook;
}

export const toFlavorId = (nameEn: string) =>
  nameEn.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Entry = [name: string, nameEn: string, look: FlavorLook];

/**
 * Looks for the flavours in the `flavors` table, matched by `name_en`.
 * Adding a flavour to the database works without touching this file: it shows up with
 * DEFAULT_LOOK until an entry is added here.
 */
const ENTRIES: Entry[] = [
  ["Dâu tươi", "Fresh Strawberry", { cream: "#f7a8b8", sauce: "#ec6f93", chunks: "#d42f4c", pairsWith: ["strawberry", "marshmallow", "raspberry"], isOriginalPhoto: true }],
  ["Bạc hà", "Mint", { cream: "#bfe8d2", sauce: "#4b2616", chunks: "#3a1d10", pairsWith: ["chips", "stick", "candy"] }],
  ["Sô cô la", "Chocolate", { cream: "#8d5636", sauce: "#4a2010", chunks: "#34150a", pairsWith: ["chips", "almond", "cookie"] }],
  ["Vani Pháp", "French Vanilla", { cream: "#f8e7bd", sauce: "#e8a33d", specks: "#5a3d1c", pairsWith: ["cherry", "wafer", "strawberry"] }],
  ["Matcha", "Matcha Green Tea", { cream: "#a9bf6a", sauce: "#6f8c34", pairsWith: ["boba", "marshmallow", "wafer"] }],
  ["Xoài", "Mango", { cream: "#ffc65c", sauce: "#f59312", chunks: "#f59a0b", pairsWith: ["mango", "coconut", "kiwi"] }],
  ["Việt quất", "Blueberry", { cream: "#b9a0d6", sauce: "#5a3d8f", ripple: "#6a4aa0", chunks: "#3b2768", pairsWith: ["blueberry", "raspberry", "almond"] }],
  ["Caramel mặn", "Salted Caramel", { cream: "#eac38c", sauce: "#b8651b", ripple: "#a9581a", pairsWith: ["peanut", "wafer", "almond"] }],
  ["Cookie & Cream", "Cookies & Cream", { cream: "#f5efe4", sauce: "#4a342b", chunks: "#35231c", specks: "#5a463c", pairsWith: ["cookie", "marshmallow", "stick"] }],
  ["Chanh dây", "Passion Fruit", { cream: "#ffd872", sauce: "#f0a01c", specks: "#2b2112", pairsWith: ["mango", "coconut", "raspberry"] }],
  ["Chuối sốt caramel", "Banana Caramel", { cream: "#f8e3a2", sauce: "#c0701f", ripple: "#b5661f", pairsWith: ["banana", "peanut", "wafer"] }],
  ["Dừa", "Coconut", { cream: "#fdf8ef", sauce: "#f3e7d3", specks: "#e6d8bf", pairsWith: ["coconut", "almond", "kiwi"] }],
  ["Hạt dẻ", "Pistachio", { cream: "#cdd79a", sauce: "#8fa653", chunks: "#7d9440", pairsWith: ["pistachio", "almond", "chips"] }],
  ["Phúc bồn tử", "Raspberry", { cream: "#e8628a", sauce: "#b8174a", ripple: "#a3123f", pairsWith: ["raspberry", "blueberry", "cherry"] }],
  ["Tiramisu", "Tiramisu", { cream: "#e6cda6", sauce: "#6b3f22", ripple: "#5b3219", specks: "#4a2a16", pairsWith: ["wafer", "chips", "cookie"] }],
];

export const DEFAULT_LOOK: FlavorLook = { cream: "#f8e7bd", sauce: "#e8a33d", pairsWith: ["wafer", "sprinkle", "cherry"] };

/** Used as is when the database cannot be reached, so the 3D pages still work. */
export const LOCAL_CATALOG: CatalogFlavor[] = ENTRIES.map(([name, name_en, look]) => ({ id: toFlavorId(name_en), name, name_en, look }));

const LOOKS = new Map(LOCAL_CATALOG.map((flavor) => [flavor.id, flavor.look]));
const ORDER = new Map(LOCAL_CATALOG.map((flavor, index) => [flavor.id, index]));

export const buildCatalog = (rows: { name: string; name_en: string }[]): CatalogFlavor[] => {
  if (rows.length === 0) return LOCAL_CATALOG;
  return rows
    .map(({ name, name_en }) => {
      const id = toFlavorId(name_en);
      return { id, name, name_en, look: LOOKS.get(id) ?? DEFAULT_LOOK };
    })
    .sort((a, b) => (ORDER.get(a.id) ?? Infinity) - (ORDER.get(b.id) ?? Infinity) || a.name.localeCompare(b.name, "vi"));
};
