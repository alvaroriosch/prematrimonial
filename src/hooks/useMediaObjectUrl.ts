import { useEffect, useState } from 'react'
import { getMedia } from '../db/repo.ts'

type LoadedMedia = {
  path: string
  url: string | null
  missing: boolean
}

export function useMediaObjectUrl(path: string, enabled: boolean) {
  const [loaded, setLoaded] = useState<LoadedMedia | null>(null)

  useEffect(() => {
    if (!enabled) return
    let active = true
    let objectUrl: string | null = null
    getMedia(path)
      .then((row) => {
        if (!active) return
        if (!row) {
          setLoaded({ path, url: null, missing: true })
          return
        }
        objectUrl = URL.createObjectURL(row.blob)
        setLoaded({ path, url: objectUrl, missing: false })
      })
      .catch(() => {
        if (active) setLoaded({ path, url: null, missing: true })
      })
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [path, enabled])

  if (!enabled || loaded?.path !== path) return { url: null, missing: false }
  return { url: loaded.url, missing: loaded.missing }
}
