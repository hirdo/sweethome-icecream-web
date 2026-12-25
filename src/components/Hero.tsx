import { useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useFlavorCatalog } from "@/hooks/useFlavorCatalog";
import { POP_OUTLINE, POP_PRIMARY } from "@/lib/popButton";
import { canPourOn } from "@/lib/sauceLetters";
import { cn } from "@/lib/utils";
import HeroShowcase from "./HeroShowcase";
import MenuCounts from "./MenuCounts";
import OrganicBiscuit from "./OrganicBiscuit";
import SauceWord from "./SauceWord";

/** The flavour in the photo as it was taken. */
const PHOTO_FLAVOR = "fresh-strawberry";

const BUTTON_SIZE = "h-14 px-5 text-lg sm:px-9";

const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const Hero = () => {
  const { t } = useTranslation();
  const catalog = useFlavorCatalog();
  const [flavorId, setFlavorId] = useState(PHOTO_FLAVOR);
  const flavor = catalog.find(({ id }) => id === flavorId) ?? catalog[0];
  const { look } = flavor;
  const bigWord = t("hero.title1");

  return (
    <div
      className="relative flex items-center overflow-hidden transition-colors duration-1000 lg:min-h-[calc(100vh-65px)]"
      style={{ backgroundColor: `color-mix(in srgb, ${look.cream} 24%, white)`, "--waffle": `color-mix(in srgb, ${look.sauce} 13%, transparent)` } as CSSProperties}
    >
      {/* Waffle lines, fading out towards the photo. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[repeating-linear-gradient(58deg,var(--waffle)_0_2px,transparent_2px_46px),repeating-linear-gradient(-58deg,var(--waffle)_0_2px,transparent_2px_46px)] [mask-image:radial-gradient(ellipse_75%_90%_at_0%_100%,black,transparent)]"
      />

      <div className="container relative mx-auto px-4 py-10 lg:py-12">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <div>
            <div className="relative max-w-[640px]">
              <h1>
                {canPourOn(bigWord) ? (
                  <>
                    <span className="sr-only">{bigWord} </span>
                    <SauceWord text={bigWord} look={look} className="w-[84%]" />
                  </>
                ) : (
                  <span className="block font-display text-7xl text-sauce lg:text-8xl">{bigWord}</span>
                )}
                <span className="mt-1 block text-balance font-display text-[2.1rem] leading-tight text-cocoa sm:text-5xl md:text-4xl lg:text-5xl xl:text-[3.4rem]">
                  {t("hero.title2")} {t("hero.title3")}
                </span>
              </h1>
              <OrganicBiscuit className="absolute right-0 top-0 w-[19%] -translate-y-[6%] rotate-12" />
            </div>
            <p className="mt-4 max-w-md text-lg text-gray-700 md:pr-4 lg:pr-0">{t("hero.description")}</p>

            <div className="mt-7 flex flex-wrap gap-4">
              <Button
                className={cn(POP_PRIMARY, BUTTON_SIZE)}
                onClick={() => scrollToSection("products")}
              >
                {t("hero.products")}
              </Button>
              <Button
                variant="outline"
                className={cn(POP_OUTLINE, BUTTON_SIZE)}
                onClick={() => scrollToSection("how-its-made")}
              >
                {t("hero.howItsMade")}
              </Button>
            </div>

            <MenuCounts flavors={catalog} className="mt-8 flex flex-wrap gap-x-4 gap-y-2 lg:gap-x-9" />
          </div>

          {/* The photo with 3D toppings */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="relative"
          >
            <HeroShowcase catalog={catalog} flavor={flavor} onPick={setFlavorId} onSceneFail={() => setFlavorId(PHOTO_FLAVOR)} />

            <motion.div
              className="pointer-events-none absolute right-0 top-[8%] z-20 rounded-full bg-white p-4 shadow-lg"
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, repeatType: "reverse" }}
            >
              <p className="font-bold text-orange-500">
                {t("hero.very")}
                <br />
                {t("hero.good")}
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
