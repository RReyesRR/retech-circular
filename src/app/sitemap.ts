import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/catalogo", "/registro", "/login", "/politica-datos", "/terminos", "/cookies"];
  return routes.map((route) => ({
    url: `${SITE.url}${route}`,
    changeFrequency: route === "/catalogo" ? "daily" : "monthly",
    priority: route === "" ? 1 : route === "/catalogo" ? 0.9 : 0.5,
  }));
}
