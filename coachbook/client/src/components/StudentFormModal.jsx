import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { createStudent, updateStudent } from "../api/studentApi";
import getErrorMessage from "../api/getErrorMessage";
import Modal from "./Modal";
import FormField from "./FormField";

// student = null → naya student, warna edit. batches = active batches ki list
export default function StudentFormModal({ student, batches, onClose }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Edit me student ka batch inactive ho chuka ho to bhi dropdown me dikhe
  const currentBatch = student?.batchId;
  const options =
    currentBatch && !batches.some((b) => b._id === currentBatch._id)
      ? [currentBatch, ...batches]
      : batches;

  const [form, setForm] = useState({
    name: student?.name || "",
    parentPhone: student?.parentPhone || "",
    batchId: currentBatch?._id || batches[0]?._id || "",
    feeOverride: student?.feeOverride ?? "",
  });

  const save = useMutation({
    mutationFn: (body) =>
      student ? updateStudent(student._id, body) : createStudent(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success(t("common.saved"));
      onClose();
    },
    onError: (err) => toast.error(getErrorMessage(err, t)),
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.parentPhone)) {
      return toast.error(t("errors.phoneInvalid"));
    }
    let feeOverride = null; // khali = batch ki fee
    if (form.feeOverride !== "") {
      feeOverride = Number(form.feeOverride);
      if (!Number.isFinite(feeOverride) || feeOverride < 0) {
        return toast.error(t("errors.feeInvalid"));
      }
    }
    save.mutate({
      name: form.name.trim(),
      parentPhone: form.parentPhone,
      batchId: form.batchId,
      feeOverride,
    });
  };

  return (
    <Modal
      title={student ? t("students.editStudent") : t("students.addStudent")}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label={t("students.studentName")}
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <FormField
          label={t("students.parentPhone")}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          name="parentPhone"
          value={form.parentPhone}
          onChange={handleChange}
          required
        />

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            {t("students.batch")}
          </span>
          <select
            name="batchId"
            value={form.batchId}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          >
            {options.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name} (₹{b.monthlyFee})
              </option>
            ))}
          </select>
        </label>

        <div>
          <FormField
            label={t("students.feeOverride")}
            optional
            optionalText={t("common.optional")}
            type="number"
            inputMode="numeric"
            min="0"
            name="feeOverride"
            value={form.feeOverride}
            onChange={handleChange}
          />
          <p className="mt-1 text-xs text-slate-400">
            {t("students.feeOverrideHint")}
          </p>
        </div>

        <button
          type="submit"
          disabled={save.isPending}
          className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white active:bg-indigo-700 disabled:opacity-60"
        >
          {save.isPending ? t("common.loading") : t("common.save")}
        </button>
      </form>
    </Modal>
  );
}
