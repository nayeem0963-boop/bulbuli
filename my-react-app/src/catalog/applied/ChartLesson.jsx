import LessonWorkspace from '../lessons/LessonWorkspace.jsx'
import '../geometry/measurement-extensions.css'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { CHART_EXAMPLE, CHART_GUIDED, CHART_MAX, FRUITS, chartAnswer, chartPractice } from './chart.js'
import './chart.css'

const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title: 'Read the Bar Chart',
    intro: 'Each bar shows the number of votes for one fruit. The bars start at zero and use the same scale, so you can compare the lengths.',
    explore: 'Change the number of mango votes. Watch its bar and check the table.',
    names: { apple: 'Apple', banana: 'Banana', mango: 'Mango' },
    build: 'Build a chart from tallies', add: 'Add one vote', remove: 'Remove one vote', scale: 'Highest mark on the scale',
    fit: 'Choose a higher end mark so every bar fits.', claim: 'Choose a claim that matches your data.',
    claims: ['Mango has no more votes than apple.', 'Mango has more votes than apple.', 'The total is 10 votes.'],
    checkClaim: 'This claim matches the table.', wrongClaim: 'This claim does not match the table. Check the counts.',
    totals: (n) => `${n} votes in total.`,
    votes: 'Votes', fruit: 'Fruit', data: 'Fruit vote counts', mango: 'Mango votes',
    prompts: {
      read: (fruit) => `How many votes did ${fruit.toLowerCase()} receive?`,
      difference: (fruit) => `How many more votes did ${fruit.toLowerCase()} receive than apple?`,
      total: () => 'How many votes were recorded altogether?',
    },
    hints: { read: 'Follow the bar to its endpoint and read the scale.', difference: 'Read both bars. Subtract the apple votes from the larger count.', total: 'Add the counts for all three fruits.' },
    reason: (equation) => `The vote count calculation is ${equation}.`,
  },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title: 'স্তম্ভচিত্র পড়ো',
    intro: 'প্রতিটি স্তম্ভ একটি ফলের ভোটের সংখ্যা দেখায়। স্তম্ভগুলো 0 থেকে শুরু হয় ও একই স্কেল ব্যবহার করে, তাই দৈর্ঘ্য তুলনা করা যায়।',
    explore: 'আমের ভোটের সংখ্যা বদলাও। স্তম্ভের পরিবর্তন দেখো আর সারণির সঙ্গে মিলিয়ে নাও।',
    names: { apple: 'আপেল', banana: 'কলা', mango: 'আম' },
    build: 'গুনে স্তম্ভচিত্র বানাও', add: 'একটি ভোট যোগ করো', remove: 'একটি ভোট বাদ দাও', scale: 'স্কেলের শেষ দাগ',
    fit: 'সব স্তম্ভ ধরাতে স্কেলের শেষ দাগ বাড়াও।', claim: 'তোমার উপাত্তের সঙ্গে মেলে এমন দাবি বাছাই করো।',
    claims: ['আম আপেলের চেয়ে বেশি ভোট পায়নি।', 'আপেলের চেয়ে আম বেশি ভোট পেয়েছে।', 'মোট 10টি ভোট।'],
    checkClaim: 'দাবিটি সারণির সঙ্গে মেলে।', wrongClaim: 'দাবিটি সারণির সঙ্গে মেলে না। সংখ্যা মিলিয়ে দেখো।',
    totals: (n) => `মোট ${n}টি ভোট।`,
    votes: 'ভোট', fruit: 'ফল', data: 'ফলের ভোটের সংখ্যা', mango: 'আমের ভোট',
    prompts: {
      read: (fruit) => `${fruit} কতটি ভোট পেয়েছে?`,
      difference: (fruit) => `আপেলের চেয়ে ${fruit} কতটি বেশি ভোট পেয়েছে?`,
      total: () => 'সব মিলিয়ে কতটি ভোট পড়েছে?',
    },
    hints: { read: 'স্তম্ভের শেষ পর্যন্ত দেখে স্কেলের সংখ্যা পড়ো।', difference: 'দুটি স্তম্ভ পড়ো। বড় সংখ্যা থেকে আপেলের ভোট বিয়োগ করো।', total: 'তিনটি ফলের ভোট যোগ করো।' },
    reason: (equation) => `ভোটের হিসাব: ${equation}।` },
}

