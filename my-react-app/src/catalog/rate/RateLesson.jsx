import EverydayTransfer from '../applied/EverydayTransfer.jsx'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { compareRates, generateRates, GUIDED_RATES, offer, RATE_EXAMPLE, rateTable, unitPrice } from './rate.js'
import './rate.css'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Find the Price for One',
    intro: 'A unit price is the price for one item. Divide the pack price by the number of items. Then compare both prices for one.',
    discover: 'Pack A costs less altogether, but a pencil from Pack B costs less.',
    explore: 'Change Pack B. The table shows the price for one pencil, one pack, and two packs at the same rate.',
    packA: 'Pack A', packB: 'Pack B', count: 'Pencils', price: 'Total price',
    size: 'Pencils in Pack B', amount: 'Pack B price', single: 'Price for one pencil',
    labels: { '-1': 'Pack A', 0: 'Same price for one', 1: 'Pack B' },
    prompt: 'Which pack has the lower price for one pencil?',
    hint: 'Divide each total price by its pencil count. Compare the two prices for one pencil.',
    result: (first, second, answer) => `Pack A: ${first}. Pack B: ${second}. Answer: ${answer}.`,
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'একটির দাম বের করো',
    intro: 'একক দাম হলো একটি জিনিসের দাম। প্যাকেটের দামকে জিনিসের সংখ্যা দিয়ে ভাগ করো। তারপর দুটি একক দাম তুলনা করো।',
    discover: 'A প্যাকেটের মোট দাম কম, কিন্তু B প্যাকেটে প্রতিটি পেন্সিলের দাম কম।',
    explore: 'B প্যাকেট বদলাও। সারণিতে একই দরে একটি পেন্সিল, একটি প্যাকেট ও দুটি প্যাকেটের দাম দেখো।',
    packA: 'A প্যাকেট', packB: 'B প্যাকেট', count: 'পেন্সিলের সংখ্যা', price: 'মোট দাম',
    size: 'B প্যাকেটে পেন্সিল', amount: 'B প্যাকেটের দাম', single: 'একটি পেন্সিলের দাম',
    labels: { '-1': 'A প্যাকেট', 0: 'একটির দাম সমান', 1: 'B প্যাকেট' },
    prompt: 'কোন প্যাকেটে একটি পেন্সিলের দাম কম?',
    hint: 'প্রতিটি প্যাকেটের মোট দামকে তার পেন্সিলের সংখ্যা দিয়ে ভাগ করো। একটির দাম তুলনা করো।',
    result: (first, second, answer) => `A প্যাকেট: ${first}। B প্যাকেট: ${second}। উত্তর: ${answer}।`,
  },
}

function Diagram({ problem, copy }) {
  return <table className="rate-table">
    <thead><tr><td /><th scope="col">{copy.count}</th><th scope="col">{copy.price}</th></tr></thead>
    <tbody>
      <tr><th scope="row">{copy.packA}</th><td>{problem.first.count}</td><td>৳{problem.first.price}</td></tr>
      <tr><th scope="row">{copy.packB}</th><td>{problem.second.count}</td><td>৳{problem.second.price}</td></tr>
    </tbody>
  </table>
}

function RatioTable({ pack, copy }) {
  return <table className="rate-table">
    <caption>{copy.packB} · {copy.single}</caption>
    <thead><tr><th scope="col">{copy.count}</th><th scope="col">{copy.price}</th></tr></thead>
    <tbody>{rateTable(pack).map(({ count, price }) => <tr key={count}><td>{count}</td><td>৳{price}</td></tr>)}</tbody>
  </table>
}

const label = (value, copy) => copy.labels[value]
const equation = (pack) => `৳${pack.price} ÷ ${pack.count} = ৳${unitPrice(pack)}`
const explain = (problem, copy) => copy.result(equation(problem.first), equation(problem.second), label(compareRates(problem), copy))

function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    <Diagram problem={RATE_EXAMPLE} copy={copy} />
    <p>{explain(RATE_EXAMPLE, copy)}</p>
    <p>{copy.discover}</p>
  </>
}

function Workspace({ copy, language }) {
  const [count, setCount] = useState(5)
  const [rate, setRate] = useState(5)
  const problem = { first: RATE_EXAMPLE.first, second: offer(count, rate) }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      <label>{copy.size}<select value={count} onChange={(event) => setCount(Number(event.target.value))}>
        {[2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}
      </select></label>
      <label>{copy.amount}<select value={rate} onChange={(event) => setRate(Number(event.target.value))}>
        {[4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>৳{count * n}</option>)}
      </select></label>
    </div>
    <Diagram problem={problem} copy={copy} />
    <RatioTable pack={problem.second} copy={copy} />
    <p role="status">{explain(problem, copy)}</p>
    <EverydayTransfer kind="rate" language={language} />
  </>
}

const lesson = {
  slug: 'find-the-price-for-one', copy: COPY, Discover, Workspace, Diagram, guided: GUIDED_RATES,
  generate: generateRates, answer: compareRates, choices: () => [-1, 1, 0], label, explain,
  prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint,
}

export default function RateLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
