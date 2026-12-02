import type { Moment } from '../../types/models.ts'
import type { MomentContent } from '../../lib/momentContent.ts'
import { ParchmentCard } from '../visual/ParchmentCard.tsx'
import { ActivityField } from './ActivityField.tsx'
import { LyricReference } from './LyricReference.tsx'
import { PendingResource } from './PendingResource.tsx'
import { PrayerBlock } from './PrayerBlock.tsx'
import { Questionnaire } from './Questionnaire.tsx'
import { ReadingBlock } from './ReadingBlock.tsx'
import { VideoFrame } from './VideoFrame.tsx'

type MomentViewProps = {
  moduleNumber: number
  moment: Moment
  content: MomentContent
  embedVideos: boolean
}

export function MomentView({ moduleNumber, moment, content, embedVideos }: MomentViewProps) {
  return (
    <section id={`momento-${moment.id}`} className="flex scroll-mt-6 flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h2 className="font-serif text-3xl leading-tight font-medium">{moment.name}</h2>
        {moment.durationMinutes != null ? (
          <p className="text-base text-text-muted">{moment.durationMinutes} min</p>
        ) : null}
      </header>
      <p className="whitespace-pre-wrap text-base leading-relaxed">{moment.instructions}</p>
      {moment.guidingQuestion ? (
        <p className="font-serif text-2xl leading-relaxed">{moment.guidingQuestion}</p>
      ) : null}
      {moment.pendingNote ? <p className="text-base leading-relaxed text-text-muted">{moment.pendingNote}</p> : null}
      {content.videos.map((video) => (
        <VideoFrame key={video.youtubeId} video={video} embed={embedVideos} />
      ))}
      {content.prayer ? (
        <PrayerBlock
          blockId={`oracion:${content.prayer.id}`}
          title={content.prayer.title}
          text={content.prayer.text}
          sourceUrl={content.prayer.sourceUrl}
        />
      ) : null}
      {content.resourcePrayers.map((resource) => (
        <PrayerBlock
          key={resource.url}
          blockId={`oracion:${resource.url}`}
          title={resource.title}
          text={resource.text ?? ''}
          sourceUrl={resource.url}
        />
      ))}
      {content.lyrics.map((resource) => (
        <LyricReference key={resource.url} resource={resource} />
      ))}
      {content.frame ? (
        <ParchmentCard>
          <div className="whitespace-pre-wrap text-base leading-relaxed">{content.frame}</div>
        </ParchmentCard>
      ) : null}
      {content.readings.map((resource) => (
        <ReadingBlock key={resource.url} resource={resource} />
      ))}
      {content.pending.map((resource) => (
        <PendingResource key={resource.url} resource={resource} />
      ))}
      {content.questionnaires.map((questionnaire) => (
        <Questionnaire key={questionnaire.id} moduleNumber={moduleNumber} questionnaire={questionnaire} />
      ))}
      {moment.activities.map((activity) => (
        <ActivityField key={activity.id} moduleNumber={moduleNumber} activity={activity} />
      ))}
      {moment.affirmation ? (
        <p className="font-serif text-2xl leading-relaxed italic">{moment.affirmation}</p>
      ) : null}
    </section>
  )
}
