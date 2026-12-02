import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { splitDivision, divisionChoices, divisionPractice } from './partialQuotients.js'

const examples = [{ total:156, divisor:4 }, { total:157, divisor:4 }, { total:83, divisor:3 }]
const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title: 'Divide in Chunks',
    intro: 'Divide by removing groups you can count. First take as many batches of ten groups as you can. Then take single groups and add the two group counts.',
    choose: 'Choose a problem', nextChunk: 'Show the next chunk', reset: 'Reset chunks',
    prompt: (n,d) => `Divide ${n} into groups of ${d}. How many full groups and how many left over?`,
    checkPrompt: (d,q,r) => `Which starting number does this check confirm? ${d} × ${q} + ${r} = ?`,
    row: (n, d, q) => `${n} ÷ ${d} = ${q} groups`,
    answer: (q,r) => `${q} groups, ${r} left over`,
    hint: 'Count the groups in each chunk. The remainder must be smaller than the group size.',
    checkModel: (d,q,r,n) => `Check: ${d} × ${q} + ${r} = ${n}.` },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title: 'ধাপে ধাপে ভাগ করো',
    intro: 'যতগুলো দল গোনা সহজ, আগে সেগুলো আলাদা করো। প্রথমে 10টি দল করে যতবার পারো নাও। তারপর বাকি পূর্ণ দলগুলো নাও এবং দুই ধাপের দলের সংখ্যা যোগ করো।',
    choose: 'একটি অঙ্ক বেছে নাও', nextChunk: 'পরের ধাপ দেখো', reset: 'আবার শুরু করো',
    prompt: (n,d) => `${n} থেকে ${d}টি করে দল বানাও। কয়টি পূর্ণ দল হবে আর কয়টি বাকি থাকবে?`,
    checkPrompt: (d,q,r) => `এই যাচাইয়ে শুরুর কোন সংখ্যা পাওয়া যায়? ${d} × ${q} + ${r} = ?`,
    row: (n,d,q) => `${n} ÷ ${d} = ${q}টি দল`,
    answer: (q,r) => `${q}টি দল, বাকি ${r}টি`,
    hint: 'প্রতি ধাপের দলের সংখ্যা যোগ করো। ভাগশেষ প্রতি দলের সংখ্যার চেয়ে ছোট হবে।',
    checkModel: (d,q,r,n) => `যাচাই: ${d} × ${q} + ${r} = ${n}।` },
}
const label = (value, copy) => typeof value === 'number' ? String(value) : copy.answer(...value.split(':'))
const answer = (problem) => {
  if (problem.check) return problem.total
  const { quotient, remainder } = splitDivision(problem)
  return `${quotient}:${remainder}`
}
function explain(problem, copy) {
  const { large, small, quotient, remainder } = splitDivision(problem)
  return `${large} + ${small} = ${quotient}. ${copy.answer(quotient,remainder)}. ${copy.checkModel(problem.divisor,quotient,remainder,problem.total)}`
}
function Chunks({problem, copy, step}) {
  const { large, small } = splitDivision(problem)
  return <ol aria-live="polite">
    {step > 0 && <li>{copy.row(large * problem.divisor, problem.divisor, large)}</li>}
    {step > 1 && <li>{copy.row(small * problem.divisor, problem.divisor, small)}</li>}
  </ol>
}
function Discover({copy}) {
  return <><p>{copy.intro}</p><p>{copy.prompt(156,4)}</p><Chunks problem={examples[0]} copy={copy} step={2}/><p>{explain(examples[0],copy)}</p></>
}
function Workspace({copy}) {
  const [index,setIndex] = useState(0)
  const [step,setStep] = useState(0)
  const problem = examples[index]
  return <>
    <div className="array-controls">
      <label>{copy.choose}<select value={index} onChange={(event) => {setIndex(Number(event.target.value));setStep(0)}}>
        {examples.map(({total,divisor}, i) => <option key={total} value={i}>{total} ÷ {divisor}</option>)}
      </select></label>
      <button type="button" aria-disabled={step === 2} onClick={() => setStep((value) => Math.min(2,value+1))}>{copy.nextChunk}</button>
      <button type="button" onClick={() => setStep(0)}>{copy.reset}</button>
    </div>
    <Chunks problem={problem} copy={copy} step={step}/>
    <p role="status">{step === 2 && explain(problem,copy)}</p>
  </>
}
function Diagram({problem,copy,reveal}) {
  return reveal ? <Chunks problem={problem} copy={copy} step={2}/> : null
}
const lesson = { slug:'divide-in-chunks', copy:COPY, Discover, Workspace, Diagram,
  guided:[{total:96,divisor:4},{total:145,divisor:6}], generate:divisionPractice, answer, label,
  choices: (problem) => problem.check
    ? distinctOptions(problem.total, problem.total - splitDivision(problem).remainder, problem.total + problem.divisor)
    : divisionChoices(problem),
  explain,
  prompt: (problem,copy) => {
    if (!problem.check) return copy.prompt(problem.total,problem.divisor)
    const { quotient,remainder } = splitDivision(problem)
    return copy.checkPrompt(problem.divisor,quotient,remainder)
  },
  hint: (_,copy) => copy.hint,
}
export default function PartialQuotientsLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson}/>
}
