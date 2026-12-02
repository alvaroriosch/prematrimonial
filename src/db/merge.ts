import { withCompletedProgress } from '../lib/progress.ts'
import type { AnswersBundle, CoupleProfile, FieldAnswer, MediaRef, QuestionnaireAnswer } from '../types/models.ts'

function prefersImported(localAt: string, importedAt: string) {
  const localTime = Date.parse(localAt)
  const importedTime = Date.parse(importedAt)
  if (!Number.isFinite(importedTime)) return false
  if (!Number.isFinite(localTime)) return true
  return importedTime > localTime
}

function answerKey(item: FieldAnswer) {
  return `${item.moduleNumber}\0${item.fieldId}`
}

function questionnaireKey(item: QuestionnaireAnswer) {
  return `${item.moduleNumber}\0${item.questionnaireId}\0${item.respondent}\0${item.itemKey}`
}

function mediaStamp(media: MediaRef[] | undefined) {
  return [...(media ?? [])]
    .map((item) => ({
      path: item.path,
      name: item.name,
      mime: item.mime,
      size: item.size ?? null,
      externalUrl: item.externalUrl ?? null,
    }))
    .sort((left, right) => left.path.localeCompare(right.path))
}

function fingerprint(bundle: AnswersBundle) {
  return JSON.stringify({
    couple: {
      personA: bundle.couple.personA.trim(),
      personB: bundle.couple.personB.trim(),
    },
    answers: [...bundle.answers]
      .map((item) => ({
        fieldId: item.fieldId,
        moduleNumber: item.moduleNumber,
        value: item.value,
        updatedAt: item.updatedAt,
        media: mediaStamp(item.media),
      }))
      .sort(
        (left, right) =>
          `${left.moduleNumber}\0${left.fieldId}`.localeCompare(`${right.moduleNumber}\0${right.fieldId}`),
      ),
    questionnaires: [...bundle.questionnaires]
      .map((item) => ({
        questionnaireId: item.questionnaireId,
        moduleNumber: item.moduleNumber,
        respondent: item.respondent,
        itemKey: item.itemKey,
        value: item.value,
        updatedAt: item.updatedAt,
      }))
      .sort((left, right) => questionnaireKey(left).localeCompare(questionnaireKey(right))),
    progress: [...bundle.progress]
      .map((item) => ({
        moduleNumber: item.moduleNumber,
        completed: item.completed,
        updatedAt: item.updatedAt,
      }))
      .sort((left, right) => left.moduleNumber - right.moduleNumber),
  })
}

export function notebooksDiffer(local: AnswersBundle, imported: AnswersBundle) {
  return fingerprint(local) !== fingerprint(imported)
}

function newestActivity(bundle: AnswersBundle) {
  let latest = 0
  const rows = [...bundle.answers, ...bundle.questionnaires, ...bundle.progress]
  for (const item of rows) {
    const time = Date.parse(item.updatedAt)
    if (time > latest) latest = time
  }
  return latest
}

function mergeCouple(local: AnswersBundle, imported: AnswersBundle): CoupleProfile {
  const localWins = newestActivity(local) >= newestActivity(imported)
  const primary = localWins ? local.couple : imported.couple
  const secondary = localWins ? imported.couple : local.couple
  return {
    personA: primary.personA.trim() ? primary.personA : secondary.personA,
    personB: primary.personB.trim() ? primary.personB : secondary.personB,
  }
}

function filePaths(answer: FieldAnswer) {
  const paths: string[] = []
  for (const item of answer.media ?? []) {
    if (item.externalUrl && !(item.size && item.size > 0)) continue
    if (item.path) paths.push(item.path)
  }
  return paths
}

export function adoptImported(imported: AnswersBundle): AnswersBundle {
  return withCompletedProgress({
    ...imported,
    schemaVersion: 1,
    exportedAt: null,
    basedOnExportedAt: imported.exportedAt,
    answers: imported.answers.map((item) => ({ ...item, media: item.media ?? [] })),
  })
}

export function mergeNotebooks(local: AnswersBundle, imported: AnswersBundle): {
  bundle: AnswersBundle
  importedPaths: string[]
} {
  const importedAnswers = new Map(imported.answers.map((item) => [answerKey(item), item]))
  const seenAnswers = new Set<string>()
  const answers: FieldAnswer[] = []
  const importedPaths: string[] = []

  for (const item of local.answers) {
    const key = answerKey(item)
    seenAnswers.add(key)
    const other = importedAnswers.get(key)
    if (!other) {
      answers.push({ ...item, media: item.media ?? [] })
      continue
    }
    if (prefersImported(item.updatedAt, other.updatedAt)) {
      const chosen = { ...other, media: other.media ?? [] }
      answers.push(chosen)
      importedPaths.push(...filePaths(chosen))
    } else {
      answers.push({ ...item, media: item.media ?? [] })
    }
  }

  for (const item of imported.answers) {
    const key = answerKey(item)
    if (seenAnswers.has(key)) continue
    const chosen = { ...item, media: item.media ?? [] }
    answers.push(chosen)
    importedPaths.push(...filePaths(chosen))
  }

  const importedQuestions = new Map(imported.questionnaires.map((item) => [questionnaireKey(item), item]))
  const seenQuestions = new Set<string>()
  const questionnaires: QuestionnaireAnswer[] = []

  for (const item of local.questionnaires) {
    const key = questionnaireKey(item)
    seenQuestions.add(key)
    const other = importedQuestions.get(key)
    if (!other) {
      questionnaires.push(item)
      continue
    }
    questionnaires.push(prefersImported(item.updatedAt, other.updatedAt) ? other : item)
  }

  for (const item of imported.questionnaires) {
    if (seenQuestions.has(questionnaireKey(item))) continue
    questionnaires.push(item)
  }

  const importedProgress = new Map(imported.progress.map((item) => [item.moduleNumber, item]))
  const seenProgress = new Set<number>()
  const progress = []
  for (const item of local.progress) {
    seenProgress.add(item.moduleNumber)
    const other = importedProgress.get(item.moduleNumber)
    if (!other) {
      progress.push(item)
      continue
    }
    progress.push(prefersImported(item.updatedAt, other.updatedAt) ? other : item)
  }
  for (const item of imported.progress) {
    if (seenProgress.has(item.moduleNumber)) continue
    progress.push(item)
  }

  return {
    bundle: withCompletedProgress({
      schemaVersion: 1,
      exportedAt: null,
      basedOnExportedAt: imported.exportedAt,
      couple: mergeCouple(local, imported),
      progress,
      answers,
      questionnaires,
    }),
    importedPaths,
  }
}
