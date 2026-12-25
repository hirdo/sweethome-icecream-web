import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useReducedMotion } from "framer-motion";
import { SearchX, X } from "lucide-react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { useCart } from "@/contexts/CartContext";
import { useSearch } from "@/contexts/SearchContext";
import { useFlavors } from "@/hooks/useFlavors";
import { bestFirst, CATEGORIES, matchesCategory, matchesPrice, matchesSearch, priceBounds, type Category, type PriceRange } from "@/lib/menuFilters";
import { POP_OUTLINE, POP_PRIMARY } from "@/lib/popButton";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";
import FlavorCard, { FlavorCardSkeleton } from "./FlavorCard";
import { FlavorFilters } from "./FlavorFilters";
import MixCard from "./MixCard";
import PriceRangeSlider from "./PriceRangeSlider";
import { Button } from "./ui/button";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 lg:grid-cols-3 xl:grid-cols-4";
/** Cards shown before "See all": 8 fill two and four columns, 9 fill three columns, so the ninth only shows there. */
const FIRST_CARDS = 9;
const HIDE_NINTH = "[&>:nth-child(9)]:hidden lg:max-xl:[&>:nth-child(9)]:flex";

const FeaturedFlavors = ({ user }: { user: User | null }) => {
  const { flavors, isLoading, isError, refetch } = useFlavors();
  const { addToCart } = useCart();
  const { searchQuery, setSearchQuery } = useSearch();
  const { t, i18n } = useTranslation();
  const reducedMotion = useReducedMotion();
  const isEnglish = i18n.language === "en";
  const isSignedIn = user !== null;

  const [category, setCategory] = useState<Category>("all");
  // A price range only makes sense in the currency it was chosen in.
  const [chosenPrice, setChosenPrice] = useState<{ isEnglish: boolean; range: PriceRange } | null>(null);
  const priceRange = chosenPrice?.isEnglish === isEnglish ? chosenPrice.range : null;

  const [isShowingAll, setIsShowingAll] = useState(false);

  const bounds = useMemo(() => priceBounds(flavors, isEnglish), [flavors, isEnglish]);
  const { counts, results } = useMemo(() => {
    const matching = bestFirst(flavors).filter((flavor) => matchesSearch(flavor, searchQuery) && matchesPrice(flavor, priceRange, isEnglish));
    const inCategory = (key: Category) => matching.filter((flavor) => matchesCategory(flavor, key));
    return {
      counts: Object.fromEntries(CATEGORIES.map((key) => [key, inCategory(key).length])) as Record<Category, number>,
      results: inCategory(category),
    };
  }, [flavors, searchQuery, priceRange, isEnglish, category]);

  const isFiltered = category !== "all" || searchQuery.trim() !== "" || priceRange !== null;
  // The mixer is on the menu too, but it is not a flavor, so filtering and searching leave it out.
  const mixCards = isFiltered ? 0 : 1;
  const cardCount = results.length + mixCards;
  const isCut = !isShowingAll && cardCount >= FIRST_CARDS;
  const shown = isCut ? results.slice(0, FIRST_CARDS - mixCards) : results;
  const cheapest = Math.min(...flavors.map((flavor) => (isEnglish ? flavor.price_usd : flavor.price)));

  // Choosing a filter swaps the cards at once under one short fade. Typing and dragging update them without any.
  const list = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  useLayoutEffect(() => {
    if (isFirstRender.current) isFirstRender.current = false;
    else if (!reducedMotion) list.current?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
  }, [category, isLoading, reducedMotion]);

  // "See all" disappears when it is used, so the keyboard continues at the first card that it brought.
  const grid = useRef<HTMLDivElement>(null);
  const showAll = () => {
    flushSync(() => setIsShowingAll(true));
    const firstNew = grid.current?.querySelector<HTMLElement>(":scope > :nth-child(9)");
    if (!firstNew) return;
    firstNew.tabIndex = -1;
    firstNew.focus({ preventScroll: true });
  };

  const clearFilters = () => {
    setCategory("all");
    setChosenPrice(null);
    setSearchQuery("");
  };

  if (isError) {
    return (
      <div role="alert" className="px-4 py-16 text-center text-lg text-[#4A2A1C]">
        <p className="mb-4">{t("featuredFlavors.loadError")}</p>
        <Button onClick={() => refetch()} className={POP_PRIMARY}>
          {t("featuredFlavors.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 pb-20 pt-2 sm:pt-6">
      <div className="flex flex-col gap-x-6 gap-y-5 lg:flex-row lg:items-center lg:justify-between">
        <FlavorFilters active={category} counts={isLoading ? null : counts} onChange={setCategory} className="lg:shrink-0" />
        {/* Keeps its height while loading, so the cards do not move down when the slider appears. */}
        <div className="flex min-h-14 w-full items-center lg:max-w-sm">
          {bounds && <PriceRangeSlider bounds={bounds} value={priceRange ?? bounds} onChange={(range) => setChosenPrice({ isEnglish, range })} />}
        </div>
      </div>

      <div className="mb-3 mt-4 flex min-h-9 items-center gap-2 text-[#4A2A1C]">
        <p role="status">{!isLoading && t("featuredFlavors.results", { count: results.length })}</p>
        {isFiltered && results.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 font-bold text-cocoa hover:bg-orange-100 hover:text-cocoa">
            <X className="h-4 w-4" />
            {t("featuredFlavors.clearFilters")}
          </Button>
        )}
      </div>

      {/* The minimum height stops the footer from jumping up when only a few flavors match. */}
      <div ref={list} aria-busy={isLoading} className="min-h-[70vh]">
        {isLoading ? (
          <div className={GRID}>{Array.from({ length: 8 }, (_, i) => <FlavorCardSkeleton key={i} />)}</div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center text-lg text-[#4A2A1C]">
            <SearchX aria-hidden className="h-14 w-14 text-sauce" />
            <p>{t("featuredFlavors.noFlavorsFound")}</p>
            {isFiltered && (
              <Button onClick={clearFilters} className={POP_PRIMARY}>
                {t("featuredFlavors.clearFilters")}
              </Button>
            )}
          </div>
        ) : (
          <>
            <div ref={grid} className={cn(GRID, isCut && HIDE_NINTH)}>
              {mixCards > 0 && <MixCard priceFrom={formatPrice(cheapest, isEnglish)} />}
              {shown.map((flavor) => (
                <FlavorCard key={flavor.id} flavor={flavor} isSignedIn={isSignedIn} onAdd={addToCart} />
              ))}
            </div>
            {isCut && (
              // With exactly nine cards, three columns already show them all.
              <div className={cn("mt-10 text-center", cardCount === FIRST_CARDS && "lg:max-xl:hidden")}>
                <button type="button" onClick={showAll} className={cn(POP_OUTLINE, "px-6 py-3")}>
                  {t("featuredFlavors.seeAll", { total: results.length })}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FeaturedFlavors;

