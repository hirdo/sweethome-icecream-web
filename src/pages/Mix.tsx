import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, Dices, Plus, RotateCcw, ShoppingCart, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import ErrorBoundary from "@/components/ErrorBoundary";
import FlavorSwatch from "@/components/FlavorSwatch";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useCart } from "@/contexts/CartContext";
import { useFlavorCatalog } from "@/hooks/useFlavorCatalog";
import { useFlavors } from "@/hooks/useFlavors";
import { useGoBack } from "@/hooks/useGoBack";
import { useToppingPrices } from "@/hooks/useToppingPrices";
import { useUser } from "@/hooks/useUser";
import { LOCAL_CATALOG } from "@/lib/iceCream/flavors";
import { createDefaultMix, createRandomMix, MAX_SCOOPS, MAX_TOPPINGS, mixFromSearch, mixToSearch, toggleTopping, type Mix as MixState, type Vessel } from "@/lib/iceCream/mix";
import { cartIdOf, CUSTOM_MIX_NAME, toOrderedMix, totalOf } from "@/lib/iceCream/order";
import { TOPPING_BY_ID, TOPPING_GROUPS, TOPPINGS } from "@/lib/iceCream/toppings";
import { POP_OUTLINE } from "@/lib/popButton";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";

const MixerScene = lazy(() => import("@/components/three/MixerScene"));

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600";
const tile = (selected: boolean) =>
  cn("rounded-xl border-2 bg-white transition-colors", focusRing, selected ? "border-orange-500 bg-orange-50" : "border-orange-100 hover:border-orange-300");

const Section = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <section>
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      {note && <span className="text-sm text-gray-600">{note}</span>}
    </div>
    {children}
  </section>
);

