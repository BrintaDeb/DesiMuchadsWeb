import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Verified Client Work & Case Studies (30+ Launches)",
    template: "%s | Desi Muchads",
  },
  description:
    "Inspect live Next.js platforms, D2C storefronts, interactive previews, and audited ROAS case studies engineered by Desi Muchads.",
  alternates: {
    canonical: "https://desimuchads.in/work",
  },
  openGraph: {
    title: "Verified Client Work & Case Studies | Desi Muchads",
    description:
      "30+ delivered client engagements spanning Fullstack Web, D2C E-Commerce, Graphic Design, Branding, and Fine Dining.",
    url: "https://desimuchads.in/work",
    images: [{ url: "https://desimuchads.in/og-banner.png", width: 1200, height: 630, alt: "Desi Muchads Client Portfolio" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Verified Client Work & Case Studies | Desi Muchads",
    description: "Inspect 30+ curated client works, live production platforms, and audited case studies.",
    images: ["https://desimuchads.in/og-banner.png"],
  },
};

export default function WorkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
