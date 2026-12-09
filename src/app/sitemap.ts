import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.domain.replace(/\/$/, "");
  const now = new Date();

  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    {
      path: "/vision-mission",
      priority: 0.8,
      changeFrequency: "monthly" as const,
    },
    { path: "/programs", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/ssp", priority: 0.9, changeFrequency: "weekly" as const },
    {
      path: "/for-students",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/for-colleges",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    {
      path: "/for-employers",
      priority: 0.9,
      changeFrequency: "weekly" as const,
    },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    {
      path: "/privacy-policy",
      priority: 0.3,
      changeFrequency: "yearly" as const,
    },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
