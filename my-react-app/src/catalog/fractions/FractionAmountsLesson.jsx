import { useId, useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { AMOUNT_EXAMPLES, compareAmounts, generateAmounts, GUIDED_AMOUNTS, shadedLength } from './fractionAmounts.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Fractions of Different Wholes',
    intro: 'The same fraction can describe different amounts. Half of a short ribbon is shorter than half of a long one. The shaded amounts can also match even when their fractions differ.',
    explore: 'Both shaded sections are halves. Change the second ribbon’s whole length. Keep an eye on which shaded section is longer.',
    length: 'Second ribbon length', unit: 'units',
    compare: 'Compare the lengths of the shaded sections. Which shaded section is longer?',
    hint: 'Compare the lengths on the same scale. Start by checking the total length of each ribbon.',
    labels: { '-1': 'The second', 0: 'They are equal', 1: 'The first' },
    amount: (fraction, length) => `${fraction} of a ribbon ${length} units long`,
    diagram: (left, right) => `First ribbon: ${left}. Second ribbon: ${right}. Both use the same scale.`,
    reason: (left, right, relation) => `The shaded lengths are ${left} units and ${right} units. ${relation}.`,
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'ভিন্ন মাপের পূর্ণ জিনিসের ভগ্নাংশ',
    intro: 'একই ভগ্নাংশ ভিন্ন পরিমাণ বোঝাতে পারে। ছোট ফিতার অর্ধেক বড় ফিতার অর্ধেকের চেয়ে ছোট। আবার ভগ্নাংশ আলাদা হলেও রঙ করা পরিমাণ সমান হতে পারে।',
    explore: 'রঙ করা দুটি অংশই অর্ধেক। দ্বিতীয় ফিতার পুরো দৈর্ঘ্য বদলাও। দেখো কোন রঙ করা অংশটি বেশি লম্বা।',
    length: 'দ্বিতীয় ফিতার দৈর্ঘ্য', unit: 'একক',
    compare: 'রঙ করা অংশগুলোর দৈর্ঘ্য তুলনা করো। কোন রঙ করা অংশটি বেশি লম্বা?',
    hint: 'একই মাপে দৈর্ঘ্য তুলনা করো। আগে প্রতিটি ফিতার পুরো দৈর্ঘ্য দেখো।',
    labels: { '-1': 'দ্বিতীয়টি', 0: 'দুটি সমান', 1: 'প্রথমটি' },
    amount: (fraction, length) => `${length} একক লম্বা ফিতার ${fraction} অংশ`,
    diagram: (left, right) => `প্রথম ফিতা: ${left}। দ্বিতীয় ফিতা: ${right}। দুটির মাপের স্কেল একই।`,
    reason: (left, right, relation) => `রঙ করা অংশগুলোর দৈর্ঘ্য ${left} একক ও ${right} একক। উত্তর: ${relation}।`,
  },
}

const fraction = ({ numerator, denominator }) => `${numerator}/${denominator}`
const label = (answer, copy) => copy.labels[answer]
const explain = (problem, copy) => copy.reason(shadedLength(problem.left), shadedLength(problem.right), label(compareAmounts(problem), copy))

function Diagram({ problem, copy }) {
  const pattern = useId()
  const { left, right } = problem
  const describe = (ribbon) => copy.amount(fraction(ribbon), ribbon.whole)
  return <svg className="geometry-diagram" viewBox="0 0 300 135" role="img" aria-label={copy.diagram(describe(left), describe(right))}>
    <defs><pattern id={pattern} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="#56c9b5" /><path d="M0 0v6" stroke="#154741" strokeWidth="1.5" />
    </pattern></defs>
    {[left, right].map((ribbon, index) => {
      const y = 10 + index * 44
      return <g key={index}>
        <rect x="24" y={y} width={shadedLength(ribbon) * 27} height="20" fill={`url(#${pattern})`} data-amount-shaded />
        <rect x="24" y={y} width={ribbon.whole * 27} height="20" fill="none" stroke="currentColor" data-amount-whole />
        {Array.from({ length: ribbon.denominator - 1 }, (_, n) => (
          <path key={n} d={`M${24 + (n + 1) * ribbon.whole * 27 / ribbon.denominator} ${y}v20`} stroke="currentColor" />
        ))}
        <text x="24" y={y + 34} fontSize="12">{describe(ribbon)}</text>
      </g>
    })}
    {Array.from({ length: 10 }, (_, n) => <g key={n}>
      <path d={`M${24 + n * 27} 97v10`} stroke="currentColor" />
      <text x={24 + n * 27} y="122" fontSize="10" textAnchor="middle">{n}</text>
    </g>)}
    <path d="M24 102h243" stroke="currentColor" />
  </svg>
}

function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    {AMOUNT_EXAMPLES.map((problem) => <section key={problem.right.whole}>
      <Diagram problem={problem} copy={copy} />
      <p>{explain(problem, copy)}</p>
    </section>)}
  </>
}

function Workspace({ copy }) {
  const [length, setLength] = useState(8)
  const initial = AMOUNT_EXAMPLES[0]
  const problem = { ...initial, right: { ...initial.right, whole: length } }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls"><label>{copy.length}
      <select value={length} onChange={(event) => setLength(Number(event.target.value))}>
        {[2, 4, 6, 8].map((option) => <option key={option} value={option}>{option} {copy.unit}</option>)}
      </select>
    </label></div>
    <Diagram problem={problem} copy={copy} />
    <p role="status">{explain(problem, copy)}</p>
  </>
}

const lesson = {
  slug: 'fractions-of-different-wholes', copy: COPY, Discover, Workspace, Diagram,
  guided: GUIDED_AMOUNTS, generate: generateAmounts, answer: compareAmounts,
  choices: () => [1, -1, 0], label, explain,
  prompt: (_, copy) => copy.compare, hint: (_, copy) => copy.hint,
}

export default function FractionAmountsLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
