import type { Metadata, Viewport } from "next";
import { Libre_Franklin, Marcellus } from "next/font/google";
import Nav from "@/components/Nav";
import Universe from "@/components/Universe";
import { site } from "@/content/site";
import "./globals.css";

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--display" });
const body = Libre_Franklin({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, images: ["/social.jpg"] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#050507", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: site.name, jobTitle: site.role,
    email: site.email, url: site.url, sameAs: [site.github, site.linkedin].filter(Boolean),
    alumniOf: "Netaji Subhas University of Technology",
  };
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Universe />
        <Nav />
        <main id="main">{children}</main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
