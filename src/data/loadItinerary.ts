import type { Itinerary } from '../types/models.ts'
import raw from './modules.json'

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly (infer Item)[]
        ? Widen<Item>[]
        : T extends object
          ? { [Key in keyof T]: Widen<T[Key]> }
          : T

type ExpectTrue<T extends true> = T

function assertJsonMatchesModel(
  matches: ExpectTrue<typeof raw extends Widen<Itinerary> ? true : false>,
) {
  if (!matches) {
    throw new Error('modules.json no coincide con el modelo del itinerario')
  }
}

assertJsonMatchesModel(true)

function validateItinerary(itinerary: Itinerary): string[] {
  const problems: string[] = []
  const numbers = itinerary.modules.map((module) => module.number)
  const inOrder =
    numbers.length === 18 && numbers.every((number, index) => number === index + 1)

  if (!inOrder) {
    problems.push(`Se esperaban los módulos 1–18 en ese orden. Hay: ${numbers.join(', ')}`)
  }

  for (const module of itinerary.modules) {
    for (const moment of module.moments) {
      if (moment.prayerId !== undefined && !(moment.prayerId in itinerary.sharedPrayers)) {
        problems.push(
          `Módulo ${module.number}, momento ${moment.id}: no existe la oración "${moment.prayerId}"`,
        )
      }

      for (const questionnaireId of moment.questionnaireIds ?? []) {
        if (!(questionnaireId in itinerary.questionnaires)) {
          problems.push(
            `Módulo ${module.number}, momento ${moment.id}: no existe el cuestionario "${questionnaireId}"`,
          )
        }
      }
    }

    for (const resource of module.resources) {
      if (
        resource.questionnaireId !== undefined &&
        !(resource.questionnaireId in itinerary.questionnaires)
      ) {
        problems.push(
          `Módulo ${module.number}, recurso "${resource.title}": no existe el cuestionario "${resource.questionnaireId}"`,
        )
      }
    }
  }

  return problems
}

export function loadItinerary(data: Itinerary): Itinerary {
  const problems = validateItinerary(data)
  if (problems.length > 0) {
    throw new Error(`El itinerario no cuadra con el modelo:\n- ${problems.join('\n- ')}`)
  }
  return data
}

export const itinerary = loadItinerary(raw as Itinerary)
