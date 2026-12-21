import type { Route } from "next";
import Link from "next/link";

import {
  optionLetter,
  videoClock,
  videoStill,
  videoThumbnail,
  type VideoLesson,
  type VideoQuestion,
} from "@/lib/seo/video-lessons";

/* Pieces the feature and video pages share. */

/** A question the way the paper prints it. The answer is left to the page. */
export function PrintedQuestion({ item, children }: { item: VideoQuestion; children?: React.ReactNode }) {
  return (
    <div className="vx-q">
      <p className="src">{item.source}</p>
      <p className="words">{item.question}</p>
      <ol>
        {item.options.map((option, i) => (
          <li key={option}>
            <b>{optionLetter(i)}</b>
            <span>{option}</span>
          </li>
        ))}
      </ol>
      {children}
    </div>
  );
}

export function VideoList({ videos }: { videos: readonly VideoLesson[] }) {
  return (
    <div className="vx-list">
      {videos.map((video) => (
        <Link key={video.slug} className="vx-item" href={`/videos/${video.slug}` as Route}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small YouTube still, not worth the image optimiser */}
          <img src={videoStill(video)} alt="" width={64} height={114} loading="lazy" decoding="async" />
          <span>
            <b>{video.heading}</b>
            <small>
              {video.source} · {videoClock(video.seconds)}
            </small>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Tall posters: the picture does the talking. Scrolls sideways on a phone, a grid on a laptop. */
export function VideoPoster({ video }: { video: VideoLesson }) {
  return (
    <Link className="po" href={`/videos/${video.slug}` as Route}>
      {/* eslint-disable-next-line @next/next/no-img-element -- YouTube already serves it at this size */}
      <img src={videoThumbnail(video)} alt="" width={720} height={1280} loading="lazy" decoding="async" />
      <span>
        {video.heading}
        <small>
          {video.source} · {videoClock(video.seconds)}
        </small>
      </span>
    </Link>
  );
}

export function VideoPosters({ videos }: { videos: readonly VideoLesson[] }) {
  return (
    <div className="pv">
      {videos.map((video) => (
        <VideoPoster key={video.slug} video={video} />
      ))}
    </div>
  );
}
