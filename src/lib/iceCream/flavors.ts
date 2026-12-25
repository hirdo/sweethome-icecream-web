import type { GarnishId } from "./garnishes";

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
  /** What floats around the hero photo: the flavour's own ingredients first, then things of the same colour. */
  garnish: [GarnishId, GarnishId, GarnishId];
  /** The hero photo already has these colours, so it is shown untouched. */
  isOriginalPhoto?: boolean;
}

export interface FlavorProduct { id: string; name: string; name_en: string; price: number; price_usd: number }

export interface CatalogFlavor {
  /** Stable, URL-safe id derived from the English name. */
  id: string;
  name: string;
  name_en: string;
  look: FlavorLook;
  /** The database row, needed to order it. Missing while the local list is in use. */
  product?: FlavorProduct;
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
  ["Dâu tươi", "Fresh Strawberry", { cream: "#f7a8b8", sauce: "#ec6f93", chunks: "#d42f4c", garnish: ["strawberry", "strawberry-half", "white-blossom"], isOriginalPhoto: true }],
  ["Bạc hà", "Mint", { cream: "#bfe8d2", sauce: "#4b2616", chunks: "#3a1d10", garnish: ["mint", "chocolate-bar", "mint"] }],
  ["Sô cô la", "Chocolate", { cream: "#8d5636", sauce: "#4a2010", chunks: "#34150a", garnish: ["chocolate-bar", "brownie", "chocolate-chips"] }],
  ["Vani Pháp", "French Vanilla", { cream: "#f8e7bd", sauce: "#e8a33d", specks: "#5a3d1c", garnish: ["vanilla-flower", "vanilla-pod", "vanilla-flower"] }],
  ["Matcha", "Matcha Green Tea", { cream: "#a9bf6a", sauce: "#6f8c34", garnish: ["tea-leaf", "mochi", "tea-leaf"] }],
  ["Xoài", "Mango", { cream: "#ffc65c", sauce: "#f59312", chunks: "#f59a0b", garnish: ["mango-half", "mango-cubes", "leaf"] }],
  ["Việt quất", "Blueberry", { cream: "#b9a0d6", sauce: "#5a3d8f", ripple: "#6a4aa0", chunks: "#3b2768", garnish: ["blueberry", "blueberry", "leaf"] }],
  ["Caramel mặn", "Salted Caramel", { cream: "#eac38c", sauce: "#b8651b", ripple: "#a9581a", garnish: ["caramel", "sea-salt", "caramel"] }],
  ["Cookie & Cream", "Cookies & Cream", { cream: "#f5efe4", sauce: "#4a342b", chunks: "#35231c", specks: "#5a463c", garnish: ["cookie", "whipped-cream", "cookie"] }],
  ["Chanh dây", "Passion Fruit", { cream: "#ffd872", sauce: "#f0a01c", specks: "#2b2112", garnish: ["passion-fruit-half", "passion-fruit", "leaf"] }],
  ["Chuối sốt caramel", "Banana Caramel", { cream: "#f8e3a2", sauce: "#c0701f", ripple: "#b5661f", garnish: ["banana", "caramel", "banana-slice"] }],
  ["Dừa", "Coconut", { cream: "#fdf8ef", sauce: "#f3e7d3", specks: "#e6d8bf", garnish: ["coconut-half", "coconut-flakes", "white-blossom"] }],
  ["Hạt dẻ", "Pistachio", { cream: "#cdd79a", sauce: "#8fa653", chunks: "#7d9440", garnish: ["pistachio-shell", "pistachio", "leaf"] }],
  ["Phúc bồn tử", "Raspberry", { cream: "#e8628a", sauce: "#b8174a", ripple: "#a3123f", garnish: ["raspberry", "raspberry", "leaf"] }],
  ["Tiramisu", "Tiramisu", { cream: "#e6cda6", sauce: "#6b3f22", ripple: "#5b3219", specks: "#4a2a16", garnish: ["coffee-beans", "ladyfinger", "chocolate-bar"] }],
  ["Đào", "Peach", { cream: "#ffc49a", sauce: "#f2805a", chunks: "#e8653f", garnish: ["peach", "peach-slice", "pink-blossom"] }],
];

export const DEFAULT_LOOK: FlavorLook = { cream: "#f8e7bd", sauce: "#e8a33d", garnish: ["vanilla-flower", "whipped-cream", "vanilla-flower"] };

/** Used as is when the database cannot be reached, so the 3D pages still work. */
export const LOCAL_CATALOG: CatalogFlavor[] = ENTRIES.map(([name, name_en, look]) => ({ id: toFlavorId(name_en), name, name_en, look }));

const LOOKS = new Map(LOCAL_CATALOG.map((flavor) => [flavor.id, flavor.look]));
const ORDER = new Map(LOCAL_CATALOG.map((flavor, index) => [flavor.id, index]));

export const lookOf = (nameEn: string) => LOOKS.get(toFlavorId(nameEn)) ?? DEFAULT_LOOK;

export const buildCatalog = (rows: FlavorProduct[]): CatalogFlavor[] => {
  if (rows.length === 0) return LOCAL_CATALOG;
  return rows
    .map((product) => ({ id: toFlavorId(product.name_en), name: product.name, name_en: product.name_en, look: lookOf(product.name_en), product }))
    .sort((a, b) => (ORDER.get(a.id) ?? Infinity) - (ORDER.get(b.id) ?? Infinity) || a.name.localeCompare(b.name, "vi"));
};
