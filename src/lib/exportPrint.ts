import { itinerary } from '../data/loadItinerary.ts'
import type { CoupleProfile } from '../types/models.ts'

export function deliveryMailto(couple: CoupleProfile) {
  const names = [couple.personA, couple.personB]
    .map((name) => name.trim())
    .filter((name) => name !== '')
  const subject = names.length > 0 ? `Cuaderno de encuentro — ${names.join(' y ')}` : 'Cuaderno de encuentro'
  const body = [
    'Adjuntamos el cuaderno de encuentro del itinerario prematrimonial.',
    '',
    names.length > 0 ? `Pareja: ${names.join(' y ')}` : 'Pareja:',
    '',
    'El JSON o el ZIP va adjunto a este correo.',
  ].join('\n')
  return `mailto:${itinerary.meta.deliveryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
