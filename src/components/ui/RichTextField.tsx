import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Underline } from '@tiptap/extension-underline'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { editorContent, fromEditorHtml } from '../../lib/richText.ts'

const extensions = [
  StarterKit.configure({
    underline: false,
    heading: false,
    strike: false,
    code: false,
    codeBlock: false,
    blockquote: false,
    horizontalRule: false,
    link: false,
  }),
  Underline,
]

const idleFormat = {
  bold: false,
  italic: false,
  underline: false,
  bullet: false,
  ordered: false,
  undo: false,
  redo: false,
}

type RichTextFieldProps = {
  id: string
  label: ReactNode
  value: string
  rows?: number
  className?: string
  labelClassName?: string
  onChange: (value: string) => void
}

function FormatButton({
  label,
  pressed,
  disabled,
  shortcut,
  onClick,
}: {
  label: string
  pressed?: boolean
  disabled?: boolean
  shortcut?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={[
        'rounded-sm border px-2 py-1 text-base leading-snug outline-none focus-visible:ring-2 focus-visible:ring-marian-ink disabled:cursor-not-allowed disabled:opacity-50',
        pressed ? 'border-rose bg-rose-soft' : 'border-border bg-surface',
      ].join(' ')}
      aria-pressed={pressed}
      aria-keyshortcuts={shortcut}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

export function RichTextField({
  id,
  label,
  value,
  rows = 4,
  className,
  labelClassName = 'whitespace-pre-wrap text-base leading-relaxed',
  onChange,
}: RichTextFieldProps) {
  const onChangeRef = useRef(onChange)
  const valueRef = useRef(value)
  const emittedRef = useRef(value)
  const [initialHtml] = useState(() => editorContent(value))
  const lines = rows > 0 ? rows : 4
  const editorProps = useMemo(
    () => ({
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true' as const,
        'aria-labelledby': `${id}-etiqueta`,
        class: 'rich-text px-3 py-2 text-base leading-relaxed outline-none',
        style: `min-height: calc(${lines} * 1.65rem)`,
        spellcheck: 'true',
      },
    }),
    [id, lines],
  )

  useEffect(() => {
    onChangeRef.current = onChange
    valueRef.current = value
  })

  const editor = useEditor({
    immediatelyRender: true,
    extensions,
    content: initialHtml,
    editorProps,
    onUpdate: ({ editor: current }) => {
      const next = fromEditorHtml(current.getHTML(), current.isEmpty)
      emittedRef.current = next
      if (next !== valueRef.current) onChangeRef.current(next)
    },
  })

  const format =
    useEditorState({
      editor,
      selector: ({ editor: current }) => {
        if (!current) return idleFormat
        return {
          bold: current.isActive('bold'),
          italic: current.isActive('italic'),
          underline: current.isActive('underline'),
          bullet: current.isActive('bulletList'),
          ordered: current.isActive('orderedList'),
          undo: current.can().undo(),
          redo: current.can().redo(),
        }
      },
    }) ?? idleFormat

  useEffect(() => {
    if (!editor) return
    if (emittedRef.current === value) return
    const next = editorContent(value)
    if (editor.getHTML() === next) {
      emittedRef.current = value
      return
    }
    editor.commands.setContent(next, { emitUpdate: false })
    emittedRef.current = value
  }, [editor, value])

  return (
    <div className={['flex min-w-0 flex-col gap-2', className].filter(Boolean).join(' ')}>
      <label id={`${id}-etiqueta`} htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <div className="overflow-hidden rounded-sm border border-border bg-parchment focus-within:ring-2 focus-within:ring-marian-ink">
        <div
          role="toolbar"
          aria-label="Formato del texto"
          className="flex flex-wrap gap-1 border-b border-border bg-surface px-2 py-2 print:hidden"
        >
          <FormatButton
            label="Negrita"
            pressed={format.bold}
            shortcut="Control+B"
            onClick={() => editor?.chain().focus().toggleBold().run()}
          />
          <FormatButton
            label="Cursiva"
            pressed={format.italic}
            shortcut="Control+I"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          />
          <FormatButton
            label="Subrayado"
            pressed={format.underline}
            shortcut="Control+U"
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          />
          <FormatButton
            label="Viñetas"
            pressed={format.bullet}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          />
          <FormatButton
            label="Numerada"
            pressed={format.ordered}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          />
          <span aria-hidden="true" className="mx-1 hidden h-6 w-px self-center bg-border sm:block" />
          <FormatButton
            label="Deshacer"
            disabled={!format.undo}
            shortcut="Control+Z"
            onClick={() => editor?.chain().focus().undo().run()}
          />
          <FormatButton
            label="Rehacer"
            disabled={!format.redo}
            shortcut="Control+Shift+Z"
            onClick={() => editor?.chain().focus().redo().run()}
          />
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
