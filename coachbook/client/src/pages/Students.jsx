import { useState } from "react";
import { useTranslation } from "react-i18next";
import StudentsTab from "../components/StudentsTab";
import BatchesTab from "../components/BatchesTab";

export default function Students() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("students");

  const tabs = [
    { key: "students", label: t("students.tabStudents") },
    { key: "batches", label: t("students.tabBatches") },
  ];

  return (
    <div>
      <div className="flex rounded-xl bg-slate-200 p-1">
        {tabs.map((x) => (
          <button
            key={x.key}
            onClick={() => setTab(x.key)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              tab === x.key
                ? "bg-white text-indigo-600 shadow"
                : "text-slate-500"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "students" ? <StudentsTab /> : <BatchesTab />}
      </div>
    </div>
  );
}
