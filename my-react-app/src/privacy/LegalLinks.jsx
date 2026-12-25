import { Link } from 'react-router-dom'
import { useLanguage } from '../arcade/preferences.js'
import { LEGAL_LINK_LABELS } from './links.js'
import './legal.css'

/** Privacy · Terms · Parents, for footers and sign-in pages. */
export default function LegalLinks({ onNavigate }) {
  const [language] = useLanguage()
  const labels = LEGAL_LINK_LABELS[language] ?? LEGAL_LINK_LABELS.en
  return (
    <nav className="legal-links" aria-label={labels.nav} lang={language}>
      {Object.entries(labels.pages).map(([path, label]) => <Link key={path} to={path} onClick={onNavigate}>{label}</Link>)}
    </nav>
  )
}
