const siteUrl = "https://www.fortuneae.com";
const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
const backendOrigin = configuredBackendUrl
  ? configuredBackendUrl.replace(/\/api\/?$/, "").replace(/\/$/, "")
  : null;

async function readJson(url) {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export default async function sitemap() {
  const urls = [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/products`, changeFrequency: "daily", priority: 0.8 },
  ];

  if (!backendOrigin) return urls;

  const [productData, categoryData] = await Promise.all([
    readJson(`${backendOrigin}/api/products?filter=product-list`),
    readJson(`${backendOrigin}/api/auto-categories?filter=all`),
  ]);

  for (const category of categoryData?.categories || []) {
    const slug = category.slug || category.category_slug || category._id;
    if (slug) {
      urls.push({
        url: `${siteUrl}/category/${encodeURIComponent(slug)}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  for (const product of productData?.products || []) {
    if (product?._id) {
      urls.push({
        url: `${siteUrl}/product/${encodeURIComponent(product._id)}`,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  }

  return urls;
}
