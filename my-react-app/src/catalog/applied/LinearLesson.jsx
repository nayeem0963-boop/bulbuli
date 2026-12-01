import LessonWorkspace from '../lessons/LessonWorkspace.jsx'
import ModelCheck from './ModelCheck.jsx'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { INPUTS, LINEAR_EXAMPLE, LINEAR_GUIDED, MAX_OUTPUT, graphPoints, linearPractice, output } from './linear.js'
import './linear.css'

const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title: 'From Rule to Graph',
    intro: 'A rule turns each input x into an output y. The table records each pair (x, y). Plot x across and y up to place that pair on the graph.',
    explore: 'Change the starting value or the amount y increases when x goes up by 1. Pick an input and compare its table row and graph point.',
    rate: 'Increase for each step', start: 'Starting value', input: 'Selected input',
    table: 'Table of values', prompt: (x) => `What is the missing value of y when x = ${x}?`,
    hint: 'Multiply the input by the increase per step, then add the starting value.',
    explain: (equation, x, y) => `${equation}. The table row and the point (${x}, ${y}) show the same pair.`,
  },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title: 'নিয়ম থেকে লেখচিত্র',
    intro: 'একটি নিয়ম প্রতিটি ইনপুট x থেকে আউটপুট y বের করে। সারণিতে প্রতিটি (x, y) জোড়া থাকে। লেখচিত্রে x বরাবর ডানে ও y বরাবর ওপরে গিয়ে বিন্দু বসাও।',
    explore: 'শুরুর মান বদলাও বা x এক ধাপ বাড়লে y কত বাড়বে তা বদলাও। একটি ইনপুট বেছে সারণির সারি ও লেখচিত্রের বিন্দু মিলিয়ে দেখো।',
    rate: 'প্রতি ধাপে বৃদ্ধি', start: 'শুরুর মান', input: 'বেছে নেওয়া ইনপুট',
    table: 'মানের সারণি', prompt: (x) => `x = ${x} হলে y-এর ফাঁকা মান কত?`,
    hint: 'ইনপুটকে প্রতি ধাপের বৃদ্ধি দিয়ে গুণ করো, তারপর শুরুর মান যোগ করো।',
    explain: (equation, x, y) => `${equation}। সারণির সারি ও (${x}, ${y}) বিন্দু একই জোড়া দেখায়।`,
  },
}

const graphX = (x) => 42 + x * 56
const graphY = (y) => 184 - y * 10

function Diagram({ problem, copy, reveal = false }) {
  const points = graphPoints(problem)
  const visible = points.filter(([x]) => reveal || x !== problem.input)
  return <>
    <p><strong>y = {problem.rate} × x + {problem.start}</strong></p>
    <div className="geometry-comparison">
      <svg className="geometry-diagram" viewBox="0 0 300 224" aria-hidden="true" data-linear-graph>
        {Array.from({ length: MAX_OUTPUT + 1 }, (_, y) => <g key={y}>
          <path d={`M42 ${graphY(y)}H266`} stroke="currentColor" opacity={y === 0 ? 1 : .2} />
          {y % 3 === 0 && <text x="30" y={graphY(y) + 4} textAnchor="end" fontSize="11">{y}</text>}
        </g>)}
        {INPUTS.map((x) => <g key={x}>
          <path d={`M${graphX(x)} 34V184`} stroke="currentColor" opacity={x === 0 ? 1 : .2} />
          <text x={graphX(x)} y="201" textAnchor="middle" fontSize="11">{x}</text>
        </g>)}
        <text x="42" y="22" textAnchor="middle" fontSize="13">y</text>
        <text x="283" y="188" fontSize="13">x</text>
        {reveal && <polyline points={points.map(([x, y]) => `${graphX(x)},${graphY(y)}`).join(' ')}
          fill="none" stroke="currentColor" strokeWidth="2" />}
        {visible.map(([x, y]) => <circle key={x} className="geometry-fill" cx={graphX(x)} cy={graphY(y)}
          r={x === problem.input ? 7 : 4} data-linear-point={x} />)}
      </svg>
      <table className="linear-table">
        <caption>{copy.table}</caption>
        <thead><tr><th scope="col">x</th><th scope="col">y</th></tr></thead>
        <tbody>{points.map(([x, y]) => <tr key={x} className={x === problem.input ? 'linear-selected' : undefined}>
          <th scope="row">{x}</th><td>{!reveal && x === problem.input ? '?' : y}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </>
}

function explain(problem, copy) {
  const { rate, start, input } = problem
  const y = output(problem, input)
  return copy.explain(`y = ${rate} × ${input} + ${start} = ${y}`, input, y)
}

function Discover({ copy }) {
  return <><p>{copy.intro}</p><Diagram problem={LINEAR_EXAMPLE} copy={copy} reveal /><p>{explain(LINEAR_EXAMPLE, copy)}</p></>
}

const CONTROLS = { rate: [0, 1, 2, 3], start: [0, 1, 2, 3], input: INPUTS }

function Workspace({ copy, language }) {
  const [problem, setProblem] = useState(LINEAR_EXAMPLE)
  return <>
    <p>{copy.explore}</p>
    <LessonWorkspace
      model={<Diagram problem={problem} copy={copy} reveal />}
      controls={(
        <div className="array-controls">
          {Object.entries(CONTROLS).map(([field, options]) => <label key={field}>{copy[field]}
            <select value={problem[field]} onChange={(event) => {
              const value = Number(event.target.value)
              setProblem((previous) => ({ ...previous, [field]: value }))
            }}>
              {options.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>)}
        </div>
      )}
      result={explain(problem, copy)}
    />
    <ModelCheck language={language}/>
  </>
}

const answer = (problem) => output(problem, problem.input)
const lesson = {
  slug: 'from-rule-to-graph', copy: COPY, Discover, Workspace, Diagram, guided: LINEAR_GUIDED,
  generate: linearPractice, answer, label: String, explain,
  choices: (problem) => distinctOptions(answer(problem), problem.start, problem.rate + problem.input),
  prompt: (problem, copy) => copy.prompt(problem.input), hint: (_, copy) => copy.hint,
}

export default function LinearLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
