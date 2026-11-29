import { Droplet } from 'lucide-react'

// Native pixel sizes of public/photos/plant-1..4.png; shown at exactly 2× so the pixels stay square.
export const size = { 1: [58, 70], 2: [58, 86], 3: [74, 104], 4: [98, 119] } as const

/** The KaSosyo "Tree of Wisdom": a pixel-art mango in a SEDPI-coloured pot, 4 stages (scripts/plant.py). */
export function WisdomTree({ stage, watering, label, className = 'h-[244px]' }: { stage: 1 | 2 | 3 | 4; watering: boolean; label: string; className?: string }) {
  const [w, h] = size[stage]
  return (
    <span className={`relative flex w-full items-end justify-center ${className}`}>
      <img
        src={`${import.meta.env.BASE_URL}photos/plant-${stage}.png`}
        alt={label}
        width={w * 2}
        height={h * 2}
        className={`[image-rendering:pixelated] origin-bottom transition-transform duration-500 ${watering ? 'scale-105' : ''}`}
      />
      {watering && (
        <span className="rise absolute inset-x-0 top-0 flex justify-center gap-6 text-teal" aria-hidden>
          <Droplet size={18} fill="currentColor" className="mt-3" />
          <Droplet size={22} fill="currentColor" />
          <Droplet size={18} fill="currentColor" className="mt-3" />
        </span>
      )}
    </span>
  )
}
