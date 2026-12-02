import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { CLOCK_GUIDED, HOUR, clockChoices, clockHands, clockLabel, clockPractice } from './clock.js'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Read the Clock',
    intro: 'The longer hand shows minutes. Each number is five minutes apart. The shorter hand shows the hour, moving slowly toward the next number as minutes pass.',
    explore: 'Advance or move back five minutes. Watch what the short hand does when the long hand reaches 12.',
    earlier: '5 minutes earlier', later: '5 minutes later', reset: 'Reset clock',
    prompt: 'What time does this clock show?',
    hint: 'Count by fives from 12 to the long hand. For the hour, use the number the short hand has reached or just passed.',
    at: (hour, minute) => `Analog clock. Short hand exactly at ${hour}. Long hand at ${minute}.`,
    between: (hour, next, minute) => `Analog clock. Short hand between ${hour} and ${next}. Long hand at ${minute}.`,
    explain: (hour, minutes, time) => `The hour is ${hour} and ${minutes} minutes have passed. The time is ${time}.`,
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'ঘড়ি পড়ো',
    intro: 'লম্বা কাঁটা মিনিট দেখায়। পাশাপাশি দুটি সংখ্যার মাঝে 5 মিনিট। ছোট কাঁটা ঘণ্টা দেখায় এবং মিনিট এগোলে ধীরে ধীরে পরের সংখ্যার দিকে যায়।',
    explore: '5 মিনিট আগে বা পরে যাও। লম্বা কাঁটা 12-এ পৌঁছালে ছোট কাঁটার কী হয় দেখো।',
    earlier: '5 মিনিট আগে', later: '5 মিনিট পরে', reset: 'ঘড়ি আগের অবস্থায় ফেরাও',
    prompt: 'ঘড়িতে এখন কয়টা বাজে?',
    hint: '12 থেকে লম্বা কাঁটা পর্যন্ত 5 করে গোনো। ছোট কাঁটা যে সংখ্যায় আছে বা যে সংখ্যাটি পেরিয়েছে, সেটিই ঘণ্টা।',
    at: (hour, minute) => `কাঁটার ঘড়ি। ছোট কাঁটা ঠিক ${hour}-এ। লম্বা কাঁটা ${minute}-এ।`,
    between: (hour, next, minute) => `কাঁটার ঘড়ি। ছোট কাঁটা ${hour} ও ${next}-এর মাঝে। লম্বা কাঁটা ${minute}-এ।`,
    explain: (hour, minutes, time) => `ঘণ্টা ${hour}, আর ${minutes} মিনিট পেরিয়েছে। সময় ${time}।`,
  },
}

const visibleHour = (hour) => hour || 12

function Diagram({ problem, copy }) {
  const { hourAngle, minuteAngle } = clockHands(problem)
  const hour = Math.floor(problem / HOUR)
  const minutes = problem % HOUR
  const number = visibleHour(minutes / 5)
  const description = minutes ? copy.between(visibleHour(hour), visibleHour((hour + 1) % 12), number) : copy.at(visibleHour(hour), number)
  return <svg className="geometry-diagram is-compact" viewBox="-60 -60 120 120" role="img" aria-label={description}>
    <circle r="53" fill="none" stroke="currentColor" strokeWidth="1.5" />
    {Array.from({ length: 12 }, (_, n) => {
      const angle = n * Math.PI / 6
      return <g key={n}>
        <path d="M0 -51v4" stroke="currentColor" transform={`rotate(${n * 30})`} />
        <text x={40 * Math.sin(angle)} y={-40 * Math.cos(angle) + 3}
          textAnchor="middle" fontSize="10">{visibleHour(n)}</text>
      </g>
    })}
    <path data-clock-minute d="M0 0v-37" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${minuteAngle})`} />
    <path data-clock-hour d="M0 0v-23" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${hourAngle})`} />
    <circle r="3" fill="currentColor" />
  </svg>
}

const explain = (problem, copy) => copy.explain(visibleHour(Math.floor(problem / HOUR)), problem % HOUR, clockLabel(problem))

function Discover({ copy }) {
  return <>
    <p>{copy.intro}</p>
    <div className="geometry-comparison">
      {[180, 215].map((problem) => <section key={problem}>
        <Diagram problem={problem} copy={copy} />
        <p>{explain(problem, copy)}</p>
      </section>)}
    </div>
  </>
}

const START = 230

function Workspace({ copy }) {
  const [time, setTime] = useState(START)
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls">
      <button type="button" onClick={() => setTime((value) => (value + 715) % 720)}>{copy.earlier}</button>
      <button type="button" onClick={() => setTime((value) => (value + 5) % 720)}>{copy.later}</button>
      <button type="button" onClick={() => setTime(START)}>{copy.reset}</button>
    </div>
    <Diagram problem={time} copy={copy} />
    <p role="status">{explain(time, copy)}</p>
  </>
}

const lesson = {
  slug: 'read-the-clock', copy: COPY, Discover, Workspace, Diagram,
  guided: CLOCK_GUIDED, generate: clockPractice, answer: (problem) => problem,
  choices: clockChoices, label: clockLabel, explain,
  prompt: (_, copy) => copy.prompt, hint: (_, copy) => copy.hint,
}

export default function ClockLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
