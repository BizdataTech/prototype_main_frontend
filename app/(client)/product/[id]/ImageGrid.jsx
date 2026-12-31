"use client";

import { useEffect, useState } from "react";

export const ImageGrid = ({ images, productTitle = "Building material" }) => {
  const imageUrls =
    images?.map((img) => (typeof img === "string" ? img : img?.url)).filter(Boolean) || [];
  let [heroImage, setHeroImage] = useState(() => imageUrls[0]);

  // Sync hero image when imageUrls changes (e.g. variant switch)
  const firstUrl = imageUrls[0];
  useEffect(() => {
    if (firstUrl) setHeroImage(firstUrl); // eslint-disable-line react-hooks/set-state-in-effect
  }, [firstUrl]);

  return (
    <div className="md:w-3/6 bg-white flex p-4 self-start">
      <div className="flex flex-col gap-4 items-center justify-start">
        {imageUrls.map((url, index) => (
          <img
            src={url}
            alt={`${productTitle} - view ${index + 1}`}
            key={index}
            width={96}
            height={96}
            className={`w-[6rem] h-[6rem] border p-1 cursor-pointer transition-colors ${
              heroImage === url ? "border-black font-bold" : "border-neutral-200"
            }`}
            onMouseEnter={() => setHeroImage(url)}
            onClick={() => setHeroImage(url)}
          />
        ))}
      </div>
      <img
        src={heroImage || imageUrls[0]}
        alt={`${productTitle} - main product image`}
        width={800}
        height={800}
        className="w-[400px] h-auto object-contain mx-auto"
      />
    </div>
  );
};
