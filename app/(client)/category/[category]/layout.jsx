const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
const backendOrigin = configuredBackendUrl
  ? configuredBackendUrl.replace(/\/api\/?$/, "").replace(/\/$/, "")
  : null;
const siteUrl = "https://www.fortuneae.com";

async function getCategory(category) {
  if (!backendOrigin) return null;
  try {
    const response = await fetch(
      `${backendOrigin}/api/auto-categories/${encodeURIComponent(category)}?filter=product-list`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) },
    );
    if (!response.ok) return null;
    const data = await response.json();
    return data.category || null;
  } catch {
    return null;
  }
}

function categoryName(category, slug) {
  return (
    category?.title ||
    category?.category_title ||
    category?.name ||
    String(slug).replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const data = await getCategory(category);
  const canonical = `${siteUrl}/category/${encodeURIComponent(category)}`;
  if (!data) {
    return {
      title: "Category Not Available",
      robots: { index: false, follow: false },
      alternates: { canonical },
    };
  }
  const name = categoryName(data, category);
  const description =
    data?.meta_description ||
    data?.seo_description ||
    data?.description ||
    `Browse ${name} building materials and supplies from Fortune Building Materials.`;
  return {
    title: `${name} Building Materials`,
    description: String(description).replace(/<[^>]*>/g, " ").slice(0, 160),
    alternates: { canonical },
    openGraph: {
      title: `${name} | Fortune Building Materials`,
      description: String(description).replace(/<[^>]*>/g, " ").slice(0, 160),
      url: canonical,
      type: "website",
    },
  };
}

export default async function CategoryLayout({ children, params }) {
  const { category } = await params;
  const data = await getCategory(category);
  if (!data) return children;
  const name = categoryName(data, category);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: `${siteUrl}/category/${encodeURIComponent(category)}`,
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
