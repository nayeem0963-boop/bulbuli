import { useId, useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { decimalChoices, decimalValue, formatHundredths, generateDecimals, GUIDED_DECIMALS } from './decimals.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Build a Decimal',
    intro: 'The whole grid has 100 equal squares. A full row is one tenth. A single square is one hundredth.',
    zero: 'In 0.40, 4 is in the tenths place and 0 is in the hundredths place. 0.4 and 0.40 name the same amount. In 0.04, 4 is in the hundredths place.',
    explore: 'Change the digits. Each tenth fills one row, and each extra hundredth fills one square.',
    tenths: 'Tenths', hundredths: 'Extra hundredths',
    diagram: (tenths, hundredths) => `A 10 by 10 grid with ${tenths} full rows and ${hundredths} extra squares shaded.`,
    prompt: 'Which decimal matches the shaded amount?',
    hint: 'Count the full rows for the tenths digit and the extra squares for the hundredths digit.',
    explain: (tenths, hundredths, value, formatted) => `${tenths} tenths and ${hundredths} extra hundredths make ${value}/100 = ${formatted}.`,
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'দশমিক গড়ো',
    intro: 'পুরো ছকে 100টি সমান ছোট বর্গ আছে। একটি পূর্ণ সারি এক দশমাংশ। একটি ছোট বর্গ এক শতকাংশ।',
    zero: '0.40-এ 4 দশমাংশের ঘরে আর 0 শতকাংশের ঘরে আছে। 0.4 ও 0.40 একই পরিমাণ বোঝায়। 0.04-এ 4 শতকাংশের ঘরে আছে।',
    explore: 'অঙ্ক দুটি বদলাও। প্রতি দশমাংশে একটি সারি আর প্রতি বাড়তি শতকাংশে একটি ছোট বর্গ ভরে।',
    tenths: 'দশমাংশ', hundredths: 'বাড়তি শতকাংশ',
    diagram: (tenths, hundredths) => `10 বাই 10 ছকে ${tenths}টি পুরো সারি আর বাড়তি ${hundredths}টি ছোট বর্গ রঙ করা।`,
    prompt: 'কোন দশমিকটি রঙ করা পরিমাণ দেখায়?',
    hint: 'দশমাংশের অঙ্কের জন্য পুরো সারি গোনো। শতকাংশের ঘরের জন্য বাড়তি ছোট বর্গ গোনো।',
    explain: (tenths, hundredths, value, formatted) => `${tenths} দশমাংশ ও বাড়তি ${hundredths} শতকাংশ মিলে ${value}/100 = ${formatted}।`,
  },
}

function Diagram({ problem, copy }) {
  const pattern = useId()
  const { tenths, hundredths } = problem
  return <svg className="geometry-diagram is-compact" viewBox="0 0 120 120" role="img"
    aria-label={copy.diagram(tenths, hundredths)}>
    <defs><pattern id={pattern} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="5" height="5" fill="#56c9b5" />
      <path d="M0 0v5" stroke="#154741" strokeWidth="1.3" />
    </pattern></defs>
    <g fill={`url(#${pattern})`}>
      <rect data-decimal-tenths x="10" y="10" width="100" height={tenths * 10} />
      <rect data-decimal-hundredths x="10" y={10 + tenths * 10} width={hundredths * 10} height="10" />
    </g>
    <rect x="10" y="10" width="100" height="100" fill="none" stroke="currentColor" />
    {Array.from({ length: 9 }, (_, i) => {
      const offset = 20 + i * 10
      return <path key={offset} d={`M${offset} 10v100 M10 ${offset}h100`} stroke="currentColor" strokeWidth=".6" />
    })}
  </svg>
}

function explain(problem, copy) {
  const value = decimalValue(problem)
  return copy.explain(problem.tenths, problem.hundredths, value, formatHundredths(value))
}

function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    <div className="geometry-comparison">
      {[{ tenths: 4, hundredths: 0 }, { tenths: 0, hundredths: 4 }].map((problem) => <section key={problem.tenths}>
        <Diagram problem={problem} copy={copy} />
        <p>{explain(problem, copy)}</p>
      </section>)}
    </div>
    <p>{copy.zero}</p>
  </>
}

function Workspace({ copy }) {
  const [problem, setProblem] = useState({ tenths: 4, hundredths: 0 })
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      {['tenths', 'hundredths'].map((field) => <label key={field}>{copy[field]}
        <select value={problem[field]} onChange={(event) => {
          const value = Number(event.target.value)
          setProblem((previous) => ({ ...previous, [field]: value }))
        }}>
          {Array.from({ length: 10 }, (_, digit) => <option key={digit}>{digit}</option>)}
        </select>
      </label>)}
    </div>
    <Diagram problem={problem} copy={copy} />
    <p role="status">{explain(problem, copy)}</p>
  </>
}

const lesson = {
  slug: 'build-a-decimal', copy: COPY, Discover, Workspace, Diagram,
  guided: GUIDED_DECIMALS, generate: generateDecimals, answer: decimalValue,
  choices: decimalChoices, label: formatHundredths, explain,
  prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint,
}

export default function DecimalsLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
