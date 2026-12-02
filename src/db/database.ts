import Dexie, { type Table } from 'dexie'
import type { AnswersBundle } from '../types/models.ts'

export type DraftRow = {
  id: string
  bundle: AnswersBundle
  savedAt: string
}

export type MediaRow = {
  path: string
  blob: Blob
  name: string
  mime: string
  size: number
}

export const db = new Dexie('itinerario-prematrimonial') as Dexie & {
  draft: Table<DraftRow, string>
  media: Table<MediaRow, string>
}

db.version(1).stores({
  draft: 'id',
  media: 'path',
})
