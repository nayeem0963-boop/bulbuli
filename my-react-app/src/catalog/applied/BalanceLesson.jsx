import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { BALANCE_EXAMPLE, BALANCE_GUIDED, balancePractice, moveBalance, solution } from './balance.js'

const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title: 'Balance Both Sides',
    intro: 'An equation says its sides have the same value. Subtract the same amount from both sides to leave the unknown on its own.',
    explore: 'Start with x + 3 = 8. Try removing one from the left side only, then reset and remove one from both sides.',
    both: 'Subtract 1 from both', left: 'Subtract 1 from the left only', reset: 'Reset equation',
    balanced: 'The two sides still have the same value.', unequal: 'The two sides now have different values.',
    prompt: 'Which value of x balances this equation?', hint: 'Subtract the number added to x from both sides.',
    reason: (added, total, x) => `Subtract ${added} from both sides. That gives x = ${total} − ${added} = ${x}. Check: ${x} + ${added} = ${total}.` },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title: 'দুই পাশের সমতা রাখো',
    intro: 'সমীকরণের দুই পাশের মান সমান। অজানা রাশিকে একা রাখতে দুই পাশ থেকে একই সংখ্যা বিয়োগ করো।',
    explore: 'x + 3 = 8 দিয়ে শুরু করো। আগে শুধু বাঁ পাশ থেকে 1 বিয়োগ করো। তারপর আগের অবস্থায় ফিরে দুই পাশ থেকে 1 বিয়োগ করো।',
    both: 'দুই পাশ থেকে 1 বিয়োগ করো', left: 'শুধু বাঁ পাশ থেকে 1 বিয়োগ করো', reset: 'আগের সমীকরণে ফেরো',
    balanced: 'দুই পাশের মান এখনো সমান।', unequal: 'এখন দুই পাশের মান আলাদা।',
    prompt: 'x-এর কোন মানে সমীকরণের দুই পাশ সমান হবে?', hint: 'x-এর সঙ্গে যোগ করা সংখ্যাটি দুই পাশ থেকে বিয়োগ করো।',
    reason: (added, total, x) => `দুই পাশ থেকে ${added} বিয়োগ করো। তাহলে x = ${total} − ${added} = ${x}। যাচাই: ${x} + ${added} = ${total}।` },
}

function Diagram({ problem, sign = '=' }) {
  return <p className="geometry-diagram p-3 text-center text-xl font-bold" data-balance-equation>
    x{problem.added > 0 && ` + ${problem.added}`} {sign} {problem.total}
  </p>
}

const explain = (problem, copy) => copy.reason(problem.added, problem.total, solution(problem))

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
  </>
}

const lesson = {
  slug: 'balance-both-sides', copy: COPY, Discover, Workspace, Diagram, guided: BALANCE_GUIDED,
  generate: balancePractice, answer: solution, label: String,
  choices: (problem) => distinctOptions(solution(problem), problem.total, solution(problem) - 1),
  prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint, explain,
}
export default function BalanceLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
