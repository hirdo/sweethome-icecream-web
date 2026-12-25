import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import CreamWave from "@/components/CreamWave";
import Footer from "@/components/Footer";
import { LogoMark } from "@/components/Logo";
import Navbar from "@/components/Navbar";
import SauceEdge from "@/components/SauceEdge";
import { POP_PRIMARY } from "@/lib/popButton";
import { cn } from "@/lib/utils";

/** Written on lines, as on a postcard. */
const FIELD =
  "w-full rounded-t-lg border-0 border-b-2 border-cocoa/60 bg-transparent px-2 text-lg text-[#4A2A1C] transition-colors focus:border-sauce focus:bg-orange-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sauce";
const LABEL = "mb-1 block font-bold text-cocoa";

/** The logo as a stamp. Dots of the card's own white along the sides make the toothed edge. */
const Stamp = () => (
  <span
    aria-hidden
    className="absolute right-6 top-6 grid h-[104px] w-[88px] rotate-3 place-items-center bg-[#8CC7DF] sm:right-8 sm:top-8"
    style={{ backgroundImage: "radial-gradient(circle, #fff 3.2px, transparent 3.7px)", backgroundSize: "11px 13px", backgroundPosition: "-5.5px -6.5px" }}
  >
    <span className="grid h-[84px] w-[70px] place-items-center bg-[#CBE6F2]">
      <LogoMark className="h-14 w-14" />
    </span>
  </span>
);

const Contact = () => {
  const { t } = useTranslation();
  const [notSent, setNotSent] = useState(false);
  const notice = useRef<HTMLParagraphElement>(null);

  // On a phone the notice can open below the screen.
  useEffect(() => {
    if (notSent) notice.current?.scrollIntoView({ block: "nearest" });
  }, [notSent]);

  // There is nowhere to send messages yet. Say so and keep what was written, rather than reload the page and lose it.
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setNotSent(true);
  };

  const details = [
    { label: t("contact.addressLabel"), lines: [t("contact.address")] },
    { label: t("contact.phoneLabel"), lines: [t("contact.phone")] },
    { label: t("footer.openingHours"), lines: [t("footer.weekdays"), t("footer.hours")] },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="relative overflow-hidden bg-[#FBCFDA]">
        <div className="absolute inset-x-0 top-0 animate-pour motion-reduce:animate-none">
          <SauceEdge color="#DF5480" />
        </div>
        <div className="container relative z-10 mx-auto grid gap-x-12 px-4 pt-32 lg:grid-cols-[1fr_1.45fr] lg:grid-rows-[auto_1fr]">
          <div>
            <h1 className="text-balance font-display text-4xl leading-tight text-cocoa lg:text-5xl">{t("contact.title")}</h1>
            <dl className="mt-7 grid gap-5 text-lg text-[#4A2A1C] sm:grid-cols-2">
              {details.map(({ label, lines }, index) => (
                <div key={label} className={cn(index === 0 && "sm:col-span-2")}>
                  <dt className="font-display text-cocoa">{label}</dt>
                  {lines.map((line) => <dd key={line}>{line}</dd>)}
                </div>
              ))}
            </dl>
          </div>

          <form
            onSubmit={handleSubmit}
            className="relative mt-12 grid gap-x-8 gap-y-6 self-start rounded-3xl border-2 border-cocoa bg-white p-6 shadow-[0_8px_0_theme(colors.cocoa)] sm:grid-cols-[1.2fr_1fr] sm:p-8 lg:row-span-2 lg:mb-40 lg:mt-0"
          >
            <Stamp />
            <div className="flex flex-col">
              <h2 className="flex min-h-[104px] items-center pr-28 font-display text-3xl text-cocoa sm:min-h-0 sm:pr-0">{t("contact.sendMessage")}</h2>
              <label htmlFor="contact-message" className={cn(LABEL, "mt-6")}>{t("contact.message")}</label>
              <textarea
                id="contact-message"
                name="message"
                required
                maxLength={2000}
                className={cn(FIELD, "h-80 resize-none border-b-0 bg-local py-0 leading-10 [background-image:repeating-linear-gradient(transparent_0_calc(2.5rem-2px),#B08A7A_calc(2.5rem-2px)_2.5rem)]")}
              />
            </div>
            <div className="flex flex-col gap-6 sm:border-l-2 sm:border-cocoa/20 sm:pl-8 sm:pt-36">
              <div>
                <label htmlFor="contact-name" className={LABEL}>{t("contact.fullName")}</label>
                <input id="contact-name" name="name" autoComplete="name" required maxLength={100} className={cn(FIELD, "h-11")} />
              </div>
              <div>
                <label htmlFor="contact-email" className={LABEL}>{t("contact.email")}</label>
                <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} className={cn(FIELD, "h-11")} />
              </div>
              <button type="submit" className={cn(POP_PRIMARY, "mt-auto h-14 px-8 text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cocoa")}>
                {t("contact.send")}
              </button>
            </div>
            <p ref={notice} role="alert" className={cn("scroll-mb-6 rounded-xl bg-orange-100 px-4 py-3 font-medium text-cocoa sm:col-span-2", !notSent && "hidden")}>
              {notSent && t("contact.notSent", { phone: t("contact.phone") })}
            </p>
          </form>

          <img src="/images/scoopable-ice-cream.webp" alt="" width={806} height={760} className="mx-auto mt-14 h-auto w-72 self-end lg:mt-8 lg:w-[23rem]" />
        </div>
        <CreamWave />
      </main>
      <Footer />
    </div>
  );
};

export default Contact;

