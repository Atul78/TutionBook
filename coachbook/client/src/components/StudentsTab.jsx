import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { Plus, Phone } from "lucide-react";
import { getBatches } from "../api/batchApi";
import { getStudents, updateStudent } from "../api/studentApi";
import getErrorMessage from "../api/getErrorMessage";
import StudentFormModal from "./StudentFormModal";

export default function StudentsTab() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [batchId, setBatchId] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [modal, setModal] = useState(null); // null | 'new' | student object

  // Har akshar pe server call na ho, 400ms ruk ke search chale
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(id);
  }, [search]);

  const { data: batches } = useQuery({
    queryKey: ["batches", false],
    queryFn: () => getBatches(false),
  });

  const filters = {
    ...(batchId && { batchId }),
    ...(debouncedSearch.trim() && { search: debouncedSearch.trim() }),
    ...(showInactive && { all: true }),
  };

  const {
    data: students,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["students", filters],
    queryFn: () => getStudents(filters),
  });

  const visible = showInactive ? students?.filter((s) => !s.active) : students;

  const toggleActive = useMutation({
    mutationFn: ({ id, active }) => updateStudent(id, { active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success(t("common.statusUpdated"));
    },
    onError: (err) => toast.error(getErrorMessage(err, t)),
  });

  const handleDeactivate = (s) => {
    if (s.active && !window.confirm(t("students.deactivateConfirm"))) return;
    toggleActive.mutate({ id: s._id, active: !s.active });
  };

  const noBatches = batches && batches.length === 0;

  return (
    <div>
      {noBatches && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          {t("students.needBatch")}
        </p>
      )}

      <div className="flex gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("students.searchPlaceholder")}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <button
          onClick={() => setModal("new")}
          disabled={!batches || noBatches}
          className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white active:bg-indigo-700 disabled:opacity-50"
        >
          <Plus size={18} />
          {t("common.add")}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <select
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none"
        >
          <option value="">{t("students.allBatches")}</option>
          {batches?.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
        <label className="flex shrink-0 items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="h-4 w-4"
          />
          {t("common.showInactive")}
        </label>
      </div>

      {isLoading && (
        <p className="mt-6 text-center text-slate-500">{t("common.loading")}</p>
      )}

      {isError && (
        <div className="mt-6 text-center">
          <p className="text-slate-500">{t("errors.generic")}</p>
          <button
            onClick={() => refetch()}
            className="mt-2 font-semibold text-indigo-600"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      {visible && visible.length === 0 && !noBatches && (
        <div className="mt-10 text-center">
          {showInactive ? (
            <p className="font-semibold">{t("common.noInactive")}</p>
          ) : (
            <>
              <p className="font-semibold">{t("students.noStudents")}</p>
              <p className="mt-1 text-sm text-slate-500">
                {t("students.noStudentsHint")}
              </p>
            </>
          )}
        </div>
      )}

      {visible && visible.length > 0 && (
        <p className="mt-3 text-xs text-slate-400">
          {t("students.count", { count: visible.length })}
        </p>
      )}

      <ul className="mt-2 space-y-3">
        {visible?.map((s) => (
          <li key={s._id} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {s.name}
                  {!s.active && (
                    <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {t("common.inactive")}
                    </span>
                  )}
                </p>
                <p className="text-sm text-slate-500">{s.batchId?.name}</p>
              </div>
              {s.feeOverride !== null && s.feeOverride !== undefined && (
                <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600">
                  ₹{s.feeOverride}
                </span>
              )}
            </div>

            <a
              href={`tel:${s.parentPhone}`}
              className="mt-2 inline-flex items-center gap-1 text-sm text-slate-600"
            >
              <Phone size={14} />
              {s.parentPhone}
            </a>

            <div className="mt-3 flex gap-4 text-sm font-semibold">
              <button onClick={() => setModal(s)} className="text-indigo-600">
                {t("common.edit")}
              </button>
              <button
                onClick={() => handleDeactivate(s)}
                disabled={toggleActive.isPending}
                className={s.active ? "text-red-500" : "text-green-600"}
              >
                {s.active ? t("common.deactivate") : t("common.reactivate")}
              </button>
            </div>
          </li>
        ))}
      </ul>

      {modal && (
        <StudentFormModal
          student={modal === "new" ? null : modal}
          batches={batches || []}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
