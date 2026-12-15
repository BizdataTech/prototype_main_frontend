"use client";

import { UserContext } from "@/context/userContext";
import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";
import "../globals.css";

const RegisterLayout = ({ children }) => {
  const { user } = useContext(UserContext);
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#edf2ff]">
      <div className="absolute left-[8%] top-[12%] h-72 w-72 rounded-full bg-[#c5d6ff]/55 blur-3xl" />
      <div className="absolute bottom-[5%] right-[8%] h-80 w-80 rounded-full bg-[#dbcfff]/45 blur-3xl" />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,.72),rgba(226,234,255,.45),rgba(239,233,255,.6))]" />
      <main className="relative z-10 mx-auto flex min-h-screen w-full items-center px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default RegisterLayout;
