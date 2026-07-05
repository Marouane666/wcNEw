import { SITE } from "@/lib/tournament";

export default function sitemap() {
  return [
    { url: `${SITE.url}/`, changeFrequency: "hourly", priority: 1 },
  ];
}
