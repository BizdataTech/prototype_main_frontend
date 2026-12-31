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

function isPublicRecord(record) {
  return (
    record?.isDeleted !== true &&
    record?.status !== "Inactive" &&
    record?.published !== false
  );
}

function lastModified(record) {
  const value =
    record?.updatedAt ||
    record?.updated_at ||
    record?.lastModified ||
    record?.modifiedAt ||
    record?.createdAt ||
    record?.created_at;
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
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
  const seen = new Set(urls.map((entry) => entry.url));

  for (const category of categoryData?.categories || []) {
    if (!isPublicRecord(category)) continue;
    const slug = category.slug || category.category_slug || category._id;
    if (slug) {
      const url = `${siteUrl}/category/${encodeURIComponent(slug)}`;
      if (seen.has(url)) continue;
      seen.add(url);
      urls.push({
        url,
        changeFrequency: "weekly",
        priority: 0.7,
        ...(lastModified(category)
          ? { lastModified: lastModified(category) }
          : {}),
      });
    }
  }

  for (const product of productData?.products || []) {
    if (!isPublicRecord(product)) continue;
    if (product?._id) {
      const url = `${siteUrl}/product/${encodeURIComponent(product._id)}`;
      if (seen.has(url)) continue;
      seen.add(url);
      urls.push({
        url,
        changeFrequency: "weekly",
        priority: 0.6,
        ...(lastModified(product)
          ? { lastModified: lastModified(product) }
          : {}),
      });
    }
  }

  return urls;
}
