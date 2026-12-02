import type { Block, ItineraryModule } from '../../types/models.ts'
import { blockSurface } from '../../lib/blockTone.ts'
import { IconDove } from '../visual/IconDove.tsx'
import { OrnamentDivider } from '../visual/OrnamentDivider.tsx'
import { ParchmentCard } from '../visual/ParchmentCard.tsx'
import { SourceLink } from './SourceLink.tsx'

type ModuleHeaderProps = {
  module: ItineraryModule
  block: Block | undefined
}

export function ModuleHeader({ module, block }: ModuleHeaderProps) {
  return (
    <header className="flex flex-col items-center gap-5 text-center">
      <IconDove className="h-11 w-20 text-marian-ink" />
      {block ? (
        <p className={`rounded-full border border-border px-3 py-1 text-base ${blockSurface[block.colorToken]}`}>
          {block.name}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl leading-tight font-medium text-balance">
          {module.number}. {module.title}
        </h1>
        <p className="text-base text-text-muted">{module.durationMinutes} min</p>
      </div>
      <OrnamentDivider className="w-36 sm:w-52" />
      <ParchmentCard className="w-full text-left">
        <p className="font-serif text-2xl leading-relaxed">{module.intention}</p>
      </ParchmentCard>
      {block ? <p className="max-w-2xl text-base leading-relaxed">{block.purpose}</p> : null}
      <SourceLink href={module.sourceUrl}>Página del encuentro</SourceLink>
    </header>
  )
}