function Diagram({ problem, copy, maximum = CHART_MAX }) {
  const scale = (value) => 90 + value * 190 / maximum
  return <>
    <svg className="geometry-diagram" viewBox="0 0 310 154" aria-hidden="true" data-vote-chart>
      {Array.from({ length: maximum + 1 }, (_, value) => (
        <g key={value}>
          <path d={`M${scale(value)} 12v100`} stroke="currentColor" opacity={value === 0 ? 1 : .22} />
          {(value === maximum || value % (maximum === 15 ? 3 : 2) === 0) && <text x={scale(value)} y="127" textAnchor="middle" fontSize="11">{value}</text>}
        </g>
      ))}
      {FRUITS.map((fruit, index) => <g key={fruit}>
        <text x="7" y={31 + index * 31} fontSize="12">{copy.names[fruit]}</text>
        <rect className="geometry-fill" x={scale(0)} y={17 + index * 31} width={scale(problem.counts[index]) - scale(0)} height="17" />
      </g>)}
      <text x="185" y="146" textAnchor="middle" fontSize="12">{copy.votes}</text>
    </svg>
    <table className="chart-table">
      <caption>{copy.data}</caption>
      <thead><tr><th scope="col">{copy.fruit}</th><th scope="col">{copy.votes}</th></tr></thead>
      <tbody>{FRUITS.map((fruit, index) => <tr key={fruit}>
        <th scope="row">{copy.names[fruit]}</th><td>{problem.counts[index]}</td>
      </tr>)}</tbody>
    </table>
  </>
}

function explain(problem, copy) {
  const { kind, counts, target } = problem
  const result = chartAnswer(problem)
  if (kind === 'read') return copy.reason(result)
  const left = kind === 'total' ? counts.join(' + ') : `${counts[target]} − ${counts[0]}`
  return copy.reason(`${left} = ${result}`)
}

function Discover({ copy }) {
  return <><p>{copy.intro}</p><Diagram problem={CHART_EXAMPLE} copy={copy} /><p>{explain(CHART_EXAMPLE, copy)}</p></>
}

function BuildChart({ copy }) {
  const [counts,setCounts] = useState([2,3,5])
  const [maximum,setMaximum] = useState(10)
  const [claim,setClaim] = useState(null)
  const total = chartAnswer({ counts, kind:'total' })
  const fits = Math.max(...counts) <= maximum
  const claims = [counts[2] <= counts[0], counts[2] > counts[0], total === 10]

  function vote(index, delta) {
    setCounts((previous) => previous.map((n,i) => i === index ? Math.min(15, Math.max(0, n + delta)) : n))
    setClaim(null)
  }

  return <section className="measurement-extension" data-build-chart>
    <h4>{copy.build}</h4>
    {FRUITS.map((fruit,index) => <div className="array-controls" key={fruit}>
      <strong>{copy.names[fruit]}: {counts[index]}</strong>
      <button type="button" aria-label={`${copy.names[fruit]} · ${copy.add}`} disabled={counts[index] === 15} onClick={()=>vote(index,1)}>+1</button>
      <button type="button" aria-label={`${copy.names[fruit]} · ${copy.remove}`} disabled={!counts[index]} onClick={()=>vote(index,-1)}>−1</button>
    </div>)}
    <div className="array-controls"><label>{copy.scale}<select value={maximum} onChange={(e)=>setMaximum(Number(e.target.value))}>
      {[5,10,15].map(n=><option key={n}>{n}</option>)}
    </select></label></div>
    {fits && <Diagram problem={{counts}} copy={copy} maximum={maximum} />}
    <p role="status">{fits ? copy.totals(total) : copy.fit}</p>
    {fits && <><p>{copy.claim}</p>
      <div className="array-controls">{copy.claims.map((text,index)=>
        <button type="button" key={text} aria-pressed={claim===index} onClick={()=>setClaim(index)}>{text}</button>)}</div>
      <p role="status">{claim !== null && (claims[claim] ? copy.checkClaim : copy.wrongClaim)}</p>
    </>}
  </section>
}

function Workspace({ copy }) {
  const [mango, setMango] = useState(8)
  const problem = { ...CHART_EXAMPLE, counts: [4, 6, mango], kind: 'total' }
  return <>
    <p>{copy.explore}</p>
    <LessonWorkspace
      model={<div className="lesson-chart-model"><Diagram problem={problem} copy={copy} /></div>}
      controls={(
        <div className="array-controls">
          <label>{copy.mango}<select value={mango} onChange={(e) => setMango(Number(e.target.value))}>
            {Array.from({ length: CHART_MAX + 1 }, (_, value) => <option key={value}>{value}</option>)}
          </select></label>
        </div>
      )}
      result={explain(problem, copy)}
    />
    <BuildChart copy={copy}/>
  </>
}

const lesson = {
  slug: 'read-the-bar-chart', copy: COPY, Discover, Workspace, Diagram, guided: CHART_GUIDED,
  generate: chartPractice, answer: chartAnswer, label: String,
  choices: (problem) => distinctOptions(chartAnswer(problem), Math.max(0, chartAnswer(problem) - 1), chartAnswer(problem) + 2),
  prompt: (problem, copy) => copy.prompts[problem.kind](copy.names[FRUITS[problem.target]]),
  hint: (problem, copy) => copy.hints[problem.kind], explain,
}
export default function ChartLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
