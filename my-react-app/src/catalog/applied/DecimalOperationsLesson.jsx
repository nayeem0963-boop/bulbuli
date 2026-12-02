import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { decimalDigits, decimalExamples, decimalLabel, decimalPractice, decimalRegroup, decimalResult } from './numberExtensions.js'
import './number-extensions.css'

const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title:'Add and Subtract Decimals',
    intro:'Line up the decimal points so ones, tenths and hundredths stay in their own columns. Ten hundredths make one tenth. Ten tenths make one whole.',
    explore:'Choose an operation and compare the hundredths calculation with the decimal result.',
    choose:'Choose an equation', place:'Place value', ones:'Ones', tenths:'Tenths', hundredths:'Hundredths',
    additionTrade:'Column totals before bundling', subtractionTrade:'First number after trading',
    first:'First number', second:'Second number', result:'Result', prompt:'What is the result?',
    hint:'Work in hundredths. Add or subtract the counts of hundredths, then regroup into tenths and ones.',
    reason:(eq,result)=>`Work in hundredths: ${eq}. Write that many hundredths as ${result}.` },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title:'দশমিকের যোগ ও বিয়োগ',
    intro:'দশমিক বিন্দু মিলিয়ে লেখো, যেন একক, দশমাংশ ও শতকাংশ নিজ নিজ ঘরে থাকে। 10 শতকাংশে 1 দশমাংশ। 10 দশমাংশে 1 পূর্ণ।',
    explore:'একটি অঙ্ক বেছে নাও। শতকাংশের হিসাব ও দশমিকের ফল মিলিয়ে দেখো।',
    choose:'একটি সমীকরণ বেছে নাও', place:'স্থানীয় মান', ones:'একক', tenths:'দশমাংশ', hundredths:'শতকাংশ',
    additionTrade:'গুছিয়ে নেওয়ার আগে প্রতি ঘরের মোট', subtractionTrade:'বদলের পরে প্রথম সংখ্যা',
    first:'প্রথম সংখ্যা', second:'দ্বিতীয় সংখ্যা', result:'ফল', prompt:'ফল কত?',
    hint:'শতকাংশে হিসাব করো। শতকাংশ যোগ বা বিয়োগ করে দশমাংশ ও এককে গুছিয়ে নাও।',
    reason:(eq,result)=>`শতকাংশে হিসাব: ${eq}। এই সংখ্যক শতকাংশ দশমিকে ${result}।` },
}
const equation = (p) => `${decimalLabel(p.start)} ${p.operation} ${decimalLabel(p.change)}`
function Diagram({problem,copy,reveal}) {
  const rows = [[copy.first, decimalDigits(problem.start)], [copy.second, decimalDigits(problem.change)]]
  if (reveal) {
    const [trade, result] = decimalRegroup(problem)
    rows.push([problem.operation === '+' ? copy.additionTrade : copy.subtractionTrade, trade], [copy.result, result])
  }
  return <>
    <p><strong>{equation(problem)}</strong></p>
    <table className="decimal-operations">
      <thead><tr>{['place','ones','tenths','hundredths'].map((id)=><th key={id} scope="col">{copy[id]}</th>)}</tr></thead>
      <tbody>{rows.map(([label,digits])=><tr key={label}>
        <th scope="row">{label}</th><td>{digits[0]}</td><td>{digits[1]}</td><td>{digits[2]}</td>
      </tr>)}</tbody>
    </table>
  </>
}
function explain(problem,copy) {
  const result = decimalResult(problem)
  return copy.reason(`${problem.start} ${problem.operation} ${problem.change} = ${result}`,decimalLabel(result))
}
function Discover({copy}) {
  return <><p>{copy.intro}</p><Diagram problem={decimalExamples[0]} copy={copy} reveal/><p>{explain(decimalExamples[0],copy)}</p></>
}
function Workspace({copy}) {
  const [index,setIndex] = useState(0)
  const problem = decimalExamples[index]
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls"><label>{copy.choose}<select value={index} onChange={(event)=>setIndex(Number(event.target.value))}>
      {decimalExamples.map((p,i)=><option key={p.start} value={i}>{equation(p)}</option>)}
    </select></label></div>
    <Diagram problem={problem} copy={copy} reveal/><p role="status">{explain(problem,copy)}</p>
  </>
}
const lesson = { slug:'add-and-subtract-decimals', copy:COPY, Discover, Workspace, Diagram,
  guided:[{start:78,change:46,operation:'+'},{start:90,change:48,operation:'−'}], generate:decimalPractice,
  answer:decimalResult, label:decimalLabel, explain,
  choices:(p)=>distinctOptions(decimalResult(p),decimalResult(p)+10,Math.max(0,decimalResult(p)-10)),
  prompt:(_,copy)=>copy.prompt, hint:(_,copy)=>copy.hint }
export default function DecimalOperationsLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson}/>
}
