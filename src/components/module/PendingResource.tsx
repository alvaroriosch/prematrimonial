import type { Resource } from '../../types/models.ts'
import { SourceLink } from './SourceLink.tsx'

type PendingResourceProps = {
  resource: Resource
}

export function PendingResource({ resource }: PendingResourceProps) {
  return (
    <section className="rounded-md border border-border bg-surface px-5 py-5">
      <h3 className="font-serif text-2xl leading-snug font-medium">{resource.title}</h3>
      {resource.pendingReason ? <p className="mt-3 text-base leading-relaxed">{resource.pendingReason}</p> : null}
      <p className="mt-4">
        <SourceLink href={resource.url}>Abrir el enlace</SourceLink>
      </p>
    </section>
  )
}
