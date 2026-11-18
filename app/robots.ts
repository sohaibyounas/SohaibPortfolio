import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/llms.txt", "/api/agent/profile"],
      disallow: ["/api/chat", "/api/contact"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
