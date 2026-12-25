import { useRef } from "react";
import { useInView } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { POP_OUTLINE } from "@/lib/popButton";
import { cn } from "@/lib/utils";

/** Each number belongs to the part of the story that it is about. */
const FACTS = [
  { value: "721", unit: "howItsMade.milkUnit", story: "howItsMade.description1" },
  { value: "16 kg", unit: "howItsMade.batchUnit", story: "howItsMade.description3" },
  { value: "84", unit: "howItsMade.yearsUnit", story: "howItsMade.description2" },
];

const HowItsMade = () => {
  const { t } = useTranslation();
  const milk = useRef<SVGSVGElement>(null);
  const filled = useInView(milk, { once: true, margin: "0px 0px -15% 0px" });

  return (
    <section id="how-its-made" className="scroll-mt-16 overflow-hidden bg-white">
      <div className="relative overflow-hidden bg-[#CBE6F2]">
        <div className="container mx-auto grid items-center gap-x-8 px-4 pt-16 md:grid-cols-2">
          <div className="md:pb-28">
            <h2 className="max-w-xl text-balance font-display text-4xl leading-tight text-cocoa lg:text-5xl xl:text-6xl xl:leading-[1.1]">{t("howItsMade.title")}</h2>
            <Link to="/about" className={cn(POP_OUTLINE, "mt-8 inline-block px-6 py-3")}>
              {t("howItsMade.more")}
            </Link>
          </div>
          <img
            src="/images/cow-milk.webp"
            alt={t("howItsMade.photoAlt")}
            width={1300}
            height={1277}
            loading="lazy"
            className="mx-auto mt-8 h-auto w-full max-w-[420px] md:mt-0 lg:max-w-[560px]"
          />
        </div>
        {/* The milk rises around the cow once, when the scene comes into view. */}
        <svg
          ref={milk}
          aria-hidden
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className={cn("absolute inset-x-0 -bottom-px h-20 w-full transition-transform duration-[1400ms] ease-out motion-reduce:transition-none lg:h-28", !filled && "translate-y-[70%]")}
        >
          <path fill="#fff" fillOpacity=".55" d="M0 46C160 8 330 14 520 38S820 66 1000 48 1290 30 1440 46V121H0Z" />
          <path fill="#fff" d="M0 70C190 104 340 96 540 72S880 58 1080 64 1330 70 1440 58V121H0Z" />
        </svg>
      </div>

      <ul className="container relative mx-auto grid gap-x-12 gap-y-10 px-4 pb-20 pt-8 md:grid-cols-3">
        {FACTS.map(({ value, unit, story }) => (
          <li key={unit}>
            <h3 className="font-display text-xl text-cocoa">
              <span className="block text-5xl leading-tight text-sauce lg:text-6xl">{value}</span>
              {t(unit)}
            </h3>
            <p className="mt-3 max-w-prose leading-relaxed text-gray-700">{t(story)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default HowItsMade;
