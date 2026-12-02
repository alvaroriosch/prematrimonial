export type ImportChoice = 'local' | 'imported' | 'merge'

export type ImportOutcome =
  | { status: 'loaded'; note: string | null }
  | { status: 'conflict' }
  | { status: 'invalid' }

export type DownloadOutcome =
  | { ok: true; filename: string; bytes: number; note: string | null }
  | { ok: false; message: string }
