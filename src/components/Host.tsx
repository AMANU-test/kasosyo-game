/** Sir Vince as the on-screen host: his cut-out photo pops in with a speech bubble pointing into the screen. */
const POSES = { welcome: 'vince-host', phone: 'vince-host-phone', happy: 'vince-host-happy' }
export type Pose = keyof typeof POSES

export function Host({ label, children, size = 165, pose = 'welcome' }: { label: string; children: React.ReactNode; size?: number; pose?: Pose }) {
  return (
    <div className="flex items-end">
      {/* full-body photos: show head to waist, fading out at the bottom */}
      <span className="host-in -mr-3 block shrink-0 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_80%,transparent)]" style={{ height: size, width: size * 0.66 }}>
        <img src={`${import.meta.env.BASE_URL}photos/${POSES[pose]}.webp`} alt="Sir Vince Rapisura" style={{ height: size * 1.75 }}
          className="relative left-1/2 w-auto max-w-none -translate-x-1/2 drop-shadow-[0_6px_10px_rgb(0_0_0/.45)]" />
      </span>
      <div className="bubble-in relative mb-5 flex-1 rounded-2xl border-[3px] border-black bg-white p-3 text-ink shadow-[0_4px_0_#000]" onClick={e => e.stopPropagation()}>
        {/* the bubble's tail points back at Sir Vince */}
        <span className="absolute -left-[9px] bottom-6 size-4 rotate-45 border-b-[3px] border-l-[3px] border-black bg-white" />
        <p className="relative text-[11px] font-extrabold uppercase tracking-wide text-[#00918f]">{label}</p>
        <div className="relative">{children}</div>
      </div>
    </div>
  )
}
