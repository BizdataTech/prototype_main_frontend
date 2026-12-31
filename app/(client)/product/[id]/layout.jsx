import { cache } from "react";
import { notFound } from "next/navigation";

const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
const backendOrigin = configuredBackendUrl
  ? configuredBackendUrl.replace(/\/api\/?$/, "").replace(/\/$/, "")
  : null;
const siteUrl = "https://www.fortuneae.com";

function missingResource(response, data, resourceName) {
  if (response.status === 404) {
    const message = String(data?.message || "").toLowerCase();
    return (
      message.includes(`${resourceName} not found`) ||
      message.includes(`${resourceName} does not exist`) ||
      message.includes(`invalid ${resourceName}`)
    );
  }
  return response.ok && !data?.products?.[0];
}

const getProduct = cache(async (id) => {
  if (!backendOrigin) {
    return {
      status: "error",
      error: new Error("NEXT_PUBLIC_BACKEND_URL is not configured"),
    };
  }
  try {
    const response = await fetch(`${backendOrigin}/api/products/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    let data;
    try {
      data = await response.json();
    } catch (error) {
      return {
        status: "error",
        error: new Error("Product API returned invalid JSON", { cause: error }),
      };
    }
    if (missingResource(response, data, "product")) {
      return { status: "not-found" };
    }
    if (!response.ok) {
      return {
        status: "error",
        error: new Error(
          `Product API returned ${response.status}: ${data?.message || "Unknown error"}`,
        ),
      };
    }
    const product = data?.products?.[0];
    if (!product) {
      return {
        status: "error",
        error: new Error("Product API returned an unexpected response"),
      };
    }
    return { status: "ok", product };
  } catch (error) {
    return {
      status: "error",
      error:
        error instanceof Error
          ? error
          : new Error("Product API request failed"),
    };
  }
});

function plainText(value) {
  if (!value) return "";
  return String(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function variantLabel(product) {
  const combination =
    product?.combination ||
    product?.variant?.combination ||
    product?.parent?.variants?.find(
      (variant) => String(variant?._id) === String(product?._id),
    )?.combination;
  if (!combination || typeof combination !== "object") return "";
  return Object.values(combination)
    .map((value) => String(value).trim())
    .filter(Boolean)
    .join(" ");
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const result = await getProduct(id);
  if (result.status === "error") {
    return {
      title: "Service Unavailable",
      robots: { index: false, follow: false },
      alternates: { canonical: `${siteUrl}/product/${encodeURIComponent(id)}` },
    };
  }
  if (result.status === "not-found") {
    return {
      title: "Product Not Available",
      robots: { index: false, follow: false },
      alternates: {
        canonical: `${siteUrl}/product/${encodeURIComponent(id)}`,
      },
    };
  }
  const product = result.product;
  const name =
    product?.parent?.product_title || product?.product_title || product?.title || "Product";
  const baseDescription =
    plainText(product?.parent?.description || product?.description) ||
    `View ${name} at Fortune Building Materials.`;
  const label = variantLabel(product);
  const isVariantUrl =
    product?.parent?._id &&
    String(product.parent._id) !== String(id);
  const metadataTitle = isVariantUrl && label ? `${name} - ${label}` : name;
  const description =
    isVariantUrl && label
      ? `${baseDescription.slice(0, 115)} ${label} variant.`.slice(0, 160)
      : baseDescription.slice(0, 160);
  const image =
    (typeof product?.images?.[0] === "string"
      ? product.images[0]
      : product?.images?.[0]?.url) || null;
  const canonicalId = product?.parent?._id || id;
  const canonical = `${siteUrl}/product/${encodeURIComponent(canonicalId)}`;

  return {
    title: metadataTitle,
    description,
    alternates: { canonical },
    openGraph: {
      title: metadataTitle,
      description,
      url: canonical,
      type: "website",
      ...(image
        ? {
            images: [
              {
                url: image,
                alt: `${metadataTitle} product image`,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ProductLayout({ children, params }) {
  const { id } = await params;
  const result = await getProduct(id);
  if (result.status === "not-found") notFound();
  if (result.status === "error") {
    throw result.error;
  }
  const product = result.product;
  const canonicalId = product?.parent?._id || id;
  const canonical = `${siteUrl}/product/${encodeURIComponent(canonicalId)}`;
  const name =
    product?.parent?.product_title || product?.product_title || product?.title;
  if (!name) notFound();

  const description =
    plainText(product?.parent?.description || product?.description) || name;
  const productImages =
    (Array.isArray(product?.images) && product.images.length
      ? product.images
      : product?.parent?.images) || [];
  const isValidHttpUrl = (url) => {
    if (typeof url !== "string" || !url.trim()) return false;
    try {
      const parsedUrl = new URL(url.trim());
      return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
    } catch {
      return false;
    }
  };
  const images = productImages
    .map((item) => (typeof item === "string" ? item : item?.url))
    .filter(isValidHttpUrl)
    .map((url) => url.trim());
  const salePrice = product.sale_price;
  const numericSalePrice =
    salePrice !== undefined &&
    salePrice !== null &&
    String(salePrice).trim() !== "" &&
    Number.isFinite(Number(salePrice))
      ? Number(salePrice)
      : undefined;
  const numericRegularPrice =
    product.price !== undefined &&
    product.price !== null &&
    String(product.price).trim() !== "" &&
    Number.isFinite(Number(product.price))
      ? Number(product.price)
      : undefined;
  const price =
    numericSalePrice > 0
      ? numericSalePrice
      : numericRegularPrice > 0
        ? numericRegularPrice
        : undefined;
  const configuredCurrency = process.env.NEXT_PUBLIC_CURRENCY?.trim();
  const backendCurrency =
    product.currency || product.currency_code || product.priceCurrency;
  const currency =
    typeof configuredCurrency === "string" && configuredCurrency
      ? configuredCurrency
      : typeof backendCurrency === "string" && backendCurrency.trim()
        ? backendCurrency.trim()
        : undefined;
  const numericStock =
    product.stock !== undefined &&
    product.stock !== null &&
    String(product.stock).trim() !== "" &&
    Number.isFinite(Number(product.stock))
      ? Number(product.stock)
      : undefined;
  const stockStatus =
    typeof product.stock_status === "string"
      ? product.stock_status.trim().toLowerCase()
      : "";
  const availability =
    numericStock !== undefined
      ? numericStock > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock"
      : {
          "in stock": "https://schema.org/InStock",
          "out of stock": "https://schema.org/OutOfStock",
          sold: "https://schema.org/OutOfStock",
          "pre-order": "https://schema.org/PreOrder",
          "back-order": "https://schema.org/BackOrder",
        }[stockStatus];
  const sku =
    typeof product.sku === "string" && product.sku.trim()
      ? product.sku.trim()
      : undefined;

  const brand =
    typeof product.brand === "object"
      ? product.brand?.brand_name || product.brand?.name
      : product.brand;
  const category =
    typeof product.category === "object"
      ? product.category?.title || product.category?.name
      : product.category;
  const categorySlug =
    product.category_slug ||
    product.category?.slug ||
    product.category?.category_slug;
  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
    {
      "@type": "ListItem",
      position: 2,
      name: "Products",
      item: `${siteUrl}/products`,
    },
  ];
  if (category && categorySlug) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: category,
      item: `${siteUrl}/category/${encodeURIComponent(categorySlug)}`,
    });
  }
  breadcrumbItems.push({
    "@type": "ListItem",
    position: breadcrumbItems.length + 1,
    name,
    item: canonical,
  });
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonical}#product`,
    name,
    description,
    ...(images.length ? { image: images } : {}),
    ...(sku ? { sku } : {}),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    ...(category ? { category } : {}),
    offers: {
      "@type": "Offer",
      url: canonical,
      ...(price !== undefined
        ? {
            price: String(price),
            ...(currency ? { priceCurrency: currency } : {}),
          }
        : {}),
      ...(availability ? { availability } : {}),
    },
  };
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems,
  };

  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
    </>
  );
}
