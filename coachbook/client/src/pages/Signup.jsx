import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { signupApi } from "../api/authApi";
import getErrorMessage from "../api/getErrorMessage";
import { setCredentials } from "../features/auth/authSlice";
import FormField from "../components/FormField";
import LangToggle from "../components/LangToggle";

export default function Signup() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    centerName: "",
    city: "",
  });

  const signup = useMutation({
    mutationFn: signupApi,
    onSuccess: (data) => dispatch(setCredentials(data)),
    onError: (err) => toast.error(getErrorMessage(err, t)),
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      return toast.error(t("errors.passwordShort"));
    }
    signup.mutate(form);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-6">
      <div className="flex justify-end">
        <LangToggle />
      </div>

      <div className="py-8">
        <h1 className="text-center text-3xl font-bold text-indigo-600">
          {t("app.name")}
        </h1>
        <p className="mt-1 text-center text-slate-500">
          {t("auth.createAccount")}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <FormField
            label={t("auth.name")}
            name="name"
            value={form.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />
          <FormField
            label={t("auth.email")}
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
          <FormField
            label={t("auth.phone")}
            optional
            optionalText={t("common.optional")}
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            autoComplete="tel"
          />
          <FormField
            label={t("auth.password")}
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
          <FormField
            label={t("auth.centerName")}
            name="centerName"
            value={form.centerName}
            onChange={handleChange}
            required
          />
          <FormField
            label={t("auth.city")}
            optional
            optionalText={t("common.optional")}
            name="city"
            value={form.city}
            onChange={handleChange}
          />
          <button
            type="submit"
            disabled={signup.isPending}
            className="w-full rounded-xl bg-indigo-600 py-3 text-base font-semibold text-white active:bg-indigo-700 disabled:opacity-60"
          >
            {signup.isPending ? t("common.loading") : t("auth.signup")}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          {t("auth.haveAccount")}{" "}
          <Link to="/login" className="font-semibold text-indigo-600">
            {t("auth.login")}
          </Link>
        </p>
      </div>
    </div>
  );
}
