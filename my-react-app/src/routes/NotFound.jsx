import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../arcade/preferences.js'

const TEXT = {
  en: { title: 'Page not found', body: 'Mochi looked everywhere but could not find this page.', home: 'Go to the home page' },
  bn: { title: 'পাতাটি পাওয়া যায়নি', body: 'মোচি সব জায়গায় খুঁজেও পাতাটি পায়নি।', home: 'প্রথম পাতায় যাও' },
}

/** Shown for unknown addresses. Removed games keep their own redirects in App.jsx. */
export default function NotFound() {
  const [language] = useLanguage()
  const text = TEXT[language] ?? TEXT.en

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${text.title} | Bulbuli`
    // the host answers 200 for every address, so ask search engines not to index this one
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => {
      meta.remove()
      document.title = previousTitle
    }
  }, [text])

  return (
    <main lang={language} style={{ minHeight: '70vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: '0.8rem', padding: '2rem', textAlign: 'center' }}>
      <h1>{text.title}</h1>
      <p>{text.body}</p>
      <Link to="/" style={{ color: 'inherit', fontWeight: 800, padding: '0.6rem 1rem' }}>{text.home}</Link>
    </main>
  )
}
