import { createContext, useContext } from 'react'
import type { ActivityWho, AnswersBundle, CoupleProfile, MediaRef } from '../types/models.ts'
import type { DownloadOutcome, ImportChoice, ImportOutcome } from './notebookTypes.ts'

export type QuestionnaireEntry = {
  itemKey: string
  value: string
}

export type NotebookContextValue = {
  bundle: AnswersBundle
  setCouple: (couple: CoupleProfile) => void
  setAnswer: (moduleNumber: number, fieldId: string, value: string) => void
  setFieldMedia: (moduleNumber: number, fieldId: string, media: MediaRef[]) => void
  setQuestionnaireAnswer: (
    moduleNumber: number,
    questionnaireId: string,
    respondent: ActivityWho,
    itemKey: string,
    value: string,
  ) => void
  replaceQuestionnaireAnswers: (
    moduleNumber: number,
    questionnaireId: string,
    respondent: ActivityWho,
    prefix: string,
    entries: QuestionnaireEntry[],
  ) => void
  importFile: (file: File) => Promise<ImportOutcome>
  importPending: boolean
  resolveImport: (choice: ImportChoice) => Promise<void>
  resolvedNote: string | null
  downloadNotebook: () => Promise<DownloadOutcome>
  savedAt: string | null
  persistError: string | null
}

export const NotebookContext = createContext<NotebookContextValue | null>(null)

export function useNotebook() {
  const value = useContext(NotebookContext)
  if (!value) throw new Error('useNotebook debe usarse dentro de NotebookProvider')
  return value
}
