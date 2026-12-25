import { isToppingId, TOPPINGS, TOPPING_BY_ID, type ToppingId } from "./toppings";

export type Vessel = "cone" | "cup";

export interface Mix {
  vessel: Vessel;
  /** Flavour ids, bottom scoop first. */
  scoops: string[];
  toppings: ToppingId[];
}

export const MAX_SCOOPS = 3;
export const MAX_TOPPINGS = 6;

export const createDefaultMix = (): Mix => ({ vessel: "cone", scoops: ["french-vanilla", "fresh-strawberry"], toppings: ["strawberry", "sprinkle"] });

const isSauce = (id: ToppingId) => !!TOPPING_BY_ID.get(id)?.sauce;

/** Adds or removes a topping. Only one poured sauce at a time: a new one replaces the old one. */
export const toggleTopping = (toppings: ToppingId[], id: ToppingId): ToppingId[] => {
  if (toppings.includes(id)) return toppings.filter((other) => other !== id);
  const kept = isSauce(id) ? toppings.filter((other) => !isSauce(other)) : toppings;
  return kept.length >= MAX_TOPPINGS ? toppings : [...kept, id];
};

export const mixToSearch = ({ vessel, scoops, toppings }: Mix) => {
  const params = new URLSearchParams({ de: vessel, vi: scoops.join(".") });
  if (toppings.length > 0) params.set("topping", toppings.join("."));
  return params;
};

/** Reads the mix back from the URL. Anything unknown is dropped, so a hand-edited URL can never break the page. */
export const mixFromSearch = (params: URLSearchParams): Mix | null => {
  const scoops = (params.get("vi") ?? "").split(".").filter((id) => /^[a-z0-9-]{1,60}$/.test(id)).slice(0, MAX_SCOOPS);
  if (scoops.length === 0) return null;
  const toppings = (params.get("topping") ?? "").split(".").filter(isToppingId).reduce<ToppingId[]>((list, id) => (list.includes(id) ? list : toggleTopping(list, id)), []);
  return { vessel: params.get("de") === "cup" ? "cup" : "cone", scoops, toppings };
};

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export const createRandomMix = (flavorIds: string[]): Mix => {
  const scoops = Array.from({ length: 1 + Math.floor(Math.random() * MAX_SCOOPS) }, () => pick(flavorIds));
  let toppings: ToppingId[] = [];
  const target = 2 + Math.floor(Math.random() * 3);
  while (toppings.length < target) {
    const id = pick(TOPPINGS).id;
    if (!toppings.includes(id)) toppings = toggleTopping(toppings, id);
  }
  return { vessel: Math.random() < 0.6 ? "cone" : "cup", scoops, toppings };
};
