import HomePageClient from "./HomePageClient";

export const metadata = {
  title: {
    absolute: "Fortune Building Materials | UAE Construction & Building Supplies",
  },
  description:
    "Shop Fortune Building Materials for construction materials, hardware, tools, panels and building supplies in the UAE.",
  keywords: [
    "Fortune Building Materials",
    "building materials UAE",
    "construction supplies",
    "hardware",
    "tools",
  ],
  alternates: { canonical: "https://www.fortuneae.com" },
  openGraph: {
    title: "Fortune Building Materials",
    description:
      "Construction materials, hardware, tools, panels and building supplies for the UAE.",
    url: "https://www.fortuneae.com",
    siteName: "Fortune Building Materials",
    type: "website",
  },
};

export default function HomePage() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Fortune Building Materials",
    url: "https://www.fortuneae.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ajman",
      addressCountry: "AE",
    },
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Fortune Building Materials",
    url: "https://www.fortuneae.com",
  };
  return (
    <>
      <HomePageClient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  );
}
