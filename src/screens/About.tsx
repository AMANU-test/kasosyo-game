import { Link, Navigate, useParams } from 'react-router-dom'
import { Heading, Photo, Screen, THEME, TopBar } from '../components/ui'
import type { PhotoSlot } from '../data/photos'
import { useT, type CopyKey } from '../state'
import { Video } from './Course'

const programs = [
  { id: 'usapang', name: 'Usapang Pera', logo: 'mark-usapang.png', photo: 'vince-ofw', to: '/aralin', video: '',  line: 'about.usapang_line', source: 'https://sedpi.com/' },
  { id: 'kanegosyo', name: 'KaNegosyo', logo: 'mark-kanegosyo.png', photo: 'kanegosyo-staff', to: '/app/kwento', video: '3tuHx6yZlEM', line: 'about.kanegosyo_line', source: 'https://sedpi.com/en/sedpi-kanegosyo-opens-17th-branch-expanding-support-for-nanoenterprises/' },
  { id: 'kasosyo', name: 'KaSosyo', logo: 'mark-kasosyo.png', photo: 'sedpi-community', to: '/sumali', video: 'mwtleYBpgZs', line: 'about.kasosyo_line', source: 'https://sedpi.com/en/about-us/sedpi-sri-frequently-asked-questions-faqs/' },
] as const satisfies readonly { id: keyof typeof THEME; name: string; logo: string; photo: PhotoSlot; to: string; video: string; line: CopyKey; source: string }[]

/** The program's mark on its own. The wide Usapang Pera bubble gets a width that matches the two square marks by area. */
function Mark({ p, big }: { p: (typeof programs)[number]; big?: boolean }) {
  const size = p.id === 'usapang' ? (big ? 'w-[210px]' : 'w-[106px]') : (big ? 'w-[164px]' : 'w-[82px]')
  return (
    <span className={`flex w-full items-center justify-center ${big ? 'h-[170px]' : 'h-[86px]'}`}>
      <img src={`${import.meta.env.BASE_URL}photos/${p.logo}`} alt="" className={`h-auto max-w-full ${size}`} />
    </span>
  )
}

/** Three logo buttons: Usapang Pera, KaNegosyo, KaSosyo. */
export function ProgramTiles() {
  const { t } = useT()
  return (
    <section className="px-4 pt-6">
      <Heading>{t('about.heading')}</Heading>
      <ul className="mt-3 grid grid-cols-3 gap-2.5">
        {programs.map(p => (
          <li key={p.id}>
            <Link to={`/about/${p.id}`} className={`flex h-full flex-col items-center rounded-2xl p-1.5 pb-3 text-center shadow-md active:scale-95 ${THEME[p.id].solid}`}>
              <span className="w-full rounded-xl bg-white"><Mark p={p} /></span>
              <span className="mt-2 text-[14px] font-extrabold leading-tight">{p.name}</span>
              <span className="mt-1 text-[12px] leading-tight opacity-90">{t(p.line)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function About() {
  const { id } = useParams()
  const { t } = useT()
  const p = programs.find(x => x.id === id)
  if (!p) return <Navigate to="/hakbang" replace />
  return (
    <Screen>
      <TopBar back="/hakbang" title={p.name} />
      <Photo slot={p.photo} quiet className="h-48" />
      <section className={`px-4 pb-6 pt-4 text-center ${THEME[p.id].solid}`}>
        <div className="mx-auto max-w-[250px] rounded-3xl bg-white"><Mark p={p} big /></div>
        <p className="mt-3 text-[13px] font-bold uppercase tracking-[0.14em] opacity-90">{p.name}</p>
        <h1 className="mt-1 text-[25px] font-extrabold leading-tight">{t(`about.${p.id}_title`)}</h1>
      </section>
      <section className="px-5 pt-5">
        <p className="text-[15px] leading-relaxed">{t(`about.${p.id}_body`)}</p>
      </section>
      <ul className="grid grid-cols-3 gap-2 px-4 pt-5">
        {([1, 2, 3] as const).map(n => {
          const [figure, label] = t(`about.${p.id}_f${n}`).split('|')
          return (
            <li key={n} className={`rounded-2xl p-3 ${THEME[p.id].solid}`}>
              <p className="font-display text-[20px] font-extrabold leading-tight">{figure}</p>
              <p className="mt-1 text-[11.5px] leading-snug opacity-90">{label}</p>
            </li>
          )
        })}
      </ul>
      {p.video && <section className="px-4 pt-5"><Video id={p.video} title={p.name} /></section>}
      <section className="grid gap-2 px-4 pb-8 pt-5">
        <Link to={p.to} className={`flex min-h-12 items-center justify-center rounded-full px-5 text-[15px] font-bold shadow-sm ${THEME[p.id].solid}`}>{t(`about.${p.id}_cta`)}</Link>
        <a href={p.source} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center text-[12.5px] text-muted underline">{t('about.source')}</a>
      </section>
    </Screen>
  )
}
