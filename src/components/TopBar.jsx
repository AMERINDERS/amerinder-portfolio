import ResumeButton from './ResumeButton'

export default function TopBar() {
  return (
    <div data-main-header style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '24px 32px 0',
      zIndex: 90,
      pointerEvents: 'none',
    }}>

      <div className="mono" style={{
        display: 'flex', alignItems: 'center', gap: 10,
        fontSize: 12, letterSpacing: '0.22em', color: '#ffffff',
      }}>
        <span style={{
          width: 8, height: 8, borderRadius: '50%',
          background: '#d4ff57', boxShadow: '0 0 8px #d4ff57aa',
          display: 'inline-block',
        }} />
        AMERINDER.SINGH
      </div>

      <ResumeButton />

    </div>
  )
}
