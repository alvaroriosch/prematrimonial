import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { adoptImported, mergeNotebooks, notebooksDiffer } from '../db/merge.ts'
import { listMedia, loadDraft, replaceNotebook, saveDraft, saveDraftImmediately } from '../db/repo.ts'
import type { MediaRow } from '../db/database.ts'
import { createNotebookFile, saveBlob } from '../lib/exportBundle.ts'
import { readNotebookFile, type NotebookFile } from '../lib/importBundle.ts'
import { storedMediaPaths } from '../lib/mediaFiles.ts'
import { withCompletedProgress } from '../lib/progress.ts'
import { answerHasText, migrateBundleRichText } from '../lib/richText.ts'
import type {
  ActivityWho,
  AnswersBundle,
  CoupleProfile,
  FieldAnswer,
  MediaRef,
  QuestionnaireAnswer,
} from '../types/models.ts'
import type { QuestionnaireEntry } from './notebookContext.ts'
import { NotebookContext } from './notebookContext.ts'
import type { DownloadOutcome, ImportChoice, ImportOutcome } from './notebookTypes.ts'

const AUTOSAVE_DELAY_MS = 600

const emptyBundle: AnswersBundle = {
  schemaVersion: 1,
  exportedAt: null,
  basedOnExportedAt: null,
  couple: { personA: '', personB: '' },
  progress: [],
  answers: [],
  questionnaires: [],
}

function sameQuestionnaire(
  item: QuestionnaireAnswer,
  moduleNumber: number,
  questionnaireId: string,
  respondent: ActivityWho,
  itemKey: string,
) {
  return (
    item.moduleNumber === moduleNumber &&
    item.questionnaireId === questionnaireId &&
    item.respondent === respondent &&
    item.itemKey === itemKey
  )
}

function importNote(file: NotebookFile) {
  const expected = storedMediaPaths(file.bundle.answers)
  if (file.source === 'json' && expected.length > 0) {
    return 'Se leyeron las respuestas. Este JSON no trae las fotos ni los videos; impórtalos con el ZIP.'
  }
  if (file.source === 'zip') {
    const found = new Set(file.media.map((item) => item.path))
    const missing = expected.filter((path) => !found.has(path)).length
    if (missing === 1) return 'Se leyó el cuaderno. Falta 1 archivo dentro del ZIP.'
    if (missing > 1) return `Se leyó el cuaderno. Faltan ${missing} archivos dentro del ZIP.`
  }
  return null
}

async function mediaFor(bundle: AnswersBundle, file: NotebookFile, importedPaths: Set<string> | null) {
  const keep = new Set(storedMediaPaths(bundle.answers))
  const localRows = await listMedia()
  const localMap = new Map(localRows.map((row) => [row.path, row]))
  const importedMap = new Map(file.media.map((row) => [row.path, row]))
  const rows: MediaRow[] = []
  for (const path of keep) {
    const preferImported = importedPaths ? importedPaths.has(path) : file.source === 'zip'
    const row =
      (preferImported ? importedMap.get(path) : localMap.get(path)) ??
      importedMap.get(path) ??
      localMap.get(path)
    if (row) rows.push(row)
  }
  return rows
}

function hasLocalContent(bundle: AnswersBundle) {
  return (
    bundle.couple.personA.trim() !== '' ||
    bundle.couple.personB.trim() !== '' ||
    bundle.answers.some((item) => answerHasText(item.value) || item.media.length > 0) ||
    bundle.questionnaires.some((item) => answerHasText(item.value)) ||
    bundle.progress.some((item) => item.completed)
  )
}

