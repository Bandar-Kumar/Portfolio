import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about/", "/brief/", ...projects.map((p) => `/work/${p.slug}/`)].map((p) => ({ url: site.url + p }));
}
