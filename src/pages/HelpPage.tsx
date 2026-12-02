import { useCallback, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { itinerary } from '../data/loadItinerary.ts'
import { IconCross } from '../components/visual/IconCross.tsx'
import { IconRings } from '../components/visual/IconRings.tsx'
import { OrnamentDivider } from '../components/visual/OrnamentDivider.tsx'

const linkClass =
  'text-marian-ink underline decoration-gold underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-marian-ink'

function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={linkClass}>
      {children}
    </Link>
  )
}

function LineIcon({ children }: { children: ReactNode }) {
  return (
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
      {children}
    </svg>
  )
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0 text-gold transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function HelpSection({
  id,
  title,
  icon,
  initialOpen = false,
  children,
}: {
  id: string
  title: string
  icon: ReactNode
  initialOpen?: boolean
  children: ReactNode
}) {
  const initialOpenRef = useRef(initialOpen)
  const assign = useCallback((node: HTMLDetailsElement | null) => {
    if (node && initialOpenRef.current) node.open = true
  }, [])

  return (
    <details
      ref={assign}
      id={id}
      name="ayuda"
      className="group scroll-mt-6 rounded-md border border-gold-soft bg-parchment shadow-[0_10px_28px_rgba(63,58,69,0.05)]"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-marian-ink focus-visible:ring-inset sm:px-5 [&::-webkit-details-marker]:hidden [&::marker]:content-none">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-marian-soft text-marian-ink">
          {icon}
        </span>
        <h2 className="min-w-0 flex-1 font-serif text-2xl leading-tight font-medium">{title}</h2>
        <Chevron />
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-5 text-base leading-relaxed sm:px-5 sm:pb-6">{children}</div>
    </details>
  )
}

function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details name="ayuda-pregunta" className="rounded-sm border border-border bg-surface">
      <summary className="cursor-pointer list-none rounded-sm px-4 py-3 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-marian-ink focus-visible:ring-inset [&::-webkit-details-marker]:hidden [&::marker]:content-none">
        {question}
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-4">{children}</div>
    </details>
  )
}

