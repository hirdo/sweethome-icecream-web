import { useRef } from "react";
import { useInView } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { POP_OUTLINE } from "@/lib/popButton";
import { cn } from "@/lib/utils";
import SauceEdge from "./SauceEdge";

/** Each product stands on the colours of its own ice cream and sauce. */
const PRODUCTS = [
  { title: "products.products1", description: "products.description1", image: "/images/ice-cream-cone.webp", width: 555, height: 900, field: "bg-[#C8EADA]", sauce: "#4B2616", size: "h-[270px] md:h-[340px] lg:h-[380px]" },
  { title: "products.products2", description: "products.description2", image: "/images/ice-cream-bar.webp", width: 334, height: 900, field: "bg-[#F9D29B]", sauce: "#B8600F", size: "h-[270px] rotate-[8deg] md:h-[340px] lg:h-[380px]" },
  { title: "products.products3", description: "products.description3", image: "/images/scoopable-ice-cream.webp", width: 806, height: 760, field: "bg-[#FBCFDA]", sauce: "#DF5480", size: "h-[230px] md:h-[270px] lg:h-[310px]" },
];

const Products = () => {
  const { t } = useTranslation();
  const list = useRef<HTMLUListElement>(null);
  // Counted from the top of the list: on a phone the list is several screens tall.
  const poured = useInView(list, { once: true, margin: "0px 0px -30% 0px" });

  return (
    <section id="products" className="scroll-mt-16 bg-white">
      <h2 className="mx-auto max-w-3xl text-balance px-4 py-14 text-center font-display text-4xl leading-tight text-cocoa lg:py-16 lg:text-5xl">
        {t("products.title")}
      </h2>
      <ul ref={list} className="grid md:grid-cols-3">
        {PRODUCTS.map(({ title, description, image, width, height, field, sauce, size }, index) => (
          <li key={title}>
            <Link
              to="/menu"
              aria-labelledby={`${title}-link ${title}`}
              aria-describedby={description}
              className={cn(
                "group relative flex h-full flex-col items-center overflow-hidden px-6 pb-12 pt-24 md:pb-14 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-cocoa",
                field,
              )}
            >
              <span
                className={cn("absolute inset-x-0 top-0 transition-transform duration-1000 ease-out motion-reduce:transition-none", !poured && "-translate-y-24")}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <SauceEdge color={sauce} shift={index * -150} className="transition-transform duration-500 ease-out group-hover:translate-y-3 group-focus-visible:translate-y-3 motion-reduce:transform-none" />
              </span>
              <span className="relative flex h-[270px] items-center md:h-[340px] lg:h-[380px]">
                <img
                  src={image}
                  alt=""
                  width={width}
                  height={height}
                  loading="lazy"
                  className={cn("w-auto object-contain drop-shadow-[0_18px_14px_rgb(75_38_22/0.22)] transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none", size)}
                />
              </span>
              <div className="mt-7 flex max-w-[21rem] flex-1 flex-col items-start">
                <h3 id={title} className="font-display text-3xl text-cocoa">{t(title)}</h3>
                <p id={description} className="mb-6 mt-3 leading-relaxed text-[#4A2A1C]">{t(description)}</p>
                <span id={`${title}-link`} className={cn(POP_OUTLINE, "mt-auto px-6 py-2.5 group-hover:bg-orange-100")}>{t("products.seeMenu")}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Products;
