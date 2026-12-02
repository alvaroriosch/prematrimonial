import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  preferredVoiceId,
  readStoredRate,
  readStoredVoice,
  spanishVoices,
  speechSynthesisSupported,
  storeRate,
  storeVoice,
  utteranceChunks,
  voiceId,
  type SpeechRate,
} from '../lib/readAloud.ts'
import { ReadAloudContext, type ReadAloudStatus } from './readAloudContext.ts'

type SpeechJob = {
  blockId: string
  paragraphs: string[]
  paragraphIndex: number
  chunkIndex: number
}

type Hold = 'utterance' | 'gap'

type SpeechHandlers = {
  setStatus: (status: ReadAloudStatus) => void
  setActiveBlockId: (blockId: string | null) => void
  setParagraphIndex: (index: number) => void
}

function voiceById(id: string) {
  const synth = window.speechSynthesis
  if (!synth) return null
  const list = spanishVoices(synth.getVoices())
  if (!list.length) return null
  return list.find((voice) => voiceId(voice) === id) ?? list[0] ?? null
}

function createSpeechSession(handlers: SpeechHandlers) {
  let generation = 0
  let timer: number | null = null
  let job: SpeechJob | null = null
  let hold: Hold = 'utterance'
  let status: ReadAloudStatus = 'idle'
  let voiceKey = ''
  let rate: SpeechRate = 1

  const clearTimer = () => {
    if (timer == null) return
    window.clearTimeout(timer)
    timer = null
  }

  const schedule = (fn: () => void, ms: number) => {
    clearTimer()
    timer = window.setTimeout(() => {
      timer = null
      fn()
    }, ms)
  }

  const halt = () => {
    generation += 1
    job = null
    hold = 'utterance'
    status = 'idle'
    clearTimer()
    window.speechSynthesis?.cancel()
  }

  const finish = () => {
    halt()
    handlers.setStatus('idle')
    handlers.setActiveBlockId(null)
    handlers.setParagraphIndex(-1)
  }

  const speak = () => {
    const current = job
    const synth = window.speechSynthesis
    if (!current || !synth || status !== 'playing') return
    const paragraph = current.paragraphs[current.paragraphIndex]
    const chunks = paragraph ? utteranceChunks(paragraph) : []
    const chunk = chunks[current.chunkIndex]
    if (!chunk) {
      finish()
      return
    }
    const voice = voiceById(voiceKey)
    if (!voice) {
      finish()
      return
    }

    const gen = ++generation
    const utter = new SpeechSynthesisUtterance(chunk)
    utter.voice = voice
    utter.lang = voice.lang || 'es'
    utter.rate = rate
    hold = 'utterance'

    utter.onend = () => {
      if (generation !== gen) return
      if (status === 'paused') {
        hold = 'gap'
        return
      }
      if (status !== 'playing') return
      schedule(() => {
        if (generation !== gen) return
        if (status === 'paused') {
          hold = 'gap'
          return
        }
        if (status !== 'playing') return
        advance()
      }, 50)
    }

    utter.onerror = (event) => {
      if (generation !== gen) return
      const reason = String(event.error)
      if (reason === 'interrupted' || reason === 'canceled' || reason === 'cancelled') return
      finish()
    }

    const start = () => {
      if (generation !== gen || status !== 'playing') return
      try {
        if (synth.paused) synth.resume()
        synth.speak(utter)
      } catch {
        finish()
      }
    }

    if (synth.speaking || synth.pending) {
      synth.cancel()
      schedule(start, 70)
      return
    }
    start()
  }

  const advance = () => {
    const current = job
    if (!current || status !== 'playing') return
    const chunks = utteranceChunks(current.paragraphs[current.paragraphIndex] ?? '')
    if (current.chunkIndex + 1 < chunks.length) {
      current.chunkIndex += 1
      speak()
      return
    }
    if (current.paragraphIndex + 1 < current.paragraphs.length) {
      current.paragraphIndex += 1
      current.chunkIndex = 0
      handlers.setParagraphIndex(current.paragraphIndex)
      speak()
      return
    }
    finish()
  }

  const retune = () => {
    if (status === 'idle' || !job) return
    generation += 1
    window.speechSynthesis?.cancel()
    if (status === 'playing') {
      schedule(() => {
        if (status === 'playing') speak()
      }, 70)
      return
    }
    hold = 'utterance'
  }

  return {
    sync(next: { voiceKey: string; rate: SpeechRate; status: ReadAloudStatus }) {
      voiceKey = next.voiceKey
      rate = next.rate
      status = next.status
    },
    halt,
    nudge() {
      const synth = window.speechSynthesis
      if (!synth || status !== 'playing') return
      if (synth.paused && hold === 'utterance') synth.resume()
    },
    play(blockId: string, paragraphs: string[]) {
      const audible = paragraphs.map((item) => item.trim()).filter(Boolean)
      if (!audible.length || !voiceById(voiceKey)) return
      halt()
      job = { blockId, paragraphs: audible, paragraphIndex: 0, chunkIndex: 0 }
      status = 'playing'
      hold = 'utterance'
      handlers.setStatus('playing')
      handlers.setActiveBlockId(blockId)
      handlers.setParagraphIndex(0)
      schedule(() => {
        if (status !== 'playing' || job?.blockId !== blockId) return
        speak()
      }, 70)
    },
    pause() {
      if (status !== 'playing') return
      status = 'paused'
      handlers.setStatus('paused')
      const synth = window.speechSynthesis
      if (synth?.speaking && !synth.paused) synth.pause()
    },
    resume() {
      if (status !== 'paused') return
      status = 'playing'
      handlers.setStatus('playing')
      const synth = window.speechSynthesis
      if (!synth) return
      if (hold === 'gap') {
        hold = 'utterance'
        advance()
        return
      }
      if (synth.paused) {
        synth.resume()
        return
      }
      speak()
    },
    setRate(next: SpeechRate) {
      rate = next
      retune()
    },
    setVoiceKey(next: string) {
      voiceKey = next
      retune()
    },
  }
}

