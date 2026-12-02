import type {
  Itinerary,
  ItineraryModule,
  Moment,
  Questionnaire,
  Resource,
  SharedPrayer,
  Video,
} from '../types/models.ts'

export type MomentContent = {
  videos: Video[]
  prayer: SharedPrayer | null
  frame: string | null
  readings: Resource[]
  resourcePrayers: Resource[]
  lyrics: Resource[]
  questionnaires: Questionnaire[]
  pending: Resource[]
}

function compact(text: string) {
  return text.replace(/\s+/g, ' ').trim().toLowerCase()
}

function samePassage(left: string, right: string) {
  const a = compact(left)
  const b = compact(right)
  if (!a || !b) return false
  return a === b || a.includes(b) || b.includes(a)
}

export function frameMomentId(module: ItineraryModule) {
  return module.moments.some((moment) => moment.id === 'presentacion') ? 'presentacion' : 'presentar'
}

function videoMomentId(module: ItineraryModule, video: Video) {
  if (video.role === 'oracion') return 'interiorizacion'
  if (video.role === 'presentacion' && !module.moments.some((moment) => moment.id === 'presentacion')) {
    return 'presentar'
  }
  return video.role
}

function coveredByMomentPrayer(
  module: ItineraryModule,
  prayers: Itinerary['sharedPrayers'],
  resource: Resource,
) {
  if (!resource.text) return false
  return module.moments.some((moment) => {
    if (!moment.prayerId) return false
    const prayer = prayers[moment.prayerId]
    return prayer ? samePassage(prayer.text, resource.text ?? '') : false
  })
}

export function resourceMomentId(
  module: ItineraryModule,
  prayers: Itinerary['sharedPrayers'],
  resource: Resource,
) {
  if (resource.copyrightRestricted || resource.kind === 'letra' || resource.kind === 'poema') {
    return module.moments.some((moment) => moment.id === 'evocar') ? 'evocar' : null
  }

  if (resource.kind === 'oracion') {
    if (coveredByMomentPrayer(module, prayers, resource)) return null
    if (module.moments.some((moment) => moment.id === 'interiorizacion')) return 'interiorizacion'
    if (module.moments.some((moment) => moment.id === 'concluir')) return 'concluir'
    return null
  }

  if (resource.kind === 'escritura') {
    if (module.moments.some((moment) => moment.id === 'encuentro')) return 'encuentro'
    if (module.moments.some((moment) => moment.id === 'discernir')) return 'discernir'
    return null
  }

  if (resource.kind === 'lectura') {
    if (module.structureType === 'bloque1') return 'profundizar'
    if (module.structureType === 'bloque2') return 'interiorizacion'
    return 'ver'
  }

  if (resource.kind === 'formulario' || resource.pending) {
    return module.moments.some((moment) => moment.id === 'evaluar') ? 'evaluar' : null
  }

  if (resource.questionnaireId) {
    const host = module.moments.find((moment) => moment.questionnaireIds?.includes(resource.questionnaireId ?? ''))
    return host?.id ?? null
  }

  return null
}

export function contentForMoment(itinerary: Itinerary, module: ItineraryModule, moment: Moment): MomentContent {
  const videos = module.videos.filter((video) => videoMomentId(module, video) === moment.id)
  const prayer = moment.prayerId ? (itinerary.sharedPrayers[moment.prayerId] ?? null) : null
  const frame = frameMomentId(module) === moment.id ? module.presentar : null
  const readings: Resource[] = []
  const resourcePrayers: Resource[] = []
  const lyrics: Resource[] = []
  const questionnaires: Questionnaire[] = []
  const pending: Resource[] = []
  const seenQuestionnaires = new Set<string>()

  for (const questionnaireId of moment.questionnaireIds ?? []) {
    const questionnaire = itinerary.questionnaires[questionnaireId]
    if (!questionnaire || seenQuestionnaires.has(questionnaireId)) continue
    seenQuestionnaires.add(questionnaireId)
    questionnaires.push(questionnaire)
  }

  for (const resource of module.resources) {
    if (resourceMomentId(module, itinerary.sharedPrayers, resource) !== moment.id) continue

    if (resource.questionnaireId) {
      const questionnaire = itinerary.questionnaires[resource.questionnaireId]
      if (questionnaire && !seenQuestionnaires.has(resource.questionnaireId)) {
        seenQuestionnaires.add(resource.questionnaireId)
        questionnaires.push(questionnaire)
      }
    }

    if (resource.copyrightRestricted || resource.kind === 'letra') {
      lyrics.push(resource)
      continue
    }

    if ((resource.pending || resource.kind === 'formulario') && !resource.text) {
      pending.push(resource)
      continue
    }

    if (resource.kind === 'oracion' && resource.text) {
      resourcePrayers.push(resource)
      continue
    }

    if (resource.text) readings.push(resource)
  }

  return { videos, prayer, frame, readings, resourcePrayers, lyrics, questionnaires, pending }
}
