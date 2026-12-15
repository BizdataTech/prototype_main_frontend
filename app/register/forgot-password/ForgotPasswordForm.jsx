"use client";

import Link from "next/link";
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { EnvelopeSimple, Spinner } from "phosphor-react";
import { UserContext } from "@/context/userContext";

const schema = z.object({
  email: z
    .string()
    .trim()
    .nonempty("Email address is required")
    .email("Enter a valid email address"),
});

const ForgotPasswordForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({ resolver: zodResolver(schema) });
  const { forgotPassword } = useContext(UserContext);
  const [status, setStatus] = useState("idle");
  const [confirmation, setConfirmation] = useState("");

  const submitForm = async ({ email }) => {
    setStatus("loading");
    setConfirmation("");
    const response = await forgotPassword(email);
    if (response?.error) {
      setError("root", { type: "manual", message: response.error });
    } else {
      setConfirmation(response.message);
    }
    setStatus("idle");
  };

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

      {confirmation && (
        <div
          role="status"
          className="rounded-[1.2rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[1.35rem] leading-6 text-emerald-800"
        >
          {confirmation}
        </div>
      )}

      <div>
        <label
          htmlFor="forgot-email"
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
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="input--form pl-14"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email ? "forgot-email-error" : undefined
            }
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p id="forgot-email-error" role="alert" className="error--input">
            {errors.email.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="flex min-h-[5.2rem] w-full items-center justify-center rounded-[1.2rem] bg-gradient-to-r from-[#141414] to-[#333333] px-6 text-[1.55rem] font-semibold text-white shadow-[0_12px_28px_rgba(20,20,20,.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? (
          <Spinner aria-label="Sending reset link" className="animate-spin" size={24} />
        ) : (
          "Send Reset Link"
        )}
      </button>

      <p className="text-center text-[1.4rem] text-slate-500">
        Remember your password?{" "}
        <Link
          href="/register/sign-in"
          className="font-semibold text-[#465985] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
};

export default ForgotPasswordForm;
