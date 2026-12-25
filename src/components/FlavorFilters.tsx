import { useTranslation } from "react-i18next";
import { CATEGORIES, type Category } from "@/lib/menuFilters";
import { cn } from "@/lib/utils";

const LABELS: Record<Category, string> = {
  all: "filters.all",
  is_popular: "filters.mostPopular",
  is_new: "filters.newFlavors",
  is_dairy_free: "filters.dairyFree",
  is_gluten_free: "filters.glutenFree",
};

interface FlavorFiltersProps {
  active: Category;
  /** How many flavors each button would show. Null while the menu loads. */
  counts: Record<Category, number> | null;
  onChange: (category: Category) => void;
  className?: string;
}

export const FlavorFilters = ({ active, counts, onChange, className }: FlavorFiltersProps) => {
  const { t } = useTranslation();
  return (
    <div role="group" aria-label={t("filters.label")} className={cn("flex flex-wrap gap-2 sm:gap-3", className)}>
      {CATEGORIES.map((category) => {
        const isActive = category === active;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(category)}
            // Every state has the same border, so a button never changes size when it is chosen.
            className={cn(
              "flex items-center gap-2 rounded-full border-2 border-[#D93400] px-4 py-2 text-sm font-medium transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2",
              isActive ? "bg-[#D93400] text-white" : "bg-white text-[#D93400] hover:bg-orange-100",
            )}
          >
            {t(LABELS[category])}
            <span className={cn("min-w-5 rounded-full px-1 text-center text-xs leading-5 tabular-nums", isActive ? "bg-white/25" : "bg-orange-100")}>
              {counts ? counts[category] : "\u00a0"}
            </span>
          </button>
        );
      })}
    </div>
  );
};
