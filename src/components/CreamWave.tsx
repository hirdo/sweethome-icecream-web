import { useRef } from "react";
import { useInView } from "framer-motion";
import { cn } from "@/lib/utils";

/** Cream that rises once at the bottom of a scene and hides where its pictures end. Place it last in a `relative overflow-hidden` box. */
const CreamWave = () => {
  const wave = useRef<SVGSVGElement>(null);
  const risen = useInView(wave, { once: true, margin: "0px 0px -15% 0px" });

  return (
    <svg
      ref={wave}
      aria-hidden
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-x-0 -bottom-px h-20 w-full transition-transform duration-[1400ms] ease-out motion-reduce:transition-none lg:h-28", !risen && "translate-y-[70%]")}
    >
      <path fill="#fff" fillOpacity=".55" d="M0 46C160 8 330 14 520 38S820 66 1000 48 1290 30 1440 46V121H0Z" />
      <path fill="#fff" d="M0 70C190 104 340 96 540 72S880 58 1080 64 1330 70 1440 58V121H0Z" />
    </svg>
  );
};

export default CreamWave;

