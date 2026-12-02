import { parseAnswersBundle } from '../lib/importBundle.ts'
import type { AnswersBundle } from '../types/models.ts'
import { db, type MediaRow } from './database.ts'

const LOCAL_DRAFT_ID = 'local'

let writeTail: Promise<void> = Promise.resolve()
let draftGeneration = 0

function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = writeTail.then(task, task)
  writeTail = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

export async function loadDraft(): Promise<{ bundle: AnswersBundle; savedAt: string } | null> {
  const row = await db.draft.get(LOCAL_DRAFT_ID)
  if (!row || typeof row.savedAt !== 'string') return null
  const bundle = parseAnswersBundle(row.bundle)
  if (!bundle) return null
  return { bundle, savedAt: row.savedAt }
}

export function saveDraft(bundle: AnswersBundle): Promise<string> {
  const generation = ++draftGeneration
  return exclusive(async () => {
    if (generation !== draftGeneration) return new Date().toISOString()
    const savedAt = new Date().toISOString()
    await db.draft.put({ id: LOCAL_DRAFT_ID, bundle, savedAt })
    return savedAt
  })
}

export function saveDraftImmediately(bundle: AnswersBundle): Promise<string> {
  draftGeneration += 1
  const savedAt = new Date().toISOString()
  const write = db.draft.put({ id: LOCAL_DRAFT_ID, bundle, savedAt }).then(() => savedAt)
  writeTail = writeTail.then(
    () => write.then(() => undefined),
    () => write.then(() => undefined),
  )
  return write
}

export function replaceNotebook(bundle: AnswersBundle, media: MediaRow[]): Promise<string> {
  draftGeneration += 1
  return exclusive(async () => {
    const savedAt = new Date().toISOString()
    await db.transaction('rw', db.draft, db.media, async () => {
      await db.media.clear()
      if (media.length > 0) await db.media.bulkPut(media)
      await db.draft.put({ id: LOCAL_DRAFT_ID, bundle, savedAt })
    })
    return savedAt
  })
}

export async function putMedia(row: MediaRow): Promise<void> {
  await db.media.put(row)
}

export async function getMedia(path: string): Promise<MediaRow | undefined> {
  return db.media.get(path)
}

export async function deleteMedia(path: string): Promise<void> {
  await db.media.delete(path)
}

export async function listMedia(): Promise<MediaRow[]> {
  return db.media.toArray()
}
