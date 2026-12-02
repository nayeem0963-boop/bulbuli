import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { countStarDraws, probabilityPractice } from './probability.js'
import './probability.css'

const EXAMPLE = { stars:2,tokens:5 }
const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title:'Predict and Draw',
    intro:'Imagine picking one token without looking. Each token is equally likely. With 2 stars out of 5 tokens, the chance of a star is 2/5.',
    rule:'Put the token back after every draw. The chance stays the same, but the observed result can vary.',
    stars:'Stars in the bag', single:'Draw once', ten:'Draw 10 times', reset:'Reset draws',
    compare:'Compare the prediction with the observed fraction after several draws.',
    describe:(s,t)=>`${s} stars among ${t} equally likely tokens.`,
    predict:(s,t)=>`Predicted chance of a star: ${s}/${t}.`,
    observed:(s,n)=>`Observed stars: ${s}/${n} draws.`, empty:'Draw a token to see the observed result.',
    impossible:'A star is impossible.', certain:'A star is certain.',
    prompt:'What is the chance of drawing a star on the next draw?',
    hint:'Count the stars, then count all tokens. Previous draws do not change this bag.' },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title:'অনুমান করো ও তুলে দেখো',
    intro:'না দেখে একটি টোকেন তোলো। প্রতিটি টোকেন ওঠার সুযোগ সমান। 5টির মধ্যে 2টি তারা হলে তারা ওঠার সম্ভাবনা 2/5।',
    rule:'প্রতিবার টোকেনটি ফেরত রাখো। সম্ভাবনা একই থাকে, কিন্তু পরীক্ষার ফল বদলাতে পারে।',
    stars:'থলিতে তারার সংখ্যা', single:'একবার তোলো', ten:'10 বার তোলো', reset:'ফল মুছে আবার শুরু করো',
    compare:'কয়েকবার তুলে অনুমানের সঙ্গে পরীক্ষার ভগ্নাংশ মিলিয়ে দেখো।',
    describe:(s,t)=>`সমান সুযোগের ${t}টি টোকেনের মধ্যে ${s}টি তারা।`,
    predict:(s,t)=>`তারা ওঠার সম্ভাবনা: ${s}/${t}।`,
    observed:(s,n)=>`পরীক্ষায় তারা: ${n} বার তোলায় ${s}টি, অর্থাৎ ${s}/${n}।`, empty:'পরীক্ষার ফল দেখতে একটি টোকেন তোলো।',
    impossible:'তারা ওঠা অসম্ভব।', certain:'তারা ওঠা নিশ্চিত।',
    prompt:'পরের বার তারা ওঠার সম্ভাবনা কত?',
    hint:'তারা গোনো, তারপর সব টোকেন গোনো। আগে কী উঠেছে তাতে থলি বদলায় না।' },
}

function Diagram({ problem, copy }) {
  return <div className="probability-tokens" role="img" aria-label={copy.describe(problem.stars,problem.tokens)}>
    {Array.from({length:problem.tokens},(_,i)=><span key={i} aria-hidden="true">{i<problem.stars ? '★' : '●'}</span>)}
  </div>
}
function explain(problem,copy) {
  const {stars,tokens} = problem
  return [copy.predict(stars,tokens), stars===0 ? copy.impossible : stars===tokens ? copy.certain : ''].filter(Boolean).join(' ')
}
function Discover({ copy }) {
  return <><p>{copy.intro}</p><p>{copy.rule}</p><Diagram problem={EXAMPLE} copy={copy}/><p>{explain(EXAMPLE,copy)}</p></>
}
function Workspace({ copy }) {
  const [stars,setStars] = useState(EXAMPLE.stars)
  const [result,setResult] = useState({ found:0,draws:0 })
  const problem = { stars,tokens:5 }
  function draw(n) {
    const found = countStarDraws(stars,5,n)
    setResult((previous)=>({found:previous.found+found,draws:previous.draws+n}))
  }
  function reset() { setResult({found:0,draws:0}) }
  return <>
    <p>{copy.compare}</p>
    <div className="array-controls">
      <label>{copy.stars}<select value={stars} onChange={(event)=>{setStars(Number(event.target.value));reset()}}>
        {[0,1,2,3,4,5].map(n=><option key={n}>{n}</option>)}
      </select></label>
      <button type="button" onClick={()=>draw(1)}>{copy.single}</button>
      <button type="button" onClick={()=>draw(10)}>{copy.ten}</button>
      <button type="button" onClick={reset}>{copy.reset}</button>
    </div>
    <Diagram problem={problem} copy={copy}/>
    <div role="status">
      <p>{explain(problem,copy)}</p>
      <p>{result.draws ? copy.observed(result.found,result.draws) : copy.empty}</p>
    </div>
  </>
}
const lesson = { slug:'predict-and-draw', copy:COPY, Discover, Workspace, Diagram,
  guided:[{stars:3,tokens:5},{stars:0,tokens:5}], generate:probabilityPractice,
  answer:(p)=>`${p.stars}/${p.tokens}`, choices:(p)=>[0,1,2].map((n)=>(p.stars+n)%(p.tokens+1)).sort((a,b)=>a-b).map(n=>`${n}/${p.tokens}`),
  label:String, explain, prompt:(_,copy)=>copy.prompt, hint:(_,copy)=>copy.hint }
export default function ProbabilityLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson}/>
}
