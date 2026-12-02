import { createContext, useContext } from 'react'
import type { SpeechRate } from '../lib/readAloud.ts'

export type ReadAloudStatus = 'idle' | 'playing' | 'paused'

export type ReadAloudContextValue = {
  ready: boolean
  supported: boolean
  available: boolean
  voices: SpeechSynthesisVoice[]
  voiceKey: string
  rate: SpeechRate
  status: ReadAloudStatus
  activeBlockId: string | null
  paragraphIndex: number
  setVoiceKey: (voiceKey: string) => void
  setRate: (rate: SpeechRate) => void
  play: (blockId: string, paragraphs: string[]) => void
  pause: () => void
  resume: () => void
  stop: () => void
}

const unavailableReadAloud: ReadAloudContextValue = {
  ready: true,
  supported: false,
  available: false,
  voices: [],
  voiceKey: '',
  rate: 1,
  status: 'idle',
  activeBlockId: null,
  paragraphIndex: -1,
  setVoiceKey() {},
  setRate() {},
  play() {},
  pause() {},
  resume() {},
  stop() {},
}

export const ReadAloudContext = createContext<ReadAloudContextValue>(unavailableReadAloud)

export function useReadAloud() {
  return useContext(ReadAloudContext)
}
