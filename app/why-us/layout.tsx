import type { Metadata } from "next";

// The Why Us page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Why Fine Motors · Family-Owned Used Car Dealer in Lebanon County",
  description:
    "Family-owned for 15+ years, every car personally inspected by the owner, a 90-day warranty, no hidden fees and a 5.0 Google rating. See why buyers drive from Lebanon, Lancaster and Harrisburg to Newmanstown.",
  alternates: { canonical: "/why-us" },
  openGraph: {
    title: "Why Buy From Fine Motors LLC",
    description:
      "Family-owned for 15+ years, every car personally inspected, 90-day warranty, no hidden fees and a 5.0 Google rating.",
    url: "/why-us",
  },
};

export default function WhyUsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
