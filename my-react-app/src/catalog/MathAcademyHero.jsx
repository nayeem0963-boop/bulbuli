import { Link } from 'react-router-dom'
import mochi from '../assets/avatars/bulbuli-mascot.webp'
import { mathLessonCount, nextMathLesson } from './mathJourney.js'

const COPY = {
  en: {
    topics: { 'predict-and-draw': 'Predict and Draw', 'add-and-subtract-decimals': 'Add and Subtract Decimals', 'fractions-beyond-one': 'Fractions Beyond One', 'build-volume-in-layers': 'Build Volume in Layers', 'divide-in-chunks': 'Divide in Chunks', 'from-rule-to-graph': 'From Rule to Graph', 'read-the-bar-chart': 'Read the Bar Chart', 'balance-both-sides': 'Balance Both Sides', 'percent-off': 'Percent Off', counting: 'Count the Apples', 'place-value': 'Place Value', compare: 'Compare and Order', 'number-lines': 'Number Lines and Patterns', 'join-take-away': 'Join and Take Away', 'exchange-a-ten': 'Exchange a Ten', 'make-a-ten': 'Make a Ten', 'check-with-the-inverse': 'Check with the Inverse', 'equal-groups': 'Build Equal Groups', 'share-and-group': 'Share and Group', 'decide-with-remainders': 'What Do We Do with the Leftovers?', 'turn-and-sort-shapes': 'Turn and Sort Shapes', 'find-the-mirror-line': 'Find the Mirror Line', 'measure-with-a-ruler': 'Measure with a Ruler', 'around-or-inside': 'Around or Inside?', 'same-whole-equal-parts': 'Same Whole, Equal Parts', 'build-a-decimal': 'Build a Decimal', 'fractions-of-different-wholes': 'Fractions of Different Wholes', 'read-the-clock': 'Read the Clock', 'how-long-did-it-take': 'How Long Did It Take?', 'make-the-change': 'Make the Change', 'keep-the-ratio': 'Keep the Ratio', 'find-the-price-for-one': 'Find the Price for One' },
    start: 'Start', resume: 'Continue', revisit: 'Revisit', parent: 'Parent / Educator Summary', hero: 'Math Hero',
    completed: (n, total) => `${n} of ${total} lessons reached review in this tab.`,
    about: 'Stars mark lesson reviews reached in this tab. Open a unit for its learning goal, a parent note, and an offline activity.',
  },
  bn: {
    topics: { 'predict-and-draw': 'অনুমান করো ও তুলে দেখো', 'add-and-subtract-decimals': 'দশমিকের যোগ ও বিয়োগ', 'fractions-beyond-one': 'এক পূর্ণের বেশি ভগ্নাংশ', 'build-volume-in-layers': 'স্তর দিয়ে আয়তন গড়ো', 'divide-in-chunks': 'ধাপে ধাপে ভাগ করো', 'from-rule-to-graph': 'নিয়ম থেকে লেখচিত্র', 'read-the-bar-chart': 'স্তম্ভচিত্র পড়ো', 'balance-both-sides': 'দুই পাশের সমতা রাখো', 'percent-off': 'শতকরা ছাড়', counting: 'আপেল গোনো', 'place-value': 'স্থানীয় মান', compare: 'সংখ্যা তুলনা ও সাজানো', 'number-lines': 'সংখ্যারেখা ও ধারা', 'join-take-away': 'যোগ করো ও সরিয়ে নাও', 'exchange-a-ten': 'এক দশক বদলাও', 'make-a-ten': 'দশক বানাও', 'check-with-the-inverse': 'বিপরীত ক্রিয়া দিয়ে যাচাই করো', 'equal-groups': 'সমান দল বানাও', 'share-and-group': 'ভাগ করো ও দল বানাও', 'decide-with-remainders': 'বাকি জিনিসগুলো কী করব?', 'turn-and-sort-shapes': 'আকার ঘোরাও ও সাজাও', 'find-the-mirror-line': 'প্রতিসাম্যের রেখা খুঁজে দেখো', 'measure-with-a-ruler': 'স্কেল দিয়ে মাপো', 'around-or-inside': 'চারপাশ নাকি ভেতর?', 'same-whole-equal-parts': 'একই পূর্ণ, সমান অংশ', 'build-a-decimal': 'দশমিক গড়ো', 'fractions-of-different-wholes': 'ভিন্ন মাপের পূর্ণ জিনিসের ভগ্নাংশ', 'read-the-clock': 'ঘড়ি পড়ো', 'how-long-did-it-take': 'কত সময় লাগল?', 'make-the-change': 'ফেরত টাকা গোনো', 'keep-the-ratio': 'অনুপাত একই রাখো', 'find-the-price-for-one': 'একটির দাম বের করো' },
    start: 'শুরু করো', resume: 'চালিয়ে যাও', revisit: 'আবার দেখো', parent: 'অভিভাবক ও শিক্ষকের জন্য', hero: 'ম্যাথ হিরো',
    completed: (n, total) => `এই ট্যাবে ${total}টি পাঠের মধ্যে ${n}টির ফিরে দেখা ধাপে পৌঁছেছ।`,
    about: 'এই ট্যাবে ফিরে দেখা ধাপে পৌঁছালে তারকা দেখা যায়। লক্ষ্য, অভিভাবকের জন্য তথ্য আর বাড়ির কাজ দেখতে একটি ইউনিট খোলো।',
  },
}

export default function MathAcademyHero({ heading, language, journey, gameResume, parent, setParent }) {
  const copy = COPY[language]
  const slug = nextMathLesson(journey)
  const resumeGame = !journey.last && gameResume
  const verb = journey.completed.length === mathLessonCount ? copy.revisit : journey.last || resumeGame ? copy.resume : copy.start
  return (
    <header className="math-academy-hero ma:grid ma:items-center ma:gap-[1rem] ma:rounded-[1.25rem]">
      <div>
        <h1>{heading.title}</h1>
        <p>{heading.description}</p>
        <span className="subject-count">{heading.count}</span>
        <div className="math-hero-actions ma:flex ma:flex-wrap ma:gap-[0.65rem]">
          <Link className="math-lesson-link" to={resumeGame ? '/games/math-hero' : `/math?lesson=${slug}`}>
            {verb}: {resumeGame ? copy.hero : copy.topics[slug]} <span aria-hidden="true"> →</span>
          </Link>
          <button type="button" aria-expanded={parent} aria-controls="math-parent-summary" onClick={() => setParent(!parent)}>
            {copy.parent}
          </button>
        </div>
        <div id="math-parent-summary" className="math-parent-summary" hidden={!parent}>
          <p><strong>{copy.completed(journey.completed.length, mathLessonCount)}</strong></p>
          <p>{copy.about}</p>
        </div>
      </div>
      <img src={mochi} width="160" height="160" alt="" />
    </header>
  )
}
