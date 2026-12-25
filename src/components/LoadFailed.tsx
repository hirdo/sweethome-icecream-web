import { useTranslation } from "react-i18next";

/** Shown when a page's code cannot be downloaded, e.g. the connection dropped or a new version just went live. */
const LoadFailed = () => {
  const { t } = useTranslation();
  return (
    <main className="grid min-h-screen place-content-center justify-items-center gap-4 px-6 text-center">
      <p className="text-lg text-gray-700">{t("common.loadFailed")}</p>
      <button type="button" onClick={() => window.location.reload()} className="h-11 rounded-full bg-orange-600 px-6 font-semibold text-white hover:bg-orange-700">
        {t("common.reload")}
      </button>
    </main>
  );
};

export default LoadFailed;
