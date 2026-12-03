import { thumb } from '../data/syllabus'

/** A game-style banner: a real photo or video frame behind, a status pill, two lines of text. */
export function NewsCard({ img, video, pill, pillTone, title, onClick, tour }: { img?: string; video?: string; pill: string; pillTone: 'live' | 'new'; title: string; onClick: () => void; tour?: string }) {
  const bg = video ? thumb(video) : `${import.meta.env.BASE_URL}photos/${img}`
  return (
    <button data-tour={tour} onClick={onClick} className="relative h-[92px] flex-1 overflow-hidden rounded-xl border-2 border-[#10263f] text-left shadow-[0_3px_0_rgb(0_0_0/.45)] active:translate-y-0.5">
      <img src={bg} alt="" className="absolute inset-0 size-full scale-110 object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <span className={`absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${pillTone === 'live' ? 'bg-[#dc2626] text-white' : 'bg-[#f59e0b] text-[#14294a]'}`}>{pill}</span>
      <span className="absolute inset-x-2 bottom-1.5 line-clamp-2 text-[12.5px] font-bold leading-tight text-white">{title}</span>
    </button>
  )
}
