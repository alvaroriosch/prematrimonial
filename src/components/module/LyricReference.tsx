import type { Resource } from '../../types/models.ts'
import { SourceLink } from './SourceLink.tsx'

type LyricReferenceProps = {
  resource: Resource
}

export function LyricReference({ resource }: LyricReferenceProps) {
  return (
    <section className="rounded-md border border-border bg-surface px-5 py-5">
      <h3 className="font-serif text-2xl leading-snug font-medium">{resource.title}</h3>
      {resource.note ? <p className="mt-3 text-base leading-relaxed">{resource.note}</p> : null}
      <p className="mt-4">
        <SourceLink href={resource.url} />
      </p>
    </section>
  )
}
