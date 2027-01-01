"use client";

import { useEffect, useState } from "react";
import {
  getCloudinaryOptimizedUrl,
  getCloudinarySrcSet,
} from "@/utils/cloudinaryImage";

export const ImageGrid = ({ images, productTitle = "Building material" }) => {
  const imageUrls =
    images?.map((img) => (typeof img === "string" ? img : img?.url)).filter(Boolean) || [];
  let [heroImage, setHeroImage] = useState(() => imageUrls[0]);

  // Sync hero image when imageUrls changes (e.g. variant switch)
  const firstUrl = imageUrls[0];
  useEffect(() => {
    if (firstUrl) setHeroImage(firstUrl); // eslint-disable-line react-hooks/set-state-in-effect
  }, [firstUrl]);

  const selectedImage = heroImage || imageUrls[0];
  const mainSrc = getCloudinaryOptimizedUrl(selectedImage, 800);
  const mainSrcSet = getCloudinarySrcSet(selectedImage, [
    320,
    480,
    640,
    800,
    1200,
  ]);

  return (
    <div className="md:w-3/6 bg-white flex p-4 self-start">
      <div className="flex flex-col gap-4 items-center justify-start">
        {imageUrls.map((url, index) => {
          const thumbnailSrc = getCloudinaryOptimizedUrl(url, 96);
          const thumbnailSrcSet = getCloudinarySrcSet(url, [
            96,
            160,
            240,
          ]);

          return (
            <img
              src={thumbnailSrc}
              srcSet={thumbnailSrcSet}
              sizes="96px"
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
          );
        })}
      </div>
      <img
        src={mainSrc}
        srcSet={mainSrcSet}
        sizes="400px"
        alt={`${productTitle} - main product image`}
        width={800}
        height={800}
        className="w-[400px] h-auto object-contain mx-auto"
      />
    </div>
  );
};
