import { useEffect } from 'react'
import ArcadeHeader from '../../arcade/ArcadeHeader.jsx'
import { useLanguage } from '../../arcade/preferences.js'
import { ARCADE_TEXT } from '../../arcade/text.js'
import IqTest from './IqTest.jsx'
import { TEXT } from './text.js'
import '../../arcade/arcade.css'
import '../../catalog/subject-page.css'

/** The IQ Test's own page, inside Creative Design (/play/iq-test). */
export default function IqTestPage({ theme, onToggleTheme, playerId }) {
  const [language] = useLanguage()
  const text = TEXT[language] ?? TEXT.en
  useEffect(() => { window.scrollTo(0, 0) }, [])
  // the app's route titles do not know this page, so it names itself (this runs after the app's own title effect)
  useEffect(() => {
    const title = `${text.title} | Bulbuli`
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', text.tagline)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', text.tagline)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', text.tagline)
  }, [text])
  return (
    <div className="arcade subject-page iq-page" lang={language}>
      <ArcadeHeader theme={theme} onToggleTheme={onToggleTheme} back={{ to: '/creative-design', label: text.backToDesign }} />
      <main id="main" className="iq-main">
        <IqTest key={playerId} playerId={playerId} language={language} />
      </main>
      <footer className="arcade-footer"><p>{ARCADE_TEXT[language].footer}</p></footer>
    </div>
  )
}
