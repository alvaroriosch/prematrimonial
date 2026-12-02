export type ActivityType = 'textarea' | 'media' | 'phrase_completion' | 'checkbox'

export type ActivityWho = 'couple' | 'person-a' | 'person-b'

export type Activity = {
  id: string
  prompt: string
  type: ActivityType
  who: ActivityWho
  deliverable: boolean
  required?: boolean
  externalUrl?: string
  mediaKinds?: string[]
}

export type Moment = {
  id: string
  name: string
  instructions: string
  durationMinutes: number | null
  activities: Activity[]
  prayerId?: string
  questionnaireIds?: string[]
  affirmation?: string
  guidingQuestion?: string
  pendingNote?: string
  scripture?: string
}

export type VideoRole = 'evocar' | 'disposicion' | 'presentacion' | 'oracion'

export type Video = {
  title: string
  url: string
  embedUrl: string
  youtubeId: string
  role: VideoRole
  titleSource: 'blog' | 'youtube'
  blogContext?: string
}

export type ResourceKind =
  | 'poema'
  | 'lectura'
  | 'test'
  | 'letra'
  | 'cuestionario'
  | 'ejercicio'
  | 'dinamica'
  | 'oracion'
  | 'escritura'
  | 'formulario'

export type Resource = {
  title: string
  url: string
  kind: ResourceKind
  fullTextExtracted: boolean
  text?: string | null
  pageTitle?: string
  copyrightRestricted?: boolean
  pending?: boolean
  pendingReason?: string
  note?: string
  questionnaireId?: string
  embeddedQuestions?: string[]
}

export type ItineraryModule = {
  number: number
  blockId: number
  title: string
  pageTitle: string
  sourceUrl: string
  durationMinutes: number
  structureType: 'bloque1' | 'bloque2' | 'bloque3'
  intention: string
  presentar: string
  objectives: null
  objectivesNote: string
  deliveryNotes: string
  extractionNotes: string[]
  guidingQuestion?: string
  titleOnPresentationTable?: string
  videos: Video[]
  moments: Moment[]
  resources: Resource[]
}

export type Block = {
  id: number
  name: string
  experience: string
  purpose: string
  moduleNumbers: number[]
  structureMoments: string[]
  colorToken: 'block1' | 'block2' | 'block3'
}

export type SharedPrayer = {
  id: string
  title: string
  text: string
  usedInModules: number[]
  sourceUrl?: string
  pending?: boolean
}

export type QuestionnaireWho = 'each' | 'couple' | 'each_then_couple'

export type QuestionnaireKind = 'matrix-exercise' | 'guided-dynamic' | 'open-questionnaire'

export type LikertScale = {
  type: 'likert'
  min: number
  max: number
  labels: Record<string, string>
}

export type YesNoScale = {
  type: 'yes_no'
}

export type TrueFalseScale = {
  type: 'true_false'
  labels: Record<string, string>
}

export type QuestionnaireScale = LikertScale | YesNoScale | TrueFalseScale

export type QuestionnaireItem = {
  n: number
  text: string
}

export type QuestionnaireScaleBand = {
  id: string
  name: string
  itemNumbers: number[]
  interpretation: string
}

export type QuestionnairePart = {
  name: string
  fields?: string[]
  scoring?: string
  items?: QuestionnaireItem[]
}

export type QuestionnaireSection = {
  name: string
  items: QuestionnaireItem[]
  thresholdNote?: string
}

export type QuestionnaireQuadrant = {
  id: number
  name: string
  label: string
}

export type Questionnaire = {
  id: string
  title: string
  sourceUrl: string
  who: QuestionnaireWho
  instructions: string
  type?: QuestionnaireKind
  authorNote?: string
  attribution?: string
  scale?: QuestionnaireScale
  scales?: QuestionnaireScaleBand[]
  items?: QuestionnaireItem[]
  parts?: QuestionnairePart[]
  sections?: QuestionnaireSection[]
  quadrants?: QuestionnaireQuadrant[]
  followUp?: string[]
  pasoIINote?: string
  scoring?: string
}

export type ItineraryInstructions = {
  sessionMinutesMin: number
  totalHoursApprox: number
  blocks: number
  deadline: string
  notebook: string
  delivery: string
  support: string
  syncSessions: string
  retreat: string
  certification: string
}

export type ItineraryMeta = {
  name: string
  organization: string
  sourceUrl: string
  deliveryEmail: string
  extractedAt: string
  timezoneNote: string
  description: string
  itineraryAllows: string[]
  instructions: ItineraryInstructions
  syncMeetingUrlPublished: string
  syncMeetingUrlNote: string
  evaluationFormUrl: string
  pendingGlobal: string[]
  contentExtractedAt: string
  lyricsPolicy: string
}

export type Palette = {
  background: string
  surface: string
  surfaceAlt: string
  text: string
  textMuted: string
  primary: string
  primarySoft: string
  secondary: string
  secondarySoft: string
  accent: string
  accentSoft: string
  gold: string
  goldSoft: string
  border: string
  block1: string
  block2: string
  block3: string
  success: string
  notes: string
}

export type Itinerary = {
  meta: ItineraryMeta
  palette: Palette
  blocks: Block[]
  sharedPrayers: Record<string, SharedPrayer>
  questionnaires: Record<string, Questionnaire>
  modules: ItineraryModule[]
}

export type CoupleProfile = {
  personA: string
  personB: string
}

export type ModuleProgress = {
  moduleNumber: number
  completed: boolean
  updatedAt: string
}

export type MediaRef = {
  path: string
  name: string
  mime: string
  size?: number
  externalUrl?: string
}

export type FieldAnswer = {
  fieldId: string
  moduleNumber: number
  value: string
  media: MediaRef[]
  updatedAt: string
}

export type QuestionnaireAnswer = {
  questionnaireId: string
  moduleNumber: number
  respondent: ActivityWho
  itemKey: string
  value: string
  updatedAt: string
}

export type AnswersBundle = {
  schemaVersion: 1
  exportedAt: string | null
  basedOnExportedAt: string | null
  couple: CoupleProfile
  progress: ModuleProgress[]
  answers: FieldAnswer[]
  questionnaires: QuestionnaireAnswer[]
}
