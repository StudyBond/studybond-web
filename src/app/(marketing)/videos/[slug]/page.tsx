import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { Close, Crumbs, SectionHead } from "@/features/exam-pages/parts";
import { PrintedQuestion, VideoList } from "@/features/feature-pages/parts";
import { getPublicAppUrl } from "@/lib/env/server";
import { jambSubject } from "@/lib/seo/jamb-content";
import { breadcrumbJsonLd, videoJsonLd } from "@/lib/seo/json-ld";
import {
  VIDEO_LESSONS,
  YOUTUBE_CHANNEL,
  optionLetter,
  videoClock,
  videoEmbedUrl,
  videoLesson,
  videoThumbnail,
  videoTranscript,
  videosForSubject,
} from "@/lib/seo/video-lessons";

/* One video, one page. Google only gives a video its own search result when
   the page is about that one video and the player is there without a tap, so
   the YouTube frame is in the HTML and nothing sits in front of it. */

type VideoPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return VIDEO_LESSONS.map((video) => ({ slug: video.slug }));
}

export async function generateMetadata({ params }: VideoPageProps): Promise<Metadata> {
  const video = videoLesson((await params).slug);
  if (!video) return {};

  const url = `${getPublicAppUrl()}/videos/${video.slug}`;
  const image = { url: videoThumbnail(video), width: 1280, height: 720, alt: video.heading };

  return {
    title: { absolute: video.title },
    description: video.summary,
    alternates: { canonical: url },
    openGraph: {
      title: video.title,
      description: video.summary,
      url,
      type: "video.other",
      images: [image],
      videos: [{ url: videoEmbedUrl(video), type: "text/html", width: 360, height: 640 }],
    },
    twitter: { card: "summary_large_image", title: video.title, description: video.summary, images: [image.url] },
  };
}

export default async function VideoPage({ params }: VideoPageProps) {
  const video = videoLesson((await params).slug);
  if (!video) notFound();

  const appUrl = getPublicAppUrl();
  const url = `${appUrl}/videos/${video.slug}`;
  const subject = jambSubject(video.subject);
  const subjectName = subject?.name ?? "JAMB";
  const transcript = videoTranscript(video);
  const more = videosForSubject(video.subject).filter((other) => other.slug !== video.slug);

  return (
    <>
      <JsonLdScript
        data={videoJsonLd({
          appUrl,
          url,
          name: video.heading,
          description: video.summary,
          thumbnailUrl: videoThumbnail(video),
          embedUrl: videoEmbedUrl(video),
          uploadDate: video.published,
          seconds: video.seconds,
          transcript: transcript.map((part) => part.text).join(" "),
        })}
      />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", url: appUrl },
          { name: "Video lessons", url: `${appUrl}/videos` },
          { name: video.heading, url },
        ])}
      />

      <div className="wrap">
        <Crumbs trail={[{ href: "/", label: "Home" }, { href: "/videos", label: "Video lessons" }, { label: subjectName }]} />
        <div className="vx-top">
          <div className="vx-frame">
            <iframe
              src={`${videoEmbedUrl(video)}?playsinline=1&rel=0`}
              title={video.heading}
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <header className="vx-head">
            <h1>{video.heading}</h1>
            <p>{video.summary}</p>
            <div className="vx-meta">
              {subject ? (
                <Link href={`/jamb/${subject.slug}` as Route}>
                  <span className="dot" style={{ background: subject.color }} />
                  JAMB {subject.name}
                </Link>
              ) : null}
              <span>{videoClock(video.seconds)}</span>
              <a href={`https://www.youtube.com/shorts/${video.youtubeId}`} target="_blank" rel="noopener">
                Watch on YouTube
              </a>
            </div>
          </header>
          <PrintedQuestion item={video}>{video.also ? <p className="xp-note">{video.also}</p> : null}</PrintedQuestion>
        </div>
      </div>

      <section className="sec">
        <div className="wrap vx-solve">
          <div>
            <h2>The answer, step by step</h2>
            <ol className="vx-work">
              {video.working.map((line) => (
                <li key={line}>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
            <p className="vx-key">
              The answer is{" "}
              <b>
                {optionLetter(video.key)}. {video.options[video.key]}
              </b>
            </p>
          </div>
          <div>
            <h2>Where people slip</h2>
            <ul className="vx-slips">
              {video.traps.map((trap) => (
                <li key={trap}>{trap}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {video.next ? (
        <section className="sec">
          <div className="wrap">
            <SectionHead title="Now try this one">The video ends with this question. Answer it before you open the answer.</SectionHead>
            <div style={{ maxWidth: 700 }}>
              <PrintedQuestion item={video.next}>
                <details className="vx-ans">
                  <summary>Show the answer</summary>
                  <p>
                    <b>
                      {optionLetter(video.next.key)}. {video.next.options[video.next.key]}
                    </b>
                  </p>
                </details>
              </PrintedQuestion>
            </div>
          </div>
        </section>
      ) : null}

      {transcript.length > 0 ? (
        <section className="sec">
          <div className="wrap">
            <SectionHead title="What the video says">If you would rather read it.</SectionHead>
            <div className="vx-said">
              {transcript.map((part) => (
                <p key={part.at}>
                  <time dateTime={`PT${part.at}S`}>{videoClock(part.at)}</time>
                  <span>{part.text}</span>
                </p>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="sec">
        <div className="wrap">
          <SectionHead title={`More JAMB ${subjectName} videos`} />
          <VideoList videos={more} />
          <p style={{ marginTop: 20 }} className="xp-chips">
            <Link href={"/videos" as Route}>All video lessons</Link>
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener">
              Our YouTube channel
            </a>
          </p>
        </div>
      </section>

      <Close
        title={`Practise JAMB ${subjectName}`}
        accent="with real past questions."
        text="Your first full JAMB paper is free, with up to 3 tries. Every answer explained."
        href="/signup?board=JAMB"
        cta="Start free"
      />
    </>
  );
}