export function HelpPage() {
  const { instructions } = itinerary.meta
  const email = itinerary.meta.deliveryEmail

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-center gap-4 text-center">
        <IconCross className="size-8 text-gold" />
        <h1 className="font-serif text-4xl leading-tight font-medium">Ayuda</h1>
        <OrnamentDivider className="w-36 sm:w-52" />
        <p className="max-w-xl text-base leading-relaxed">
          Unas notas para recorrer el cuaderno con calma. Esta página está en el menú, en Ayuda, y también en el botón ?
          de la esquina.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <HelpSection
          id="bienvenida"
          title="Bienvenida"
          initialOpen
          icon={<IconRings className="size-6" />}
        >
          <p>
            Este cuaderno es el {itinerary.meta.name.toLowerCase()}: 18 encuentros para hacer en pareja, a su ritmo. No hace falta una cuenta ni internet para leer y escribir. Los videos sí se cargan desde YouTube
            cuando hay conexión.
          </p>
          <p>
            Cada sesión pide unos {instructions.sessionMinutesMin} minutos. El camino completo son unas{' '}
            {instructions.totalHoursApprox} horas. Las 18 sesiones se hacen en los tiempos de la pareja, en un plazo de
            hasta un mes. Los encuentros van en tres bloques:
          </p>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            {itinerary.blocks.map((block) => (
              <li key={block.id}>{block.name}</li>
            ))}
          </ul>
          <p>Para recorrerlos:</p>
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>
              En la <TextLink to="/">portada</TextLink>, escriban sus nombres y pulsen Comenzar. Si ya hay algo
              escrito, el botón dice Continuar y abre el primer encuentro que todavía no está completo.
            </li>
            <li>
              Dentro del encuentro, lean la intención y pasen por los momentos: las indicaciones, la oración, las
              lecturas, el video si lo hay, y las preguntas.
            </li>
            <li>Escriban lo que van dialogando. Se guarda solo en este navegador, al poco de escribir.</li>
            <li>
              Al terminar, usen Siguiente para el encuentro que sigue, o vuelvan al{' '}
              <TextLink to="/itinerario">itinerario</TextLink> para elegir otro.
            </li>
            <li>
              Cuando quieran entregar el cuaderno, vayan a <TextLink to="/entrega">Entrega</TextLink>.
            </li>
          </ol>
          <p>
            Las cuatro sesiones con otras parejas y el retiro presencial van aparte. La portada y Entrega recuerdan
            esas citas; no se completan dentro de los 18 encuentros.
          </p>
        </HelpSection>

        <HelpSection
          id="navegar"
          title="Cómo navegar"
          icon={
            <LineIcon>
              <path d="M4 6.5h16" />
              <path d="M4 12h16" />
              <path d="M4 17.5h10" />
            </LineIcon>
          }
        >
          <p>El menú de arriba es el mismo en todas las páginas.</p>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>
              <TextLink to="/">Portada</TextLink>. Presentación, los tres bloques, los nombres de la pareja y el botón
              Comenzar o Continuar. También se puede importar un cuaderno.
            </li>
            <li>
              <TextLink to="/itinerario">Itinerario</TextLink>. El porcentaje de todo el camino y, en cada encuentro,
              Sin empezar, En curso o Completo. Toquen un encuentro para abrirlo.
            </li>
            <li>
              Encuentro. En el menú abre siempre el encuentro 1. Para seguir donde iban, usen Continuar en la portada o
              elijan el número en el itinerario.
            </li>
            <li>
              <TextLink to="/entrega">Entrega</TextLink>. La lista de los 18 encuentros, la carátula y el envío.
            </li>
          </ul>
          <p>
            Dentro de un encuentro, los momentos están en una fila (en el celular) o a la izquierda (en una pantalla
            grande). Anterior y Siguiente, arriba y abajo, cambian de encuentro. Al cerrar la página las respuestas
            siguen ahí. Al volver, Continuar abre el primer encuentro que todavía no está completo.
          </p>
        </HelpSection>

        <HelpSection
          id="completar"
          title="Cómo completar un encuentro"
          icon={
            <LineIcon>
              <path d="M5 19.5h14" />
              <path d="M7.5 16.5 16.2 7.8a1.6 1.6 0 0 1 2.3 0l.2.2a1.6 1.6 0 0 1 0 2.3L10 19l-3.2.7z" />
            </LineIcon>
          }
        >
          <p>
            Arriba del encuentro está la intención, en la tarjeta clara, y el tiempo estimado. Cada momento trae sus
            indicaciones. Lean con calma las lecturas y las oraciones. Algunas lecturas se despliegan al tocar el
            título.
          </p>
          <p>
            Si el momento tiene un video, se ve ahí mismo. Debajo está el enlace Ver en YouTube. Las letras de las
            canciones no se copian aquí: quedan el video y el enlace a la página del encuentro.
          </p>
          <p>
            Para oír una lectura o una oración, pulsen Escuchar. Pueden pausar, reanudar y detener. La velocidad está en
            0.8x, 1x y 1.2x, y pueden elegir la voz. El párrafo que suena queda marcado. Microsoft Edge suele traer
            voces en español más fiables: si no suena, abran este mismo archivo en Edge.
          </p>
          <p>
            Las respuestas van en los campos del momento. El rótulo dice el nombre de la persona A, el de la persona B,
            o Juntos. El editor tiene Negrita, Cursiva, Subrayado, Viñetas, Numerada, Deshacer y Rehacer. En los
            cuestionarios a veces se marca una escala o sí o no, y a veces se escribe.
          </p>
          <p>
            Las fotos y los videos son opcionales. En el campo que los pida, usen Elegir imagen, Elegir video o Elegir
            archivo, o arrastren el archivo a ese campo. También pueden pegar un enlace que empiece por https:// (por
            ejemplo un video de YouTube no listado) y pulsar Añadir enlace. Quitar saca ese archivo o ese enlace.
          </p>
          <p>
            Un archivo de unos 25 MB o más no se guarda: un correo admite unos 25 MB en total. Si pesa, comprímanlo o
            déjenlo como enlace. A partir de unos 8 MB la app avisa, y si todos los archivos del cuaderno se acercan a
            20 MB avisa otra vez, porque Gmail puede rechazar el envío (admite unos 25 MB). Conviene pocos videos;
            el resto puede ir como enlace. Las fotos y los videos no hacen falta para que el encuentro figure como
            completo: el porcentaje mira las respuestas escritas.
          </p>
        </HelpSection>

        <HelpSection
          id="guardado"
          title="Dónde se guarda"
          icon={
            <LineIcon>
              <path d="M6 4.5h9l3 3V19.5H6z" />
              <path d="M8.5 4.5V9h7" />
              <path d="M8.5 19.5v-5h7v5" />
            </LineIcon>
          }
        >
          <p>
            Lo que escriben se guarda solo en este navegador y en este dispositivo, al poco de soltar el teclado. Abajo
            de la página dice «Guardado en este equipo a las…». No hay un botón Guardar, ni una cuenta, ni una copia en
            internet.
          </p>
          <p>
            No borren los datos de navegación ni las cookies de este archivo. El cuaderno vive ahí. Lo que no hayan
            exportado se pierde si se limpian esos datos.
          </p>
          <p>
            Edge y Chrome no comparten el cuaderno. Otro computador, otro celular, otro perfil o una ventana de incógnito
            empiezan vacíos: la ventana privada olvida el cuaderno al cerrarse. Para llevar el trabajo a otro lado,
            exporten e importen.
          </p>
          <p>
            La versión web y el HTML local guardan los datos por separado. Lo escrito en una no aparece en la otra.
            Para pasar las respuestas, usen Exportar e Importar.
          </p>
          <p>Si aparece «No se pudo guardar en este equipo», revisen que no estén en incógnito y que el navegador permita guardar datos de este archivo.</p>
        </HelpSection>

        <HelpSection
          id="exportar"
          title="Exportar el cuaderno"
          icon={
            <LineIcon>
              <path d="M12 4.5v10" />
              <path d="m8 11 4 4 4-4" />
              <path d="M5 19.5h14" />
            </LineIcon>
          }
        >
          <p>
            Exportar crea una copia para enviarla o guardarla fuera del navegador. Se hace en{' '}
            <TextLink to="/entrega">Entrega</TextLink>, con el botón Exportar cuaderno. También aparece dentro del aviso
            de importación, como Exportar lo de este equipo.
          </p>
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>Abran Entrega.</li>
            <li>Pulsen Exportar cuaderno y esperen a «Preparando el archivo…».</li>
            <li>
              Si no hay fotos ni videos guardados como archivo, el navegador descarga <strong>respuestas.json</strong>.
              Un enlace de YouTube no cuenta como archivo: el cuaderno sigue siendo JSON.
            </li>
            <li>
              Si hay al menos una foto o un video guardado en este equipo, descarga <strong>cuaderno.zip</strong>.
              Dentro van respuestas.json y la carpeta media, con los archivos. No hace falta abrir el ZIP ni cambiar lo
              de adentro.
            </li>
            <li>
              El archivo queda en la carpeta de descargas del navegador, con ese nombre. Si el navegador pregunta,
              elijan la carpeta. Pueden renombrarlo, por ejemplo con sus nombres, antes de enviarlo. Si es un ZIP,
              conserven la terminación .zip.
            </li>
          </ol>
          <p>
            La página confirma «Listo:» y el nombre del archivo. Si el cuaderno se acerca a 20 MB, avisa antes de que
            el correo lo rechace. Si alguna foto ya no está en este equipo, avisa que ese archivo no entra en la
            descarga.
          </p>
        </HelpSection>

        <HelpSection
          id="importar"
          title="Importar un cuaderno"
          icon={
            <LineIcon>
              <path d="M12 15.5V5.5" />
              <path d="m8 9 4-4 4 4" />
              <path d="M5 19.5h14" />
            </LineIcon>
          }
        >
          <p>
            Importar trae a este navegador un cuaderno que ya exportaron. Pueden hacerlo en la portada, en el itinerario
            o en Entrega. Antes, exporten lo que ya tengan aquí: es el respaldo si después quieren volver atrás.
          </p>
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>Abran la portada, el itinerario o Entrega.</li>
            <li>
              Pulsen Importar cuaderno y elijan el archivo, o arrástrenlo sobre esa página. Sirve un respuestas.json o
              un ZIP que lo traiga dentro. En un encuentro, arrastrar no importa el cuaderno: ahí el arrastre es para
              fotos y videos del campo.
            </li>
            <li>
              Si este navegador está vacío, el archivo entra directo. Si ya hay un cuaderno distinto, no se borra nada
              hasta que ustedes elijan.
            </li>
          </ol>
          <p>El aviso «Este equipo ya tiene un cuaderno» ofrece tres caminos:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>Quedarme con este equipo. Deja todo como está. Escape hace lo mismo.</li>
            <li>
              Cargar el archivo importado. Reemplaza los textos y los archivos de este equipo por los del archivo. Si
              quieren una copia de lo de aquí, pulsen antes Exportar lo de este equipo.
            </li>
            <li>
              Fusionar por fecha. En cada respuesta queda la más reciente. Si la fecha coincide, se queda la de este
              equipo. Los nombres siguen el cuaderno con la actividad más reciente.
            </li>
          </ul>
          <p>
            Si el JSON nombra fotos o videos pero no los trae, la app avisa: las respuestas se leyeron, y las fotos hay
            que importarlas con el ZIP. Un archivo que no es el cuaderno dice «No se pudo leer el cuaderno».
          </p>
        </HelpSection>

        <HelpSection
          id="compartir"
          title="Compartir y enviar"
          icon={
            <LineIcon>
              <path d="M5 7.5h14v11H5z" />
              <path d="m5.5 8 6.5 5.5L18.5 8" />
            </LineIcon>
          }
        >
          <p>
            El cuaderno no se sincroniza solo entre los dos. Quien escribe exporta el JSON o el ZIP y se lo pasa a la
            otra persona como cualquier archivo: correo, mensaje o una memoria. La otra persona abre este mismo archivo
            HTML en su navegador y lo importa.
          </p>
          <p>
            Si los dos escribieron en equipos distintos, cada uno exporte primero un respaldo. Luego importen y elijan
            Fusionar por fecha, para que en cada respuesta quede la más reciente.
          </p>
          <p>
            Para la entrega a la Vicaría, vayan a <TextLink to="/entrega">Entrega</TextLink>, exporten el cuaderno y
            pulsen Escribir a {email}. Se abre el correo con el asunto y el texto. El archivo no se adjunta solo:
            después de exportar, añádanlo ustedes al mensaje.
          </p>
        </HelpSection>

        <HelpSection
          id="entrega"
          title="Entrega e impresión"
          icon={
            <LineIcon>
              <path d="M7 4.5h10v6H7z" />
              <path d="M6 10.5h12v4H6z" />
              <path d="M8 14.5h8V20H8z" />
            </LineIcon>
          }
        >
          <p>
            <TextLink to="/entrega">Entrega</TextLink> reúne la lista de los 18 encuentros, con el mismo estado y el
            porcentaje, la carátula del cuaderno y, más abajo, las respuestas.
          </p>
          <p>
            La carátula lleva los nombres, la fecha y los encuentros hechos. Es el frontispicio del cuaderno de la
            pareja. No es el certificado oficial de la Vicaría.
          </p>
          <p>Para dejar un PDF:</p>
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>Abran Entrega.</li>
            <li>Pulsen Guardar como PDF. Se abre el cuadro de impresión del navegador.</li>
            <li>En el destino, elijan Guardar como PDF (o Microsoft Print to PDF) y confirmen.</li>
          </ol>
          <p>
            La primera página impresa es la carátula. Después van las respuestas. El menú y los botones no salen. Las
            fotos de este equipo se imprimen en pequeño. Los videos no: se indica el nombre del archivo o el enlace.
          </p>
        </HelpSection>

        <HelpSection
          id="preguntas"
          title="Preguntas frecuentes"
          icon={
            <LineIcon>
              <circle cx="12" cy="12" r="9" />
              <path d="M9.2 9.3a2.8 2.8 0 0 1 5.4 1c0 1.8-2.6 2.1-2.6 3.6" />
              <circle cx="12" cy="16.8" r="0.7" fill="currentColor" stroke="none" />
            </LineIcon>
          }
        >
          <FaqItem question="No veo mis respuestas en otro equipo">
            <p>
              Cada navegador y cada dispositivo tiene su propia copia. El otro equipo no las lee solo. En el equipo
              donde escribieron, vayan a Entrega y exporten. En el otro, importen ese archivo. Si allá también había
              respuestas, exporten antes un respaldo y, al importar, elijan Fusionar por fecha.
            </p>
            <p>
              Edge y Chrome, aunque estén en el mismo computador, son dos cuadernos distintos. Una ventana de incógnito
              o borrar los datos del sitio también deja la página en blanco.
            </p>
          </FaqItem>
          <FaqItem question="El archivo pesa demasiado">
            <p>
              Un archivo de unos 25 MB o más no entra en el cuaderno. Si todo lo adjunto se acerca a 20 MB, el correo
              puede rechazarlo: Gmail admite unos 25 MB. Quiten algún video con el botón Quitar, comprímanlo, o
              sustitúyanlo por un enlace (Añadir enlace). Vuelvan a exportar. Los enlaces no engordan el ZIP.
            </p>
          </FaqItem>
          <FaqItem question="No suena la voz">
            <p>
              Escuchar está en las lecturas y en las oraciones, no en todos los textos. Suban el volumen y prueben otra
              voz en la lista. Si el navegador no tiene voces en español, la app lo dice. Microsoft Edge es la opción
              más segura: abran allí el mismo archivo HTML y pulsen Escuchar otra vez. Si la frase se corta, pulsen
              Escuchar de nuevo.
            </p>
          </FaqItem>
          <FaqItem question="El import falla">
            <p>
              El archivo tiene que ser el respuestas.json que descargó esta app, o un cuaderno.zip que todavía traiga
              ese JSON dentro, sin haberlo sacado de la carpeta. Un Word, un PDF o un ZIP reordenado no sirven. El aviso
              es «No se pudo leer el cuaderno. Elige un respuestas.json o un ZIP que lo contenga.»
            </p>
            <p>
              Si el archivo sí es el cuaderno y aparece «No se pudo guardar el cuaderno en este equipo», revisen que no
              estén en incógnito y que el navegador permita guardar datos. Exporten primero lo que ya tengan aquí, por
              si acaso, y vuelvan a intentar.
            </p>
          </FaqItem>
          <p>{instructions.support}</p>
        </HelpSection>
      </div>
    </div>
  )
}
