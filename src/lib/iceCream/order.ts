import type { CatalogFlavor } from "./flavors";
import type { Mix, Vessel } from "./mix";
import type { ToppingId } from "./toppings";

/*
 * A mix as it is stored on an order line (order_items.mix). Names and prices are copied, so an old
 * order still reads correctly after the menu changes. These are `type`s because Json needs them to be.
 */
type Priced = { name: string; name_en: string; price: number; price_usd: number };
export type OrderedMix = {
  vessel: Vessel;
  /** Bottom scoop first. */
  scoops: (Priced & { flavor_id: string })[];
  toppings: (Priced & { id: string })[];
};

export const CUSTOM_MIX_NAME = { name: "Ly kem tự mix", name_en: "Custom mix" };

/** Prices from the `toppings` table. */
export type ToppingPrices = Map<ToppingId, Priced & { is_available: boolean }>;

const pickPriced = ({ name, name_en, price, price_usd }: Priced): Priced => ({ name, name_en, price, price_usd });

/** `flavors` are the scoops as shown on screen. Null when something cannot be sold: unknown to the database, or switched off. */
export const toOrderedMix = (mix: Mix, flavors: CatalogFlavor[], prices: ToppingPrices | null): OrderedMix | null => {
  if (!prices) return null;
  const scoops = flavors.map((flavor) => flavor.product);
  const toppings = mix.toppings.map((id) => ({ id, row: prices.get(id) }));
  if (scoops.some((product) => !product) || toppings.some(({ row }) => !row?.is_available)) return null;
  return {
    vessel: mix.vessel,
    scoops: scoops.map((product) => ({ flavor_id: product!.id, ...pickPriced(product!) })),
    toppings: toppings.map(({ id, row }) => ({ id, ...pickPriced(row!) })),
  };
};

/** A mix costs its scoops plus its toppings. The cone or cup is free. */
export const totalOf = ({ scoops, toppings }: OrderedMix) => ({
  price: [...scoops, ...toppings].reduce((sum, part) => sum + part.price, 0),
  price_usd: Math.round([...scoops, ...toppings].reduce((sum, part) => sum + part.price_usd, 0) * 100) / 100,
});

/** The same mix added twice becomes one cart line, whatever order its toppings were picked in. */
export const cartIdOf = ({ vessel, scoops, toppings }: OrderedMix) =>
  ["mix", vessel, scoops.map((scoop) => scoop.flavor_id).join("+"), toppings.map((topping) => topping.id).sort().join("+")].join(":");
