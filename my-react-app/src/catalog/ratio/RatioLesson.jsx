import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { BASE_RATIO, batchRatio, equivalentRatio, generateRatios, GUIDED_RATIOS, RATIO_EXAMPLES } from './ratio.js'
import './ratio.css'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Keep the Ratio',
    intro: 'A ratio compares two counts in order. In these bead packs, we always say circles first, then squares. A pack with 2 circles and 3 squares has a ratio of 2:3.',
    discover: 'Two copies of the same pack give 4 circles and 6 squares. Adding one bead of each shape instead gives 3 circles and 4 squares.',
    explore: 'Make equal batches. Then try adding one circle and one square. Does the ratio stay the same?',
    original: 'Original pack', candidate: 'New pack', batches: 'Equal batches',
    add: 'Add one bead of each shape', yes: 'Yes, same ratio', no: 'No, different ratio',
    pack: (circles, squares) => `${circles} circles and ${squares} squares`,
    prompt: 'Do both packs have the same ratio of circles to squares?',
    hint: 'Compare circles with circles and squares with squares. Did both counts change by the same factor?',
    same: 'Both counts can be scaled by the same factor.',
    different: 'The two counts do not scale by the same factor.',
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'অনুপাত একই রাখো',
    intro: 'অনুপাতে দুটি সংখ্যা ক্রম মেনে তুলনা করা হয়। এই পুঁতির প্যাকেটে আগে গোল পুঁতি, তারপর চৌকো পুঁতি গুনি। 2টি গোল ও 3টি চৌকো পুঁতির অনুপাত 2:3।',
    discover: 'একই প্যাকেট দুবার নিলে 4টি গোল ও 6টি চৌকো পুঁতি হয়। তার বদলে দুই ধরনের পুঁতি থেকে 1টি করে যোগ করলে 3টি গোল ও 4টি চৌকো হয়।',
    explore: 'একই রকম কয়েকটি প্যাকেট বানাও। তারপর একটি গোল ও একটি চৌকো পুঁতি যোগ করে দেখো। অনুপাত কি একই থাকে?',
    original: 'আগের প্যাকেট', candidate: 'নতুন প্যাকেট', batches: 'একই রকম প্যাকেটের সংখ্যা',
    add: 'দুই ধরনের পুঁতি 1টি করে যোগ করো', yes: 'হ্যাঁ, একই অনুপাত', no: 'না, আলাদা অনুপাত',
    pack: (circles, squares) => `${circles}টি গোল ও ${squares}টি চৌকো পুঁতি`,
    prompt: 'দুই প্যাকেটে গোল ও চৌকো পুঁতির অনুপাত কি একই?',
    hint: 'গোল পুঁতির সঙ্গে গোল আর চৌকোর সঙ্গে চৌকো তুলনা করো। দুটি সংখ্যা কি একই গুণকে বদলেছে?',
    same: 'দুটি সংখ্যা একই গুণকে বদলানো যায়।',
    different: 'দুটি সংখ্যা একই গুণকে বদলায়নি।',
  },
}

function Pack({ title, pair, copy }) {
  return <div className="ratio-pack">
    <strong>{title} · {pair.join(':')}</strong>
    <p>{copy.pack(...pair)}</p>
    <div className="ratio-beads" aria-hidden="true">
      {pair.map((count, kind) => <div key={kind} className={kind === 0 ? 'ratio-circles' : 'ratio-squares'}>
        {Array.from({ length: count }, (_, index) => <span key={index} />)}
      </div>)}
    </div>
  </div>
}

function Diagram({ problem, copy }) {
  return <div className="ratio-packs">
    <Pack title={copy.original} pair={problem.base} copy={copy} />
    <Pack title={copy.candidate} pair={problem.candidate} copy={copy} />
  </div>
}

const answer = ({ base, candidate }) => equivalentRatio(base, candidate) ? 'yes' : 'no'

function explain(problem, copy) {
  const [a, b] = problem.base
  const [c, d] = problem.candidate
  const same = answer(problem) === 'yes'
  return `${a}:${b} ${same ? '=' : '≠'} ${c}:${d}. ${same ? copy.same : copy.different}`
}

function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    <p>{copy.discover}</p>
    {RATIO_EXAMPLES.map((problem) => <section key={problem.candidate.join(':')}>
      <Diagram problem={problem} copy={copy} />
      <p>{explain(problem, copy)}</p>
    </section>)}
  </>
}

function Workspace({ copy }) {
  const [batches, setBatches] = useState(2)
  const [extra, setExtra] = useState(false)
  const problem = { base: BASE_RATIO, candidate: batchRatio(BASE_RATIO, batches).map((count) => count + Number(extra)) }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      <label>{copy.batches}
        <select value={batches} onChange={(event) => setBatches(Number(event.target.value))}>
          {[1, 2, 3, 4].map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
      <label className="ratio-extra"><input type="checkbox" checked={extra} onChange={(event) => setExtra(event.target.checked)} />{copy.add}</label>
    </div>
    <Diagram problem={problem} copy={copy} />
    <p role="status">{explain(problem, copy)}</p>
  </>
}

const lesson = {
  slug: 'keep-the-ratio', copy: COPY, Discover, Workspace, Diagram, guided: GUIDED_RATIOS,
  generate: generateRatios, answer, choices: () => ['yes', 'no'], label: (value, copy) => copy[value],
  explain, prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint,
}

export default function RatioLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
