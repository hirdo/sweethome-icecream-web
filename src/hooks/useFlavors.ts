import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Flavor {
  id: string;
  name: string;
  name_en: string;
  description: string;
  description_en: string;
  price: number;
  price_usd: number;
  image_url: string;
  is_popular: boolean;
  is_new: boolean;
  is_dairy_free: boolean;
  is_gluten_free: boolean;
}

const fetchFlavors = async (): Promise<Flavor[]> => {
  const { data, error } = await supabase.from("flavors").select("*").order("name");
  if (error) throw error;
  return data.map((flavor) => ({
    ...flavor,
    description: flavor.description ?? "",
    description_en: flavor.description_en ?? "",
    image_url: flavor.image_url ?? "",
    is_popular: flavor.is_popular ?? false,
    is_new: flavor.is_new ?? false,
    is_dairy_free: flavor.is_dairy_free ?? false,
    is_gluten_free: flavor.is_gluten_free ?? false,
  }));
};

/** One shared empty list, so that components depending on `flavors` do not re-render while it loads. */
const NONE: Flavor[] = [];

/** The whole menu, loaded once and shared by every page. Filtering happens in the browser. */
export const useFlavors = () => {
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ["flavors"], queryFn: fetchFlavors, retry: 1, staleTime: 5 * 60_000 });
  return { flavors: data ?? NONE, isLoading: isPending, isError: isError && !data, refetch };
};
