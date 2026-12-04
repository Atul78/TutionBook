import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

export default function Home() {
  const user = useSelector((s) => s.auth.user);
  const { t } = useTranslation();

  return (
    <div>
      <h2 className="text-xl font-bold">
        {t("home.greeting")}, {user?.name}
      </h2>
      <p className="mt-2 text-slate-500">{t("common.comingSoon")}</p>
    </div>
  );
}
