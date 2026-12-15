"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeSlash, Spinner } from "phosphor-react";
import { UserContext } from "@/context/userContext";

const schema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().nonempty("Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const ResetPasswordForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({ resolver: zodResolver(schema) });
  const { resetPassword } = useContext(UserContext);
  const params = useParams();
  const router = useRouter();
  const [status, setStatus] = useState("idle");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [success, setSuccess] = useState("");

  const submitForm = async ({ password, confirmPassword }) => {
    setStatus("loading");
    setSuccess("");
    const response = await resetPassword(
      params.token,
      password,
      confirmPassword,
    );
    if (response?.error) {
      setError("root", { type: "manual", message: response.error });
    } else {
      setSuccess(response.message);
      window.setTimeout(() => router.replace("/register/sign-in"), 1800);
    }
    setStatus("idle");
  };

  const toggleClass =
    "absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700";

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
      {success && (
        <div
          role="status"
          className="rounded-[1.2rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[1.35rem] text-emerald-800"
        >
          {success} Redirecting to sign in...
        </div>
      )}

      <div>
        <label
          htmlFor="reset-password"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          New password
        </label>
        <div className="relative">
          <input
            id="reset-password"
            type={passwordVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
            className="input--form pr-14"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <button
            type="button"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            onClick={() => setPasswordVisible((visible) => !visible)}
            className={toggleClass}
          >
            {passwordVisible ? <EyeSlash size={21} /> : <Eye size={21} />}
          </button>
        </div>
        {errors.password && (
          <p role="alert" className="error--input">
            {errors.password.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="reset-confirm-password"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          Confirm new password
        </label>
        <div className="relative">
          <input
            id="reset-confirm-password"
            type={confirmVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter new password"
            className="input--form pr-14"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          <button
            type="button"
            aria-label={
              confirmVisible ? "Hide confirmed password" : "Show confirmed password"
            }
            onClick={() => setConfirmVisible((visible) => !visible)}
            className={toggleClass}
          >
            {confirmVisible ? <EyeSlash size={21} /> : <Eye size={21} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p role="alert" className="error--input">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="flex min-h-[5.2rem] w-full items-center justify-center rounded-[1.2rem] bg-gradient-to-r from-[#141414] to-[#333333] px-6 text-[1.55rem] font-semibold text-white shadow-[0_12px_28px_rgba(20,20,20,.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? (
          <Spinner aria-label="Resetting password" className="animate-spin" size={24} />
        ) : (
          "Reset Password"
        )}
      </button>

      <p className="text-center text-[1.4rem] text-slate-500">
        <Link
          href="/register/sign-in"
          className="font-semibold text-[#465985] hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
};

export default ResetPasswordForm;
