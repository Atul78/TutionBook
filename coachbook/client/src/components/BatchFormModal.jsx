import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { createBatch, updateBatch } from "../api/batchApi";
import getErrorMessage from "../api/getErrorMessage";
import Modal from "./Modal";
import FormField from "./FormField";

// batch = null → naya batch, warna edit
export default function BatchFormModal({ batch, onClose }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: batch?.name || "",
    timing: batch?.timing || "",
    monthlyFee: batch?.monthlyFee ?? "",
  });

  const save = useMutation({
    mutationFn: (body) =>
      batch ? updateBatch(batch._id, body) : createBatch(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["batches"] });
      toast.success(t("common.saved"));
      onClose();
    },
    onError: (err) => toast.error(getErrorMessage(err, t)),
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const fee = Number(form.monthlyFee);
    if (form.monthlyFee === "" || !Number.isFinite(fee) || fee < 0) {
      return toast.error(t("errors.feeInvalid"));
    }
    save.mutate({
      name: form.name.trim(),
      timing: form.timing.trim(),
      monthlyFee: fee,
    });
  };

  return (
    <Modal
      title={batch ? t("batches.editBatch") : t("batches.addBatch")}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label={t("batches.batchName")}
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <FormField
          label={t("batches.timing")}
          optional
          optionalText={t("common.optional")}
          name="timing"
          value={form.timing}
          onChange={handleChange}
          placeholder="5-6 PM"
        />
        <FormField
          label={t("batches.monthlyFee")}
          type="number"
          inputMode="numeric"
          min="0"
          name="monthlyFee"
          value={form.monthlyFee}
          onChange={handleChange}
          required
        />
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
