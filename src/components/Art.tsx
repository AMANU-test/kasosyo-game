// Hand-drawn SVG art, first sketched in Gemini Canvas (Nov 2026) and ported here.

/** The KaSosyo "Tree of Wisdom": a potted plant that grows in 4 stages. Fruits are plain mangga-gold, not ₱ coins, so growth never reads as a promise of returns. */
export function WisdomTree({ stage, watering, label }: { stage: 1 | 2 | 3 | 4; watering: boolean; label: string }) {
  return (
    <svg
      viewBox="0 0 260 175"
      className={`mx-auto h-auto w-full max-w-[235px] transition-transform duration-500 ${watering ? 'scale-105' : ''}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id="sunGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFCE42" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFCE42" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="potGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D96B43" />
          <stop offset="50%" stopColor="#E67E53" />
          <stop offset="100%" stopColor="#B8522E" />
        </linearGradient>
        <linearGradient id="canopyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#45A29E" />
          <stop offset="100%" stopColor="#1F6670" />
        </linearGradient>
      </defs>

      <circle cx="130" cy="72" r="64" fill="url(#sunGlow)" />
      <circle cx="62" cy="48" r="2.5" fill="#FFCE42" opacity="0.8" />
      <circle cx="198" cy="42" r="3" fill="#31838E" opacity="0.45" />
      <circle cx="208" cy="78" r="2" fill="#EE474E" opacity="0.55" />
      <circle cx="52" cy="84" r="2" fill="#6A4C9C" opacity="0.45" />

      {watering && (
        <g fill="#31838E" className="rise">
          <path d="M95 28 C95 28 89 36 89 40 A6 6 0 0 0 101 40 C101 36 95 28 95 28 Z" opacity="0.85" />
          <path d="M130 18 C130 18 124 26 124 30 A6 6 0 0 0 136 30 C136 26 130 18 130 18 Z" opacity="0.95" />
          <path d="M165 28 C165 28 159 36 159 40 A6 6 0 0 0 171 40 C171 36 165 28 165 28 Z" opacity="0.85" />
        </g>
      )}

      {stage === 1 && (
        <g>
          <ellipse cx="130" cy="117" rx="11" ry="7" fill="#FFCE42" stroke="#8C5811" strokeWidth="1.5" />
          <path d="M124 117 Q130 113 136 117" fill="none" stroke="#8C5811" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M130 110 Q130 102 135 99" fill="none" stroke="#31838E" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="138" cy="98" rx="5" ry="2.8" transform="rotate(-20 138 98)" fill="#45A29E" />
        </g>
      )}

      {stage === 2 && (
        <g>
          <path d="M130 120 Q128 96 130 78" fill="none" stroke="#2A7680" strokeWidth="4" strokeLinecap="round" />
          <path d="M129 94 C112 92 103 80 108 72 C116 70 126 80 129 94 Z" fill="#45A29E" />
          <path d="M130 86 C147 82 157 70 151 62 C143 60 133 72 130 86 Z" fill="#31838E" />
          <circle cx="130" cy="75" r="4.5" fill="#FFCE42" />
        </g>
      )}

      {stage === 3 && (
        <g>
          <path d="M125 122 L127 82 L133 82 L135 122 Z" fill="#7A4E2D" />
          <circle cx="114" cy="74" r="20" fill="#2A7680" />
          <circle cx="146" cy="74" r="20" fill="#2A7680" />
          <circle cx="130" cy="58" r="24" fill="url(#canopyGrad)" />
          <circle cx="127.5" cy="96" r="1.4" fill="#FFFDF7" />
          <circle cx="132.5" cy="96" r="1.4" fill="#FFFDF7" />
          <path d="M128 100 Q130 102.5 132 100" fill="none" stroke="#FFFDF7" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="143" cy="54" r="4.5" fill="#FFCE42" />
        </g>
      )}

      {stage === 4 && (
        <g>
          <path d="M118 122 Q124 114 124 76 L136 76 Q136 114 142 122 Z" fill="#6E4223" />
          <path d="M127 88 L112 74" stroke="#6E4223" strokeWidth="4" strokeLinecap="round" />
          <path d="M133 86 L149 72" stroke="#6E4223" strokeWidth="4" strokeLinecap="round" />
          <circle cx="98" cy="68" r="24" fill="#1F6670" />
          <circle cx="162" cy="68" r="24" fill="#1F6670" />
          <circle cx="114" cy="48" r="26" fill="#2A7680" />
          <circle cx="146" cy="48" r="26" fill="#2A7680" />
          <circle cx="130" cy="36" r="28" fill="url(#canopyGrad)" />
          <path d="M124 91 Q126.5 89 128.5 91" fill="none" stroke="#FFFDF7" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M131.5 91 Q133.5 89 136 91" fill="none" stroke="#FFFDF7" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M126.5 96 Q130 100 133.5 96" fill="none" stroke="#FFCE42" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="104" cy="56" r="5" fill="#FFCE42" />
          <circle cx="155" cy="54" r="5" fill="#FFCE42" />
          <circle cx="130" cy="26" r="5" fill="#FFCE42" />
          <circle cx="118" cy="40" r="3.5" fill="#EE474E" />
          <circle cx="144" cy="38" r="3.5" fill="#FFCE42" />
          <circle cx="92" cy="70" r="3.5" fill="#FFCE42" />
          <circle cx="166" cy="70" r="3.5" fill="#EE474E" />
        </g>
      )}

      <ellipse cx="130" cy="164" rx="54" ry="6" fill="#17282B" opacity="0.1" />
      <ellipse cx="130" cy="122" rx="42" ry="7" fill="#4A321F" />
      <path d="M92 126 L168 126 L160 162 C159 164 157 165 154 165 L106 165 C103 165 101 164 100 162 Z" fill="url(#potGrad)" />
      <rect x="86" y="119" width="88" height="10" rx="5" fill="#E67E53" />
      <rect x="95" y="136" width="70" height="3.5" rx="1.75" fill="#FFCE42" opacity="0.85" />
    </svg>
  )
}
