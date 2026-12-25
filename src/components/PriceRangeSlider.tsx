import * as SliderPrimitive from "@radix-ui/react-slider";
import { useTranslation } from "react-i18next";
import { priceStep, type PriceRange } from "@/lib/menuFilters";
import { formatPrice } from "@/lib/price";

interface PriceRangeSliderProps {
  bounds: PriceRange;
  value: PriceRange;
  onChange: (range: PriceRange) => void;
}

const PriceRangeSlider = ({ bounds, value, onChange }: PriceRangeSliderProps) => {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === "en";
  const label = (price: number) => formatPrice(isEnglish ? price / 100 : price, isEnglish);

  return (
    <div className="w-full max-w-sm px-2.5">
      <div className="mb-3 flex items-baseline justify-between gap-2 whitespace-nowrap">
        <h2 className="text-sm font-bold text-cocoa">{t("priceRangeSlider.filterByPrice")}</h2>
        <span className="text-sm tabular-nums text-[#4A2A1C]">{`${label(value[0])} – ${label(value[1])}`}</span>
      </div>
      <SliderPrimitive.Root
        className="relative flex h-5 w-full touch-none select-none items-center"
        value={value}
        min={bounds[0]}
        max={bounds[1]}
        step={priceStep(isEnglish)}
        onValueChange={([low, high]) => onChange([low, high])}
      >
        <SliderPrimitive.Track className="relative h-2.5 w-full grow overflow-hidden rounded-full bg-[#FBDDB0]">
          <SliderPrimitive.Range className="absolute h-full bg-sauce" />
        </SliderPrimitive.Track>
        {[t("priceRangeSlider.lowest"), t("priceRangeSlider.highest")].map((name, i) => (
          <SliderPrimitive.Thumb
            key={i}
            aria-label={name}
            aria-valuetext={label(value[i])}
            // The invisible ring around the thumb makes it easier to grab with a finger.
            className="relative block h-6 w-6 cursor-grab rounded-full border-4 border-sauce bg-white ring-offset-white transition-colors before:absolute before:-inset-3 before:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa focus-visible:ring-offset-2 active:cursor-grabbing"
          />
        ))}
      </SliderPrimitive.Root>
    </div>
  );
};

export default PriceRangeSlider;

