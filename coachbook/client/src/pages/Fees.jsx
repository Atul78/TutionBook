import { useTranslation } from "react-i18next";

export default function Fees() {
  const { t } = useTranslation();
  return (
    <div>
      <h2 className="text-xl font-bold">{t("nav.fees")}</h2>
      <p className="mt-2 text-slate-500">{t("common.comingSoon")}</p>
    </div>
  );
}
