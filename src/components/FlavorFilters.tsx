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
    <div
      role="group"
      aria-label={t("filters.label")}
      // On a phone the buttons stay on one row that slides sideways, so the flavors start higher up.
      className={cn(
        "-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "sm:mx-0 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0",
        className,
      )}
    >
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
              "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-2 border-cocoa px-3 py-2 text-sm font-bold transition-[background-color,transform,box-shadow] duration-100 motion-reduce:transition-none sm:px-4 lg:px-3 xl:px-4",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa focus-visible:ring-offset-2",
              // A chosen button stays pushed down onto its edge.
              isActive ? "translate-y-1 bg-sauce text-white" : "bg-white text-cocoa shadow-[0_4px_0_theme(colors.cocoa)] hover:bg-orange-100",
            )}
          >
            {t(LABELS[category])}
            <span className={cn("min-w-5 rounded-full px-1 text-center text-xs leading-5 tabular-nums", isActive ? "bg-sauce-dark" : "bg-[#FBDDB0]")}>
              {counts ? counts[category] : "\u00a0"}
            </span>
          </button>
        );
      })}
    </div>
  );
};

