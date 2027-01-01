"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "phosphor-react";
import DynamicProductCard from "./DynamicProductCard";

export default function ProductShelf({
  title,
  subtitle,
  badge,
  products = [],
  viewAllLink = "/products",
  layout = "horizontal",
  limit = 10,
  pending = false,
}) {
  const scrollContainerRef = useRef(null);

  const displayedProducts = products.slice(0, limit);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 340;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (!displayedProducts || displayedProducts.length === 0) {
    if (pending && layout !== "grid") {
      return (
        <section className="w-[95%] md:w-[90%] mx-auto my-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <div className="h-[27.25px] w-24 bg-neutral-200 rounded-md mb-2 animate-pulse" />
              <div className="h-[39px] md:h-[48px] w-64 bg-neutral-200 rounded-lg animate-pulse" />
              <div className="h-[21px] w-72 bg-neutral-200 rounded mt-1 animate-pulse" />
            </div>
            <div className="flex items-center gap-4 self-end sm:self-auto">
              <div className="h-[21px] w-20 bg-neutral-200 rounded animate-pulse" />
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-neutral-200 animate-pulse" />
                <div className="w-10 h-10 rounded-full bg-neutral-200 animate-pulse" />
              </div>
            </div>
          </div>
          <div className="flex items-stretch gap-6 overflow-x-auto pb-4 pt-1 scrollbar-none min-h-[318.625px] md:min-h-[338.625px]">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="w-[260px] sm:w-[280px] md:w-[300px] shrink-0 snap-start flex flex-col"
              >
                <div className="w-full h-56 md:h-64 rounded-xl bg-neutral-100 animate-pulse" />
                <div className="p-5 flex flex-col flex-grow">
                  <div className="h-[18px] w-1/2 bg-neutral-200 rounded animate-pulse mb-1.5" />
                  <div className="h-[39.875px] w-full bg-neutral-200 rounded animate-pulse" />
                  <div className="mt-4 pt-3 border-t border-neutral-100">
                    <div className="h-[44px] w-2/3 bg-neutral-200 rounded animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }
    return null;
  }

  return (
    <section className="w-[95%] md:w-[90%] mx-auto my-14">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          {badge && (
            <span className="inline-block bg-red-50 text-[#b00015] font-bold text-[1.15rem] uppercase tracking-wider px-3 py-1 rounded-md mb-2">
              {badge}
            </span>
          )}
          <h2 className="text-[2.6rem] md:text-[3.2rem] font-bold text-neutral-900 tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[1.4rem] text-neutral-500 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 self-end sm:self-auto">
          {viewAllLink && (
            <Link
              href={viewAllLink}
              className="text-[1.4rem] font-semibold text-[#b00015] hover:text-[#8f0011] transition-colors flex items-center gap-1.5"
            >
              View All <ArrowRight size={16} weight="bold" />
            </Link>
          )}

          {layout === "horizontal" && displayedProducts.length > 3 && (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => scroll("left")}
                aria-label="Scroll left"
                className="w-10 h-10 rounded-full border border-neutral-300 hover:border-neutral-500 bg-white flex items-center justify-center text-neutral-700 hover:text-black transition-all hover:scale-105 active:scale-95 shadow-sm"
              >
                <ArrowLeft size={16} weight="bold" />
              </button>
              <button
                onClick={() => scroll("right")}
                aria-label="Scroll right"
                className="w-10 h-10 rounded-full border border-neutral-300 hover:border-neutral-500 bg-white flex items-center justify-center text-neutral-700 hover:text-black transition-all hover:scale-105 active:scale-95 shadow-sm"
              >
                <ArrowRight size={16} weight="bold" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product Shelf / Grid */}
      {layout === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {displayedProducts.map((product) => (
            <DynamicProductCard
              key={product._id || product.variant?._id}
              product={product}
            />
          ))}
        </div>
      ) : (
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-6 overflow-x-auto pb-4 pt-1 scrollbar-none snap-x snap-mandatory scroll-smooth min-h-[318.625px] md:min-h-[338.625px]"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {displayedProducts.map((product) => (
            <div
              key={product._id || product.variant?._id}
              className="w-[260px] sm:w-[280px] md:w-[300px] shrink-0 snap-start flex flex-col"
            >
              <DynamicProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
