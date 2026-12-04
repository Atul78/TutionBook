import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { LogOut } from "lucide-react";
import { logout } from "../features/auth/authSlice";

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <span className="text-slate-500">{label}</span>
      <span className="truncate text-right font-medium">{value || "-"}</span>
    </div>
  );
}

export default function Settings() {
  const dispatch = useDispatch();
  const { user, center } = useSelector((s) => s.auth);
  const { t } = useTranslation();

  return (
    <div>
      <h2 className="text-xl font-bold">{t("nav.settings")}</h2>

      <div className="mt-4 divide-y divide-slate-100 rounded-2xl bg-white px-4 shadow-sm">
        <Row label={t("auth.name")} value={user?.name} />
        <Row label={t("auth.email")} value={user?.email} />
        <Row label={t("auth.centerName")} value={center?.name} />
        <Row label={t("auth.city")} value={center?.city} />
      </div>

      <button
        onClick={() => dispatch(logout())}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-3 font-semibold text-red-600 active:bg-red-50"
      >
        <LogOut size={18} />
        {t("auth.logout")}
      </button>
    </div>
  );
}
