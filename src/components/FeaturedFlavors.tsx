import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, SearchX, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useSearch } from "@/contexts/SearchContext";
import { useFlavors, type Flavor } from "@/hooks/useFlavors";
import { CATEGORIES, matchesCategory, matchesPrice, matchesSearch, priceBounds, type Category, type PriceRange } from "@/lib/menuFilters";
import FlavorCard, { FlavorCardSkeleton } from "./FlavorCard";
import { FlavorFilters } from "./FlavorFilters";
import PriceRangeSlider from "./PriceRangeSlider";
import { Button } from "./ui/button";

const ITEMS_PER_PAGE = 9;
const GRID = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8";

const FeaturedFlavors = ({ user }: { user: User | null }) => {
  const { flavors, isLoading, isError, refetch } = useFlavors();
  const { addToCart } = useCart();
  const { searchQuery, setSearchQuery } = useSearch();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const isEnglish = i18n.language === "en";
  const isSignedIn = user !== null;

  const [category, setCategory] = useState<Category>("all");
  // A price range only makes sense in the currency it was chosen in.
  const [chosenPrice, setChosenPrice] = useState<{ isEnglish: boolean; range: PriceRange } | null>(null);
  const priceRange = chosenPrice?.isEnglish === isEnglish ? chosenPrice.range : null;
  const [openedPage, setOpenedPage] = useState(1);
  // Any change to the filters starts again from page 1, in the same render, so the old page never flashes by.
  const listKey = [category, searchQuery.trim(), priceRange].join("|");
  const [lastListKey, setLastListKey] = useState(listKey);
  if (lastListKey !== listKey) {
    setLastListKey(listKey);
    setOpenedPage(1);
  }

  const bounds = useMemo(() => priceBounds(flavors, isEnglish), [flavors, isEnglish]);
  const { counts, results } = useMemo(() => {
    const matching = flavors.filter((flavor) => matchesSearch(flavor, searchQuery) && matchesPrice(flavor, priceRange, isEnglish));
    const inCategory = (key: Category) => matching.filter((flavor) => matchesCategory(flavor, key));
    return {
      counts: Object.fromEntries(CATEGORIES.map((key) => [key, inCategory(key).length])) as Record<Category, number>,
      results: inCategory(category),
    };
  }, [flavors, searchQuery, priceRange, isEnglish, category]);

  const totalPages = Math.max(1, Math.ceil(results.length / ITEMS_PER_PAGE));
  const page = Math.min(openedPage, totalPages);
  const shown = results.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const isFiltered = category !== "all" || searchQuery.trim() !== "" || priceRange !== null;

  // Choosing a filter or a page swaps the cards at once under one short fade. Typing and dragging update them without any.
  const list = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  useLayoutEffect(() => {
    if (isFirstRender.current) isFirstRender.current = false;
    else if (!reducedMotion) list.current?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
  }, [category, page, isLoading, reducedMotion]);

  const start = useRef<HTMLDivElement>(null);
  const openPage = (next: number) => {
    setOpenedPage(next);
    start.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  const clearFilters = () => {
    setCategory("all");
    setChosenPrice(null);
    setSearchQuery("");
  };

  const handleAdd = useCallback(
    (flavor: Flavor) => {
      if (isSignedIn) addToCart(flavor);
      else navigate("/auth");
    },
    [isSignedIn, addToCart, navigate],
  );

  if (isError) {
    return (
      <div role="alert" className="py-8 text-center text-gray-600">
        <p className="mb-4">{t("featuredFlavors.loadError")}</p>
        <Button onClick={() => refetch()} className="bg-orange-500 hover:bg-orange-600">
          {t("featuredFlavors.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div ref={start} className="container mx-auto scroll-mt-24 px-4">
      <FlavorFilters active={category} counts={isLoading ? null : counts} onChange={setCategory} className="mb-4 justify-center" />
      {/* Keeps its height while loading, so the cards do not move down when the slider appears. */}
      <div className="min-h-[84px]">
        {bounds && <PriceRangeSlider bounds={bounds} value={priceRange ?? bounds} onChange={(range) => setChosenPrice({ isEnglish, range })} />}
      </div>

      <div className="mb-4 flex min-h-9 flex-wrap items-center justify-center gap-x-4 text-sm text-gray-600">
        <p role="status">{!isLoading && t("featuredFlavors.results", { count: results.length })}</p>
        {isFiltered && results.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-orange-700 hover:bg-orange-100 hover:text-orange-700">
            <X className="h-4 w-4" />
            {t("featuredFlavors.clearFilters")}
          </Button>
        )}
      </div>

      {/* The minimum height stops the footer from jumping up when only a few flavors match. */}
      <div ref={list} aria-busy={isLoading} className="min-h-[70vh]">
        {isLoading ? (
          <div className={GRID}>{Array.from({ length: 6 }, (_, i) => <FlavorCardSkeleton key={i} />)}</div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center text-gray-600">
            <SearchX aria-hidden className="h-12 w-12 text-orange-300" />
            <p>{t("featuredFlavors.noFlavorsFound")}</p>
            {isFiltered && (
              <Button onClick={clearFilters} className="bg-orange-500 hover:bg-orange-600">
                {t("featuredFlavors.clearFilters")}
              </Button>
            )}
          </div>
        ) : (
          <div className={GRID}>
            {shown.map((flavor) => (
              <FlavorCard key={flavor.id} flavor={flavor} isSignedIn={isSignedIn} onAdd={handleAdd} />
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label={t("featuredFlavors.page")} className="mb-8 mt-12 flex items-center justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => openPage(page - 1)}
            disabled={page === 1}
            className="flex items-center gap-2 hover:bg-orange-50 hover:text-orange-500 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("featuredFlavors.previous")}
          </Button>
          <span className="text-gray-600">{`${t("featuredFlavors.page")} ${page} / ${totalPages}`}</span>
          <Button
            variant="outline"
            onClick={() => openPage(page + 1)}
            disabled={page === totalPages}
            className="flex items-center gap-2 hover:bg-orange-50 hover:text-orange-500 disabled:opacity-50"
          >
            {t("featuredFlavors.next")}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </nav>
      )}
    </div>
  );
};

export default FeaturedFlavors;
