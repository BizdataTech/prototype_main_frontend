"use client";

import { useEffect } from "react";

export default function ClientError({ error, reset }) {
  useEffect(() => {
    console.error("Storefront server error:", error);
  }, [error]);

  return (
    <main className="min-h-[60vh] bg-white flex items-center justify-center px-6 py-24">
      <div className="max-w-xl text-center">
        <h1 className="text-[3.2rem] font-light text-black">
          Unable to load this page
        </h1>
        <p className="text-[1.5rem] text-neutral-600 mt-4">
          The server could not load the requested information. Please try again.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-8 bg-black text-white px-6 py-3"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
