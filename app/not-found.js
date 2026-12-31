import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white flex items-center justify-center px-6 py-24">
      <div className="max-w-xl text-center">
        <h1 className="text-[4rem] font-light text-black">Page Not Found</h1>
        <p className="text-[1.5rem] text-neutral-600 mt-4">
          The requested product, category, or page is not available.
        </p>
        <div className="flex justify-center gap-4 mt-8">
          <Link href="/" className="bg-black text-white px-6 py-3">
            Home
          </Link>
          <Link href="/products" className="border border-black px-6 py-3">
            Products
          </Link>
        </div>
      </div>
    </main>
  );
}
