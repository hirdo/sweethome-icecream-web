import { useRef, type CSSProperties, type ReactNode } from "react";
import { Copy, Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import QRCode from "react-qr-code";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "sonner";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useOrderPayment } from "@/hooks/useOrderPayment";
import { POP_OUTLINE, POP_PRIMARY } from "@/lib/popButton";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";
import { vietQr } from "@/lib/vietQr";

/** Torn off at the bottom, like a till receipt. */
const TORN = "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 20px 100%";
const RECEIPT: CSSProperties = { mask: TORN, WebkitMask: TORN };

const LINK_BUTTON = "inline-flex items-center justify-center px-6 py-3 text-center";

/** Saves the code as a picture, for customers whose banking app is on the same phone. */
const saveQr = async (svg: SVGSVGElement, fileName: string) => {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await image.decode();
  const size = 720;
  const margin = 60; // Scanners need white space around the code.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, size, size);
  context.drawImage(image, margin, margin, size - 2 * margin, size - 2 * margin);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = fileName;
  link.click();
};

/** One line of the transfer. With `copy`, a button copies that text. */
const Detail = ({ label, children, copy }: { label: string; children: ReactNode; copy?: string }) => {
  const { t } = useTranslation();
  const copyText = () =>
    navigator.clipboard.writeText(copy!).then(
      () => toast.success(t("orderPayment.copied", { text: copy })),
      () => toast.error(t("orderPayment.notCopied")),
    );
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <dt className="text-sm">{label}</dt>
        <dd className="break-words text-lg font-bold text-cocoa">{children}</dd>
      </div>
      {copy && (
        <button
          type="button"
          onClick={copyText}
          aria-label={`${t("orderPayment.copy")}: ${label}`}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-cocoa transition-colors hover:bg-orange-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cocoa"
        >
          <Copy className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};

/** Where a customer pays for an order that is already saved. Turns into a thank-you by itself when the money has arrived. */
const OrderPayment = () => {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === "en";
  const { orderId = "" } = useParams();
  const { pathname } = useLocation();
  const { isSignedIn, order, account, isPaid, isExpired, isPending, isError, refetch } = useOrderPayment(orderId);
  const code = useRef<HTMLDivElement>(null);

  /** The page when there is nothing to scan: one message and what to do next. */
  const message = (title: string, text: ReactNode, actions: ReactNode) => (
    <div className="mx-auto max-w-xl bg-white px-6 pb-14 pt-10 text-center sm:px-10" style={RECEIPT}>
      <h1 className="text-balance font-display text-3xl leading-tight text-cocoa">{title}</h1>
      <p className="mt-3 text-pretty text-lg">{text}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-x-4 gap-y-5">{actions}</div>
    </div>
  );
  const link = (to: string, label: string, style = POP_PRIMARY, state?: object) => (
    <Link to={to} state={state} className={cn(style, LINK_BUTTON)}>{label}</Link>
  );
  const toOrders = link("/order-history", t("orderPayment.viewOrders"), POP_OUTLINE);

  const content = () => {
    if (isPending) return <div role="status" aria-label={t("orderPayment.loading")} className="mx-auto h-[30rem] max-w-3xl animate-pulse bg-white/70 motion-reduce:animate-none" style={RECEIPT} />;
    if (isError)
      return message(t("orderPayment.loadErrorTitle"), t("orderPayment.loadError"), (
        <button type="button" onClick={() => refetch()} className={cn(POP_PRIMARY, "px-6 py-3")}>{t("featuredFlavors.retry")}</button>
      ));
    if (!isSignedIn) return message(t("orderPayment.signInTitle"), t("orderPayment.signIn"), link("/auth", t("common.login"), POP_PRIMARY, { from: pathname }));
    if (!order) return message(t("orderPayment.notFoundTitle"), t("orderPayment.notFound"), toOrders);
    if (isPaid)
      return (
        <div role="status">
          {message(
            t("orderPayment.paidTitle"),
            <>
              {t("orderPayment.paid")}
              <span className="mx-auto mt-6 block w-fit -rotate-6 animate-stamp rounded-xl border-4 border-sauce px-5 py-1.5 font-display text-2xl text-sauce motion-reduce:animate-none">
                {t("orderPayment.paidStamp")}
              </span>
            </>,
            <>
              {link("/menu", t("orderPayment.orderMore"))}
              {toOrders}
            </>,
          )}
        </div>
      );
    if (isExpired)
      return message(t("orderPayment.expiredTitle"), t("orderPayment.expired", { code: order.payment_code }), (
        <>
          {link("/menu", t("orderPayment.orderAgain"))}
          {link("/contact", t("common.contact"), POP_OUTLINE)}
        </>
      ));
    if (!account || !order.payment_code) return message(t("orderPayment.noAccountTitle"), t("orderPayment.noAccount"), toOrders);

    const amount = formatPrice(order.total, false);
    return (
      <>
        <h1 className="text-balance text-center font-display text-3xl leading-tight text-cocoa sm:text-4xl">{t("orderPayment.title")}</h1>
        <p className="mx-auto mb-8 mt-3 max-w-lg text-balance text-center text-lg">{t("orderPayment.intro")}</p>
        <div className="mx-auto max-w-3xl bg-white px-5 pb-12 pt-8 sm:px-10" style={RECEIPT}>
          <div className="grid items-center gap-x-10 gap-y-6 md:grid-cols-[auto_1fr]">
            <div className="text-center">
              <div ref={code} role="img" aria-label={t("orderPayment.qrLabel", { amount })} className="mx-auto w-fit bg-white p-2">
                <QRCode
                  value={vietQr({ bankBin: account.bank_bin, accountNumber: account.account_number, amount: order.total, message: order.payment_code })}
                  size={240}
                  level="M"
                />
              </div>
              <button
                type="button"
                onClick={() => saveQr(code.current!.querySelector("svg")!, `sweethome-${order.payment_code}.png`).catch(() => toast.error(t("orderPayment.notSaved")))}
                className={cn(POP_OUTLINE, "mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm")}
              >
                <Download className="h-4 w-4" />
                {t("orderPayment.saveQr")}
              </button>
              <p className="mx-auto mt-4 max-w-[17rem] text-sm md:hidden">{t("orderPayment.samePhone")}</p>
            </div>
            <dl className="divide-y divide-cocoa/15">
              <Detail label={t("orderPayment.amount")} copy={String(Math.round(order.total))}>
                <span className="font-display text-3xl font-normal text-sauce">{amount}</span>
                {isEnglish && <span className="ml-2 text-sm font-normal text-[#4A2A1C]">≈ {formatPrice(order.total_usd, true)}</span>}
              </Detail>
              <Detail label={t("orderPayment.message")} copy={order.payment_code}>
                {order.payment_code}
                <span className="block text-sm font-normal text-[#4A2A1C]">{t("orderPayment.messageHint")}</span>
              </Detail>
              <Detail label={account.bank_name} copy={account.account_number}>{account.account_number}</Detail>
              <Detail label={t("orderPayment.accountName")}>{account.account_name}</Detail>
            </dl>
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t-2 border-dashed border-cocoa/30 pt-5">
            <p role="status" className="flex items-center gap-3 font-bold text-cocoa">
              <span aria-hidden className="h-3 w-3 animate-pulse rounded-full bg-sauce motion-reduce:animate-none" />
              {t("orderPayment.waiting")}
            </p>
            {order.payment_expires_at && (
              <p className="text-sm">
                {t("orderPayment.until", {
                  time: new Date(order.payment_expires_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
                  date: new Date(order.payment_expires_at).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }),
                })}
              </p>
            )}
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-lg text-balance text-center">
          {t("orderPayment.canLeave")}{" "}
          <Link to="/order-history" className="font-bold text-cocoa underline underline-offset-4">{t("common.orderHistory")}</Link>
        </p>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="min-h-[70vh] bg-[#FBDDB0] bg-waffle px-4 pb-16 pt-10 text-[#4A2A1C] lg:pt-14">{content()}</main>
      <Footer />
    </div>
  );
};

export default OrderPayment;

