import { Facebook, Instagram, Twitter } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import SauceEdge from "./SauceEdge";

const PAGES = [
  { to: "/", label: "common.home" },
  { to: "/menu", label: "common.menu" },
  { to: "/mix", label: "common.mix" },
  { to: "/about", label: "common.about" },
  { to: "/contact", label: "common.contact" },
];

// Placeholders until the shop has its own pages.
const SOCIAL = [
  { name: "Facebook", href: "#", Icon: Facebook },
  { name: "Instagram", href: "#", Icon: Instagram },
  { name: "Twitter", href: "#", Icon: Twitter },
];

const LINK = "underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cocoa";
const HEADING = "mb-3 font-display text-lg";

/** The page ends like a cone: the last of the cream runs down over the waffle. */
const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="relative overflow-hidden bg-[#FBDDB0] text-cocoa bg-[repeating-linear-gradient(58deg,#F7D198_0_3px,transparent_3px_46px),repeating-linear-gradient(-58deg,#F7D198_0_3px,transparent_3px_46px)]">
      <SauceEdge color="#fff" />
      <div className="container relative mx-auto px-4 pb-8 pt-32">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[1fr_1.7fr_1fr] lg:grid-cols-[1.6fr_1fr_1.5fr_1fr]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo className="h-12 sm:h-14" />
            <ul className="-ml-2.5 mt-3 flex">
              {SOCIAL.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a href={href} aria-label={name} className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-cocoa hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cocoa">
                    <Icon className="h-5 w-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label={t("footer.pages")}>
            <h2 className={HEADING}>{t("footer.pages")}</h2>
            <ul className="space-y-1.5">
              {PAGES.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className={LINK}>{t(label)}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="order-last col-span-2 sm:order-none sm:col-span-1">
            <h2 className={HEADING}>{t("footer.contact")}</h2>
            <p>{t("footer.address")}</p>
            <p className="mt-1.5">{t("footer.phone")}</p>
          </div>
          <div>
            <h2 className={HEADING}>{t("footer.openingHours")}</h2>
            <p>{t("footer.weekdays")}</p>
            <p className="mt-1.5">{t("footer.hours")}</p>
          </div>
        </div>
        <p className="mt-12 text-sm">{t("footer.copyright", { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
};

export default Footer;
