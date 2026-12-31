import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'

const NEW_YEAR_MESSAGE = {
  opening:
    'My lovely Somu, as we step into another beautiful year, I wish you endless happiness, countless reasons to smile, and dreams that turn into reality.',
  wishes:
    "May 2027 bring you beautiful beginnings, unforgettable memories, and all the love your heart deserves. No matter what this year holds, I hope your days are always filled with warmth, laughter, and little moments that make life magical.",
  poetic:
    "Like the first rose blooming after winter's embrace, may your life blossom with love, happiness, and endless grace.",
  heading: 'Happy New Year 2027, My Lovely Somu ❤️',
}

const MESSAGE_DELAY_MS = 30_000

// No titles, captions, counts or controls on screen: the sentences are the only text.
// (Press R to replay the growth.)
export default function App() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)
  const [showMessage, setShowMessage] = useState(false)

  useEffect(() => {
    loadFonts().then((stacks) => {
      const atlas = buildAtlas(languages, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const t0 = performance.now()
      const flower = buildFlower(atlas.entries, { density: small ? 0.6 : 1 })
      console.info(`[flower] ${flower.count} sentences · ${flower.languages} languages · ${(performance.now() - t0) | 0} ms`)
      setData({ atlas, flower })
    })

    const onKey = (e) => {
      if (e.key === 'r' || e.key === 'R') {
        setShowMessage(false)
        setPlayId((n) => n + 1)
      }
    }
    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    setShowMessage(false)
    const timer = window.setTimeout(() => {
      setShowMessage(true)
    }, MESSAGE_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [playId])

  return (
    <>
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
      >
        {data && (
          <Experience
            key={playId}
            atlas={data.atlas}
            flower={data.flower}
            playId={playId}
          />
        )}
      </Canvas>

      {showMessage && (
        <div className="birthday-message" role="status" aria-live="polite">
          <p className="lovely-message">
            {NEW_YEAR_MESSAGE.opening}
          </p>

          <p className="lovely-message">{NEW_YEAR_MESSAGE.wishes}</p>

          <p className="poetic-line">
            {NEW_YEAR_MESSAGE.poetic}
          </p>

          <h1 className="birthday-heading">
            {NEW_YEAR_MESSAGE.heading}
          </h1>
        </div>
      )}
    </>
  )
}