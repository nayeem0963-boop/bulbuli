import { useState } from 'react'
import './measurement-extensions.css'

const COPY = {
  en: {
    unitTitle: 'Choose the unit', unitPrompt: 'Which unit is more convenient for this measurement?',
    objects: ['A pencil', 'The length of a classroom'], units: ['Centimeters','Meters'],
    reasons: ['A pencil is short. Centimeters let you measure it without a tiny fraction of a meter.',
      'A room is much longer. Meters give a convenient number for its length.'],
    retry: 'Think about the size of the object, then try the other unit.',
    composite: 'Area of an L shape', compositePrompt: 'Split the shape into two rectangles. Count each part once.',
    split: 'Show the split', remove: 'Width of the missing corner', space: 'square units',
    describe: (n) => `A 5 by 4 grid with a ${n} by 2 corner missing.`,
  },
  bn: {
    unitTitle: 'একক বেছে নাও', unitPrompt: 'এই দৈর্ঘ্য মাপতে কোন একক বেশি সুবিধাজনক?',
    objects: ['একটি পেন্সিল','শ্রেণিকক্ষের দৈর্ঘ্য'], units: ['সেন্টিমিটার','মিটার'],
    reasons: ['পেন্সিল ছোট। মিটারের ছোট ভগ্নাংশের বদলে সেন্টিমিটার দিয়ে সহজে মাপা যায়।',
      'ঘর অনেক লম্বা। মিটারে তার দৈর্ঘ্য সুবিধাজনক সংখ্যায় পাওয়া যায়।'],
    retry: 'জিনিসটির আকার ভেবে অন্য এককটি চেষ্টা করো।',
    composite: 'L আকৃতির ক্ষেত্রফল', compositePrompt: 'আকারটি দুটি আয়তক্ষেত্রে ভাগ করো। প্রতিটি অংশ একবার গোনো।',
    split: 'ভাগ দেখাও', remove: 'বাদ দেওয়া কোণের প্রস্থ', space: 'বর্গ একক',
    describe: (n) => `5 বাই 4 ছকের একটি ${n} বাই 2 কোণ বাদ দেওয়া হয়েছে।`,
  },
}

export function UnitChoice({ language }) {
  const copy = COPY[language]
  const [object, setObject] = useState(0)
  const [guess, setGuess] = useState(null)
  return <section className="measurement-extension">
    <h4>{copy.unitTitle}</h4>
    <p>{copy.unitPrompt}</p>
    <div className="array-controls">
      <label>{copy.unitTitle}<select value={object} onChange={(event) => {
        setObject(Number(event.target.value))
        setGuess(null)
      }}>{copy.objects.map((name, index) => <option key={name} value={index}>{name}</option>)}</select></label>
      {copy.units.map((unit, index) => <button key={unit} type="button" aria-pressed={guess === index}
        onClick={() => setGuess(index)}>{unit}</button>)}
    </div>
    <p role="status">{guess !== null && (guess === object ? copy.reasons[object] : copy.retry)}</p>
  </section>
}

export function CompositeArea({ language }) {
  const copy = COPY[language]
  const [missing, setMissing] = useState(2)
  const [show, setShow] = useState(false)
  return <section className="measurement-extension">
    <h4>{copy.composite}</h4>
    <p>{copy.compositePrompt}</p>
    <div className="array-controls">
      <label>{copy.remove}<select value={missing} onChange={(event) => setMissing(Number(event.target.value))}>
        {[1,2,3].map((n) => <option key={n}>{n}</option>)}
      </select></label>
      <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{copy.split}</button>
    </div>
    <svg className="geometry-diagram is-compact" viewBox="0 0 120 100" role="img" aria-label={copy.describe(missing)}>
      {Array.from({ length: 20 }, (_, i) => {
        const x = i % 5
        const y = Math.floor(i / 5)
        return y < 2 && x >= 5 - missing ? null
          : <rect key={i} x={10 + x*20} y={10 + y*20} width="20" height="20" className="geometry-fill" strokeWidth="1"/>
      })}
      {show && <path d={`M10 50h${(5-missing)*20}`} stroke="currentColor" strokeWidth="3" strokeDasharray="5 3"/>}
    </svg>
    <p role="status">{show && `5 × 2 + ${5-missing} × 2 = ${10+(5-missing)*2} ${copy.space}`}</p>
  </section>
}
