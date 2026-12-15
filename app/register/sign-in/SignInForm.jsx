"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import loginSchema from "./schema.js";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "@/context/userContext";
import { toast } from "sonner";
import {
  EnvelopeSimple,
  Eye,
  EyeSlash,
  LockKey,
  Spinner,
} from "phosphor-react";

const SignInForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm({ resolver: zodResolver(loginSchema) });
  const { user, loginUser } = useContext(UserContext);
  const [status, setStatus] = useState("idle");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter();

  const submitForm = async (formData) => {
    setStatus("loading");
    clearErrors("root");
    try {
      const response = await loginUser(formData);
      if (response?.wrongCredentials) {
        const message = response.error || "Invalid email or password";
        setError("password", {
          type: "manual",
          message,
        });
        setError("root", { type: "manual", message });
        return;
      }
      if (response?.error) {
        setError("root", {
          type: "manual",
          message: response.error,
        });
        return;
      }
      if (response) {
        toast.success("Welcome back");
        router.replace("/");
        return;
      }
      setError("root", {
        type: "manual",
        message: "Unable to sign in. Please try again.",
      });
    } finally {
      setStatus("idle");
    }
  };

  useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  return (
    <form
      className="flex w-full flex-col gap-6"
      onSubmit={handleSubmit(submitForm)}
      noValidate
    >
      {errors.root?.message && (
        <div
          role="alert"
          className="rounded-[1.2rem] border border-red-200 bg-red-50 px-4 py-3 text-[1.35rem] text-red-700"
        >
          {errors.root.message}
        </div>
      )}

      <div>
        <label
          htmlFor="sign-in-email"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          Email address
        </label>
        <div className="relative">
          <EnvelopeSimple
            aria-hidden="true"
            size={20}
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="sign-in-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="input--form pl-14"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "sign-in-email-error" : undefined}
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p
            id="sign-in-email-error"
            role="alert"
            className="error--input"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="sign-in-password"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          Password
        </label>
        <div className="relative">
          <LockKey
            aria-hidden="true"
            size={20}
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="sign-in-password"
            type={passwordVisible ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="input--form px-14"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "sign-in-password-error" : undefined
            }
            {...register("password")}
          />
          <button
            type="button"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible((visible) => !visible)}
            className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700"
          >
            {passwordVisible ? (
              <EyeSlash aria-hidden="true" size={21} />
            ) : (
              <Eye aria-hidden="true" size={21} />
            )}
          </button>
        </div>
        {errors.password && (
          <p
            id="sign-in-password-error"
            role="alert"
            className="error--input"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end">
        <a
          href="mailto:info@fortuneaefbm.com?subject=Fortune%20Password%20Reset"
          className="text-[1.35rem] font-semibold text-[#465985] transition hover:text-[#1d2a52] hover:underline"
        >
          Forgot password?
        </a>
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-1 flex min-h-[5.2rem] w-full items-center justify-center rounded-[1.2rem] bg-gradient-to-r from-[#141414] to-[#333333] px-6 text-[1.55rem] font-semibold text-white shadow-[0_12px_28px_rgba(20,20,20,.22)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(20,20,20,.28)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? (
          <Spinner
            aria-label="Signing in"
            className="animate-spin"
            size={24}
          />
        ) : (
          "Sign In"
        )}
      </button>

      <p className="mt-2 text-center text-[1.4rem] text-slate-500">
        New to Fortune?{" "}
        <Link
          className="font-semibold text-[#465985] transition hover:text-[#1d2a52] hover:underline"
          href="/register/sign-up"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
};

export default SignInForm;
