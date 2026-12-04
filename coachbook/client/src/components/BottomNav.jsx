import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Home,
  ClipboardCheck,
  Users,
  IndianRupee,
  Settings,
} from "lucide-react";

const ITEMS = [
  { to: "/", key: "home", icon: Home, end: true },
  { to: "/attendance", key: "attendance", icon: ClipboardCheck },
  { to: "/students", key: "students", icon: Users },
  { to: "/fees", key: "fees", icon: IndianRupee },
  { to: "/settings", key: "settings", icon: Settings },
];

export default function BottomNav() {
  const { t } = useTranslation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {ITEMS.map(({ to, key, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-xs font-medium ${
                  isActive ? "text-indigo-600" : "text-slate-400"
                }`
              }
            >
              <Icon size={22} />
              {t(`nav.${key}`)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
