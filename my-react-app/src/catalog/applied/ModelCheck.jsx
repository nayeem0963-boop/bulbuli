import { useState } from 'react'
import { output } from './linear.js'
import { matchesRental, rentalCost, RENTAL_RULES, RIDES } from './modelCheck.js'
import './linear.css'
import '../geometry/measurement-extensions.css'

const COPY = {
  en: {
    title: 'Which model fits the bike rental?',
    intro: 'This example shop rents a bike for at most 4 hours. The table shows what it charges. Choose a rule for the cost in taka using h for hours.',
    choose: 'Choose a rule', empty: 'Select a rule', test: 'Hours to test',
    hours: 'Hours', recorded: 'Recorded cost', predicted: 'Rule prediction',
    match: 'This rule matches all the recorded costs. The start is a ৳20 fee and the rate is ৳15 per hour.',
    mismatch: 'At least one prediction differs from the recorded cost. Compare each row and try another rule.',
    outside: 'This rental lasts at most 4 hours. The rule cannot tell us the actual cost for a longer rental.',
    prediction: (hours,cost) => `The rule predicts ৳${cost} for ${hours} hours.`,
  },
  bn: {
    title: 'সাইকেল ভাড়ার সঙ্গে কোন মডেল মেলে?',
    intro: 'এই উদাহরণে দোকানটি সর্বোচ্চ 4 ঘণ্টা সাইকেল ভাড়া দেয়। সারণিতে ভাড়ার দাম দেখানো হয়েছে। h দিয়ে ঘণ্টা বুঝিয়ে টাকায় দামের নিয়ম বাছাই করো।',
    choose: 'নিয়ম বেছে নাও', empty: 'একটি নিয়ম বাছাই করো', test: 'যত ঘণ্টা যাচাই করবে',
    hours: 'ঘণ্টা', recorded: 'লেখা দাম', predicted: 'নিয়মে পাওয়া দাম',
    match: 'নিয়মটি সারণির সব দামের সঙ্গে মেলে। শুরুতে ফি ৳20 আর প্রতি ঘণ্টায় ৳15।',
    mismatch: 'অন্তত একটি দাম সারণির সঙ্গে মেলে না। প্রতিটি সারি মিলিয়ে অন্য নিয়ম চেষ্টা করো।',
    outside: 'এখানে সর্বোচ্চ 4 ঘণ্টা ভাড়া দেয়। আরও বেশি সময়ের আসল দাম এই নিয়ম থেকে জানা যায় না।',
    prediction: (hours,cost) => `নিয়ম অনুযায়ী ${hours} ঘণ্টার দাম ৳${cost}।`,
  },
}

export default function ModelCheck({ language }) {
  const copy = COPY[language]
  const [selection,setSelection] = useState('')
  const [hours,setHours] = useState(2)
  const rule = selection === '' ? null : RENTAL_RULES[Number(selection)]
  const amount = rule ? rentalCost(rule,hours) : null
  return <section className="measurement-extension" data-model-check>
    <h4>{copy.title}</h4>
    <p>{copy.intro}</p>
    <div className="array-controls">
      <label>{copy.choose}<select value={selection} onChange={(e)=>setSelection(e.target.value)}>
        <option value="">{copy.empty}</option>
        {RENTAL_RULES.map(({rate,start},index)=><option key={index} value={index}>{rate} × h + {start}</option>)}
      </select></label>
      <label>{copy.test}<select value={hours} onChange={(e)=>setHours(Number(e.target.value))}>
        {[0,1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}
      </select></label>
    </div>
    <table className="linear-table">
      <thead><tr><th scope="col">{copy.hours}</th><th scope="col">{copy.recorded}</th><th scope="col">{copy.predicted}</th></tr></thead>
      <tbody>{RIDES.observed.map(([h,cost])=><tr key={h}>
        <th scope="row">{h}</th><td>৳{cost}</td><td>{rule ? `৳${output(rule,h)}` : '—'}</td>
      </tr>)}</tbody>
    </table>
    {rule && <div role="status">
      <p>{matchesRental(rule) ? copy.match : copy.mismatch}</p>
      <p>{amount === null ? copy.outside : copy.prediction(hours,amount)}</p>
    </div>}
  </section>
}
