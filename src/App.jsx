import { useState } from 'react'
import { useEnterKey } from './hooks/useEnterKey'
import WelcomeScene from './scenes/WelcomeScene'
import RecruiterView from './scenes/RecruiterView'
import DevView from './scenes/DevView'
import ThreeStateToggle from './components/ThreeStateToggle'
import TopBar from './components/TopBar'
import BackButton from './components/BackButton'
import ShutterOverlay from './components/ShutterOverlay'

function App() {
  const [view, setView]               = useState('welcome')   // which scene is active
  const [selected, setSelected]       = useState(null)        // which orb was clicked
  const [transitioning, setTransitioning] = useState(false)   // is shutter playing?
  const [transitionColor, setTransitionColor] = useState('#0c0a10')

  function switchTo(next) {
  if (next === view || transitioning) return
  if (next === 'welcome') setSelected(null)
  runTransition(next)
}
function confirm() {
  if (!selected) return
  runTransition(selected)
}

  function runTransition(next) {
  setTransitioning(true)

  // Pick the shutter color based on destination
  setTransitionColor(
    next === 'dev'       ? '#ff8a3d' :   // orange for dev
    next === 'recruiter' ? '#d4ff57' :   // yellow-green for recruiter
    '#ede8e3'                             // off-white back to welcome
  )

  // Phase 1: shutter closes over 460ms
  setTimeout(() => {
    setView(next)            // swap the scene while it's hidden
    if (next === 'welcome') setSelected(null)

    // Phase 2: shutter opens over 480ms
    setTimeout(() => setTransitioning(false), 480)
  }, 460)
}

  useEnterKey(view === 'welcome' && !!selected && !transitioning, confirm)

  return (
  <div style={{ position: 'absolute', inset: 0, background: '#0c0a10', overflow: 'hidden' }}>

    {/* Layer 1 — The active scene */}
    <div style={{ position: 'absolute', inset: 0 }}>
      {view === 'welcome'   && <WelcomeScene selected={selected} onSelect={setSelected} onConfirm={confirm} />}
      {view === 'recruiter' && <RecruiterView />}
      {view === 'dev'       && <DevView />}
    </div>

    {/* Layer 2 — Top bar (welcome only) and pill toggle */}
    {view === 'welcome' && <TopBar />}
    <ThreeStateToggle view={view} setView={switchTo} />

    {/* Layer 3 — Back button (only when in a view) */}
    {view !== 'welcome' && (
      <BackButton onClick={() => switchTo('welcome')} view={view} />
    )}

    {/* Layer 4 — Shutter overlay, highest z-index */}
    <ShutterOverlay active={transitioning} color={transitionColor} />

  </div>
)

}
export default App
