import { useTranslation } from "react-i18next";
import CreamWave from "@/components/CreamWave";
import FeaturedFlavors from "@/components/FeaturedFlavors";
import Footer from "@/components/Footer";
import MixIntro from "@/components/MixIntro";
import Navbar from "@/components/Navbar";
import { SearchProvider } from "@/contexts/SearchContext";
import { useUser } from "@/hooks/useUser";

const Menu = () => {
  const { t } = useTranslation();
  const user = useUser();

  return (
    <div className="min-h-screen bg-white">
      <SearchProvider>
        <Navbar />
        <main>
          {/* Low on purpose: the flavors should already show on the first screen. */}
          <div className="relative overflow-hidden bg-[#FBDDB0] bg-waffle px-4 pb-24 pt-10 text-center lg:pb-32 lg:pt-14">
            <img src="/images/scoopable-ice-cream.webp" alt="" width={806} height={760} className="absolute bottom-7 right-[calc(50%+23rem)] hidden h-auto w-56 -rotate-6 lg:block" />
            <img src="/images/ice-cream-cone.webp" alt="" width={555} height={900} className="absolute -bottom-12 left-[calc(50%+24rem)] hidden h-72 w-auto rotate-12 lg:block" />
            <h1 className="relative text-balance font-display text-4xl leading-tight text-cocoa lg:text-5xl">{t("menu.ourMenu")}</h1>
            <p className="relative mx-auto mt-3 max-w-xl text-balance text-lg text-[#4A2A1C]">{t("menu.menuDescription")}</p>
            <CreamWave />
          </div>
          <div className="container mx-auto px-4">
            <MixIntro className="mb-5 mt-6 sm:mt-8" />
          </div>
          <FeaturedFlavors user={user} />
        </main>
        <Footer />
      </SearchProvider>
    </div>
  );
};

export default Menu;

