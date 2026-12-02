import { useCallback, useMemo } from 'react'
import type { ActivityWho, MediaRef } from '../types/models.ts'
import { useNotebook } from './notebookContext.ts'
import type { QuestionnaireEntry } from './notebookContext.ts'

export function useModuleAnswers(moduleNumber: number) {
  const { bundle, setAnswer, setFieldMedia, setQuestionnaireAnswer, replaceQuestionnaireAnswers } = useNotebook()

  const answers = useMemo(
    () => bundle.answers.filter((item) => item.moduleNumber === moduleNumber),
    [bundle.answers, moduleNumber],
  )

  const field = useCallback(
    (fieldId: string) => answers.find((item) => item.fieldId === fieldId),
    [answers],
  )

  const setField = useCallback(
    (fieldId: string, value: string) => {
      setAnswer(moduleNumber, fieldId, value)
    },
    [moduleNumber, setAnswer],
  )

  const setMedia = useCallback(
    (fieldId: string, media: MediaRef[]) => {
      setFieldMedia(moduleNumber, fieldId, media)
    },
    [moduleNumber, setFieldMedia],
  )

  const setItem = useCallback(
    (questionnaireId: string, respondent: ActivityWho, itemKey: string, value: string) => {
      setQuestionnaireAnswer(moduleNumber, questionnaireId, respondent, itemKey, value)
    },
    [moduleNumber, setQuestionnaireAnswer],
  )

  const replaceItems = useCallback(
    (questionnaireId: string, respondent: ActivityWho, prefix: string, entries: QuestionnaireEntry[]) => {
      replaceQuestionnaireAnswers(moduleNumber, questionnaireId, respondent, prefix, entries)
    },
    [moduleNumber, replaceQuestionnaireAnswers],
  )

  return {
    bundle,
    answers,
    field,
    setAnswer: setField,
    setMedia,
    setQuestionnaireAnswer: setItem,
    replaceQuestionnaireAnswers: replaceItems,
  }
}
