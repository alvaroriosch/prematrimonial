import type { Video } from '../../types/models.ts'
import { SourceLink } from './SourceLink.tsx'

type VideoFrameProps = {
  video: Video
  embed: boolean
}

export function VideoFrame({ video, embed }: VideoFrameProps) {
  return (
    <figure className="flex flex-col gap-3">
      {embed ? (
        <div className="aspect-video overflow-hidden rounded-md border border-border bg-ivory-deep print:hidden">
          <iframe
            className="h-full w-full"
            src={video.embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : null}
      <figcaption className="flex flex-col gap-1 text-base">
        <p>{video.title}</p>
        <SourceLink href={video.url}>Ver en YouTube</SourceLink>
      </figcaption>
    </figure>
  )
}
