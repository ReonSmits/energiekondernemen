import type { MetadataRoute } from "next";
import { isDemo } from "@/lib/demo";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (isDemo()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/portal", "/coach", "/mijn-profiel", "/feedback", "/api"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
