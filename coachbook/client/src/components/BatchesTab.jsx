import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { getBatches, updateBatch } from "../api/batchApi";
import getErrorMessage from "../api/getErrorMessage";
import BatchFormModal from "./BatchFormModal";

export default function BatchesTab() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showInactive, setShowInactive] = useState(false);
  const [modal, setModal] = useState(null); // null | 'new' | batch object

  const {
    data: batches,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["batches", showInactive],
    queryFn: () => getBatches(showInactive),
  });

  const visible = showInactive ? batches?.filter((b) => !b.active) : batches;

  const toggleActive = useMutation({
    mutationFn: ({ id, active }) => updateBatch(id, { active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["batches"] });
      toast.success(t("common.statusUpdated"));
    },
    onError: (err) => toast.error(getErrorMessage(err, t)),
  });

  const handleDeactivate = (b) => {
    if (b.active && !window.confirm(t("batches.deactivateConfirm"))) return;
    toggleActive.mutate({ id: b._id, active: !b.active });
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="h-4 w-4"
          />
          {t("common.showInactive")}
        </label>
        <button
          onClick={() => setModal("new")}
          className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white active:bg-indigo-700"
        >
          <Plus size={18} />
          {t("batches.addBatch")}
        </button>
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

      {visible && visible.length === 0 && (
        <div className="mt-10 text-center">
          {showInactive ? (
            <p className="font-semibold">{t("common.noInactive")}</p>
          ) : (
            <>
              <p className="font-semibold">{t("batches.noBatches")}</p>
              <p className="mt-1 text-sm text-slate-500">
                {t("batches.noBatchesHint")}
              </p>
            </>
          )}
        </div>
      )}

      <ul className="mt-4 space-y-3">
        {visible?.map((b) => (
          <li key={b._id} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {b.name}
                  {!b.active && (
                    <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {t("common.inactive")}
                    </span>
                  )}
                </p>
                {b.timing && (
                  <p className="text-sm text-slate-500">{b.timing}</p>
                )}
              </div>
              <p className="shrink-0 font-semibold text-indigo-600">
                ₹{b.monthlyFee}
                <span className="text-xs font-normal text-slate-400">
                  {t("batches.perMonth")}
                </span>
              </p>
            </div>
            <div className="mt-3 flex gap-4 text-sm font-semibold">
              <button onClick={() => setModal(b)} className="text-indigo-600">
                {t("common.edit")}
              </button>
              <button
                onClick={() => handleDeactivate(b)}
                disabled={toggleActive.isPending}
                className={b.active ? "text-red-500" : "text-green-600"}
              >
                {b.active ? t("common.deactivate") : t("common.reactivate")}
              </button>
            </div>
          </li>
        ))}
      </ul>

      {modal && (
        <BatchFormModal
          batch={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
