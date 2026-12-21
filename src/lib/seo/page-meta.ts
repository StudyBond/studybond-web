import type { Metadata } from "next";

/** The same title, description, address and preview picture everywhere a
 *  search engine, an AI tool or WhatsApp looks for them. */
export function publicPageMeta(input: {
  appUrl: string;
  path: string;
  title: string;
  description: string;
  ogTitle: string;
  ogText: string;
}): Metadata {
  const { appUrl, path, title, description, ogTitle, ogText } = input;
  const url = `${appUrl}${path}`;
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent(ogTitle)}&desc=${encodeURIComponent(ogText)}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images: [{ url: ogUrl, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [ogUrl] },
  };
}
