import { useDispatch, useSelector } from "react-redux";
import { setLanguage } from "../features/language/languageSlice";

const OPTIONS = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हि" },
];

export default function LangToggle() {
  const dispatch = useDispatch();
  const lang = useSelector((s) => s.language.lang);

  return (
    <div className="inline-flex rounded-full bg-slate-200 p-1 text-sm font-semibold">
      {OPTIONS.map((o) => (
        <button
          key={o.code}
          onClick={() => dispatch(setLanguage(o.code))}
          className={`rounded-full px-3 py-1 transition ${
            lang === o.code
              ? "bg-white text-indigo-600 shadow"
              : "text-slate-500"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
