import { useState } from 'react'
import { useMediaObjectUrl } from '../../hooks/useMediaObjectUrl.ts'
import { isLinkOnly } from '../../lib/mediaFiles.ts'
import type { MediaRef } from '../../types/models.ts'
import { SourceLink } from './SourceLink.tsx'

type MediaPreviewProps = {
  item: MediaRef
}

export function MediaPreview({ item }: MediaPreviewProps) {
  if (isLinkOnly(item) && item.externalUrl) {
    return <SourceLink href={item.externalUrl}>{item.externalUrl}</SourceLink>
  }
  return <StoredPreview item={item} />
}

function StoredPreview({ item }: MediaPreviewProps) {
  const { url, missing } = useMediaObjectUrl(item.path, true)
  const [failed, setFailed] = useState(false)

  if (missing || failed) {
    return (
      <p className="text-base leading-relaxed text-text-muted">
        El archivo no se puede mostrar aquí. Conservamos el nombre: {item.name}
      </p>
    )
  }

  if (!url) {
    return <p className="text-base text-text-muted">Abriendo el archivo…</p>
  }

  if (item.mime.startsWith('video/')) {
    return (
      <video
        src={url}
        controls
        preload="metadata"
        aria-label={item.name}
        className="max-h-64 w-full rounded-sm bg-ivory-deep"
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <img
      src={url}
      alt={item.name}
      className="max-h-64 max-w-full rounded-sm"
      onError={() => setFailed(true)}
    />
  )
}
