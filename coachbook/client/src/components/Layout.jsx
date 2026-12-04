import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import LangToggle from "./LangToggle";
import BottomNav from "./BottomNav";

export default function Layout() {
  const center = useSelector((s) => s.auth.center);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <h1 className="truncate text-lg font-bold text-indigo-600">
            {center?.name}
          </h1>
          <LangToggle />
        </div>
      </header>

      {/* pb-24: neeche ka content bottom nav ke peeche na chhupe */}
      <main className="mx-auto max-w-md px-4 pb-24 pt-4">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
}