export function ReadAloudProvider({ moduleKey, children }: { moduleKey: string; children: ReactNode }) {
  const supported = speechSynthesisSupported()
  const [ready, setReady] = useState(!supported)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceKey, setVoiceKeyState] = useState(readStoredVoice)
  const [rate, setRateState] = useState<SpeechRate>(readStoredRate)
  const [status, setStatus] = useState<ReadAloudStatus>('idle')
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null)
  const [paragraphIndex, setParagraphIndex] = useState(-1)
  const [trackedKey, setTrackedKey] = useState(moduleKey)
  const session = useRef<ReturnType<typeof createSpeechSession> | null>(null)

  if (trackedKey !== moduleKey) {
    setTrackedKey(moduleKey)
    setStatus('idle')
    setActiveBlockId(null)
    setParagraphIndex(-1)
  }

  useLayoutEffect(() => {
    const created = createSpeechSession({
      setStatus,
      setActiveBlockId,
      setParagraphIndex,
    })
    session.current = created
    return () => {
      created.halt()
      session.current = null
    }
  }, [])

  useLayoutEffect(() => {
    session.current?.sync({ voiceKey, rate, status })
  }, [voiceKey, rate, status])

  useLayoutEffect(() => {
    return () => {
      session.current?.halt()
    }
  }, [moduleKey])

  useLayoutEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const apply = () => {
      const all = synth.getVoices()
      const list = spanishVoices(all)
      setVoices((current) => {
        const nextIds = list.map(voiceId).join('\n')
        const currentIds = current.map(voiceId).join('\n')
        return nextIds === currentIds ? current : list
      })
      setVoiceKeyState((current) => preferredVoiceId(list, current || readStoredVoice()))
      if (all.length > 0) setReady(true)
    }
    apply()
    synth.addEventListener('voiceschanged', apply)
    const timer = window.setTimeout(() => setReady(true), 1500)
    return () => {
      synth.removeEventListener('voiceschanged', apply)
      window.clearTimeout(timer)
    }
  }, [supported])

  useLayoutEffect(() => {
    if (status !== 'playing') return
    const timer = window.setInterval(() => {
      session.current?.nudge()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [status])

  const stop = useCallback(() => {
    session.current?.halt()
    setStatus('idle')
    setActiveBlockId(null)
    setParagraphIndex(-1)
  }, [])

  const play = useCallback((blockId: string, paragraphs: string[]) => {
    session.current?.play(blockId, paragraphs)
  }, [])

  const pause = useCallback(() => {
    session.current?.pause()
  }, [])

  const resume = useCallback(() => {
    session.current?.resume()
  }, [])

  const setRate = useCallback((next: SpeechRate) => {
    setRateState(next)
    storeRate(next)
    session.current?.setRate(next)
  }, [])

  const setVoiceKey = useCallback((key: string) => {
    setVoiceKeyState(key)
    storeVoice(key)
    session.current?.setVoiceKey(key)
  }, [])

  const value = useMemo(
    () => ({
      ready,
      supported,
      available: ready && supported && voices.length > 0,
      voices,
      voiceKey,
      rate,
      status,
      activeBlockId,
      paragraphIndex,
      setVoiceKey,
      setRate,
      play,
      pause,
      resume,
      stop,
    }),
    [
      ready,
      supported,
      voices,
      voiceKey,
      rate,
      status,
      activeBlockId,
      paragraphIndex,
      setVoiceKey,
      setRate,
      play,
      pause,
      resume,
      stop,
    ],
  )

  return <ReadAloudContext.Provider value={value}>{children}</ReadAloudContext.Provider>
}
