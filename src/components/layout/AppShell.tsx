import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { itinerary } from '../../data/loadItinerary.ts'
import { useNotebook } from '../../hooks/notebookContext.ts'
import { HelpButton } from '../ui/HelpButton.tsx'
import { ImportConflictDialog } from '../ui/ImportConflictDialog.tsx'
import { StainedGlassHeader } from '../visual/StainedGlassHeader.tsx'

function clock(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('es', { hour: 'numeric', minute: '2-digit' }).format(date)
}

function linkClass({ isActive }: { isActive: boolean }) {
  return [
    'rounded-sm px-1 py-1 text-base outline-none',
    'focus-visible:ring-2 focus-visible:ring-marian-ink focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
    isActive
      ? 'underline decoration-rose decoration-1 underline-offset-8'
      : 'hover:text-marian-ink',
  ].join(' ')
}

export function AppShell() {
  const { pathname } = useLocation()
  const { savedAt, persistError, resolvedNote } = useNotebook()
  const savedText = savedAt ? clock(savedAt) : null
  const pageHasTitle = pathname === '/' || pathname === '/itinerario'
  const onEncounter = pathname.startsWith('/encuentro/')
  const onDelivery = pathname === '/entrega'
  const onHelp = pathname === '/ayuda'

  useEffect(() => {
    if (onEncounter) return
    document.title = onHelp ? `Ayuda · ${itinerary.meta.name}` : itinerary.meta.name
  }, [onEncounter, onHelp])

  return (
    <div className="min-h-screen bg-ivory font-sans text-base text-text">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2 focus:outline-none focus:ring-2 focus:ring-marian-ink"
      >
        Saltar al contenido
      </a>
      <header className="print:hidden">
        <StainedGlassHeader>
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-5 py-4 text-center">
            {pageHasTitle ? null : (
              <Link
                to="/"
                className="font-serif text-xl leading-tight font-medium outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
              >
                {itinerary.meta.name}
              </Link>
            )}
            <nav aria-label="Secciones" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
              <NavLink to="/" end className={linkClass}>
                Portada
              </NavLink>
              <NavLink to="/itinerario" className={linkClass}>
                Itinerario
              </NavLink>
              <NavLink
                to="/encuentro/1"
                className={({ isActive }) => linkClass({ isActive: isActive || onEncounter })}
              >
                Encuentro
              </NavLink>
              <NavLink to="/entrega" className={linkClass}>
                Entrega
              </NavLink>
              <NavLink to="/ayuda" className={linkClass}>
                Ayuda
              </NavLink>
            </nav>
          </div>
        </StainedGlassHeader>
      </header>
      <main
        id="contenido"
        className={`mx-auto w-full py-8 pr-20 pl-5 sm:py-12 sm:pl-8 xl:px-8 print:px-5! print:py-8! xl:print:px-8! ${onEncounter ? 'max-w-5xl' : 'max-w-3xl'}`}
      >
        {!onDelivery && !pageHasTitle ? (
          <p className="mb-8 hidden text-center font-serif text-2xl leading-tight print:block">
            {itinerary.meta.name}
          </p>
        ) : null}
        <Outlet />
        {persistError ? (
          <p role="alert" className="mt-10 text-center text-base text-text-muted print:hidden">
            {persistError}
          </p>
        ) : savedText ? (
          <p role="status" className="mt-10 text-center text-base text-text-muted print:hidden">
            Guardado en este equipo a las {savedText}
          </p>
        ) : null}
        {resolvedNote ? (
          <p role="status" className="mt-6 text-center text-base text-text-muted print:hidden">
            {resolvedNote}
          </p>
        ) : null}
      </main>
      <HelpButton />
      <ImportConflictDialog />
    </div>
  )
}
