import { Link, Navigate, useParams } from 'react-router-dom'
import { LinkButton, Photo, Screen, TabBar, TopBar } from '../components/ui'
import type { PhotoSlot } from '../data/photos'
import { useT, type CopyKey } from '../state'
import { Video } from './Course'

const programs = [
  { id: 'usapang', name: 'Usapang Pera', logo: 'usapang-pera.jpg', photo: 'vince-ofw', to: '/aralin', video: '', line: 'about.usapang_line', source: 'https://sedpi.com/' },
  { id: 'kanegosyo', name: 'KaNegosyo', logo: 'kanegosyo.jpg', photo: 'kanegosyo-staff', to: '/app/kwento', video: '3tuHx6yZlEM', line: 'about.kanegosyo_line', source: 'https://sedpi.com/en/sedpi-kanegosyo-opens-17th-branch-expanding-support-for-nanoenterprises/' },
  { id: 'kasosyo', name: 'KaSosyo', logo: 'kasosyo.jpg', photo: 'sedpi-community', to: '/sumali', video: 'mwtleYBpgZs', line: 'about.kasosyo_line', source: 'https://sedpi.com/en/about-us/sedpi-sri-frequently-asked-questions-faqs/' },
] as const satisfies readonly { id: string; name: string; logo: string; photo: PhotoSlot; to: string; video: string; line: CopyKey; source: string }[]

const logoUrl = (file: string) => `${import.meta.env.BASE_URL}photos/${file}`

/** Three logo buttons: Usapang Pera, KaNegosyo, KaSosyo. */
export function ProgramTiles() {
  const { t } = useT()
  return (
    <section className="px-4 pt-6">
      <h2 className="px-1 text-[19px] font-bold">{t('about.heading')}</h2>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {programs.map(p => (
          <li key={p.id}>
            <Link to={`/about/${p.id}`} className="flex h-full flex-col items-center rounded-2xl border border-line bg-white p-2 text-center shadow-sm active:scale-95">
              <img src={logoUrl(p.logo)} alt={p.name} className="aspect-square w-full object-contain" />
              <span className="mt-1 text-[12px] font-semibold leading-tight text-muted">{t(p.line)}</span>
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
      <section className="relative mx-4 -mt-10 rounded-3xl border border-line bg-white p-5 text-center shadow-sm">
        <img src={logoUrl(p.logo)} alt={p.name} className="mx-auto size-36 object-contain" />
        <h1 className="mt-2 text-[22px] font-extrabold leading-tight">{t(`about.${p.id}_title`)}</h1>
      </section>
      <section className="px-5 pt-5">
        <p className="text-[15px] leading-relaxed">{t(`about.${p.id}_body`)}</p>
      </section>
      <ul className="grid grid-cols-3 gap-2 px-4 pt-5">
        {([1, 2, 3] as const).map(n => {
          const [figure, label] = t(`about.${p.id}_f${n}`).split('|')
          return (
            <li key={n} className="rounded-2xl bg-teal p-3 text-white">
              <p className="font-display text-[20px] font-extrabold leading-tight text-mangga">{figure}</p>
              <p className="mt-1 text-[11.5px] leading-snug text-white/85">{label}</p>
            </li>
          )
        })}
      </ul>
      {p.video && <section className="px-4 pt-5"><Video id={p.video} title={p.name} /></section>}
      <section className="grid gap-2 px-4 pb-8 pt-5">
        <LinkButton to={p.to} full>{t(`about.${p.id}_cta`)}</LinkButton>
        <a href={p.source} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center text-[12.5px] text-muted underline">{t('about.source')}</a>
      </section>
      <TabBar />
    </Screen>
  )
}
