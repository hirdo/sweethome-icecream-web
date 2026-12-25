import { memo, useEffect, useState, type CSSProperties } from "react";
import { Check, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Flavor } from "@/hooks/useFlavors";
import { lookOf } from "@/lib/iceCream/flavors";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";
import FlavorPhoto from "./FlavorPhoto";
import SauceEdge from "./SauceEdge";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

const LONG_DESCRIPTION = 80;
const CARD = "flex flex-col overflow-hidden rounded-3xl";
const PHOTO = "h-36 w-full sm:h-52";
const BODY = "relative flex min-h-[230px] flex-1 flex-col overflow-hidden px-3 pb-4 pt-12 sm:px-5 sm:pb-5";

const Description = ({ text }: { text: string }) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  if (text.length <= LONG_DESCRIPTION) return <>{text}</>;
  return (
    <>
      {isExpanded ? text : `${text.slice(0, text.lastIndexOf(" ", LONG_DESCRIPTION)).replace(/[.,;]$/, "")}…`}{" "}
      <button type="button" aria-expanded={isExpanded} onClick={() => setIsExpanded(!isExpanded)} className="font-bold text-cocoa underline underline-offset-2">
        {isExpanded ? t("featuredFlavors.showLess") : t("featuredFlavors.showMore")}
      </button>
    </>
  );
};

const AddButton = ({ name, isSignedIn, onAdd }: { name: string; isSignedIn: boolean; onAdd: () => void }) => {
  const { t } = useTranslation();
  // Counts the clicks, so that each one starts the "added" message anew.
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (added === 0) return;
    const timer = setTimeout(() => setAdded(0), 1500);
    return () => clearTimeout(timer);
  }, [added]);
  const Icon = added ? Check : Plus;
  const label = t("featuredFlavors.addToCart");

  return (
    // Not clickable until signed in. The wrapper still shows the reason, because a disabled button has no tooltip.
    <span title={isSignedIn ? undefined : t("featuredFlavors.loginToOrder")} className={isSignedIn ? undefined : "cursor-not-allowed"}>
      <Button
        onClick={() => {
          onAdd();
          setAdded((count) => count + 1);
        }}
        disabled={!isSignedIn}
        aria-label={`${isSignedIn ? label : t("featuredFlavors.loginToOrder")}: ${name}`}
        // On a phone there is no room to open, and nothing to hover with.
        className="group relative h-11 w-11 overflow-hidden rounded-2xl bg-sauce p-0 shadow-[0_4px_0_theme(colors.sauce.dark)] transition-all duration-300 hover:bg-orange-700 active:translate-y-1 active:shadow-none motion-reduce:transition-none sm:hover:w-[136px] sm:focus-visible:w-[136px]"
      >
        <Icon className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-white transition-all duration-300 motion-reduce:transition-none sm:group-hover:left-3 sm:group-hover:translate-x-0 sm:group-focus-visible:left-3 sm:group-focus-visible:translate-x-0" />
        <span className="absolute right-3 font-bold text-white opacity-0 transition-opacity duration-300 motion-reduce:transition-none sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
          {added ? t("featuredFlavors.added") : label}
        </span>
      </Button>
      <span role="status" className="sr-only">{added > 0 && `${t("featuredFlavors.added")}: ${name}`}</span>
    </span>
  );
};

interface FlavorCardProps {
  flavor: Flavor;
  isSignedIn: boolean;
  /** Keep it stable: the card only re-renders when its props change. */
  onAdd: (flavor: Flavor) => void;
}

/** A flavor in its own colours: its photo melts in its own sauce onto a card of its own cream. */
const FlavorCard = ({ flavor, isSignedIn, onAdd }: FlavorCardProps) => {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === "en";
  const name = isEnglish ? flavor.name_en : flavor.name;
  const { cream, sauce } = lookOf(flavor.name_en);
  const stickers = [
    flavor.is_new && { text: t("featuredFlavors.new"), color: "bg-sauce" },
    flavor.is_popular && { text: t("featuredFlavors.popular"), color: "bg-cocoa" },
  ].filter(Boolean);
  const diets = [flavor.is_dairy_free && t("featuredFlavors.dairyFree"), flavor.is_gluten_free && t("featuredFlavors.glutenFree")].filter(Boolean);

  return (
    <article
      className={cn(CARD, "group/card bg-[--cream] shadow-[0_6px_0_var(--edge)]")}
      style={{ "--cream": `color-mix(in srgb, ${cream} 42%, white)`, "--edge": `color-mix(in srgb, ${sauce} 70%, #6B2A12)` } as CSSProperties}
    >
      <div className="relative">
        <FlavorPhoto src={flavor.image_url} alt={name} nameEn={flavor.name_en} className={PHOTO} />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {stickers.map(({ text, color }) => (
            <span key={text} className={cn("-rotate-3 rounded-xl px-2.5 py-1 text-xs font-bold text-white sm:text-sm", color)}>{text}</span>
          ))}
        </div>
      </div>
      <div className={BODY}>
        <SauceEdge
          color={sauce}
          scale={0.5}
          // Any number that differs from flavor to flavor and stays the same for one flavor.
          shift={-37 * flavor.name_en.length}
          className="transition-transform duration-500 ease-out group-hover/card:translate-y-1.5 motion-reduce:transform-none"
        />
        <h3 className="text-balance font-display text-xl leading-snug text-cocoa sm:text-2xl">{name}</h3>
        <p className="mb-3 mt-1 text-sm leading-relaxed text-[#4A2A1C] sm:text-base">
          <Description text={isEnglish ? flavor.description_en : flavor.description} />
        </p>
        {diets.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-1.5">
            {diets.map((diet) => (
              <li key={String(diet)} className="whitespace-nowrap rounded-full border border-cocoa/40 px-2 py-0.5 text-xs font-medium text-[#4A2A1C]">{diet}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between">
          <span className="font-display text-lg text-cocoa sm:text-2xl">{formatPrice(isEnglish ? flavor.price_usd : flavor.price, isEnglish)}</span>
          <AddButton name={name} isSignedIn={isSignedIn} onAdd={() => onAdd(flavor)} />
        </div>
      </div>
    </article>
  );
};

/** Same size as a card, so little moves when the menu arrives. */
export const FlavorCardSkeleton = () => (
  <div aria-hidden className={cn(CARD, "bg-[#FDF0DC] shadow-[0_6px_0_#F7D198] motion-reduce:[&_*]:animate-none")}>
    <Skeleton className={cn(PHOTO, "rounded-none bg-[#FBDDB0]")} />
    <div className={cn(BODY, "gap-3")}>
      <Skeleton className="h-7 w-1/2 bg-[#FBDDB0]" />
      <Skeleton className="h-4 w-full bg-[#FBDDB0]/60" />
      <Skeleton className="h-4 w-2/3 bg-[#FBDDB0]/60" />
      <Skeleton className="mt-auto h-11 w-24 rounded-2xl bg-[#FBDDB0]/60" />
    </div>
  </div>
);

export default memo(FlavorCard);

