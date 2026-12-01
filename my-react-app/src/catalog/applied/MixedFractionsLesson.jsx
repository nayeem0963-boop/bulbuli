import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { mixedAnswer, mixedChoices, mixedParts, mixedPractice } from './numberExtensions.js'
import './number-extensions.css'

const example = { numerator:7, denominator:4 }
const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title:'Fractions Beyond One',
    intro:'When you have enough equal parts, make a whole. Four quarters make one whole. Seven quarters make one whole and three quarters.',
    explore:'Change the number of equal parts in each whole and the number shaded. Read the result as a mixed number.',
    numerator:'Shaded parts', denominator:'Parts per whole',
    describe:(n,d)=>`${n} equal parts shaded, with ${d} parts in each whole.`,
    prompt:(n,d)=>`Write ${n}/${d} as whole units and any fraction left over.`,
    hint:'Count complete groups of the denominator first. The leftover parts keep the same denominator.',
    reason:(whole,left,d)=>`${whole} whole groups of ${d}, with ${left} parts left.` },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title:'এক পূর্ণের বেশি ভগ্নাংশ',
    intro:'যথেষ্ট সমান অংশ হলে একটি পূর্ণ তৈরি করো। চারটি এক-চতুর্থাংশে এক পূর্ণ হয়। সাতটি এক-চতুর্থাংশে এক পূর্ণ ও তিন-চতুর্থাংশ হয়।',
    explore:'প্রতি পূর্ণের সমান অংশ আর রঙ করা অংশের সংখ্যা বদলাও। ফলটি মিশ্র সংখ্যা হিসেবে পড়ো।',
    numerator:'রঙ করা অংশ', denominator:'প্রতি পূর্ণের অংশ',
    describe:(n,d)=>`${n}টি সমান অংশ রঙ করা। প্রতি পূর্ণে ${d}টি অংশ।`,
    prompt:(n,d)=>`${n}/${d} থেকে কতটি পূর্ণ হয় এবং কত ভগ্নাংশ বাকি থাকে?`,
    hint:'আগে হর অনুযায়ী পূর্ণ দল গোনো। বাকি অংশের হর একই থাকে।',
    reason:(whole,left,d)=>`${d}টি করে ${whole}টি পূর্ণ দল, আর ${left}টি অংশ বাকি।` },
}

function Diagram({problem,copy}) {
  const { numerator,denominator } = problem
  return <div className="mixed-bars" role="img" aria-label={copy.describe(numerator,denominator)}>
    {Array.from({length:Math.ceil(numerator/denominator)}, (_,bar)=>
      <div className="mixed-bar" key={bar} aria-hidden="true">
        {Array.from({length:denominator}, (_,i)=><span key={i} data-filled={bar*denominator+i<numerator}/>)}
      </div>)}
  </div>
}
function explain(problem,copy) {
  const { whole,left } = mixedParts(problem)
  return `${problem.numerator}/${problem.denominator} = ${mixedAnswer(problem)}. ${copy.reason(whole,left,problem.denominator)}`
}
function Discover({copy}) {
  return <><p>{copy.intro}</p><Diagram problem={example} copy={copy}/><p>{explain(example,copy)}</p></>
}
function Workspace({copy}) {
  const [problem,setProblem] = useState(example)
  const controls = { denominator:[2,3,4,5], numerator:[1,2,3,4,5,6,7,8,9] }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">{Object.entries(controls).map(([field,values])=><label key={field}>{copy[field]}
      <select value={problem[field]} onChange={(event)=>{
        const value = Number(event.target.value)
        setProblem((previous)=>({...previous,[field]:value}))
      }}>{values.map((value)=><option key={value}>{value}</option>)}</select>
    </label>)}</div>
    <Diagram problem={problem} copy={copy}/><p role="status">{explain(problem,copy)}</p>
  </>
}
const lesson = { slug:'fractions-beyond-one', copy:COPY, Discover, Workspace, Diagram,
  guided:[{numerator:5,denominator:3},{numerator:8,denominator:4}], generate:mixedPractice,
  answer:mixedAnswer, choices:mixedChoices, label:String, explain,
  prompt:(p,copy)=>copy.prompt(p.numerator,p.denominator), hint:(_,copy)=>copy.hint }
export default function MixedFractionsLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson}/>
}
