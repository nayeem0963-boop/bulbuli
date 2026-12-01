import EverydayTransfer from './EverydayTransfer.jsx'
import { useId, useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { PERCENT_GUIDED, percentPractice, salePrice, saving } from './percent.js'

const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title: 'Percent Off',
    intro: 'Percent means out of 100. A 25% discount takes 25 out of every 100 taka off the original price.',
    explore: 'Change the original price or the discount. Compare the savings and the amount you pay.',
    price: 'Original price', percent: 'Discount',
    describe: (n) => `${n} of 100 squares shaded, showing the discount.`,
    prompt: (price, percent) => `An item costs ৳${price} before a ${percent}% discount. What is its sale price?`,
    hint: 'Find the amount saved first. Subtract it from the original price.',
    explain: (problem, saved, paid) => `${problem.percent}/100 × ৳${problem.price} = ৳${saved} saved. ৳${problem.price} − ৳${saved} = ৳${paid} to pay.` },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title: 'শতকরা ছাড়',
    intro: 'শতকরা মানে 100-এর মধ্যে। 25% ছাড় মানে আসল দামের প্রতি 100 টাকা থেকে 25 টাকা কমানো।',
    explore: 'আসল দাম বা ছাড় বদলাও। কত টাকা বাঁচল আর কত দিতে হবে তুলনা করো।',
    price: 'আসল দাম', percent: 'ছাড়',
    describe: (n) => `100টি বর্গের মধ্যে ${n}টি রঙ করা। এগুলো ছাড় দেখায়।`,
    prompt: (price, percent) => `একটি জিনিসের আসল দাম ৳${price}। ${percent}% ছাড়ের পরে দাম কত?`,
    hint: 'আগে কত টাকা বাঁচবে বের করো। আসল দাম থেকে সেই টাকা বিয়োগ করো।',
    explain: (problem, saved, paid) => `${problem.percent}/100 × ৳${problem.price} = ৳${saved} সাশ্রয়। ৳${problem.price} − ৳${saved} = ৳${paid} দিতে হবে।` },
}

function Diagram({ problem, copy }) {
  const id = useId()
  return <svg className="geometry-diagram is-compact" viewBox="0 0 110 110" role="img" aria-label={copy.describe(problem.percent)} data-percent-grid>
    <defs><pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="5" height="5" fill="#56c9b5" /><path d="M0 0v5" stroke="#154741" />
    </pattern></defs>
    {Array.from({ length: 100 }, (_, i) => <rect key={i} x={5 + i % 10 * 10} y={5 + Math.floor(i / 10) * 10} width="10" height="10"
      fill={i < problem.percent ? `url(#${id})` : 'none'} stroke="currentColor" strokeWidth=".5" />)}
  </svg>
}

const explain = (problem, copy) => copy.explain(problem, saving(problem), salePrice(problem))

function Discover({ copy }) {
  const problem = PERCENT_GUIDED[0]
  return <><p>{copy.intro}</p><Diagram problem={problem} copy={copy} /><p>{explain(problem, copy)}</p></>
}

function Workspace({ copy, language }) {
  const [price, setPrice] = useState(200)
  const [percent, setPercent] = useState(25)
  const problem = { price, percent }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      <label>{copy.price}<select value={price} onChange={(e) => setPrice(Number(e.target.value))}>
        {[100, 200, 300, 500].map((value) => <option key={value} value={value}>৳{value}</option>)}
      </select></label>
      <label>{copy.percent}<select value={percent} onChange={(e) => setPercent(Number(e.target.value))}>
        {[0, 10, 20, 25, 50, 100].map((value) => <option key={value} value={value}>{value}%</option>)}
      </select></label>
    </div>
    <Diagram problem={problem} copy={copy} />
    <p role="status">{explain(problem, copy)}</p>
    <EverydayTransfer kind="increase" language={language} />
  </>
}

const lesson = {
  slug: 'percent-off', copy: COPY, Discover, Workspace, Diagram, guided: PERCENT_GUIDED,
  generate: percentPractice, answer: salePrice,
  choices: (problem) => distinctOptions(salePrice(problem), saving(problem), problem.price), label: (number) => `৳${number}`,
  prompt: (problem, copy) => copy.prompt(problem.price, problem.percent), hint: (_, copy) => copy.hint, explain,
}
export default function PercentLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
