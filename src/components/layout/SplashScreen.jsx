import { useEffect, useState } from 'react'
import { ICON_PATHS } from '../ui/Icon'

const SEEN_KEY = 'flowforge.splashSeen'

const NODES = [
  { id: 'trigger', x: 8, y: 46, color: '#10b981', icon: 'bolt', lit: 0.8 },
  { id: 'ai', x: 136, y: 46, color: '#8b5cf6', icon: 'sparkles', lit: 1.55 },
  { id: 'mail', x: 264, y: 6, color: '#f59e0b', icon: 'mail', lit: 2.25 },
  { id: 'chat', x: 264, y: 86, color: '#f59e0b', icon: 'chat', lit: 2.25 },
]

const EDGES = [
  { d: 'M56 70H136', delay: 0.7 },
  { d: 'M184 70C224 70 224 30 264 30', delay: 0.9 },
  { d: 'M184 70C224 70 224 110 264 110', delay: 0.9 },
]

const PACKETS = [
  { name: 'splash-packet-1', delay: 1 },
  { name: 'splash-packet-2', delay: 1.7 },
  { name: 'splash-packet-3', delay: 1.7 },
]

const hasSeen = () => {
  try {
    return Boolean(sessionStorage.getItem(SEEN_KEY))
  } catch {
    return false
  }
}

const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    return
  }
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function SplashScreen() {
  const [phase, setPhase] = useState(() => (hasSeen() ? 'gone' : 'show'))

  useEffect(() => {
    if (phase !== 'show') return undefined
    const timer = setTimeout(() => setPhase('leaving'), prefersReducedMotion() ? 900 : 3600)
    return () => clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'leaving') return undefined
    const timer = setTimeout(() => {
      markSeen()
      setPhase('gone')
    }, 500)
    return () => clearTimeout(timer)
  }, [phase])

  if (phase === 'gone') return null

  return (
    <div
      role="presentation"
      onClick={() => setPhase('leaving')}
      style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '22px 22px' }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950 transition-opacity duration-500 ${
        phase === 'leaving' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <svg
        viewBox="0 0 320 140"
        overflow="visible"
        aria-hidden="true"
        className="h-auto"
        style={{ width: 'min(86vw, 420px)', aspectRatio: '320 / 140' }}
      >
        {EDGES.map((edge) => (
          <path
            key={edge.d}
            d={edge.d}
            pathLength="1"
            fill="none"
            stroke="#334155"
            strokeWidth="2"
            strokeLinecap="round"
            className="splash-edge"
            style={{ animationDelay: `${edge.delay}s` }}
          />
        ))}

        {NODES.map((node, index) => (
          <g key={node.id} className="splash-node" style={{ animationDelay: `${index * 0.12}s` }}>
            <rect x={node.x} y={node.y} width="48" height="48" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="2" />
            <rect
              x={node.x}
              y={node.y}
              width="48"
              height="48"
              rx="12"
              fill={node.color}
              fillOpacity="0.12"
              stroke={node.color}
              strokeWidth="2"
              className="splash-lit"
              style={{ animationDelay: `${node.lit}s` }}
            />
            <rect
              x={node.x}
              y={node.y}
              width="48"
              height="48"
              rx="12"
              fill="none"
              stroke={node.color}
              strokeWidth="2"
              className="splash-ring"
              style={{ animationDelay: `${node.lit}s` }}
            />
            <g
              transform={`translate(${node.x + 12} ${node.y + 12})`}
              fill="none"
              stroke={node.color}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {ICON_PATHS[node.icon]}
            </g>
          </g>
        ))}

        {[NODES[2], NODES[3]].map((node) => (
          <g key={`badge-${node.id}`} className="splash-badge" style={{ animationDelay: '2.3s' }}>
            <circle cx={node.x + 48} cy={node.y} r="8" fill="#10b981" stroke="#020617" strokeWidth="2" />
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              transform={`translate(${node.x + 42} ${node.y - 6}) scale(0.5)`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}

        {PACKETS.map((packet) => (
          <g key={packet.name} className={`splash-packet ${packet.name}`} style={{ animationDelay: `${packet.delay}s` }}>
            <circle r="9" fill="#38bdf8" opacity="0.25" />
            <circle r="4" fill="#38bdf8" />
          </g>
        ))}
      </svg>

      <h1
        className="splash-title mt-6 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl"
        style={{ animationDelay: '2.3s' }}
      >
        FlowForge Studio
      </h1>
      <p className="splash-title mt-2 px-6 text-center text-sm text-slate-400" style={{ animationDelay: '4.5s' }}>
        Connect triggers, AI and actions. No code.
      </p>
      <div className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-slate-800">
        <div className="splash-bar h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-500" />
      </div>
    </div>
  )
}