import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { mixToSearch } from "@/lib/iceCream/mix";
import { CUSTOM_MIX_NAME } from "@/lib/iceCream/order";
import { MENU_CARD, MENU_CARD_BODY, MENU_CARD_PHOTO, MENU_CARD_SAUCE } from "@/lib/menuCard";
import { POP_PRIMARY } from "@/lib/popButton";
import { cn } from "@/lib/utils";
import SauceEdge from "./SauceEdge";

/** Opens the mixer with the very cup on the photo, which is a picture of that mix in the mixer itself. */
const CUP_ON_PHOTO = `/mix?${mixToSearch({
  vessel: "cup",
  scoops: ["mint", "chocolate", "fresh-strawberry"],
  toppings: ["strawberry", "cookie", "wafer", "sprinkle", "sauce-chocolate"],
})}`;

interface MixCardProps {
  /** The price of the cheapest cup: one scoop of the cheapest flavor. */
  priceFrom: string;
}

/** The mixer as one more thing on the menu, next to the flavors. */
const MixCard = ({ priceFrom }: MixCardProps) => {
  const { t, i18n } = useTranslation();

  return (
    <article className={cn(MENU_CARD, "group/card bg-[#FFF0DC] shadow-[0_6px_0_theme(colors.sauce.dark)]")}>
      {/* A larger target for the pointer only. The link below is the one for keyboards and screen readers. */}
      <Link to={CUP_ON_PHOTO} tabIndex={-1} aria-hidden className={cn(MENU_CARD_PHOTO, "relative shrink-0 overflow-hidden bg-waffle")}>
        <img src="/images/mix-cup.webp" alt="" width={640} height={766} className="absolute left-1/2 top-2 h-auto w-36 -translate-x-1/2 sm:top-3 sm:w-52" />
      </Link>
      <div className={MENU_CARD_BODY}>
        <SauceEdge color="#D64309" scale={0.5} shift={-60} className={MENU_CARD_SAUCE} />
        <h3 className="text-balance font-display text-xl leading-snug text-cocoa sm:text-2xl">{i18n.language === "en" ? CUSTOM_MIX_NAME.name_en : CUSTOM_MIX_NAME.name}</h3>
        <p className="mb-3 mt-1 text-sm leading-relaxed text-[#4A2A1C] sm:text-base">{t("menu.mixDescription")}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5">
          <span className="leading-tight text-[#4A2A1C]">
            <span className="text-sm">{t("menu.mixFrom")}</span>{" "}
            <span className="font-display text-lg text-cocoa sm:text-2xl">{priceFrom}</span>
          </span>
          <Link to={CUP_ON_PHOTO} className={cn(POP_PRIMARY, "inline-flex h-11 items-center justify-center whitespace-nowrap px-4 max-sm:w-full text-sm sm:text-base")}>
            {t("menu.mixStart")}
          </Link>
        </div>
      </div>
    </article>
  );
};

export default MixCard;

