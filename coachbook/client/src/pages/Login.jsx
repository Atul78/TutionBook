import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { loginApi } from "../api/authApi";
import getErrorMessage from "../api/getErrorMessage";
import { setCredentials } from "../features/auth/authSlice";
import FormField from "../components/FormField";
import LangToggle from "../components/LangToggle";

export default function Login() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [form, setForm] = useState({ email: "", password: "" });

  const login = useMutation({
    mutationFn: loginApi,
    // token milte hi Redux update hota hai, aur App.jsx khud "/" pe bhej deta hai
    onSuccess: (data) => dispatch(setCredentials(data)),
    onError: (err) => toast.error(getErrorMessage(err, t)),
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    login.mutate(form);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-6">
      <div className="flex justify-end">
        <LangToggle />
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <h1 className="text-center text-3xl font-bold text-indigo-600">
          {t("app.name")}
        </h1>
        <p className="mt-1 text-center text-slate-500">{t("app.tagline")}</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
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
            label={t("auth.password")}
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
          <button
            type="submit"
            disabled={login.isPending}
            className="w-full rounded-xl bg-indigo-600 py-3 text-base font-semibold text-white active:bg-indigo-700 disabled:opacity-60"
          >
            {login.isPending ? t("common.loading") : t("auth.login")}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          {t("auth.noAccount")}{" "}
          <Link to="/signup" className="font-semibold text-indigo-600">
            {t("auth.signup")}
          </Link>
        </p>
      </div>
    </div>
  );
}
