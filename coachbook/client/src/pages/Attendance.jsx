import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { getBatches } from "../api/batchApi";
import { getAttendance, saveAttendance } from "../api/attendanceApi";
import getErrorMessage from "../api/getErrorMessage";

// ---------- date helpers (YYYY-MM-DD, phone ke local time me) ----------
const pad = (n) => String(n).padStart(2, "0");
const fmt = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => fmt(new Date());
const addDays = (str, n) => {
  const d = new Date(`${str}T00:00:00`);
  d.setDate(d.getDate() + n);
  return fmt(d);
};

export default function Attendance() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const centerName = useSelector((s) => s.auth.center?.name);

  const today = todayStr();
  const [date, setDate] = useState(today);
  const [batchId, setBatchId] = useState(
    localStorage.getItem("lastBatchId") || "",
  );
  const [absent, setAbsent] = useState(new Set()); // abhi screen pe jo absent marked hain

  const { data: batches, isLoading: batchesLoading } = useQuery({
    queryKey: ["batches", false],
    queryFn: () => getBatches(false),
  });

  // Yaad rakha hua batch ab bhi valid na ho to pehla batch le lo
  const activeBatchId = batches?.some((b) => b._id === batchId)
    ? batchId
    : batches?.[0]?._id;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["attendance", activeBatchId, date],
    queryFn: () => getAttendance({ batchId: activeBatchId, date }),
    enabled: !!activeBatchId,
  });

  // Server se jo saved hai wo set
  const serverAbsent = useMemo(
    () =>
      new Set((data?.students || []).filter((s) => s.absent).map((s) => s._id)),
    [data],
  );

  // Nayi batch/date ka data aate hi screen ka state server se match kara do
  useEffect(() => {
    if (data) setAbsent(new Set(serverAbsent));
  }, [data, serverAbsent]);

  const dirty =
    !!data &&
    (serverAbsent.size !== absent.size ||
      [...absent].some((id) => !serverAbsent.has(id)));

  const save = useMutation({
    mutationFn: saveAttendance,
    onSuccess: () => {
      toast.success(t("attendance.savedToast"));
      queryClient.invalidateQueries({
        queryKey: ["attendance", activeBatchId, date],
      });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => toast.error(getErrorMessage(err, t)),
  });

  const toggle = (id) => {
    setAbsent((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleBatchChange = (e) => {
    setBatchId(e.target.value);
    localStorage.setItem("lastBatchId", e.target.value);
  };

  const handleDateChange = (e) => {
    const v = e.target.value;
    if (v && v <= today) setDate(v);
  };

  const handleSave = () =>
    save.mutate({ batchId: activeBatchId, date, absentIds: [...absent] });

  const whatsappLink = (s) => {
    const msg = t("attendance.waMessage", {
      student: s.name,
      date,
      center: centerName,
    });
    return `https://wa.me/91${s.parentPhone}?text=${encodeURIComponent(msg)}`;
  };

  // ---------- loading / empty states ----------
  if (batchesLoading) {
    return (
      <p className="mt-10 text-center text-slate-500">{t("common.loading")}</p>
    );
  }

  if (batches && batches.length === 0) {
    return (
      <div className="mt-10 text-center">
        <p className="font-semibold">{t("attendance.noBatches")}</p>
        <Link
          to="/students"
          className="mt-3 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white"
        >
          {t("attendance.goToStudents")}
        </Link>
      </div>
    );
  }

  const total = data?.students.length || 0;
  const presentCount = total - absent.size;

  return (
    <div className="pb-24">
      {/* Batch + date */}
      <select
        value={activeBatchId || ""}
        onChange={handleBatchChange}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      >
        {batches?.map((b) => (
          <option key={b._id} value={b._id}>
            {b.name} {b.timing ? `(${b.timing})` : ""}
          </option>
        ))}
      </select>

      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={() => setDate(addDays(date, -1))}
          className="rounded-xl border border-slate-300 bg-white p-3 text-slate-600 active:bg-slate-100"
          aria-label="previous day"
        >
          <ChevronLeft size={20} />
        </button>
        <input
          type="date"
          value={date}
          max={today}
          onChange={handleDateChange}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-3 text-center text-base outline-none focus:border-indigo-500"
        />
        <button
          onClick={() => setDate(addDays(date, 1))}
          disabled={date >= today}
          className="rounded-xl border border-slate-300 bg-white p-3 text-slate-600 active:bg-slate-100 disabled:opacity-40"
          aria-label="next day"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Status */}
      {data && (
        <div className="mt-3 flex items-center justify-between">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              data.saved
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {data.saved ? t("attendance.saved") : t("attendance.notTaken")}
          </span>
          {total > 0 && absent.size > 0 && (
            <button
              onClick={() => setAbsent(new Set())}
              className="text-sm font-semibold text-indigo-600"
            >
              {t("attendance.markAllPresent")}
            </button>
          )}
        </div>
      )}

      {isLoading && (
        <p className="mt-8 text-center text-slate-500">{t("common.loading")}</p>
      )}

      {isError && (
        <div className="mt-8 text-center">
          <p className="text-slate-500">{t("errors.generic")}</p>
          <button
            onClick={() => refetch()}
            className="mt-2 font-semibold text-indigo-600"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      {data && total === 0 && (
        <div className="mt-10 text-center">
          <p className="font-semibold">{t("attendance.noStudents")}</p>
          <Link
            to="/students"
            className="mt-2 inline-block font-semibold text-indigo-600"
          >
            {t("attendance.goToStudents")}
          </Link>
        </div>
      )}

      {data && total > 0 && (
        <>
          <p className="mt-3 text-xs text-slate-400">
            {t("attendance.tapHint")}
          </p>

          <ul className="mt-2 space-y-2">
            {data.students.map((s, i) => {
              const isAbsent = absent.has(s._id);
              const showWhatsapp = isAbsent && serverAbsent.has(s._id);
              return (
                <li key={s._id} className="flex items-stretch gap-2">
                  <button
                    onClick={() => toggle(s._id)}
                    className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition active:scale-[0.99] ${
                      isAbsent
                        ? "border-red-200 bg-red-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="w-6 shrink-0 text-sm text-slate-400">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-base font-medium">
                      {s.name}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        isAbsent
                          ? "bg-red-500 text-white"
                          : "bg-green-100 text-green-600"
                      }`}
                    >
                      {isAbsent ? <X size={18} /> : <Check size={18} />}
                    </span>
                  </button>

                  {showWhatsapp && (
                    <a
                      href={whatsappLink(s)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t("attendance.sendWhatsapp")}
                      className="flex w-12 shrink-0 items-center justify-center rounded-2xl bg-green-500 text-white active:bg-green-600"
                    >
                      <MessageCircle size={22} />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Sticky save bar (bottom nav ke theek upar) */}
      {data && total > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-10 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3">
            <p className="text-sm font-semibold text-slate-600">
              {t("attendance.summary", {
                present: presentCount,
                absent: absent.size,
              })}
            </p>
            <button
              onClick={handleSave}
              disabled={save.isPending || (data.saved && !dirty)}
              className="ml-auto rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white active:bg-indigo-700 disabled:opacity-50"
            >
              {save.isPending
                ? t("common.loading")
                : data.saved && !dirty
                  ? t("attendance.savedBtn")
                  : t("attendance.save")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
