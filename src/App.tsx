import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import Coast, { skies, type Sky } from './Coast'
import { Heart } from './PixelArt'
import { Dock, PortfolioDialog, type Section } from './Portfolio'

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

function subscribeToMotion(update: () => void) {
  motionPreference.addEventListener('change', update)
  return () => motionPreference.removeEventListener('change', update)
}

function skyAt(time: Date, lat: number, lon: number): Sky {
  const rad = Math.PI / 180
  const start = Date.UTC(time.getFullYear(), 0, 0)
  const day = (Date.UTC(time.getFullYear(), time.getMonth(), time.getDate()) - start) / 864e5
  const hour = time.getHours() + time.getMinutes() / 60
  const gamma = (2 * Math.PI / 365) * (day - 1 + (hour - 12) / 24)
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma))
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma)
  const offset = -time.getTimezoneOffset() / 60
  const solar = hour + (eqtime + 4 * lon) / 60 - offset
  const angle = (solar - 12) * 15 * rad
  const cosZenith = Math.sin(lat * rad) * Math.sin(decl) + Math.cos(lat * rad) * Math.cos(decl) * Math.cos(angle)
  const elevation = 90 - Math.acos(Math.max(-1, Math.min(1, cosZenith))) / rad
  return elevation > 8 ? 'day' : elevation > -6 ? 'sunset' : 'night'
}

function localSky(time: Date, lat?: number, lon?: number) {
  return skyAt(time, lat ?? 0, lon ?? -time.getTimezoneOffset() / 4)
}

export default function App() {
  const [sky, setSky] = useState<Sky>(() => localSky(new Date()))
  const [section, setSection] = useState<Section | null>(null)
  const [hearts, setHearts] = useState(0)
  const still = useSyncExternalStore(subscribeToMotion, () => motionPreference.matches)
  const manual = useRef(false)
  const spot = useRef<[number, number] | null>(null)

  useEffect(() => {
    let active = true
    const update = () => {
      if (active && !manual.current) setSky(localSky(new Date(), spot.current?.[0], spot.current?.[1]))
    }
    navigator.geolocation?.getCurrentPosition(
      position => {
        spot.current = [position.coords.latitude, position.coords.longitude]
        update()
      },
      () => {},
      { timeout: 5000, maximumAge: 600000 },
    )
    const timer = window.setInterval(update, 60000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  function changeSky() {
    manual.current = true
    setSky(skies[(skies.indexOf(sky) + 1) % skies.length])
  }

  return (
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <div className="world" data-sky={sky}>
        <header className="topbar">
          <nav className="menu-links flex items-center" aria-label="Portfolio">
            <button type="button" aria-haspopup="dialog" onClick={() => setSection('work')}>Work</button>
            <button type="button" aria-haspopup="dialog" onClick={() => setSection('about')}>About</button>
            <button type="button" aria-haspopup="dialog" className="inline-flex items-center gap-1" onClick={() => setSection('contact')}>
              Contact <ArrowUpRight aria-hidden="true" />
            </button>
          </nav>
        </header>

        <main className="hero">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="name">Ahmed <span>Ben Abdallah</span></h1>
            <p className="subtitle">Indie game developer based in Tunisia</p>
          </motion.div>
          <Dock />
        </main>

        <section aria-label="Interactive landscape">
          <Coast sky={sky} still={still} />
          <button
            className="pet" type="button" aria-label="Pet the cat"
            onClick={() => setHearts(count => count + 1)}
          >
            {hearts > 0 && (
              <motion.span
                key={hearts}
                className="pet-heart pointer-events-none"
                animate={{ opacity: [0, 1, 1, 0], scale: [0.35, 1.16, 1, 0.95], y: [4, -10, -15, -36] }}
                transition={{ duration: 1.15, times: [0, 0.18, 0.7, 1] }}
                onAnimationComplete={() => setHearts(0)}
              >
                <Heart />
              </motion.span>
            )}
          </button>
        </section>

        <footer className="bottom-bar">
          <button type="button" className="sky-toggle" onClick={changeSky}>Change time of day</button>
        </footer>
        {section && <PortfolioDialog section={section} onSection={setSection} />}
      </div>
    </MotionConfig>
  )
}
