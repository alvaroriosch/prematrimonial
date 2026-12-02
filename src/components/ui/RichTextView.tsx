import { sanitizeRichText, toStoredRichText } from '../../lib/richText.ts'

export function RichTextView({ html }: { html: string }) {
  const clean = sanitizeRichText(toStoredRichText(html))
  if (!clean) return null
  return <div className="rich-text text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: clean }} />
}
