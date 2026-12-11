"use client";

import { UserContext } from "@/context/userContext";
import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";
import Link from "next/link";
import "../globals.css";

const RegisterLayout = ({ children }) => {
  const { user } = useContext(UserContext);
  const router = useRouter();
  useEffect(() => {
    if (user) router.push("/");
  }, [user]);

  return (
    <div className="min-h-screen bg-neutral-200">
      <div className="bg-black py-4 px-8">
        <Link
          className="text-white text-[1.6rem] py-4 hover:underline"
          href="/"
        >
          Home
        </Link>
      </div>
      <main className="mx-auto w-full max-w-3xl px-6 py-10 md:px-10 md:py-14">
        <div className="mx-auto w-full max-w-[50rem]">{children}</div>
      </main>
    </div>
  );
};

export default RegisterLayout;
