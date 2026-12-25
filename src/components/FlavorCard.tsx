import { memo, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Flavor } from "@/hooks/useFlavors";
import { formatPrice } from "@/lib/price";
import FlavorPhoto from "./FlavorPhoto";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

const LONG_DESCRIPTION = 100;

const Description = ({ text }: { text: string }) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  if (text.length <= LONG_DESCRIPTION) return <>{text}</>;
  return (
    <>
      {isExpanded ? text : `${text.slice(0, LONG_DESCRIPTION)}...`}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        className="ml-1 text-sm font-medium text-orange-500 hover:text-orange-600"
      >
        {isExpanded ? `< ${t("featuredFlavors.showLess")}` : `${t("featuredFlavors.showMore")} >`}
      </button>
    </>
  );
};

interface FlavorCardProps {
  flavor: Flavor;
  isSignedIn: boolean;
  /** Keep it stable: the card only re-renders when its props change. */
  onAdd: (flavor: Flavor) => void;
}

const FlavorCard = ({ flavor, isSignedIn, onAdd }: FlavorCardProps) => {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === "en";
  const name = isEnglish ? flavor.name_en : flavor.name;
  const addLabel = t("featuredFlavors.addToCart");

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-orange-100 bg-white shadow-lg transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative">
        <FlavorPhoto src={flavor.image_url} alt={name} nameEn={flavor.name_en} className="h-56 w-full" />
        <div className="absolute right-2 top-2 flex gap-2">
          {flavor.is_new && (
            <span className="rounded-full bg-orange-300 px-3 py-1 text-xs font-medium text-white shadow-lg">{t("featuredFlavors.new")}</span>
          )}
          {flavor.is_popular && (
            <span className="rounded-full bg-orange-400 px-3 py-1 text-xs font-medium text-white shadow-lg">{t("featuredFlavors.popular")}</span>
          )}
        </div>
      </div>
      <div className="flex min-h-[210px] flex-1 flex-col p-6">
        <div className="mb-2 flex gap-4">
          <h3 className="text-xl font-bold text-gray-800">{name}</h3>
          <div className="ml-auto flex flex-wrap gap-1.5">
            {flavor.is_dairy_free && (
              <span className="flex items-center justify-center whitespace-nowrap rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-800">
                {t("featuredFlavors.dairyFree")}
              </span>
            )}
            {flavor.is_gluten_free && (
              <span className="whitespace-nowrap rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-800">
                {t("featuredFlavors.glutenFree")}
              </span>
            )}
          </div>
        </div>
        <p className="mb-3 flex-grow text-gray-600">
          <Description text={isEnglish ? flavor.description_en : flavor.description} />
        </p>
        <div className="mt-auto flex items-center justify-between">
          <span className="text-lg font-bold text-orange-500">{formatPrice(isEnglish ? flavor.price_usd : flavor.price, isEnglish)}</span>
          {/* Not clickable until signed in. The wrapper still shows the reason, because a disabled button has no tooltip. */}
          <span title={isSignedIn ? undefined : t("featuredFlavors.loginToOrder")} className={isSignedIn ? undefined : "cursor-not-allowed"}>
            <Button
              onClick={() => onAdd(flavor)}
              disabled={!isSignedIn}
              aria-label={`${isSignedIn ? addLabel : t("featuredFlavors.loginToOrder")}: ${name}`}
              className="group relative h-10 w-10 overflow-hidden bg-orange-500 p-0 shadow-lg transition-all duration-300 hover:w-[130px] hover:bg-orange-600 hover:shadow-xl focus-visible:w-[130px]"
            >
              <Plus className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-white transition-all duration-300 group-hover:left-3 group-hover:translate-x-0 group-focus-visible:left-3 group-focus-visible:translate-x-0" />
              <span className="absolute right-3 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                {addLabel}
              </span>
            </Button>
          </span>
        </div>
      </div>
    </article>
  );
};

/** Same size as a card, so nothing moves when the menu arrives. */
export const FlavorCardSkeleton = () => (
  <div aria-hidden className="overflow-hidden rounded-xl border border-orange-100 bg-white shadow-lg motion-reduce:[&_*]:animate-none">
    <Skeleton className="h-56 w-full rounded-none bg-orange-100" />
    <div className="flex h-[210px] flex-col gap-3 p-6">
      <Skeleton className="h-6 w-1/2 bg-orange-100" />
      <Skeleton className="h-4 w-full bg-orange-50" />
      <Skeleton className="h-4 w-2/3 bg-orange-50" />
      <Skeleton className="mt-auto h-10 w-24 bg-orange-50" />
    </div>
  </div>
);

export default memo(FlavorCard);
