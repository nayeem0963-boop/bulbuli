import EverydayTransfer from '../applied/EverydayTransfer.jsx'
import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { changeChoices, changeDue, changePieces, changePractice, countUp, GUIDED_CHANGE } from './change.js'
import './change.css'

const COPY = {
  en: {
    ...VISUAL_CHOICE_TEXT.en,
    title: 'Make the Change',
    intro: 'Change is the money you get back when you pay more than the price. Count up from the price to the amount paid, or subtract the price from the amount paid.',
    explore: 'Choose a price. You pay ৳50 each time. Count up and compare the change you get back.',
    price: 'Price', paid: 'Paid', change: 'Change', example: 'One way to give the change',
    prompt: (price, paid) => `An item costs ৳${price}. You pay ৳${paid}. How much change should you get?`,
    summary: (price, parts, paid) => `Count up from ৳${price}: add ${parts} to reach ৳${paid}.`,
    noChange: 'You paid the exact price. There is no change.',
    hint: 'Start at the price, count up to the amount paid, and add the jumps.',
  },
  bn: {
    ...VISUAL_CHOICE_TEXT.bn,
    title: 'ফেরত টাকা গোনো',
    intro: 'দামের চেয়ে বেশি টাকা দিলে যে টাকা ফিরে পাও, সেটিই ফেরত টাকা। দাম থেকে দেওয়া টাকা পর্যন্ত গোনো, অথবা দেওয়া টাকা থেকে দাম বিয়োগ করো।',
    explore: 'একটি দাম বেছে নাও। প্রতিবার ৳50 দিচ্ছ। গুনে দেখো কত টাকা ফেরত পাবে।',
    price: 'দাম', paid: 'দেওয়া টাকা', change: 'ফেরত টাকা', example: 'ফেরত টাকা দেওয়ার একটি উপায়',
    prompt: (price, paid) => `একটি জিনিসের দাম ৳${price}। তুমি ৳${paid} দিলে। কত টাকা ফেরত পাবে?`,
    summary: (price, parts, paid) => `৳${price} থেকে গোনো: ${parts} যোগ করলে ৳${paid} হয়।`,
    noChange: 'তুমি ঠিক দাম দিয়েছ। ফেরত টাকা নেই।',
    hint: 'দাম থেকে শুরু করে দেওয়া টাকা পর্যন্ত গোনো। ধাপগুলোর টাকা যোগ করো।',
  },
}

function Diagram({ problem, copy }) {
  return <dl className="change-receipt">
    <div><dt>{copy.price}</dt><dd>৳{problem.price}</dd></div>
    <div><dt>{copy.paid}</dt><dd>৳{problem.paid}</dd></div>
  </dl>
}

function explain(problem, copy) {
  const change = changeDue(problem)
  const equation = `${copy.change}: ৳${problem.paid} − ৳${problem.price} = ৳${change}.`
  return change
    ? `${copy.summary(problem.price, countUp(problem).map((part) => `৳${part}`).join(' + '), problem.paid)} ${equation}`
    : `${copy.noChange} ${equation}`
}

function Worked({ problem, copy }) {
  const pieces = changePieces(changeDue(problem))
  return <>
    <p role="status">{explain(problem, copy)}</p>
    {pieces.length > 0 && <>
      <p>{copy.example}</p>
      <ul className="change-pieces" aria-label={copy.example}>
        {pieces.map((value, index) => <li key={index}>৳{value}</li>)}
      </ul>
    </>}
  </>
}

function Discover({ copy }) {
  const [problem] = GUIDED_CHANGE
  return <>
    <p>{copy.intro}</p>
    <Diagram problem={problem} copy={copy} />
    <Worked problem={problem} copy={copy} />
  </>
}

function Workspace({ copy, language }) {
  const [price, setPrice] = useState(27)
  const problem = { price, paid: 50 }
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls"><label>{copy.price}
      <select value={price} onChange={(event) => setPrice(Number(event.target.value))}>
        {[15, 20, 27, 35, 42, 50].map((option) => <option value={option} key={option}>৳{option}</option>)}
      </select>
    </label></div>
    <Diagram problem={problem} copy={copy} />
    <Worked problem={problem} copy={copy} />
    <EverydayTransfer kind="basket" language={language} />
  </>
}

const lesson = {
  slug: 'make-the-change', copy: COPY, Discover, Workspace, Diagram, guided: GUIDED_CHANGE,
  generate: changePractice, answer: changeDue, choices: changeChoices, label: (value) => `৳${value}`,
  explain, prompt: (problem, copy) => copy.prompt(problem.price, problem.paid), hint: (_, copy) => copy.hint,
}

export default function ChangeLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson} />
}
