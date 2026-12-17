import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Copy, X } from 'lucide-react'
import { motion } from 'motion/react'

const profiles = [
  { icon: 'itch', name: 'itch.io', href: 'https://carthagea.itch.io/' },
  { icon: 'linkedin-v2', name: 'LinkedIn', href: 'https://www.linkedin.com/in/ahmed-ben-abdallah-dev/' },
  { icon: 'x', name: 'X', href: 'https://x.com/carthageadev' },
  { icon: 'maps', name: 'Tunisia', href: 'https://maps.apple.com/place?auid=9826624420830457525' },
  { icon: 'reddit', name: 'Reddit', href: 'https://www.reddit.com/user/CarthageaDev/' },
  { icon: 'github', name: 'GitHub', href: 'https://github.com/carthageadev' },
]

const projects = [
  {
    title: 'Strata',
    description: 'Paint pixel-art terrain directly in Unity.',
    image: 'strata',
    url: 'strata-basic',
  },
  {
    title: 'Mini Donjon!',
    description: 'An endless dungeon crawler built in 48 hours.',
    image: 'mini-donjon',
    url: 'donjon-chronicles',
  },
  {
    title: 'Soul Solstice',
    description: 'Switch between body and spirit to solve puzzles.',
    image: 'soul-solstice',
    url: 'soul-solstice',
  },
]

const email = 'AhmedDev@email.com'
const headings = { work: 'Selected work', about: 'About me', contact: 'Get in touch' }
export type Section = keyof typeof headings

export function Dock() {
  const [active, setActive] = useState<number | null>(null)

  return (
    <nav className="dock flex items-center justify-center" aria-label="Find me online">
      {profiles.map(({ name, href, icon }, i) => {
        const distance = active === null ? Infinity : Math.abs(active - i)
        return (
          <motion.a
            key={name}
            href={href}
            aria-label={icon === 'maps' ? 'Tunisia on Apple Maps' : name}
            target="_blank"
            rel="noreferrer"
            className="shortcut relative block"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.15 + i * 0.045, ease: [0.22, 1, 0.36, 1] }}
            onPointerEnter={event => event.pointerType !== 'touch' && setActive(i)}
            onPointerLeave={() => setActive(null)}
            onFocus={event => event.currentTarget.matches(':focus-visible') && setActive(i)}
            onBlur={() => setActive(null)}
            data-current={distance === 0}
          >
            <motion.img
              src={`/icons/${icon}.png`}
              onError={event => {
                const original = `https://ahmedd.is-a.dev/icons/${icon}.png`
                if (event.currentTarget.src !== original) event.currentTarget.src = original
              }}
              alt=""
              draggable={false}
              className="size-full select-none"
              animate={{
                y: distance === 0 ? '-15%' : distance === 1 ? '-5%' : '0%',
                scale: distance === 0 ? 1.22 : distance === 1 ? 1.065 : 1,
              }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            />
            <span className="tip" aria-hidden="true">{name} <ArrowUpRight size={13} /></span>
          </motion.a>
        )
      })}
    </nav>
  )
}

function Work() {
  return (
    <>
      <ul className="project-list">
        {projects.map(({ title, description, image, url }) => (
          <li key={url}>
            <a className="project flex items-center" href={profiles[0].href + url} target="_blank" rel="noreferrer">
              <img width="110" height="82" src={`/work/${image}.webp`} alt="" />
              <div className="grow">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <ArrowUpRight aria-hidden="true" size={20} className="shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      <a href={profiles[0].href} target="_blank" rel="noreferrer" className="text-action">
        See all on itch.io <ArrowUpRight size={17} />
      </a>
    </>
  )
}

function Contact() {
  const [status, setStatus] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Copied')
    } catch {
      setStatus('Select the address to copy it')
    }
  }

  useEffect(() => {
    if (!status) return
    const timer = window.setTimeout(() => setStatus(''), 2400)
    return () => window.clearTimeout(timer)
  }, [status])

  return (
    <>
      <p className="bio">Have a project in mind, or want to talk games? Send me a note.</p>
      <div className="email-row flex items-center justify-between gap-3">
        <a className="select-all" href={`mailto:${email}`}>{email}</a>
        <button type="button" className="copy-icon grid place-items-center" onClick={copy} aria-label="Copy email address">
          {status === 'Copied' ? <Check size={19} /> : <Copy size={18} />}
          <span role="status">{status}</span>
        </button>
      </div>
      <a className="text-action" target="_blank" rel="noreferrer" href={profiles[1].href}>
        Connect on LinkedIn <ArrowUpRight size={17} />
      </a>
    </>
  )
}

type DialogProps = {
  section: Section
  onSection: (section: Section | null) => void
}

export function PortfolioDialog({ section, onSection }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="portfolio-dialog"
      aria-labelledby="panel-title"
      onCancel={() => onSection(null)}
      onClick={event => { if (event.target === event.currentTarget) onSection(null) }}
    >
      <div className="panel-content">
        <div className="panel-heading flex items-center justify-between gap-4">
          <h2 id="panel-title" aria-live="polite">{headings[section]}</h2>
          <button autoFocus type="button" aria-label="Close" className="close-icon grid place-items-center" onClick={() => onSection(null)}>
            <X size={21} />
          </button>
        </div>
        {section === 'work' && <Work />}
        {section === 'about' && (
          <>
            <p className="bio">
              I&apos;m Ahmed Ben Abdallah. I make games in <a href={profiles[3].href} target="_blank" rel="noreferrer">Tunisia</a> and publish them as CarthageaDev.
            </p>
            <p className="bio">
              For Kenney Jam, I spent a weekend building an endless dungeon called Mini Donjon! I also make tools for other developers, like Strata, a pixel-art terrain painter for Unity.
            </p>
            <button type="button" className="text-action" onClick={() => onSection('work')}>
              Explore my work <ArrowRight size={17} />
            </button>
          </>
        )}
        {section === 'contact' && <Contact />}
      </div>
    </dialog>
  )
}