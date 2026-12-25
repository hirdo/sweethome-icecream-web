import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import CreamWave from "@/components/CreamWave";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { POP_PRIMARY } from "@/lib/popButton";
import { sauceShape } from "@/lib/sauceShape";
import { cn } from "@/lib/utils";

/** The roof is this wide on a large screen. On a smaller one it runs off both sides. */
const ROOF_WIDTH = 1040;
const EAVES = sauceShape({
  from: 52,
  to: ROOF_WIDTH - 52,
  level: 12,
  drips: [
    [70, 100, 74], [126, 148, 40], [180, 214, 106], [250, 272, 48], [306, 334, 82], [372, 394, 36], [432, 460, 64], [498, 520, 34],
    [556, 588, 78], [626, 648, 44], [686, 720, 98], [758, 780, 42], [816, 844, 70], [882, 904, 38], [938, 970, 90],
  ],
});

/** Fresh ingredients piled up in the second window, from the top down. */
const INGREDIENTS = [
  { name: "strawberry", place: "left-[26%] bottom-[39%] w-[49%]" },
  { name: "kiwi", place: "left-[6%] bottom-[17%] w-[45%]" },
  { name: "mango", place: "right-[7%] bottom-[16%] w-[47%]" },
  { name: "banana", place: "-left-[1%] -bottom-[4%] w-[40%]" },
  { name: "raspberry", place: "left-[31%] -bottom-[7%] w-[41%]" },
  { name: "blueberry", place: "-right-[1%] -bottom-[8%] w-[42%]" },
];

/** A bar of ice cream planted like a tree. */
const TREE = "absolute hidden xl:block";

const Room = ({ title, text, pane, children }: { title: string; text: string; pane: string; children: ReactNode }) => (
  <div className="lg:pb-40">
    <div className={cn("relative mx-auto h-56 w-52 overflow-hidden rounded-t-full border-[10px] border-b-0 border-white", pane)}>{children}</div>
    <div className="mx-auto h-4 w-60 rounded-full bg-white" />
    <h2 className="mt-7 font-display text-2xl text-cocoa">{title}</h2>
    <p className="mt-2 leading-relaxed text-[#4A2A1C]">{text}</p>
  </div>
);

/** The waffle house of the logo: a roof of sauce, two windows with a story each and a chocolate door to the menu. */
const About = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="relative overflow-hidden bg-[#CBE6F2] pt-24 lg:pt-28">
        <img src="/images/ice-cream-bar.webp" alt="" width={334} height={900} className={cn(TREE, "bottom-6 right-[calc(50%+500px)] h-[360px] w-auto -rotate-3")} />
        <img src="/images/ice-cream-bar.webp" alt="" width={334} height={900} className={cn(TREE, "bottom-8 left-[calc(50%+505px)] h-[290px] w-auto rotate-[5deg]")} />

        <div className="relative left-1/2 w-[calc(100%+3rem)] -translate-x-1/2" style={{ maxWidth: ROOF_WIDTH }}>
          <div className="relative z-10 h-48 md:h-64 lg:h-72">
            <img src="/images/toppings/cherry.webp" alt="" width={160} height={160} className="absolute -top-[4.5rem] left-1/2 z-10 w-24 -translate-x-[52%] lg:-top-[5.2rem] lg:w-28" />
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-sauce">
              <path fill="currentColor" d="M42 5C46-1.5 54-1.5 58 5L97 78C100 84 101 100 95 100H5C-1 100 0 84 3 78Z" />
              <path d="M14 66 39 19" fill="none" stroke="#FFD3AE" strokeOpacity=".8" strokeWidth="11" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <h1 className="absolute inset-x-0 bottom-4 text-center font-display text-3xl text-white sm:text-4xl md:bottom-8 md:text-6xl lg:text-7xl">{t("about.title")}</h1>
          </div>

          <div className="relative mx-9 bg-[#FBDDB0] bg-waffle md:mx-[5%]">
            <div className="grid gap-x-10 gap-y-12 px-6 pt-32 md:grid-cols-2 md:px-10 lg:grid-cols-[1fr_19rem_1fr] lg:gap-x-9">
              <Room title={t("about.since")} text={t("about.description1")} pane="bg-[#C8EADA]">
                <img src="/images/ice-cream-cone.webp" alt="" width={555} height={900} className="absolute left-1/2 top-5 w-44 max-w-none -translate-x-1/2" />
              </Room>
              <div className="lg:order-last">
                <Room title={t("about.ingredients")} text={t("about.description2")} pane="bg-[#FBCFDA]">
                  {INGREDIENTS.map(({ name, place }) => (
                    <img key={name} src={`/images/toppings/${name}.webp`} alt="" width={160} height={160} className={cn("absolute", place)} />
                  ))}
                </Room>
              </div>
              <div className="relative mx-auto flex w-full max-w-[19rem] flex-col items-center self-end rounded-t-[9.5rem] bg-cocoa px-9 pb-32 pt-24 text-center text-white md:col-span-2 lg:col-span-1 lg:h-full lg:justify-center lg:pt-20">
                <span aria-hidden className="absolute inset-x-3 bottom-0 top-3 rounded-t-[8.75rem] border-2 border-b-0 border-[#A5603F]" />
                <span aria-hidden className="absolute right-5 top-[68%] h-4 w-4 rounded-full bg-[#FFD9A8]" />
                <h2 className="relative font-display text-3xl">{t("about.welcome")}</h2>
                <p className="relative mb-7 mt-3 leading-relaxed">{t("about.description3")}</p>
                <Link to="/menu" className={cn(POP_PRIMARY, "relative px-6 py-3")}>
                  {t("products.seeMenu")}
                </Link>
              </div>
            </div>
          </div>

          {/* Sauce runs from the roof down over the wall. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[11.9rem] h-32 overflow-hidden text-sauce md:top-[15.9rem] lg:top-[17.9rem]">
            <svg width={ROOF_WIDTH} height={128} className="absolute left-1/2 top-0 max-w-none -translate-x-1/2 overflow-visible">
              <path className="animate-pour motion-reduce:animate-none" fill="currentColor" d={EAVES} />
            </svg>
          </div>
        </div>
        <CreamWave />
      </main>
      <Footer />
    </div>
  );
};

export default About;

