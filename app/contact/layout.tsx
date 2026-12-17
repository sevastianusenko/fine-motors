import type { Metadata } from "next";

// The contact page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Contact Us · Visit Our Lot in Newmanstown, PA",
  description:
    "Fine Motors LLC, 3910 Stiegel Pike, Newmanstown, PA 17073. Open Mon–Fri 9–5 and Sat 9–3. Call (717) 644-5444 or just stop by, no appointment needed.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Fine Motors LLC · Newmanstown, PA",
    description:
      "3910 Stiegel Pike, Newmanstown, PA 17073. Open Mon–Fri 9–5 and Sat 9–3. Call (717) 644-5444 or stop by, no appointment needed.",
    url: "/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
