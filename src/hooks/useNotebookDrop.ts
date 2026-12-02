import { useCallback, useState, type DragEvent } from 'react'
import { useNotebook } from './notebookContext.ts'

export function useNotebookDrop() {
  const { importFile } = useNotebook()
  const [dragOver, setDragOver] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const takeFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return
      try {
        const result = await importFile(file)
        if (result.status === 'invalid') {
          setNotice('No se pudo leer el cuaderno. Elige un respuestas.json o un ZIP que lo contenga.')
          return
        }
        if (result.status === 'conflict') {
          setNotice(null)
          return
        }
        setNotice(result.note ?? 'Cuaderno leído.')
      } catch {
        setNotice('No se pudo guardar el cuaderno en este equipo.')
      }
    },
    [importFile],
  )

  function onDragOver(event: DragEvent<HTMLElement>) {
    if (!Array.from(event.dataTransfer.types).includes('Files')) return
    event.preventDefault()
    setDragOver(true)
  }

  function onDragLeave(event: DragEvent<HTMLElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setDragOver(false)
  }

  function onDrop(event: DragEvent<HTMLElement>) {
    if (!Array.from(event.dataTransfer.types).includes('Files')) return
    event.preventDefault()
    setDragOver(false)
    void takeFile(event.dataTransfer.files[0])
  }

  return {
    dragOver,
    notice,
    takeFile,
    dropProps: { onDragOver, onDragLeave, onDrop },
  }
}
