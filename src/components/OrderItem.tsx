import { useTranslation } from "react-i18next";
import { lookOf } from "@/lib/iceCream/flavors";
import type { OrderedMix } from "@/lib/iceCream/order";
import { cn } from "@/lib/utils";
import FlavorPhoto from "./FlavorPhoto";
import FlavorSwatch from "./FlavorSwatch";

/** Photo of a cart or order line. A custom mix has no photo, so its scoops are stacked up instead. */
export const OrderItemPicture = ({ src, alt, nameEn, mix, className }: { src?: string; alt: string; nameEn: string; mix?: OrderedMix | null; className?: string }) =>
  mix ? (
    <div role="img" aria-label={alt} className={cn("flex shrink-0 flex-col-reverse items-center justify-center bg-orange-100", className)}>
      {mix.scoops.map((scoop, i) => (
        <FlavorSwatch key={i} look={lookOf(scoop.name_en)} className={cn("h-7 w-7 shadow-sm", i > 0 && "-mb-2.5")} />
      ))}
    </div>
  ) : (
    <FlavorPhoto src={src} alt={alt} nameEn={nameEn} className={className} />
  );

/** What is in a custom mix, e.g. "Ốc quế · Vani Pháp + Dâu tươi · Kiwi, Sốt dâu". */
export const MixContents = ({ mix, className }: { mix?: OrderedMix | null; className?: string }) => {
  const { t, i18n } = useTranslation();
  if (!mix) return null;
  const label = (part: { name: string; name_en: string }) => (i18n.language === "en" ? part.name_en : part.name);
  const toppings = mix.toppings.map(label).join(", ") || t("mix.noToppings");
  return <p className={cn("text-sm text-gray-600", className)}>{`${t(`mix.${mix.vessel}`)} · ${mix.scoops.map(label).join(" + ")} · ${toppings}`}</p>;
};
