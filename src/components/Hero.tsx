import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { IceCreamIcon } from "./icons/IceCreamIcon";
import { ToppingsIcon } from "./icons/ToppingsIcon";
import { OrganicBadge } from "./icons/OrganicBadge";
import { NaturalBadge } from "./icons/NaturalBadge";
import HeroShowcase from "./HeroShowcase";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Hero = () => {
  const { t } = useTranslation();

  return (
    <div className="bg-gradient-to-br from-orange-50 via-white to-orange-100 min-h-screen relative overflow-hidden">
      {/* Background Grid */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"
      />

      <div className="container mx-auto px-4 relative py-16 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="text-gray-800">{t('hero.title1')}</span><br />
              <span className="text-orange-500">{t('hero.title2')}</span><br />
              <span className="text-orange-600">{t('hero.title3')}</span>
            </h1>
            <p className="text-gray-600 text-lg mb-8 max-w-md">
              {t('hero.description')}
            </p>
            <div className="flex gap-4">
              <Button 
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-lg"
                onClick={() => {
                  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {t('hero.products')}
              </Button>
              <Button 
                variant="outline" 
                className="border-orange-500 text-orange-500 hover:bg-orange-50 px-8 py-6 text-lg"
                onClick={() => {
                  document.getElementById('how-its-made')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {t('hero.howItsMade')}
              </Button>
            </div>
            
            {/* Stats with Icons */}
            <div className="mt-12 flex gap-8">
              <Link to="/mix" className="flex items-center gap-2 rounded-xl hover:opacity-80 transition-opacity">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <IceCreamIcon size={24} />
                </div>
                <div>
                  <h3 className="text-4xl font-bold text-orange-500">16</h3>
                  <p className="text-gray-600">{t('hero.flavors')}</p>
                </div>
              </Link>
              <Link to="/mix" className="flex items-center gap-2 rounded-xl hover:opacity-80 transition-opacity">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <ToppingsIcon size={24} />
                </div>
                <div>
                  <h3 className="text-4xl font-bold text-orange-500">23</h3>
                  <p className="text-gray-600">{t('hero.toppings')}</p>
                </div>
              </Link>
            </div>

            {/* Quality Badges */}
            <div className="mt-8 flex gap-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-white p-3 rounded-full shadow-md"
              >
                <OrganicBadge size={48} />
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-white p-3 rounded-full shadow-md"
              >
                <NaturalBadge size={48} />
              </motion.div>
            </div>
          </motion.div>

          {/* Right Content - photo with 3D toppings */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="relative"
          >
            <HeroShowcase />

            <motion.div
              className="pointer-events-none absolute right-0 top-[8%] bg-white rounded-full p-4 shadow-lg z-20"
              animate={{
                y: [0, -15, 0],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              <p className="text-orange-500 font-bold">{t('hero.very')}<br />{t('hero.good')}</p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
