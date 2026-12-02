import { useMemo } from 'react'
import { itinerary } from '../data/loadItinerary.ts'
import { itineraryFillPercent, moduleFill, type ModuleFill } from '../lib/progress.ts'
import { useNotebook } from './notebookContext.ts'

const emptyFill = (moduleNumber: number): ModuleFill => ({
  moduleNumber,
  filled: 0,
  total: 0,
  percent: 0,
  completed: false,
})

export function useProgress() {
  const { bundle } = useNotebook()

  return useMemo(() => {
    const fills = itinerary.modules.map((module) => moduleFill(module, bundle.answers))
    const percent = itineraryFillPercent(fills)
    const completedCount = fills.filter((item) => item.completed).length
    const started = fills.some((item) => item.filled > 0)
    const nextNumber =
      fills.find((item) => item.total > 0 && !item.completed)?.moduleNumber ??
      fills.at(-1)?.moduleNumber ??
      1

    function fillFor(moduleNumber: number) {
      return fills.find((item) => item.moduleNumber === moduleNumber) ?? emptyFill(moduleNumber)
    }

    return { fills, fillFor, percent, completedCount, started, nextNumber }
  }, [bundle.answers])
}