const Mix = () => {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === "en";
  const still = !!useReducedMotion();
  const catalog = useFlavorCatalog();
  const { isLoading: isMenuLoading } = useFlavors();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mix, setMix] = useState<MixState>(() => mixFromSearch(searchParams) ?? createDefaultMix());
  const [activeScoop, setActiveScoop] = useState(mix.scoops.length - 1);

  // The address bar always describes the current mix, so refreshing or signing in keeps it.
  useEffect(() => {
    setSearchParams(mixToSearch(mix), { replace: true });
  }, [mix, setSearchParams]);

  const label = (item: { name: string; name_en: string }) => (isEnglish ? item.name_en : item.name);
  const flavors = useMemo(
    () => mix.scoops.map((id) => catalog.find((flavor) => flavor.id === id) ?? LOCAL_CATALOG.find((flavor) => flavor.id === id) ?? catalog[0]),
    [mix.scoops, catalog],
  );
  const looks = useMemo(() => flavors.map((flavor) => flavor.look), [flavors]);
  const active = Math.min(activeScoop, mix.scoops.length - 1);
  const isFull = mix.toppings.length >= MAX_TOPPINGS;
  const hasSauce = mix.toppings.some((id) => TOPPING_BY_ID.get(id)?.sauce);

  const replaceMix = (next: MixState) => { setMix(next); setActiveScoop(next.scoops.length - 1); };
  const setVessel = (vessel: Vessel) => setMix((current) => ({ ...current, vessel }));
  const setFlavor = (id: string) => setMix((current) => ({ ...current, scoops: current.scoops.map((scoop, i) => (i === active ? id : scoop)) }));
  const addScoop = () => {
    const unused = catalog.find(({ id }) => !mix.scoops.includes(id)) ?? catalog[0];
    setMix((current) => ({ ...current, scoops: [...current.scoops, unused.id] }));
    setActiveScoop(mix.scoops.length);
  };
  const removeScoop = (index: number) => {
    setMix((current) => ({ ...current, scoops: current.scoops.filter((_, i) => i !== index) }));
    setActiveScoop((current) => Math.max(0, current > index || current === mix.scoops.length - 1 ? current - 1 : current));
  };

  const navigate = useNavigate();
  const goBack = useGoBack("/menu");
  const user = useUser();
  const { addToCart } = useCart();
  const { prices, isPending } = useToppingPrices();
  const orderedMix = toOrderedMix(mix, flavors, prices);
  const total = orderedMix && totalOf(orderedMix);
  const money = (item: { price: number; price_usd: number }) => formatPrice(isEnglish ? item.price_usd : item.price, isEnglish);
  const order = () => {
    if (!orderedMix || !total) return;
    if (!user) {
      toast.info(t("mix.loginFirst"));
      navigate("/auth", { state: { from: `/mix?${mixToSearch(mix)}` } });
      return;
    }
    addToCart({ id: cartIdOf(orderedMix), ...CUSTOM_MIX_NAME, ...total, mix: orderedMix });
    toast.success(t("mix.addedToCart"));
  };

  const summary = [
    t(`mix.${mix.vessel}`),
    flavors.map(label).join(" + "),
    mix.toppings.map((id) => label(TOPPING_BY_ID.get(id)!)).join(", ") || t("mix.noToppings"),
  ].join(" · ");
  const topLook = flavors[flavors.length - 1].look;
  const unsupported = <p className="mx-auto grid h-full max-w-sm place-items-center px-6 text-center text-gray-700">{t("mix.unsupported")}</p>;
  const actionButton = cn("inline-flex h-11 items-center gap-2 rounded-full border border-orange-200 bg-white px-4 font-medium text-gray-700 transition-colors hover:bg-orange-50", focusRing);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Stays in view on every screen size, so each choice is seen right away. */}
        <div
          className="sticky top-[60px] z-20 h-[40vh] min-h-[260px] overflow-hidden border-b border-orange-100 transition-colors duration-700 lg:h-[calc(100vh-60px)] lg:border-b-0"
          style={{ backgroundColor: `color-mix(in srgb, ${topLook.cream} 34%, white)` }}
        >
          <div role="img" aria-label={`${t("mix.yourMix")}: ${summary}`} className="h-full w-full cursor-grab active:cursor-grabbing">
            <ErrorBoundary fallback={unsupported}>
              <Suspense fallback={null}>
                <MixerScene mix={mix} looks={looks} still={still} onSelectScoop={setActiveScoop} unsupported={unsupported} />
              </Suspense>
            </ErrorBoundary>
          </div>
          <button type="button" onClick={goBack} className={cn(POP_OUTLINE, "absolute left-4 top-4 inline-flex h-11 items-center gap-2 px-4 text-sm", focusRing)}>
            <ArrowLeft className="h-5 w-5" />{t("mix.back")}
          </button>
        </div>

        <div className="mx-auto w-full max-w-2xl space-y-9 px-4 py-8 sm:px-8 lg:py-12">
          <header>
            <h1 className="text-4xl font-bold text-orange-600 md:text-5xl">{t("mix.title")}</h1>
            <p className="mt-3 text-lg text-gray-600">{t("mix.description")}</p>
            <p className="mt-4 rounded-xl bg-orange-50 px-4 py-3 text-gray-800" aria-live="polite">{summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={cn(actionButton, "border-orange-600 bg-orange-600 text-white hover:bg-orange-700")} onClick={() => replaceMix(createRandomMix(catalog.map(({ id }) => id)))}>
                <Dices className="h-5 w-5" />{t("mix.random")}
              </button>
              <button type="button" className={actionButton} onClick={() => replaceMix({ ...createDefaultMix(), toppings: [] })}><RotateCcw className="h-5 w-5" />{t("mix.reset")}</button>
            </div>
          </header>

          <Section title={t("mix.vessel")}>
            <div className="grid grid-cols-2 gap-3">
              {(["cone", "cup"] as const).map((vessel) => (
                <button key={vessel} type="button" aria-pressed={mix.vessel === vessel} onClick={() => setVessel(vessel)} className={cn(tile(mix.vessel === vessel), "h-12 font-semibold text-gray-800")}>
                  {t(`mix.${vessel}`)}
                </button>
              ))}
            </div>
          </Section>

          <Section title={t("mix.scoops")} note={`${mix.scoops.length}/${MAX_SCOOPS}`}>
            <div className="grid grid-cols-3 gap-3">
              {flavors.map((flavor, i) => (
                <div key={i} className="relative">
                  <button type="button" aria-pressed={active === i} onClick={() => setActiveScoop(i)} className={cn(tile(active === i), "flex h-full w-full flex-col items-center gap-2 px-2 py-3 text-center")}>
                    <FlavorSwatch look={flavor.look} className="h-10 w-10" />
                    <span className="text-sm leading-tight text-gray-600">{t("mix.scoop", { number: i + 1 })}<strong className="block text-gray-800">{label(flavor)}</strong></span>
                  </button>
                  {mix.scoops.length > 1 && (
                    <button type="button" aria-label={t("mix.removeScoop", { number: i + 1 })} onClick={() => removeScoop(i)} className={cn("absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full border border-orange-200 bg-white text-gray-600 shadow-sm hover:bg-red-50 hover:text-red-600", focusRing)}>
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              {mix.scoops.length < MAX_SCOOPS && (
                <button type="button" onClick={addScoop} className={cn("flex min-h-[112px] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-orange-300 font-medium text-orange-700 transition-colors hover:bg-orange-50", focusRing)}>
                  <Plus className="h-6 w-6" />{t("mix.addScoop")}
                </button>
              )}
            </div>
          </Section>

          <Section title={t("mix.flavors")} note={t("mix.flavorsHint", { number: active + 1 })}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {catalog.map((flavor) => {
                const selected = mix.scoops[active] === flavor.id;
                return (
                  <button key={flavor.id} type="button" aria-pressed={selected} onClick={() => setFlavor(flavor.id)} className={cn(tile(selected), "flex min-h-[52px] items-center gap-3 px-3 py-2 text-left font-medium leading-tight text-gray-800")}>
                    <FlavorSwatch look={flavor.look} className="h-8 w-8" />
                    <span>{label(flavor)}{prices && flavor.product && <span className="block text-sm font-normal text-gray-600">{money(flavor.product)}</span>}</span>
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title={t("mix.toppings")} note={t("mix.toppingsCount", { count: mix.toppings.length, max: MAX_TOPPINGS })}>
            <p className={cn("mb-3 text-sm font-medium text-orange-800", !isFull && "hidden")} role="status">{isFull && t("mix.toppingsFull", { max: MAX_TOPPINGS })}</p>
            <div className="space-y-6">
              {TOPPING_GROUPS.map((group) => (
                <div key={group}>
                  <h3 className="mb-2 font-semibold text-gray-600">{t(`mix.groups.${group}`)}</h3>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {TOPPINGS.filter((topping) => topping.group === group).map((topping) => {
                      const selected = mix.toppings.includes(topping.id);
                      const swapsSauce = !!topping.sauce && hasSauce;
                      const price = prices?.get(topping.id);
                      const soldOut = price?.is_available === false;
                      return (
                        <button key={topping.id} type="button" aria-pressed={selected} disabled={!selected && (soldOut || (isFull && !swapsSauce))}
                          onClick={() => setMix((current) => ({ ...current, toppings: toggleTopping(current.toppings, topping.id) }))}
                          className={cn(tile(selected), "relative flex flex-col items-center gap-1 px-1 pb-2 pt-1 text-center text-sm font-medium leading-tight text-gray-800 disabled:cursor-not-allowed disabled:opacity-40")}>
                          <span className="grid w-full place-items-center rounded-lg bg-orange-50"><img src={`/images/toppings/${topping.id}.webp`} alt="" width={160} height={160} loading="lazy" className="h-16 w-16" /></span>
                          {label(topping)}
                          {price && <span className="font-normal text-gray-600">{price.is_available ? `+${money(price)}` : t("mix.soldOut")}</span>}
                          {selected && <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-orange-600 text-white"><Check className="h-3.5 w-3.5" /></span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {prices ? (
            <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-4 border-t border-orange-100 bg-white px-4 py-3 sm:-mx-8 sm:px-8">
              <p className="leading-tight text-gray-600">
                {total ? <>{t("mix.total")}<strong className="block text-2xl text-orange-700">{money(total)}</strong></> : !isMenuLoading && t("mix.cannotOrder")}
              </p>
              <button type="button" disabled={!total} onClick={order} className={cn("inline-flex h-12 items-center gap-2 rounded-full bg-orange-600 px-6 font-semibold text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-40", focusRing)}>
                <ShoppingCart className="h-5 w-5" />{t("mix.addToCart")}
              </button>
            </div>
          ) : !isPending && (
            <Link to="/menu" className={cn("inline-flex h-12 items-center rounded-full bg-orange-600 px-7 font-semibold text-white transition-colors hover:bg-orange-700", focusRing)}>{t("mix.viewMenu")}</Link>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Mix;

