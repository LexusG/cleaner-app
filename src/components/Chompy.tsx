/** Chompy — Swept The Job's crocodile mascot. Original, editable SVG. */
type Mood = 'happy' | 'wave' | 'oops' | 'sleepy'

export function Chompy({ mood = 'happy', size = 120 }: { mood?: Mood; size?: number }) {
  const eye = mood === 'sleepy' ? 'M-4 0 h8' : undefined
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Chompy the crocodile mascot (${mood})`}>
      {/* body */}
      <ellipse cx="60" cy="78" rx="34" ry="28" fill="#2f9e44" />
      <ellipse cx="60" cy="84" rx="22" ry="18" fill="#b7e3a8" />
      {/* head */}
      <ellipse cx="60" cy="44" rx="30" ry="24" fill="#37b24d" />
      {/* snout */}
      <ellipse cx="60" cy="56" rx="22" ry="12" fill="#2f9e44" />
      {/* mouth */}
      {mood === 'oops' ? (
        <ellipse cx="60" cy="59" rx="8" ry="5" fill="#14532d" />
      ) : (
        <path d="M44 58 Q60 68 76 58" stroke="#14532d" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {/* teeth */}
      <path d="M48 61 l3 4 l3 -4 M66 61 l3 4 l3 -4" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* eyes */}
      <circle cx="47" cy="34" r="9" fill="#fff" />
      <circle cx="73" cy="34" r="9" fill="#fff" />
      {eye ? (
        <>
          <path d={eye} transform="translate(47 34)" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
          <path d={eye} transform="translate(73 34)" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="49" cy="35" r="4" fill="#14532d" />
          <circle cx="71" cy="35" r="4" fill="#14532d" />
        </>
      )}
      {/* spikes */}
      <path d="M42 22 l6 -8 l6 8 M66 22 l6 -8 l6 8" fill="#2f9e44" />
      {/* waving arm + broom */}
      {mood === 'wave' && (
        <g>
          <path d="M92 66 Q104 52 100 40" stroke="#2f9e44" strokeWidth="8" fill="none" strokeLinecap="round" />
          <line x1="100" y1="40" x2="100" y2="18" stroke="#a9722c" strokeWidth="4" strokeLinecap="round" />
          <path d="M94 18 h12 l-2 -8 h-8 z" fill="#f2c14e" />
        </g>
      )}
    </svg>
  )
}

export function ChompyState({
  mood = 'happy',
  title,
  message,
  action,
}: {
  mood?: Mood
  title: string
  message: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-ink-600/10 bg-white p-8 text-center">
      <Chompy mood={mood} size={100} />
      <h3 className="text-lg font-extrabold text-navy-900">{title}</h3>
      <p className="max-w-sm text-sm text-ink-600">{message}</p>
      {action}
    </div>
  )
}
