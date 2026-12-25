import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { CatalogFlavor } from "@/lib/iceCream/flavors";
import { TOPPINGS, type ToppingId } from "@/lib/iceCream/toppings";
import FlavorSwatch from "./FlavorSwatch";

const TOPPINGS_SHOWN: ToppingId[] = ["strawberry", "cookie", "kiwi", "cherry"];

const Count = ({ count, unit, children }: { count: number; unit: string; children: ReactNode }) => (
  <li className="flex items-center gap-1.5 lg:gap-2">
    {/* Three pieces on small screens, so both counts fit on one line. */}
    <span aria-hidden className="flex items-center [&>:last-child]:hidden lg:[&>:last-child]:block">{children}</span>
    <span className="whitespace-nowrap font-semibold text-cocoa lg:text-lg">
      {count} {unit}
    </span>
  </li>
);

/** How many flavours and toppings there are, each next to a few of its own. A quiet line: information, not a link. */
const MenuCounts = ({ flavors, className }: { flavors: CatalogFlavor[]; className?: string }) => {
  const { t } = useTranslation();
  return (
    <ul className={className}>
      <Count count={flavors.length} unit={t("hero.flavors")}>
        {flavors.slice(0, 4).map(({ id, look }) => (
          <FlavorSwatch key={id} look={look} className="-ml-2 h-6 w-6 first:ml-0" />
        ))}
      </Count>
      <Count count={TOPPINGS.length} unit={t("hero.toppings")}>
        {TOPPINGS_SHOWN.map((id) => (
          <img key={id} src={`/images/toppings/${id}.webp`} alt="" width={64} height={64} className="-ml-2.5 h-7 w-7 first:ml-0 lg:h-8 lg:w-8" />
        ))}
      </Count>
    </ul>
  );
};

export default MenuCounts;
