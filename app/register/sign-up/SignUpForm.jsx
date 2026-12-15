"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import signupSchema from "./schema.js";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useState } from "react";
import { UserContext } from "@/context/userContext";
import { Eye, EyeSlash, Spinner } from "phosphor-react";
import { toast } from "sonner";

const FieldError = ({ id, message }) => {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="error--input">
      {message}
    </p>
  );
};

const SignUpForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm({
    resolver: zodResolver(signupSchema),
  });
  const { registerUser } = useContext(UserContext);
  const [status, setStatus] = useState("idle");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const router = useRouter();

  const submitForm = async (userData) => {
    setStatus("loading");
    clearErrors("root");
    try {
      const response = await registerUser(userData);
      if (response?.existingUser) {
        setError("email", {
          type: "manual",
          message: response.error || "An account with this email already exists",
        });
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
        toast.success("Your Fortune account has been created");
        router.replace("/");
        return;
      }
      setError("root", {
        type: "manual",
        message: "Unable to create account. Please try again.",
      });
    } finally {
      setStatus("idle");
    }
  };

  const passwordToggleClass =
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

      <div>
        <label
          htmlFor="sign-up-name"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          Name
        </label>
        <input
          id="sign-up-name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          className="input--form"
          aria-invalid={Boolean(errors.username)}
          aria-describedby={
            errors.username ? "sign-up-name-error" : undefined
          }
          {...register("username")}
        />
        <FieldError
          id="sign-up-name-error"
          message={errors.username?.message}
        />
      </div>

      <div>
        <label
          htmlFor="sign-up-email"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          Email address
        </label>
        <input
          id="sign-up-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="input--form"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={
            errors.email ? "sign-up-email-error" : undefined
          }
          {...register("email")}
        />
        <FieldError
          id="sign-up-email-error"
          message={errors.email?.message}
        />
      </div>

      <div>
        <label
          htmlFor="sign-up-password"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="sign-up-password"
            type={passwordVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
            className="input--form pr-14"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "sign-up-password-error" : undefined
            }
            {...register("password")}
          />
          <button
            type="button"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible((visible) => !visible)}
            className={passwordToggleClass}
          >
            {passwordVisible ? (
              <EyeSlash aria-hidden="true" size={21} />
            ) : (
              <Eye aria-hidden="true" size={21} />
            )}
          </button>
        </div>
        <FieldError
          id="sign-up-password-error"
          message={errors.password?.message}
        />
      </div>

      <div>
        <label
          htmlFor="sign-up-confirm-password"
          className="mb-2 block text-[1.35rem] font-semibold text-slate-700"
        >
          Confirm password
        </label>
        <div className="relative">
          <input
            id="sign-up-confirm-password"
            type={confirmVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter password"
            className="input--form pr-14"
            aria-invalid={Boolean(errors.confirm_password)}
            aria-describedby={
              errors.confirm_password
                ? "sign-up-confirm-password-error"
                : undefined
            }
            {...register("confirm_password")}
          />
          <button
            type="button"
            aria-label={
              confirmVisible
                ? "Hide confirmed password"
                : "Show confirmed password"
            }
            aria-pressed={confirmVisible}
            onClick={() => setConfirmVisible((visible) => !visible)}
            className={passwordToggleClass}
          >
            {confirmVisible ? (
              <EyeSlash aria-hidden="true" size={21} />
            ) : (
              <Eye aria-hidden="true" size={21} />
            )}
          </button>
        </div>
        <FieldError
          id="sign-up-confirm-password-error"
          message={errors.confirm_password?.message}
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-2 flex min-h-[5.2rem] w-full items-center justify-center rounded-[1.2rem] bg-gradient-to-r from-[#141414] to-[#333333] px-6 text-[1.55rem] font-semibold text-white shadow-[0_12px_28px_rgba(20,20,20,.22)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(20,20,20,.28)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? (
          <Spinner
            aria-label="Creating account"
            className="animate-spin"
            size={24}
          />
        ) : (
          "Create Account"
        )}
      </button>

      <p className="text-center text-[1.4rem] text-slate-500">
        Already have an account?{" "}
        <Link
          className="font-semibold text-[#465985] transition hover:text-[#1d2a52] hover:underline"
          href="/register/sign-in"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
};

export default SignUpForm;
