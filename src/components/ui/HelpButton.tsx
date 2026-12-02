import { Link, useLocation } from 'react-router-dom'

export function HelpButton() {
  const { pathname } = useLocation()
  if (pathname === '/ayuda') return null

  return (
    <Link
      to="/ayuda"
      aria-label="Ayuda"
      className="fixed right-4 bottom-4 z-30 flex size-11 items-center justify-center rounded-full border border-marian/30 bg-surface text-marian-ink shadow-[0_8px_20px_rgba(63,58,69,0.12)] outline-none hover:bg-marian-soft focus-visible:ring-2 focus-visible:ring-marian-ink focus-visible:ring-offset-2 focus-visible:ring-offset-ivory print:hidden"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M9.2 9.3a2.8 2.8 0 0 1 5.4 1c0 1.8-2.6 2.1-2.6 3.6" />
        <circle cx="12" cy="16.8" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    </Link>
  )
}
