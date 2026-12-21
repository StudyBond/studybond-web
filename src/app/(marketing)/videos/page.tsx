import type { Metadata, Route } from "next";
import Link from "next/link";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { Close, Crumbs, Faq, SectionHead } from "@/features/exam-pages/parts";
import { VideoPoster, VideoPosters } from "@/features/feature-pages/parts";
import { getPublicAppUrl } from "@/lib/env/server";
import { JAMB_SUBJECTS } from "@/lib/seo/jamb-content";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/json-ld";
import { VIDEO_LESSONS, YOUTUBE_CHANNEL, videosForSubject } from "@/lib/seo/video-lessons";

const TITLE = "JAMB Video Lessons: Past Questions Explained With Stories";
const DESCRIPTION =
  "Free short videos that solve real JAMB past questions in Physics, Chemistry, Biology, Maths and English. Each one has the question, the full working, the traps and the words to read.";

export function generateMetadata(): Metadata {
  const appUrl = getPublicAppUrl();
  const url = `${appUrl}/videos`;
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent("JAMB video lessons")}&desc=${encodeURIComponent("Real past questions, explained with a story. Free to watch.")}`;
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: url },
    openGraph: { title: TITLE, description: DESCRIPTION, url, type: "website", images: [{ url: ogUrl, width: 1200, height: 630, alt: TITLE }] },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [ogUrl] },
  };
}

const FAQ = [
  {
    question: "Are the videos free?",
    answer: "Yes. You can watch every one here or on our YouTube channel, with no account.",
  },
  {
    question: "Are these real JAMB questions?",
    answer: "Yes. Each video solves a question from a past UTME paper, and its page says which one.",
  },
  {
    question: "How do the videos work inside StudyBond?",
    answer:
      "When you review a paper and a question has a video, the video sits right under the written explanation and plays the part that solves that question. Free students see it too.",
  },
  {
    question: "Is there a video for every question?",
    answer: "No. Every question has a written explanation, and we keep adding videos. A new one comes out nearly every day as we count down to the 2027 UTME.",
  },
];

export default function VideosPage() {
  const appUrl = getPublicAppUrl();
  const subjects = JAMB_SUBJECTS.map((subject) => ({ subject, videos: videosForSubject(subject.slug) })).filter(
    (group) => group.videos.length > 0,
  );
  const newest = VIDEO_LESSONS.slice(-3).reverse();

  return (
    <>
      <JsonLdScript data={faqJsonLd(FAQ)} />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Video lessons", url: `${appUrl}/videos` },
        ])}
      />
      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { label: "Video lessons" }]} />
        <header className="op">
          <div>
            <h1>
              JAMB questions, <em>told as stories</em>
            </h1>
            <p className="op-lede">
              Each video takes <b>one real JAMB past question</b> and explains it with something you already know: a
              generator at night, a second-hand car, a plate of rice with the meat missing. They are all under three
              minutes, and free.
            </p>
            <div className="xp-cta">
              <Link className="btn btn-p" href={`/videos/${newest[0].slug}` as Route}>
                Watch the newest
              </Link>
              <a className="btn btn-s" href={YOUTUBE_CHANNEL} target="_blank" rel="noopener">
                Follow on YouTube
              </a>
            </div>
          </div>
          <div className="fan">
            {[newest[1], newest[0], newest[2]].map((video) => (
              <VideoPoster key={video.slug} video={video} />
            ))}
          </div>
        </header>
      </div>

      <section className="sec">
        <div className="wrap">
          {subjects.map(({ subject, videos }) => (
            <div key={subject.slug} className="vs" style={{ ["--c" as string]: subject.color }}>
              <h3 id={subject.slug}>{subject.fullName}</h3>
              <VideoPosters videos={videos} />
            </div>
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="Questions about the videos" />
          <Faq items={FAQ} />
        </div>
      </section>

      <Close
        title="Watch one, then"
        accent="try the real paper."
        text="Your first full JAMB paper is free, with up to 3 tries. Every answer explained."
        href="/signup?board=JAMB"
        cta="Start free"
      />
    </>
  );
}
