import { useState } from 'react'
import { elapsedMinutes, displayTime } from '../time/elapsed.js'
import { compareRates } from '../rate/rate.js'
import { changeDue } from '../money/change.js'
import { saving } from './percent.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import '../geometry/measurement-extensions.css'

const SCENARIOS = {
  increase: [[200, 25], [300, 10]],
  rate: [[12, 3, 15, 5], [14, 2, 24, 4]],
  schedule: [[230, 255, 225, 255], [230, 260, 235, 260]],
  basket: [[18, 27, 50], [20, 35, 100]],
}

const COPY = {
  en: {
    choose: 'Choose a situation', variant: (n) => `Situation ${n}`, right: 'Correct.', retry: 'Try again.',
    title: { increase: 'When the price increases', rate: 'Compare speeds', schedule: 'Compare schedules', basket: 'Change for a basket' },
    choices: ['A', 'B', 'They tie'],
    increase: (base,pct) => `A ৳${base} price increases by ${pct}%. What is the new price?`,
    increaseWhy: (base,pct,gain) => `The base is the original ৳${base}. Add ${pct}% of it, or ৳${gain}.`,
    rate: (a,h,b,j) => `Cyclist A travels ${a} km in ${h} hours. Cyclist B travels ${b} km in ${j} hours. Who averages more kilometers per hour?`,
    rateWhy: (a,b) => `A averages ${a} km per hour. B averages ${b} km per hour.`,
    schedule: (a,b,c,d) => `Trip A runs from ${a} to ${b}. Trip B runs from ${c} to ${d}. Which trip takes less time?`,
    scheduleWhy: (a,b) => `Trip A takes ${a} minutes. Trip B takes ${b} minutes.`,
    basket: (a,b,paid) => `Items cost ৳${a} and ৳${b}. You pay ৳${paid}. What is your change?`,
    basketWhy: (total,paid) => `Add the prices first. Subtract the ৳${total} total from ৳${paid}.`,
  },
  bn: {
    choose: 'একটি পরিস্থিতি বেছে নাও', variant: (n) => `পরিস্থিতি ${n}`, right: 'ঠিক বলেছ।', retry: 'আবার চেষ্টা করো।',
    title: { increase: 'দাম বাড়লে', rate: 'গতি তুলনা করো', schedule: 'সময়সূচি তুলনা করো', basket: 'একাধিক জিনিসের ফেরত টাকা' },
    choices: ['A', 'B', 'দুটি সমান'],
    increase: (base,pct) => `৳${base} দাম ${pct}% বাড়ল। নতুন দাম কত?`,
    increaseWhy: (base,pct,gain) => `ভিত্তি হলো আসল ৳${base}। তার ${pct}% অর্থাৎ ৳${gain} যোগ করো।`,
    rate: (a,h,b,j) => `A সাইকেলে ${h} ঘণ্টায় ${a} কিমি যায়। B ${j} ঘণ্টায় ${b} কিমি যায়। ঘণ্টায় গড়ে কে বেশি যায়?`,
    rateWhy: (a,b) => `A ঘণ্টায় গড়ে ${a} কিমি যায়। B ঘণ্টায় গড়ে ${b} কিমি যায়।`,
    schedule: (a,b,c,d) => `যাত্রা A ${a} থেকে ${b} পর্যন্ত। যাত্রা B ${c} থেকে ${d} পর্যন্ত। কোনটি কম সময় নেয়?`,
    scheduleWhy: (a,b) => `যাত্রা A-তে ${a} মিনিট, আর B-তে ${b} মিনিট লাগে।`,
    basket: (a,b,paid) => `দুটি জিনিসের দাম ৳${a} ও ৳${b}। তুমি ৳${paid} দিলে। কত ফেরত পাবে?`,
    basketWhy: (total,paid) => `আগে দাম দুটি যোগ করো। মোট ৳${total}, যা ৳${paid} থেকে বিয়োগ করো।`,
  },
}

const choiceIndex = (comparison) => comparison === 0 ? 2 : comparison > 0 ? 0 : 1

function question(kind, values, copy) {
  const [a,b,c,d] = values
  if (kind === 'increase') {
    const gain = saving({ price:a, percent:b })
    const answer = a + gain
    return { answer, options:distinctOptions(answer,gain,a), prompt:copy.increase(a,b), why:copy.increaseWhy(a,b,gain) }
  }
  if (kind === 'rate') {
    const answer = choiceIndex(compareRates({ first:{ price:a,count:b }, second:{ price:c,count:d } }))
    return { answer, options:[0,1,2], prompt:copy.rate(a,b,c,d), why:copy.rateWhy(a/b,c/d) }
  }
  if (kind === 'schedule') {
    const first = elapsedMinutes({start:a,end:b})
    const second = elapsedMinutes({start:c,end:d})
    return { answer:choiceIndex(second-first), options:[0,1,2], prompt:copy.schedule(...values.map(displayTime)), why:copy.scheduleWhy(first,second) }
  }
  const answer = changeDue({price:a+b,paid:c})
  return { answer, options:distinctOptions(answer,c-a,c-b), prompt:copy.basket(a,b,c), why:copy.basketWhy(a+b,c) }
}

export default function EverydayTransfer({ kind, language }) {
  const [variant,setVariant] = useState(0)
  const [selected,setSelected] = useState(null)
  const copy = COPY[language]
  const task = question(kind,SCENARIOS[kind][variant],copy)
  const money = kind === 'increase' || kind === 'basket'
  return <section className="measurement-extension" data-everyday-transfer={kind}>
    <h4>{copy.title[kind]}</h4>
    <div className="array-controls"><label>{copy.choose}
      <select value={variant} onChange={(event)=>{setVariant(Number(event.target.value));setSelected(null)}}>
        {SCENARIOS[kind].map((_,i)=><option key={i} value={i}>{copy.variant(i+1)}</option>)}
      </select>
    </label></div>
    <p>{task.prompt}</p>
    <div className="array-controls">{task.options.map((option)=>
      <button type="button" key={option} aria-pressed={selected===option} onClick={()=>setSelected(option)}>
        {money ? `৳${option}` : copy.choices[option]}
      </button>)}</div>
    <p role="status">{selected !== null && (selected===task.answer ? `${copy.right} ${task.why}` : copy.retry)}</p>
  </section>
}
