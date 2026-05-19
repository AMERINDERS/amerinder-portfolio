export default function ShutterOverlay({ active, color }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      pointerEvents: active ? 'auto' : 'none',
    }}>

      {/* Top-left triangle */}
      <div style={{
        position: 'absolute', inset: 0,
        background: '#0c0a10',
        clipPath: 'polygon(0 0, 100% 0, 0 100%)',
        transform: active ? 'translate(0,0)' : 'translate(-105%, -105%)',
        transition: 'transform 460ms cubic-bezier(.7,0,.3,1)',
        willChange: 'transform',
      }}>
        <div style={{
          position: 'absolute', width: 4, height: '141%',
          top: '-20%', right: '-2px',
          background: color, opacity: 0.9,
          transformOrigin: 'top right',
          transform: 'rotate(45deg)',
        }} />
      </div>

      {/* Bottom-right triangle */}
      <div style={{
        position: 'absolute', inset: 0,
        background: '#0c0a10',
        clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
        transform: active ? 'translate(0,0)' : 'translate(105%, 105%)',
        transition: 'transform 460ms cubic-bezier(.7,0,.3,1) 60ms',
        willChange: 'transform',
      }}>
        <div style={{
          position: 'absolute', width: 4, height: '141%',
          bottom: '-20%', left: '-2px',
          background: color, opacity: 0.9,
          transformOrigin: 'bottom left',
          transform: 'rotate(45deg)',
        }} />
      </div>

    </div>
  )
}
