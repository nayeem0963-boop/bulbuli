import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../arcade/preferences.js'
import { isDeletionEnabled } from './accountDeletion.js'
import { LEGAL_CONTENT } from './content.js'
import LegalLinks from './LegalLinks.jsx'
import './legal.css'

const deletionEnabled = isDeletionEnabled(import.meta.env)

function withGaps(line, label) {
  return line.split(/\[\[(.*?)\]\]/).map((part, index) => (
    index % 2 ? <mark key={index}>[{label}: {part}]</mark> : <Fragment key={index}>{part}</Fragment>
  ))
}

/** /privacy, /terms and /parents: unpublished drafts (src/privacy/content.js). */
export default function LegalPage({ name }) {
  const [language, , toggleLanguage] = useLanguage()
  const content = LEGAL_CONTENT[language] ?? LEGAL_CONTENT.en
  const page = content.pages[name](deletionEnabled)

  return (
    <main id="main" className="legal" lang={language}>
      <div className="legal-top">
        <Link to="/">{content.back}</Link>
        <button type="button" onClick={toggleLanguage} lang={language === 'en' ? 'bn' : 'en'}>{content.switch}</button>
      </div>
      <h1>{page.title}</h1>
      <p className="legal-draft" role="note">{content.draft}</p>
      {page.sections.map(([heading, lines]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <ul>{lines.map((line) => <li key={line}>{withGaps(line, content.owner)}</li>)}</ul>
        </section>
      ))}
      <LegalLinks />
    </main>
  )
}
