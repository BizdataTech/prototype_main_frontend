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
  return response.ok && !data?.category;
}

const getCategory = cache(async (category) => {
  if (!backendOrigin) {
    return {
      status: "error",
      error: new Error("NEXT_PUBLIC_BACKEND_URL is not configured"),
    };
  }
  try {
    const response = await fetch(
      `${backendOrigin}/api/auto-categories/${encodeURIComponent(category)}?filter=product-list`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) },
    );
    let data;
    try {
      data = await response.json();
    } catch (error) {
      return {
        status: "error",
        error: new Error("Category API returned invalid JSON", { cause: error }),
      };
    }
    if (missingResource(response, data, "category")) {
      return { status: "not-found" };
    }
    if (!response.ok) {
      return {
        status: "error",
        error: new Error(
          `Category API returned ${response.status}: ${data?.message || "Unknown error"}`,
        ),
      };
    }
    const categoryData = data?.category;
    if (!categoryData) {
      return {
        status: "error",
        error: new Error("Category API returned an unexpected response"),
      };
    }
    return { status: "ok", category: categoryData };
  } catch (error) {
    return {
      status: "error",
      error:
        error instanceof Error
          ? error
          : new Error("Category API request failed"),
    };
  }
});

function categoryName(category, slug) {
  return (
    category?.title ||
    category?.category_title ||
    category?.name ||
    String(slug).replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}
function plainText(value) {
  if (!value) return "";
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export async function generateMetadata({ params }) {
  const { category } = await params;
  const result = await getCategory(category);
  if (result.status === "error") {
    return {
      title: "Service Unavailable",
      robots: { index: false, follow: false },
      alternates: {
        canonical: `${siteUrl}/category/${encodeURIComponent(category)}`,
      },
    };
  }
  if (result.status === "not-found") {
    return {
      title: "Category Not Available",
      robots: { index: false, follow: false },
      alternates: {
        canonical: `${siteUrl}/category/${encodeURIComponent(category)}`,
      },
    };
  }
  const data = result.category;
  const canonicalSlug = data?.slug || data?.category_slug || category;
  const canonical = `${siteUrl}/category/${encodeURIComponent(canonicalSlug)}`;
  const name = categoryName(data, category);
  const description =
    data?.meta_description ||
    data?.seo_description ||
    data?.description ||
    `Browse ${name} building materials and supplies from Fortune Building Materials.`;
  return {
    title: `${name} Building Materials`,
    description: plainText(description).slice(0, 160),
    alternates: { canonical },
    openGraph: {
      title: `${name} | Fortune Building Materials`,
      description: plainText(description).slice(0, 160),
      url: canonical,
      type: "website",
    },
  };
}

export default async function CategoryLayout({ children, params }) {
  const { category } = await params;
  const result = await getCategory(category);
  if (result.status === "not-found") notFound();
  if (result.status === "error") {
    throw result.error;
  }
  const data = result.category;
  const name = categoryName(data, category);
  const canonicalSlug = data.slug || data.category_slug || category;
  const canonical = `${siteUrl}/category/${encodeURIComponent(canonicalSlug)}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: canonical,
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
