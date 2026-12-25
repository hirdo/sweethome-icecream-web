import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { mixToSearch } from "@/lib/iceCream/mix";
import { cn } from "@/lib/utils";

/** Opens the mixer with the very cup on the photo, which is a picture of that mix in the mixer itself. */
const CUP_ON_PHOTO = `/mix?${mixToSearch({
  vessel: "cup",
  scoops: ["mint", "chocolate", "fresh-strawberry"],
  toppings: ["strawberry", "cookie", "wafer", "sprinkle", "sauce-chocolate"],
})}`;

/** Introduces the mixer ahead of the ready-made flavors. All of it is one link. */
const MixIntro = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  return (
    <Link
      to={CUP_ON_PHOTO}
      className={cn(
        "group flex items-center gap-2 rounded-3xl border-2 border-cocoa bg-[#C8EADA] pr-4 text-left shadow-[0_6px_0_theme(colors.cocoa)] sm:gap-5 sm:pr-6",
        "transition-[transform,box-shadow] duration-100 active:translate-y-1.5 active:shadow-none motion-reduce:transition-none",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cocoa",
        className,
      )}
    >
      {/* The toppings stick out above the panel. */}
      <img
        src="/images/mix-cup.webp"
        alt=""
        width={640}
        height={762}
        className="-mt-16 ml-1 h-auto w-[42vw] shrink-0 self-end pb-2 transition-transform duration-300 ease-out group-hover:-translate-y-1.5 motion-reduce:transform-none sm:-mt-20 sm:ml-3 sm:w-52 lg:w-56"
      />
      <span className="py-4 sm:py-6">
        <span className="block text-balance font-display text-xl leading-snug text-cocoa sm:text-2xl">{t("mix.title")}</span>
        <span className="mt-1 block text-sm leading-relaxed text-[#4A2A1C] sm:text-base">{t("menu.mixDescription")}</span>
        <span className="mt-3 inline-block rounded-2xl bg-sauce px-4 py-2 text-sm font-bold text-white transition-colors group-hover:bg-orange-700 sm:text-base">{t("menu.mixStart")}</span>
      </span>
    </Link>
  );
};

export default MixIntro;

