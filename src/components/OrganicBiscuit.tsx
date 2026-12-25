import { useTranslation } from "react-i18next";

const EDGE =
  "M50 4A8.1 8.1 0 0 1 65.7 6.8A8.1 8.1 0 0 1 79.6 14.8A8.1 8.1 0 0 1 89.8 27A8.1 8.1 0 0 1 95.3 42A8.1 8.1 0 0 1 95.3 58A8.1 8.1 0 0 1 89.8 73A8.1 8.1 0 0 1 79.6 85.2A8.1 8.1 0 0 1 65.7 93.2A8.1 8.1 0 0 1 50 96A8.1 8.1 0 0 1 34.3 93.2A8.1 8.1 0 0 1 20.4 85.2A8.1 8.1 0 0 1 10.2 73A8.1 8.1 0 0 1 4.7 58A8.1 8.1 0 0 1 4.7 42A8.1 8.1 0 0 1 10.2 27A8.1 8.1 0 0 1 20.4 14.8A8.1 8.1 0 0 1 34.3 6.8A8.1 8.1 0 0 1 50 4Z";

/** The "100% organic" claim, pressed into a biscuit. */
const OrganicBiscuit = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  const label = `${t("hero.badgeTop")} ${t("hero.badgeBottom")}`;
  return (
    <svg viewBox="-5 -5 110 114" role="img" aria-label={label} className={className}>
      <path d={EDGE} fill="#B4671F" transform="translate(0 4)" />
      <path d={EDGE} fill="#F3B765" />
      <circle cx="50" cy="50" r="39" fill="none" stroke="#C97F33" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0 8.17" />
      <g className="fill-cocoa font-display" textAnchor="middle">
        <text x="50" y="53" fontSize="25">{t("hero.badgeTop")}</text>
        <text x="50" y="69" fontSize="15">{t("hero.badgeBottom")}</text>
      </g>
    </svg>
  );
};

export default OrganicBiscuit;
