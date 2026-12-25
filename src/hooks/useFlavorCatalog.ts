import { useMemo } from "react";
import { useFlavors } from "./useFlavors";
import { buildCatalog } from "@/lib/iceCream/flavors";

/** Flavours from Supabase with their 3D look; falls back to the local list while loading or offline. */
export const useFlavorCatalog = () => {
  const { flavors } = useFlavors();
  return useMemo(() => buildCatalog(flavors), [flavors]);
};
