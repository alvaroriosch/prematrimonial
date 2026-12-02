type SourceLinkProps = {
  href: string
  children?: string
}

export function SourceLink({ href, children = 'Fuente' }: SourceLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      {...(children === href ? {} : { 'data-print-href': '' })}
      className="text-marian-ink underline decoration-marian-ink/50 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
    >
      {children}
    </a>
  )
}
