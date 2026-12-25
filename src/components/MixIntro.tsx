import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useFlavorCatalog } from "@/hooks/useFlavorCatalog";
import { mixToSearch } from "@/lib/iceCream/mix";
import { TOPPINGS, type ToppingId } from "@/lib/iceCream/toppings";
import { cn } from "@/lib/utils";

/** Opens the mixer with the very cup on the photo, which is a picture of that mix in the mixer itself. */
const CUP_ON_PHOTO = `/mix?${mixToSearch({
  vessel: "cup",
  scoops: ["mint", "chocolate", "fresh-strawberry"],
  toppings: ["strawberry", "cookie", "wafer", "sprinkle", "sauce-chocolate"],
})}`;

/** Laid out along the strip as on a topping bar, each a little out of line. */
const TOPPING_BAR: { id: ToppingId; className: string }[] = [
  { id: "kiwi", className: "-rotate-12" },
  { id: "cherry", className: "translate-y-2 rotate-6" },
  { id: "cookie", className: "-translate-y-2 rotate-12" },
  { id: "banana", className: "translate-y-2 -rotate-6" },
  { id: "raspberry", className: "-translate-y-2 rotate-6" },
  { id: "almond", className: "translate-y-2 -rotate-12" },
  { id: "candy", className: "-translate-y-1 rotate-12" },
];

/** Introduces the mixer between the page head and the ready-made flavors. All of it is one link. */
const MixIntro = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  const flavors = useFlavorCatalog();
  return (
    <Link
      to={CUP_ON_PHOTO}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-[1.75rem] bg-[#C8EADA] pr-3 text-left sm:gap-6 sm:rounded-[2rem] sm:pr-8",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cocoa",
        className,
      )}
    >
      {/* The cup stands on the strip and sticks out above it, in front of the page head (hence `relative`). */}
      <img
        src="/images/mix-cup.webp"
        alt=""
        width={640}
        height={762}
        className="-mt-8 ml-2 h-auto w-[23vw] shrink-0 self-end pb-1.5 transition-transform duration-300 ease-out group-hover:-translate-y-1.5 motion-reduce:transform-none sm:-mt-16 sm:ml-8 sm:w-36"
      />
      <span className="flex-1 py-4">
        <span className="block text-balance font-display text-lg leading-snug text-cocoa sm:text-2xl">{t("mix.title")}</span>
        <span className="mt-1 block text-balance text-[#4A2A1C] max-sm:hidden">{t("menu.mixDescription", { flavors: flavors.length, toppings: TOPPINGS.length })}</span>
      </span>
      <span aria-hidden className="flex items-center gap-1 max-xl:hidden">
        {TOPPING_BAR.map(({ id, className: place }) => (
          <img key={id} src={`/images/toppings/${id}.webp`} alt="" width={160} height={160} loading="lazy" className={cn("h-[72px] w-[72px]", place)} />
        ))}
      </span>
      <span className="whitespace-nowrap rounded-2xl bg-sauce px-3.5 py-2 text-sm font-bold text-white shadow-[0_5px_0_theme(colors.sauce.dark)] transition-[transform,box-shadow,background-color] duration-100 group-hover:bg-orange-700 group-active:translate-y-[5px] group-active:shadow-none motion-reduce:transition-none sm:ml-4 sm:px-5 sm:py-2.5 sm:text-base">
        {t("menu.mixStart")}
      </span>
    </Link>
  );
};

export default MixIntro;

