import { useNotebook } from './notebookContext.ts'

export function useCouple() {
  const { bundle, setCouple } = useNotebook()
  return { couple: bundle.couple, setCouple }
}
