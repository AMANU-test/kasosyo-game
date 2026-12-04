import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { DemoProvider } from './state'
import Hakbang from './screens/Hakbang'
import { Course, LessonPage, UnitQuiz } from './screens/Course'
import { About } from './screens/About'
import Sumali, { SumaliDone } from './screens/Sumali'
import Invest from './screens/Invest'
import { Ako, AppHome, Kwento, Maturity } from './screens/Dashboard'
import Nudges from './screens/Nudges'
import Compare from './screens/Compare'
import Gallery from './screens/Gallery'
import Challenge, { ScamGame } from './screens/Challenge'
import Ad from './screens/Ad'
import Runner from './screens/Runner'
import { LmsHome, Progress, Talks, TopicPage } from './screens/Learn'
import { DesktopShell } from './components/DesktopShell'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <DemoProvider>
        <ScrollTop />
        <DesktopShell>
        <Routes>
          <Route path="/" element={<Navigate to="/ad" replace />} />
          <Route path="/ad" element={<Ad />} />
          <Route path="/learn" element={<LmsHome />} />
          <Route path="/paksa/:id" element={<TopicPage />} />
          <Route path="/talks" element={<Talks />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/hakbang" element={<Hakbang />} />
          <Route path="/hamon" element={<Challenge />} />
          <Route path="/scam" element={<Runner />} />
          <Route path="/tama-o-mali" element={<ScamGame />} />
          <Route path="/aralin" element={<Navigate to="/learn" replace />} />
          <Route path="/aralin/:id" element={<LessonPage />} />
          <Route path="/aralin/quiz/:id" element={<UnitQuiz />} />
          <Route path="/about/:id" element={<About />} />
          <Route path="/sumali" element={<Sumali />} />
          <Route path="/sumali/done" element={<SumaliDone />} />
          <Route path="/invest" element={<Invest />} />
          <Route path="/app" element={<AppHome />} />
          <Route path="/app/kwento" element={<Kwento />} />
          <Route path="/app/maturity" element={<Maturity />} />
          <Route path="/app/ako" element={<Ako />} />
          <Route path="/nudges" element={<Nudges />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </DesktopShell>
      </DemoProvider>
    </BrowserRouter>
  )
}
