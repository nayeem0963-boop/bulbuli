import '../geometry/measurement-extensions.css'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { BALANCE_EXAMPLE, BALANCE_GUIDED, balancePractice, moveBalance, solution, undoEquation } from './balance.js'

const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title: 'Balance Both Sides',
    intro: 'An equation says its sides have the same value. Subtract the same amount from both sides to leave the unknown on its own.',
    explore: 'Start with x + 3 = 8. Try removing one from the left side only, then reset and remove one from both sides.',
    both: 'Subtract 1 from both', left: 'Subtract 1 from the left only', reset: 'Reset equation',
    twoStep: 'Solve in two moves', subtract: 'Subtract the added number from both sides', divide: 'Divide both sides by the factor',
    outOfOrder: 'Isolate the entire x term by subtracting first. Then divide.',
    verify: (factor,x,added,total) => `Check: ${factor} × ${x} + ${added} = ${total}.`,
    multiReason: (factor,added,total,x) => `Subtract ${added} from both sides, then divide by ${factor}. x = ${x}. Check: ${factor} × ${x} + ${added} = ${total}.`,
    multiHint: 'Subtract the added number first. Then divide both sides by the factor.',
    balanced: 'The two sides still have the same value.', unequal: 'The two sides now have different values.',
    prompt: 'Which value of x balances this equation?', hint: 'Subtract the number added to x from both sides.',
    reason: (added, total, x) => `Subtract ${added} from both sides. That gives x = ${total} − ${added} = ${x}. Check: ${x} + ${added} = ${total}.` },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title: 'দুই পাশের সমতা রাখো',
    intro: 'সমীকরণের দুই পাশের মান সমান। অজানা রাশিকে একা রাখতে দুই পাশ থেকে একই সংখ্যা বিয়োগ করো।',
    explore: 'x + 3 = 8 দিয়ে শুরু করো। আগে শুধু বাঁ পাশ থেকে 1 বিয়োগ করো। তারপর আগের অবস্থায় ফিরে দুই পাশ থেকে 1 বিয়োগ করো।',
    both: 'দুই পাশ থেকে 1 বিয়োগ করো', left: 'শুধু বাঁ পাশ থেকে 1 বিয়োগ করো', reset: 'আগের সমীকরণে ফেরো',
    twoStep: 'দুই ধাপে সমাধান করো', subtract: 'দুই পাশ থেকে যোগ করা সংখ্যা বিয়োগ করো', divide: 'দুই পাশকে গুণক দিয়ে ভাগ করো',
    outOfOrder: 'আগে বিয়োগ করে x-যুক্ত পদটি আলাদা করো। তারপর ভাগ করো।',
    verify: (factor,x,added,total) => `যাচাই: ${factor} × ${x} + ${added} = ${total}।`,
    multiReason: (factor,added,total,x) => `দুই পাশ থেকে ${added} বিয়োগ করো, তারপর ${factor} দিয়ে ভাগ করো। x = ${x}। যাচাই: ${factor} × ${x} + ${added} = ${total}।`,
    multiHint: 'আগে যোগ করা সংখ্যাটি বিয়োগ করো। তারপর দুই পাশকে গুণক দিয়ে ভাগ করো।',
    balanced: 'দুই পাশের মান এখনো সমান।', unequal: 'এখন দুই পাশের মান আলাদা।',
    prompt: 'x-এর কোন মানে সমীকরণের দুই পাশ সমান হবে?', hint: 'x-এর সঙ্গে যোগ করা সংখ্যাটি দুই পাশ থেকে বিয়োগ করো।',
    reason: (added, total, x) => `দুই পাশ থেকে ${added} বিয়োগ করো। তাহলে x = ${total} − ${added} = ${x}। যাচাই: ${x} + ${added} = ${total}।` },
}

function Diagram({ problem, sign = '=' }) {
  return <p className="geometry-diagram p-3 text-center text-xl font-bold" data-balance-equation>
    {problem.factor > 1 && problem.factor}x{problem.added > 0 && ` + ${problem.added}`} {sign} {problem.total}
  </p>
}

const explain = (problem, copy) => problem.factor > 1
  ? copy.multiReason(problem.factor,problem.added,problem.total,solution(problem))
  : copy.reason(problem.added,problem.total,solution(problem))

const TWO_STEP = { factor:3, added:4, total:19 }
function TwoStep({ copy }) {
  const [problem,setProblem] = useState(TWO_STEP)
  const [wrong,setWrong] = useState(false)
  function move(operation) {
    const next = undoEquation(problem,operation)
    setWrong(!next)
    if (next) setProblem(next)
  }
  return <section className="measurement-extension" data-two-step>
    <h4>{copy.twoStep}</h4>
    <div className="array-controls">
      <button type="button" disabled={!problem.added} onClick={()=>move('subtract')}>{copy.subtract}</button>
      <button type="button" disabled={problem.factor===1} onClick={()=>move('divide')}>{copy.divide}</button>
      <button type="button" onClick={()=>{setProblem(TWO_STEP);setWrong(false)}}>{copy.reset}</button>
    </div>
    <Diagram problem={problem} />
    <p role="status">{wrong ? copy.outOfOrder : problem.factor===1 && copy.verify(3,problem.total,4,19)}</p>
  </section>
}

function Discover({ copy }) {
  return <><p>{copy.intro}</p><Diagram problem={BALANCE_EXAMPLE} /><p>{explain(BALANCE_EXAMPLE, copy)}</p></>
}

function Workspace({ copy }) {
  const [problem, setProblem] = useState(BALANCE_EXAMPLE)
  const balanced = solution(problem) === solution(BALANCE_EXAMPLE)
  const canRemove = problem.added > 0
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      <button type="button" disabled={!canRemove} onClick={() => setProblem((value) => moveBalance(value, -1, true))}>{copy.both}</button>
      <button type="button" disabled={!canRemove} onClick={() => setProblem((value) => moveBalance(value, -1, false))}>{copy.left}</button>
      <button type="button" onClick={() => setProblem(BALANCE_EXAMPLE)}>{copy.reset}</button>
    </div>
    <Diagram problem={problem} sign={balanced ? '=' : '≠'} />
    <p role="status">{balanced ? copy.balanced : copy.unequal}</p>
    <TwoStep copy={copy} />
  </>
}

const lesson = {
  slug: 'balance-both-sides', copy: COPY, Discover, Workspace, Diagram, guided: BALANCE_GUIDED,
  generate: balancePractice, answer: solution, label: String,
  choices: (problem) => distinctOptions(solution(problem), problem.total, solution(problem) - 1),
  prompt: (_, copy) => copy.prompt, hint: (problem, copy) => problem.factor > 1 ? copy.multiHint : copy.hint, explain,
}
export default function BalanceLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
