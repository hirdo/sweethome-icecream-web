import { lazy, Suspense, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import type { CatalogFlavor } from "@/lib/iceCream/flavors";
import { cn } from "@/lib/utils";
import ErrorBoundary from "./ErrorBoundary";
import FlavorSwatch from "./FlavorSwatch";

const HeroScene = lazy(() => import("./three/HeroScene"));

interface HeroShowcaseProps {
  catalog: CatalogFlavor[];
  flavor: CatalogFlavor;
  onPick: (flavorId: string) => void;
  /** The photo can no longer change colour, so only the flavour it was taken with still fits. */
  onSceneFail: () => void;
}

/**
 * The hero photo with real 3D toppings around it. The <img> paints first (fast, and works without
 * WebGL); once the 3D scene has drawn the same photo at the same place, it takes over.
 */
const HeroShowcase = ({ catalog, flavor, onPick, onSceneFail }: HeroShowcaseProps) => {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === "en";
  const still = !!useReducedMotion();
  const [scene, setScene] = useState<"loading" | "ready" | "failed">("loading");

  const flavorName = isEnglish ? flavor.name_en : flavor.name;

  const failScene = () => {
    setScene("failed");
    onSceneFail();
  };

  return (
    <div className="relative">
      <div className="relative mx-auto w-full max-w-[520px] aspect-square">
        <div
          className="absolute left-1/2 top-[52%] h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-1000"
          style={{ backgroundColor: `color-mix(in srgb, ${flavor.look.cream} 42%, white)` }}
        />
        <img
          src="/images/hero-icecream.webp"
          alt={t("hero.photoAlt", { flavor: flavorName })}
          width={1400}
          height={1400}
          className={cn("absolute inset-0 h-full w-full transition-opacity delay-300 duration-200", scene === "ready" && "opacity-0")}
        />
        {/* Matches HERO_BLEED in HeroScene: the canvas overlaps the photo by 14% on each side. */}
        <div className={cn("pointer-events-none absolute -inset-[14%] transition-opacity duration-300", scene === "ready" ? "opacity-100" : "opacity-0")}>
          {scene !== "failed" && (
            <ErrorBoundary fallback={null} onError={failScene}>
              <Suspense fallback={null}>
                <HeroScene look={flavor.look} still={still} onReady={() => setScene("ready")} onError={failScene} />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-4 flex flex-col items-center gap-2">
        {/* Recolouring the photo needs WebGL, so the picker waits for the scene and goes away if it fails. */}
        <div className={cn("flex flex-col items-center gap-2", scene === "loading" && "invisible", scene === "failed" && "hidden")}>
          <p className="rounded-full bg-white/80 px-4 py-1 text-gray-600" aria-live="polite">
            {t("hero.pickFlavor")}: <strong className="text-lg text-orange-700">{flavorName}</strong>
          </p>
          <div className="grid grid-cols-8 justify-items-center">
            {catalog.map((option) => {
              const name = isEnglish ? option.name_en : option.name;
              const selected = option.id === flavor.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={selected}
                  onClick={() => onPick(option.id)}
                  className="group grid h-11 w-10 place-items-center rounded-full sm:w-12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600"
                >
                  <FlavorSwatch look={option.look} className={cn("h-8 w-8 transition-transform duration-200 group-hover:scale-110", selected && "scale-110 ring-2 ring-orange-600 ring-offset-2")} />
                </button>
              );
            })}
          </div>
        </div>
        <Link
          to={`/mix?de=cone&vi=${flavor.id}`}
          className="mt-1 inline-flex h-11 items-center rounded-full bg-orange-600 px-6 font-semibold text-white shadow-md transition-colors hover:bg-orange-700"
        >
          {t("hero.mixCta")}
        </Link>
      </div>
    </div>
  );
};

export default HeroShowcase;
