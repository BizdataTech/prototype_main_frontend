const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
const backendOrigin = configuredBackendUrl
  ? configuredBackendUrl.replace(/\/api\/?$/, "").replace(/\/$/, "")
  : null;
const siteUrl = "https://www.fortuneae.com";

async function getProduct(id) {
  if (!backendOrigin) return null;
  try {
    const response = await fetch(`${backendOrigin}/api/products/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data.products?.[0] || null;
  } catch {
    return null;
  }
}

function plainText(value) {
  if (!value) return "";
  return String(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  const name =
    product?.parent?.product_title || product?.product_title || product?.title || "Product";
  const description =
    plainText(product?.parent?.description || product?.description).slice(0, 160) ||
    `View ${name} at Fortune Building Materials.`;
  const image =
    (typeof product?.images?.[0] === "string"
      ? product.images[0]
      : product?.images?.[0]?.url) || null;
  const canonical = `${siteUrl}/product/${encodeURIComponent(id)}`;

  if (!product) {
    return {
      title: "Product Not Available",
      robots: { index: false, follow: false },
      alternates: { canonical },
    };
  }

  return {
    title: name,
    description,
    alternates: { canonical },
    openGraph: {
      title: name,
      description,
      url: canonical,
      type: "website",
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ProductLayout({ children, params }) {
  const { id } = await params;
  const canonical = `${siteUrl}/product/${encodeURIComponent(id)}`;
  const product = await getProduct(id);
  const name =
    product?.parent?.product_title || product?.product_title || product?.title;
  if (!product || !name) return children;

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
    typeof backendCurrency === "string" && backendCurrency.trim()
      ? backendCurrency.trim()
      : typeof configuredCurrency === "string" && configuredCurrency
        ? configuredCurrency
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

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    ...(images.length ? { image: images } : {}),
    ...(sku ? { sku } : {}),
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

  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </>
  );
}