export function NotebookProvider({ children }: { children: ReactNode }) {
  const [bundle, setBundle] = useState<AnswersBundle>(emptyBundle)
  const [ready, setReady] = useState(false)
  const [canSave, setCanSave] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [persistError, setPersistError] = useState<string | null>(null)
  const [importPending, setImportPending] = useState(false)
  const [resolvedNote, setResolvedNote] = useState<string | null>(null)
  const bundleRef = useRef(bundle)
  const pendingRef = useRef<NotebookFile | null>(null)
  const loadedKey = useRef('')
  const saveTicket = useRef(0)
  const saveTimer = useRef(0)

  useEffect(() => {
    bundleRef.current = bundle
  }, [bundle])

  const persistSnapshot = useCallback((snapshot: AnswersBundle) => {
    const key = JSON.stringify(snapshot)
    if (key === loadedKey.current) return
    const ticket = ++saveTicket.current
    void saveDraft(snapshot)
      .then((stamp) => {
        if (ticket !== saveTicket.current) return
        loadedKey.current = key
        setSavedAt(stamp)
        setPersistError(null)
      })
      .catch(() => {
        if (ticket !== saveTicket.current) return
        setPersistError('No se pudo guardar en este equipo.')
      })
  }, [])

  useEffect(() => {
    let cancelled = false
    loadDraft()
      .then((draft) => {
        if (cancelled) return
        const next = draft ? withCompletedProgress(migrateBundleRichText(draft.bundle)) : emptyBundle
        const nextKey = JSON.stringify(next)
        const storedKey = draft ? JSON.stringify(draft.bundle) : nextKey
        loadedKey.current = storedKey === nextKey ? nextKey : storedKey
        bundleRef.current = next
        setBundle(next)
        setSavedAt(draft?.savedAt ?? null)
        setCanSave(true)
        setReady(true)
      })
      .catch(() => {
        if (cancelled) return
        setPersistError('No se pudo abrir el cuaderno guardado en este equipo.')
        setCanSave(false)
        setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!ready || !canSave) return
    const snapshot = bundle
    if (JSON.stringify(snapshot) === loadedKey.current) return
    saveTimer.current = window.setTimeout(() => persistSnapshot(snapshot), AUTOSAVE_DELAY_MS)
    return () => window.clearTimeout(saveTimer.current)
  }, [bundle, ready, canSave, persistSnapshot])

  useEffect(() => {
    if (!ready || !canSave) return
    function flush() {
      window.clearTimeout(saveTimer.current)
      const snapshot = bundleRef.current
      const key = JSON.stringify(snapshot)
      if (key === loadedKey.current) return
      const ticket = ++saveTicket.current
      void saveDraftImmediately(snapshot)
        .then((stamp) => {
          if (ticket !== saveTicket.current) return
          loadedKey.current = key
          setSavedAt(stamp)
          setPersistError(null)
        })
        .catch(() => {
          if (ticket !== saveTicket.current) return
          setPersistError('No se pudo guardar en este equipo.')
        })
    }
    function onVisibility() {
      if (document.visibilityState === 'hidden') flush()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', flush)
    }
  }, [ready, canSave])

  const setCouple = useCallback((couple: CoupleProfile) => {
    setBundle((current) => ({ ...current, couple }))
  }, [])

  const setAnswer = useCallback((moduleNumber: number, fieldId: string, value: string) => {
    setBundle((current) => {
      const previous = current.answers.find(
        (item) => item.fieldId === fieldId && item.moduleNumber === moduleNumber,
      )
      const next: FieldAnswer = {
        fieldId,
        moduleNumber,
        value,
        media: previous?.media ?? [],
        updatedAt: new Date().toISOString(),
      }
      const answers = previous
        ? current.answers.map((item) =>
            item.fieldId === fieldId && item.moduleNumber === moduleNumber ? next : item,
          )
        : [...current.answers, next]
      return withCompletedProgress({ ...current, answers })
    })
  }, [])

  const setFieldMedia = useCallback((moduleNumber: number, fieldId: string, media: MediaRef[]) => {
    setBundle((current) => {
      const previous = current.answers.find(
        (item) => item.fieldId === fieldId && item.moduleNumber === moduleNumber,
      )
      const sameField = (item: FieldAnswer) => item.fieldId === fieldId && item.moduleNumber === moduleNumber
      if (media.length === 0 && !answerHasText(previous?.value ?? '')) {
        if (!previous) return current
        return withCompletedProgress({
          ...current,
          answers: current.answers.filter((item) => !sameField(item)),
        })
      }
      const next: FieldAnswer = {
        fieldId,
        moduleNumber,
        value: previous?.value ?? '',
        media,
        updatedAt: new Date().toISOString(),
      }
      const answers = previous
        ? current.answers.map((item) => (sameField(item) ? next : item))
        : [...current.answers, next]
      return withCompletedProgress({ ...current, answers })
    })
  }, [])

  const setQuestionnaireAnswer = useCallback(
    (moduleNumber: number, questionnaireId: string, respondent: ActivityWho, itemKey: string, value: string) => {
      setBundle((current) => {
        const questionnaires = current.questionnaires.filter(
          (item) => !sameQuestionnaire(item, moduleNumber, questionnaireId, respondent, itemKey),
        )
        if (value === '') return { ...current, questionnaires }
        const next: QuestionnaireAnswer = {
          questionnaireId,
          moduleNumber,
          respondent,
          itemKey,
          value,
          updatedAt: new Date().toISOString(),
        }
        return { ...current, questionnaires: [...questionnaires, next] }
      })
    },
    [],
  )

  const replaceQuestionnaireAnswers = useCallback(
    (
      moduleNumber: number,
      questionnaireId: string,
      respondent: ActivityWho,
      prefix: string,
      entries: QuestionnaireEntry[],
    ) => {
      setBundle((current) => {
        const kept = current.questionnaires.filter(
          (item) =>
            item.moduleNumber !== moduleNumber ||
            item.questionnaireId !== questionnaireId ||
            item.respondent !== respondent ||
            !item.itemKey.startsWith(prefix),
        )
        const updatedAt = new Date().toISOString()
        const added: QuestionnaireAnswer[] = entries.map((entry) => ({
          questionnaireId,
          moduleNumber,
          respondent,
          itemKey: entry.itemKey,
          value: entry.value,
          updatedAt,
        }))
        return { ...current, questionnaires: [...kept, ...added] }
      })
    },
    [],
  )

  const commitNotebook = useCallback(async (next: AnswersBundle, media: MediaRow[]) => {
    window.clearTimeout(saveTimer.current)
    const ticket = ++saveTicket.current
    const previous = bundleRef.current
    bundleRef.current = next
    try {
      const savedAt = await replaceNotebook(next, media)
      if (ticket !== saveTicket.current) return
      loadedKey.current = JSON.stringify(next)
      setBundle(next)
      setSavedAt(savedAt)
      setPersistError(null)
      setCanSave(true)
    } catch (error) {
      if (bundleRef.current === next) bundleRef.current = previous
      throw error
    }
  }, [])

  const applyFile = useCallback(
    async (file: NotebookFile, choice: 'imported' | 'merge') => {
      if (choice === 'merge') {
        const merged = mergeNotebooks(bundleRef.current, file.bundle)
        const media = await mediaFor(merged.bundle, file, new Set(merged.importedPaths))
        await commitNotebook(merged.bundle, media)
        return
      }
      const next = adoptImported(file.bundle)
      const media = await mediaFor(next, file, null)
      await commitNotebook(next, media)
    },
    [commitNotebook],
  )

  const importFile = useCallback(
    async (file: File): Promise<ImportOutcome> => {
      setResolvedNote(null)
      const imported = await readNotebookFile(file)
      if (!imported) return { status: 'invalid' }
      const local = bundleRef.current
      if (hasLocalContent(local) && notebooksDiffer(local, imported.bundle)) {
        pendingRef.current = imported
        setImportPending(true)
        return { status: 'conflict' }
      }
      await applyFile(imported, 'imported')
      return { status: 'loaded', note: importNote(imported) }
    },
    [applyFile],
  )

  const resolveImport = useCallback(
    async (choice: ImportChoice) => {
      const pending = pendingRef.current
      if (!pending) {
        setImportPending(false)
        return
      }
      if (choice === 'local') {
        pendingRef.current = null
        setImportPending(false)
        setResolvedNote('Se conservó el cuaderno de este equipo.')
        return
      }
      await applyFile(pending, choice)
      pendingRef.current = null
      setImportPending(false)
      setResolvedNote(importNote(pending) ?? 'Cuaderno leído.')
    },
    [applyFile],
  )

  const downloadNotebook = useCallback(async (): Promise<DownloadOutcome> => {
    try {
      const snapshot = bundleRef.current
      const file = await createNotebookFile(snapshot)
      saveBlob(file.blob, file.filename)
      setBundle((current) => (current === snapshot ? file.bundle : { ...current, exportedAt: file.bundle.exportedAt }))
      return { ok: true, filename: file.filename, bytes: file.bytes, note: file.note }
    } catch {
      return { ok: false, message: 'No se pudo preparar el archivo.' }
    }
  }, [])

  if (!ready) {
    return (
      <p role="status" className="min-h-screen bg-ivory px-5 py-16 text-center text-base text-text-muted">
        Recuperando el cuaderno…
      </p>
    )
  }

  return (
    <NotebookContext.Provider
      value={{
        bundle,
        setCouple,
        setAnswer,
        setFieldMedia,
        setQuestionnaireAnswer,
        replaceQuestionnaireAnswers,
        importFile,
        importPending,
        resolveImport,
        resolvedNote,
        downloadNotebook,
        savedAt,
        persistError,
      }}
    >
      {children}
    </NotebookContext.Provider>
  )
}
