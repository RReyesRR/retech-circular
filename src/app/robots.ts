import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/checkout", "/confirmacion/"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
