import EverydayTransfer from '../applied/EverydayTransfer.jsx'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { displayTime, elapsedMinutes, elapsedOptions, elapsedPractice, elapsedSegments, GUIDED_ELAPSED, nextHour } from './elapsed.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'How Long Did It Take?',
    intro: 'Elapsed time is the time between the start and the end. When an activity crosses an hour, count to the next hour, then count the minutes after it.',
    explore: 'Choose when the activity ends. Watch the two jumps change on the timeline.',
    end: 'End time',
    prompt: (start, end) => `An activity starts at ${start} and ends at ${end}. How many minutes does it last?`,
    diagram: (start, end, boundary) => `Timeline from ${start} to ${end}${boundary ? `, with a mark at ${boundary}` : ''}. Each short interval is 5 minutes.`,
    minutes: (n) => `${n} minutes`,
    result: (equation) => `Elapsed time: ${equation}.`,
    hint: 'Count the five-minute spaces on the line. If you cross an hour, count the minutes on each side of that hour and add.',
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'কত সময় লাগল?',
    intro: 'শুরু থেকে শেষ পর্যন্ত যে সময় কেটে যায়, সেটাই অতিবাহিত সময়। ঘণ্টা পেরোলে আগে পরের পূর্ণ ঘণ্টা পর্যন্ত গোনো, তারপর বাকি মিনিট গোনো।',
    explore: 'কাজটি কখন শেষ হবে বেছে নাও। সময়রেখায় দুই ধাপ কীভাবে বদলায় দেখো।',
    end: 'শেষের সময়',
    prompt: (start, end) => `একটি কাজ ${start}-এ শুরু হয়ে ${end}-এ শেষ হয়। কাজটি কত মিনিট চলল?`,
    diagram: (start, end, boundary) => `${start} থেকে ${end} পর্যন্ত সময়রেখা${boundary ? `, ${boundary}-এ একটি দাগ আছে` : ''}। প্রতি ছোট ফাঁক 5 মিনিট।`,
    minutes: (n) => `${n} মিনিট`,
    result: (equation) => `সময় লেগেছে ${equation}।`,
    hint: 'রেখায় 5 মিনিটের ফাঁকগুলো গোনো। ঘণ্টা পেরোলে ঘণ্টার দুই পাশের মিনিট গুনে যোগ করো।',
  },
}

function Diagram({ problem, copy, showJumps = false }) {
  const { start, end } = problem
  const boundary = nextHour(start)
  const crosses = end > boundary
  const x = (time) => 27 + (time - start) * 8
  const marks = crosses ? [start, boundary, end] : [start, end]
  const segments = elapsedSegments(problem)
  return <svg className="geometry-diagram" viewBox="0 0 360 92" role="img"
    aria-label={copy.diagram(displayTime(start), displayTime(end), crosses && displayTime(boundary))}>
    <path d={`M${x(start)} 46H${x(end)}`} stroke="currentColor" strokeWidth="2" />
    {Array.from({ length: elapsedMinutes(problem) / 5 + 1 }, (_, n) => (
      <path key={n} d={`M${x(start + n * 5)} 42v8`} stroke="currentColor" />
    ))}
    {marks.map((time) => <g key={time}>
      <circle cx={x(time)} cy="46" r="4" fill="currentColor" />
      <text x={x(time)} y="69" textAnchor="middle" fontSize="12">{displayTime(time)}</text>
    </g>)}
    {showJumps && segments.map((minutes, index) => {
      const from = marks[index]
      const to = marks[index + 1]
      const mid = (x(from) + x(to)) / 2
      return <g key={from} data-elapsed-jump={minutes}>
        <path d={`M${x(from)} 37Q${mid} 15 ${x(to)} 37`} fill="none" stroke="currentColor" />
        <text x={mid} y="18" textAnchor="middle" fontSize="12">+{minutes}</text>
      </g>
    })}
  </svg>
}

function explain(problem, copy) {
  const segments = elapsedSegments(problem)
  const total = copy.minutes(elapsedMinutes(problem))
  return copy.result(segments.length === 1 ? total : `${segments.join(' + ')} = ${total}`)
}

const EXAMPLE = { start: 230, end: 255 }
function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    <p>{copy.prompt(displayTime(EXAMPLE.start), displayTime(EXAMPLE.end))}</p>
    <Diagram problem={EXAMPLE} copy={copy} showJumps />
    <p>{explain(EXAMPLE, copy)}</p>
  </>
}

function Workspace({ copy, language }) {
  const [end, setEnd] = useState(EXAMPLE.end)
  const problem = { ...EXAMPLE, end }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls"><label>{copy.end}
      <select value={end} onChange={(event) => setEnd(Number(event.target.value))}>
        {[235, 240, 245, 250, 255, 260, 265].map((time) => <option key={time} value={time}>{displayTime(time)}</option>)}
      </select>
    </label></div>
    <Diagram problem={problem} copy={copy} showJumps />
    <p role="status">{explain(problem, copy)}</p>
    <EverydayTransfer kind="schedule" language={language} />
  </>
}

const lesson = {
  slug: 'how-long-did-it-take', copy: COPY, Discover, Workspace, Diagram,
  guided: GUIDED_ELAPSED, generate: elapsedPractice, answer: elapsedMinutes, choices: elapsedOptions,
  label: (minutes, copy) => copy.minutes(minutes), explain,
  prompt: (problem, copy) => copy.prompt(displayTime(problem.start), displayTime(problem.end)),
  hint: (_, copy) => copy.hint,
}

export default function ElapsedLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
