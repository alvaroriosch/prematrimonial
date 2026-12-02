import { itinerary } from '../data/loadItinerary.ts'
import { answerHasText } from './richText.ts'
import type { Activity, AnswersBundle, FieldAnswer, ItineraryModule, ModuleProgress } from '../types/models.ts'

export type ModuleFill = {
  moduleNumber: number
  filled: number
  total: number
  percent: number
  completed: boolean
}

function blocksCompletion(activity: Activity) {
  if (!activity.deliverable) return false
  if (activity.required === false) return false
  if (activity.type === 'media') return false
  return true
}

function hasDeliverableText(answer: FieldAnswer | undefined) {
  return answerHasText(answer?.value ?? '')
}

export function moduleFill(module: ItineraryModule, answers: FieldAnswer[]): ModuleFill {
  const required = module.moments.flatMap((moment) => moment.activities).filter(blocksCompletion)
  const mine = answers.filter((item) => item.moduleNumber === module.number)
  const filled = required.filter((activity) =>
    hasDeliverableText(mine.find((item) => item.fieldId === activity.id)),
  ).length
  const total = required.length
  const percent = total === 0 ? 0 : Math.round((filled / total) * 100)
  return {
    moduleNumber: module.number,
    filled,
    total,
    percent,
    completed: total > 0 && filled === total,
  }
}

export function modulePercent(progress: ModuleProgress[], moduleNumber: number) {
  const row = progress.find((item) => item.moduleNumber === moduleNumber)
  return row?.completed ? 100 : 0
}

export function completedModuleCount(progress: ModuleProgress[], moduleNumbers: number[]) {
  const wanted = new Set(moduleNumbers)
  const done = new Set(
    progress.filter((item) => item.completed && wanted.has(item.moduleNumber)).map((item) => item.moduleNumber),
  )
  return done.size
}

export function itineraryPercent(progress: ModuleProgress[], moduleNumbers: number[]) {
  if (moduleNumbers.length === 0) return 0
  return Math.round((completedModuleCount(progress, moduleNumbers) / moduleNumbers.length) * 100)
}

export function itineraryFillPercent(fills: ModuleFill[]) {
  const total = fills.reduce((sum, item) => sum + item.total, 0)
  if (total === 0) return 0
  const filled = fills.reduce((sum, item) => sum + item.filled, 0)
  if (filled === 0) return 0
  if (filled === total) return 100
  return Math.min(99, Math.max(1, Math.round((filled / total) * 100)))
}

function sameProgress(left: ModuleProgress[], right: ModuleProgress[]) {
  if (left.length !== right.length) return false
  return left.every((item, index) => {
    const other = right[index]
    return (
      other?.moduleNumber === item.moduleNumber &&
      other.completed === item.completed &&
      other.updatedAt === item.updatedAt
    )
  })
}

function completedProgress(answers: FieldAnswer[], previous: ModuleProgress[]): ModuleProgress[] {
  const now = new Date().toISOString()
  const rows: ModuleProgress[] = []
  for (const module of itinerary.modules) {
    const fill = moduleFill(module, answers)
    if (!fill.completed) continue
    const prior = previous.find((item) => item.moduleNumber === module.number && item.completed)
    rows.push({
      moduleNumber: module.number,
      completed: true,
      updatedAt: prior?.updatedAt ?? now,
    })
  }
  return rows
}

export function withCompletedProgress(bundle: AnswersBundle): AnswersBundle {
  const progress = completedProgress(bundle.answers, bundle.progress)
  if (sameProgress(progress, bundle.progress)) return bundle
  return { ...bundle, progress }
}
