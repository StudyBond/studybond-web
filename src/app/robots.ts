import type { MetadataRoute } from "next";

import { PRIVATE_PATHS } from "@/lib/seo/public-pages";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://studybond.app";

/* AI crawlers and the AI assistants that fetch a page when a student asks
   about it. They're welcome on every public page. A crawler that finds its
   own name here reads only that group and ignores "*", so the group repeats
   the same private paths. Their guide to the site is /llms.txt. */
const AI_AGENTS = [
  // OpenAI: training, ChatGPT search, and ChatGPT opening a link for a user
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic (Claude)
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google Gemini, Apple Intelligence, Common Crawl
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

/* /api is private, except the pictures that link previews and image search
   show for a public page. */
const PUBLIC_PATHS = ["/", "/api/og"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: PUBLIC_PATHS, disallow: PRIVATE_PATHS },
      { userAgent: AI_AGENTS, allow: PUBLIC_PATHS, disallow: PRIVATE_PATHS },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
