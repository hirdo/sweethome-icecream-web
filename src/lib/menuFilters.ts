import type { Flavor } from "@/hooks/useFlavors";

export const CATEGORIES = ["all", "is_popular", "is_new", "is_dairy_free", "is_gluten_free"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Lowest and highest price, in đồng or in US cents: whole numbers, so the slider has no rounding errors. */
export type PriceRange = [number, number];

export const priceStep = (isEnglish: boolean) => (isEnglish ? 10 : 1000);
export const sliderPrice = (flavor: Flavor, isEnglish: boolean) => (isEnglish ? Math.round(flavor.price_usd * 100) : flavor.price);

/** The cheapest and dearest flavor, rounded outwards to a slider step. Null when there is nothing to choose between. */
export const priceBounds = (flavors: Flavor[], isEnglish: boolean): PriceRange | null => {
  const prices = flavors.map((flavor) => sliderPrice(flavor, isEnglish));
  if (new Set(prices).size < 2) return null;
  const step = priceStep(isEnglish);
  return [Math.floor(Math.min(...prices) / step) * step, Math.ceil(Math.max(...prices) / step) * step];
};

/** Lower case without accents, so "dau" finds "Dâu tươi" and "dao" finds "Đào". */
const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").trim();

/** Both names are searched whatever the page language, so "mint" also works in Vietnamese. */
export const matchesSearch = (flavor: Flavor, query: string) => {
  const wanted = plain(query);
  return plain(flavor.name).includes(wanted) || plain(flavor.name_en).includes(wanted);
};

export const matchesPrice = (flavor: Flavor, range: PriceRange | null, isEnglish: boolean) => {
  if (!range) return true;
  const price = sliderPrice(flavor, isEnglish);
  return price >= range[0] && price <= range[1];
};

/** Popular flavors first, then new ones, because only the first few show at once. The rest keep their order. */
export const bestFirst = (flavors: Flavor[]) => {
  const rank = (flavor: Flavor) => (flavor.is_popular ? 0 : flavor.is_new ? 1 : 2);
  return [...flavors].sort((a, b) => rank(a) - rank(b));
};

export const matchesCategory = (flavor: Flavor, category: Category) => category === "all" || flavor[category];

