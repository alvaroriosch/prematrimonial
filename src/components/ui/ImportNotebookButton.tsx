type ImportNotebookButtonProps = {
  onFile: (file: File) => void
}

export function ImportNotebookButton({ onFile }: ImportNotebookButtonProps) {
  return (
    <label className="cursor-pointer rounded-sm border border-border bg-surface px-4 py-2 text-base outline-none focus-within:ring-2 focus-within:ring-marian-ink">
      Importar cuaderno
      <input
        type="file"
        accept=".json,.zip,application/json,application/zip"
        className="sr-only"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) onFile(file)
        }}
      />
    </label>
  )
}
