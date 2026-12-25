import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import type { CatalogFlavor } from "@/lib/iceCream/flavors";
import { TOPPINGS } from "@/lib/iceCream/toppings";
import { cn } from "@/lib/utils";
import FlavorSwatch from "./FlavorSwatch";

/** On hover the pieces hop one after the other, from left to right. */
const HOP = "transition-transform duration-300 ease-out group-hover:-translate-y-1 group-focus-visible:-translate-y-1 motion-reduce:transform-none";
const hopDelay = (column: number) => ({ transitionDelay: `${column * 25}ms` });

const FLAVOR_COLUMNS = 8;
const TOPPING_COLUMNS = 12;

interface CompartmentProps {
  count: number;
  unit: string;
  className: string;
  children: ReactNode;
}

const Compartment = ({ count, unit, className, children }: CompartmentProps) => (
  <span className="flex min-w-0 items-center gap-4 lg:block">
    <span className="w-[4.6rem] shrink-0 font-display leading-none text-cocoa lg:mb-2 lg:block lg:w-auto">
      <span className="block text-4xl leading-none text-sauce lg:inline">{count}</span> <span className="whitespace-nowrap lg:text-xl">{unit}</span>
    </span>
    <span aria-hidden className={cn("grid min-w-0 flex-1 gap-y-1.5", className)}>
      {children}
    </span>
  </span>
);

/** Every flavour and every topping the shop has, laid out on one tray. The whole tray is the link to the mixing page. */
const MixTray = ({ flavors, flavorId, className }: { flavors: CatalogFlavor[]; flavorId: string; className?: string }) => {
  const { t } = useTranslation();
  return (
    <Link
      to={`/mix?de=cone&vi=${flavorId}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border-2 border-cocoa bg-white shadow-[0_5px_0_theme(colors.cocoa)] transition-[transform,box-shadow] duration-100 active:translate-y-[5px] active:shadow-none motion-reduce:transition-none xl:flex-row",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce",
        className,
      )}
    >
      <span className="grid min-w-0 flex-1 gap-x-8 gap-y-4 px-4 py-3 pr-5 lg:grid-cols-[8fr_12fr]">
        <Compartment count={flavors.length} unit={t("hero.flavors")} className="grid-cols-8">
          {flavors.map(({ id, look }, index) => (
            <span key={id} className={HOP} style={hopDelay(index % FLAVOR_COLUMNS)}>
              <FlavorSwatch look={look} className="aspect-square w-[92%] lg:-mx-[8%] lg:w-[116%]" />
            </span>
          ))}
        </Compartment>
        <Compartment count={TOPPINGS.length} unit={t("hero.toppings")} className="grid-cols-12">
          {TOPPINGS.map(({ id }, index) => (
            // The pictures are larger than their places, so the toppings lie over each other as in a real tray.
            <span key={id} className={cn("relative aspect-square", HOP)} style={hopDelay(FLAVOR_COLUMNS + (index % TOPPING_COLUMNS))}>
              <img src={`/images/toppings/${id}.webp`} alt="" width={64} height={64} decoding="async" className="absolute -left-[38%] -top-[38%] h-auto w-[176%] max-w-none" />
            </span>
          ))}
        </Compartment>
      </span>
      <span className="flex items-center justify-center bg-sauce px-4 py-3 text-center text-lg font-bold leading-snug text-white transition-colors group-hover:bg-orange-700 xl:w-28">
        {t("hero.mixYourOwn")}
      </span>
    </Link>
  );
};

export default MixTray;
