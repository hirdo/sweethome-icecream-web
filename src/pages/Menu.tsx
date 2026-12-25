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
          <div className="relative overflow-hidden bg-[#FBDDB0] bg-waffle pb-16 pt-7 sm:pb-20 lg:pb-32 lg:pt-20">
            <div className="container relative z-10 mx-auto grid items-center gap-x-12 gap-y-10 px-4 sm:gap-y-20 lg:grid-cols-[1fr_32rem]">
              {/* On phones the title fits on one line and the description is left out, so the flavors start higher up. */}
              <div>
                <h1 className="text-balance font-display text-[min(7.4vw,2.25rem)] leading-tight text-cocoa xl:text-5xl xl:leading-tight">{t("menu.ourMenu")}</h1>
                <p className="mt-3 max-w-lg text-pretty text-lg text-[#4A2A1C] max-sm:hidden">{t("menu.menuDescription")}</p>
              </div>
              <MixIntro />
            </div>
            <CreamWave />
          </div>
          <FeaturedFlavors user={user} />
        </main>
        <Footer />
      </SearchProvider>
    </div>
  );
};

export default Menu;

