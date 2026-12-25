import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { ToppingPrices } from "@/lib/iceCream/order";
import { isToppingId } from "@/lib/iceCream/toppings";

const fetchToppingPrices = async (): Promise<ToppingPrices> => {
  const { data, error } = await supabase.from("toppings").select("id, name, name_en, price, price_usd, is_available");
  if (error) throw error;
  const prices: ToppingPrices = new Map();
  // A topping without a 3D model cannot be shown in the mixer, so it is left out.
  for (const { id, ...row } of data) if (isToppingId(id)) prices.set(id, row);
  return prices;
};

/** `prices` is null while loading and when the table cannot be read; the mixer still works, without ordering. */
export const useToppingPrices = () => {
  const { data, isPending } = useQuery({ queryKey: ["toppings"], queryFn: fetchToppingPrices, retry: 1, staleTime: 5 * 60_000 });
  return { prices: data && data.size > 0 ? data : null, isPending };
};
