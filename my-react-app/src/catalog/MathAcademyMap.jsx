import { Component, lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { activeMathExperience, NUMBER_WORLD, COUNTING_LESSON, PLACE_VALUE_LESSON, COMPARISON_LESSON, NUMBER_LINES_LESSON, JOIN_TAKE_LESSON, EXCHANGE_LESSON, MAKE_TEN_LESSON, INVERSE_LESSON, ARRAYS_LESSON, DIVISION_LESSON, REMAINDERS_LESSON, SHAPE_LESSON, SYMMETRY_LESSON, RULER_LESSON, AREA_LESSON, FRACTIONS_LESSON, DECIMALS_LESSON, FRACTION_AMOUNTS_LESSON, CLOCK_LESSON, ELAPSED_LESSON, CHANGE_LESSON, RATIO_LESSON, RATE_LESSON, PERCENT_LESSON, BALANCE_LESSON, CHART_LESSON, LINEAR_LESSON, PARTIAL_DIVISION_LESSON, VOLUME_LESSON, MIXED_FRACTIONS_LESSON, DECIMAL_OPERATIONS_LESSON, PROBABILITY_LESSON } from './lessons/lessonRoutes.js'
import { gamePath, getGame } from '../games/registry.js'
import { MATH_BANDS, MATH_UNITS, mathMasterBestAccuracy, resolveMathActivity, standardMathDigits } from './mathAcademy.js'
import { MathJourneyContext } from './mathJourney.js'
import { MATH_PARENT_NOTES } from './mathParentNotes.js'
import './math-academy.css'
import './math-academy-utilities.css'

const LESSONS = {
  [PROBABILITY_LESSON.slug]: lazy(() => import('./applied/ProbabilityLesson.jsx')),
  [DECIMAL_OPERATIONS_LESSON.slug]: lazy(() => import('./applied/DecimalOperationsLesson.jsx')),
  [MIXED_FRACTIONS_LESSON.slug]: lazy(() => import('./applied/MixedFractionsLesson.jsx')),
  [VOLUME_LESSON.slug]: lazy(() => import('./applied/VolumeLesson.jsx')),
  [PARTIAL_DIVISION_LESSON.slug]: lazy(() => import('./applied/PartialQuotientsLesson.jsx')),
  [LINEAR_LESSON.slug]: lazy(() => import('./applied/LinearLesson.jsx')),
  [CHART_LESSON.slug]: lazy(() => import('./applied/ChartLesson.jsx')),
  [BALANCE_LESSON.slug]: lazy(() => import('./applied/BalanceLesson.jsx')),
  [PERCENT_LESSON.slug]: lazy(() => import('./applied/PercentLesson.jsx')),
  [RATE_LESSON.slug]: lazy(() => import('./rate/RateLesson.jsx')),
  [RATIO_LESSON.slug]: lazy(() => import('./ratio/RatioLesson.jsx')),
  [ELAPSED_LESSON.slug]: lazy(() => import('./time/ElapsedLesson.jsx')),
  [CHANGE_LESSON.slug]: lazy(() => import('./money/ChangeLesson.jsx')),
  [CLOCK_LESSON.slug]: lazy(() => import('./time/ClockLesson.jsx')),
  [FRACTION_AMOUNTS_LESSON.slug]: lazy(() => import('./fractions/FractionAmountsLesson.jsx')),
  [DECIMALS_LESSON.slug]: lazy(() => import('./fractions/DecimalsLesson.jsx')),
  [FRACTIONS_LESSON.slug]: lazy(() => import('./fractions/FractionsLesson.jsx')),
  [SYMMETRY_LESSON.slug]: lazy(() => import('./geometry/SymmetryLesson.jsx')),
  [RULER_LESSON.slug]: lazy(() => import('./geometry/RulerLesson.jsx')),
  [AREA_LESSON.slug]: lazy(() => import('./geometry/AreaLesson.jsx')),
  [SHAPE_LESSON.slug]: lazy(() => import('./shape-properties/ShapePropertiesLesson.jsx')),
  [REMAINDERS_LESSON.slug]: lazy(() => import('./remainders/RemaindersLesson.jsx')),
  [DIVISION_LESSON.slug]: lazy(() => import('./division/DivisionLesson.jsx')),
  [ARRAYS_LESSON.slug]: lazy(() => import('./arrays/ArraysLesson.jsx')),
  [INVERSE_LESSON.slug]: lazy(() => import('./check-inverse/InverseLesson.jsx')),
  [MAKE_TEN_LESSON.slug]: lazy(() => import('./make-a-ten/MakeTenLesson.jsx')),
  [EXCHANGE_LESSON.slug]: lazy(() => import('./exchange-a-ten/ExchangeLesson.jsx')),
  [JOIN_TAKE_LESSON.slug]: lazy(() => import('./join-take-away/JoinTakeAwayLesson.jsx')),
  [NUMBER_WORLD]: lazy(() => import('./number-world/NumberWorldPractice.jsx')),
  [COUNTING_LESSON.slug]: lazy(() => import('./counting/CountingLesson.jsx')),
  [NUMBER_LINES_LESSON.slug]: lazy(() => import('./number-lines/NumberLinesLesson.jsx')),
  [COMPARISON_LESSON.slug]: lazy(() => import('./comparison/ComparisonLesson.jsx')),
  [PLACE_VALUE_LESSON.slug]: lazy(() => import('./place-value/PlaceValueLesson.jsx')),
}

class LessonBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }

  render() {
    const { children, backTo, copy } = this.props
    return this.state.failed
      ? <div role="alert"><p>{copy.lessonError}</p><Link to={backTo}>{copy.back}</Link></div>
      : children
  }
}

const COPY = {
  en: {
    title: 'Math learning map',
    intro: 'Explore 12 units. The age ranges and prerequisites are suggestions. You can open any unit.',
    ages: (range) => `Ages ${range}`,
    prerequisites: 'Suggested prerequisites',
    first: 'You can start here.',
    available: 'What you can practice now',
    lessonLabels: {
      [PROBABILITY_LESSON.slug]: 'Start Predict and Draw',
      [DECIMAL_OPERATIONS_LESSON.slug]: 'Start Add and Subtract Decimals',
      [MIXED_FRACTIONS_LESSON.slug]: 'Start Fractions Beyond One',
      [VOLUME_LESSON.slug]: 'Start Build Volume in Layers',
      [PARTIAL_DIVISION_LESSON.slug]: 'Start Divide in Chunks',
      [LINEAR_LESSON.slug]: 'Start From Rule to Graph',
      [CHART_LESSON.slug]: 'Start Read the Bar Chart',
      [BALANCE_LESSON.slug]: 'Start Balance Both Sides',
      [PERCENT_LESSON.slug]: 'Start Percent Off',
      [COUNTING_LESSON.slug]: 'Start counting lesson',
      [PLACE_VALUE_LESSON.slug]: 'Start Place Value Lesson',
      [COMPARISON_LESSON.slug]: 'Start comparison lesson',
      [NUMBER_LINES_LESSON.slug]: 'Start Number Lines and Patterns',
      [JOIN_TAKE_LESSON.slug]: 'Start Join and Take Away',
      [EXCHANGE_LESSON.slug]: 'Start Exchange a Ten',
      [MAKE_TEN_LESSON.slug]: 'Start Make a Ten',
      [SYMMETRY_LESSON.slug]: 'Start Find the Mirror Line',
      [RULER_LESSON.slug]: 'Start Measure with a Ruler',
      [FRACTION_AMOUNTS_LESSON.slug]: 'Start Fractions of Different Wholes',
      [ELAPSED_LESSON.slug]: 'Start How Long Did It Take?',
      [RATE_LESSON.slug]: 'Start Find the Price for One',
      [RATIO_LESSON.slug]: 'Start Keep the Ratio',
      [CHANGE_LESSON.slug]: 'Start Make the Change',
      [CLOCK_LESSON.slug]: 'Start Read the Clock',
      [DECIMALS_LESSON.slug]: 'Start Build a Decimal',
      [FRACTIONS_LESSON.slug]: 'Start Same Whole, Equal Parts',
      [AREA_LESSON.slug]: 'Start Around or Inside?',
      [SHAPE_LESSON.slug]: 'Start Turn and Sort Shapes',
      [REMAINDERS_LESSON.slug]: 'Start What Do We Do with the Leftovers?',
      [DIVISION_LESSON.slug]: 'Start Share and Group',
      [ARRAYS_LESSON.slug]: 'Start Build Equal Groups',
      [INVERSE_LESSON.slug]: 'Start Check with the Inverse',
    },
    challenge: 'Number World Challenge',
    loading: 'Loading lesson…',
    lessonError: 'The lesson could not load. Return to the map or refresh this page to try again.',
    back: 'Back to the learning map',
    missing: 'Still to come',
    activities: 'Open an activity',
    bestAccuracy: (level, accuracy) => `Math Master personal best · Level ${level}, ${accuracy}% accuracy`,
    english: 'Questions and explanations in English',
    stars: (n, total) => `${n}/${total} stars`,
    gamesOnly: 'Practice games',
    why: 'Why this matters',
    home: 'Home activity',
  },
  bn: {
    title: 'গণিত শেখার মানচিত্র',
    intro: '12টি ইউনিট ঘুরে দেখো। বয়স ও আগে কী শিখবে তা কেবল পরামর্শ। যেকোনো ইউনিট খুলতে পারো।',
    ages: (range) => `বয়স ${range}`,
    prerequisites: 'আগে যা শিখে নিতে পারো',
    first: 'এখান থেকে শুরু করতে পারো।',
    available: 'এখন যা অনুশীলন করতে পারো',
    lessonLabels: {
      [PROBABILITY_LESSON.slug]: 'অনুমান করো ও তুলে দেখো',
      [DECIMAL_OPERATIONS_LESSON.slug]: 'দশমিকের যোগ ও বিয়োগ',
      [MIXED_FRACTIONS_LESSON.slug]: 'এক পূর্ণের বেশি ভগ্নাংশ',
      [VOLUME_LESSON.slug]: 'স্তর দিয়ে আয়তন গড়ো',
      [PARTIAL_DIVISION_LESSON.slug]: 'ধাপে ধাপে ভাগ করো',
      [LINEAR_LESSON.slug]: 'নিয়ম থেকে লেখচিত্র',
      [CHART_LESSON.slug]: 'স্তম্ভচিত্র পড়ো',
      [BALANCE_LESSON.slug]: 'দুই পাশের সমতা রাখো',
      [PERCENT_LESSON.slug]: 'শতকরা ছাড়',
      [COUNTING_LESSON.slug]: 'গোনার পাঠ শুরু করো',
      [PLACE_VALUE_LESSON.slug]: 'স্থানীয় মানের পাঠ শুরু করো',
      [COMPARISON_LESSON.slug]: 'সংখ্যা তুলনার পাঠ শুরু করো',
      [NUMBER_LINES_LESSON.slug]: 'সংখ্যারেখা ও ধারার পাঠ শুরু করো',
      [JOIN_TAKE_LESSON.slug]: 'যোগ করো ও সরিয়ে নাও পাঠ শুরু করো',
      [EXCHANGE_LESSON.slug]: 'এক দশক বদলানোর পাঠ শুরু করো',
      [MAKE_TEN_LESSON.slug]: 'দশক বানানোর পাঠ শুরু করো',
      [SYMMETRY_LESSON.slug]: 'প্রতিসাম্যের রেখার পাঠ শুরু করো',
      [RULER_LESSON.slug]: 'স্কেল দিয়ে মাপার পাঠ শুরু করো',
      [FRACTION_AMOUNTS_LESSON.slug]: 'ভিন্ন মাপের ভগ্নাংশের পাঠ শুরু করো',
      [ELAPSED_LESSON.slug]: 'কত সময় লাগল পাঠ শুরু করো',
      [RATE_LESSON.slug]: 'একটির দাম বের করার পাঠ শুরু করো',
      [RATIO_LESSON.slug]: 'অনুপাতের পাঠ শুরু করো',
      [CHANGE_LESSON.slug]: 'ফেরত টাকার পাঠ শুরু করো',
      [CLOCK_LESSON.slug]: 'ঘড়ি পড়ার পাঠ শুরু করো',
      [DECIMALS_LESSON.slug]: 'দশমিক গড়ার পাঠ শুরু করো',
      [FRACTIONS_LESSON.slug]: 'সমান অংশের পাঠ শুরু করো',
      [AREA_LESSON.slug]: 'চারপাশ ও ভেতরের পাঠ শুরু করো',
      [SHAPE_LESSON.slug]: 'আকার ঘোরানো ও সাজানোর পাঠ শুরু করো',
      [REMAINDERS_LESSON.slug]: 'বাকি জিনিসের পাঠ শুরু করো',
      [DIVISION_LESSON.slug]: 'ভাগ করা ও দল বানানোর পাঠ শুরু করো',
      [ARRAYS_LESSON.slug]: 'সমান দল বানানোর পাঠ শুরু করো',
      [INVERSE_LESSON.slug]: 'বিপরীত ক্রিয়া দিয়ে যাচাইয়ের পাঠ শুরু করো',
    },
    challenge: 'সংখ্যার জগতের চ্যালেঞ্জ',
    loading: 'পাঠ খুলছে…',
    lessonError: 'পাঠটি খোলা যায়নি। মানচিত্রে ফিরে যাও বা আবার চেষ্টা করতে পৃষ্ঠাটি রিফ্রেশ করো।',
    back: 'শেখার মানচিত্রে ফিরে যাও',
    missing: 'পরে যোগ হবে',
    activities: 'একটি কার্যক্রম খোলো',
    bestAccuracy: (level, accuracy) => `ম্যাথ মাস্টারে ব্যক্তিগত সেরা · লেভেল ${level}, ${accuracy}% সঠিক`,
    english: 'প্রশ্ন ও ব্যাখ্যা ইংরেজিতে',
    stars: (n, total) => `${n}/${total} তারকা`,
    gamesOnly: 'অনুশীলনের খেলা',
    why: 'কেন এটি গুরুত্বপূর্ণ',
    home: 'বাড়ির কাজ',
  },
}

const UNIT_TITLES = new Map(MATH_UNITS.map(({ id, title }) => [id, title]))

const BAND_ICONS = ['🌱', '🧩', '🔍', '🚀']

function UnitCard({ unit, number, language, copy, search, parent, completed }) {
  const progress = unit.lessons.filter((slug) => completed.includes(slug)).length
  const [why, home] = MATH_PARENT_NOTES[unit.id][language === 'bn' ? 1 : 0]
  return (
    <li data-math-unit={unit.id}>
      <details className="math-unit">
        <summary>
          <span className="math-unit-badge" aria-hidden="true">{number}</span>
          <span className="math-unit-title">{unit.title[language]}</span>
          {unit.lessons.length ? (
            <span className="math-unit-progress">
              <span aria-hidden="true">{'★'.repeat(progress)}{'☆'.repeat(unit.lessons.length - progress)}</span> {copy.stars(progress, unit.lessons.length)}
            </span>
          ) : <span className="math-unit-progress">{copy.gamesOnly}</span>}
          <span className="math-unit-bar" aria-hidden="true"><span style={{ width: `${unit.lessons.length ? (progress / unit.lessons.length) * 100 : 0}%` }} /></span>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16">
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="math-unit-body">
          <p>{unit.objective[language]}</p>
          <h4>{copy.prerequisites}</h4>
          {unit.prerequisites.length ? (
            <ul>{unit.prerequisites.map((id) => <li key={id}>{UNIT_TITLES.get(id)[language]}</li>)}</ul>
          ) : <p>{copy.first}</p>}
          {unit.supported && <><h4>{copy.available}</h4><p>{unit.supported[language]}</p></>}
          <h4>{copy.missing}</h4>
          <p>{unit.missing[language]}</p>
          {parent && <aside className="math-parent-note">
            <p><strong>{copy.why}</strong> {why}</p>
            <p><strong>{copy.home}</strong> {home}</p>
          </aside>}
          {unit.lessons.map((slug) => (
            <Link key={slug} className="math-lesson-link" to={lessonLocation(search, slug)}><span aria-hidden="true">▶</span> {copy.lessonLabels[slug]}</Link>
          ))}
          {unit.activities.length > 0 && (
            <>
              <h4>{copy.activities}</h4>
              <ul className="math-unit-links">
                {unit.activities.map((activity) => {
                  const target = resolveMathActivity(activity)
                  const game = target && getGame(target.mode.gameId)
                  if (!game) return null
                  const { mode, entry } = target
                  const path = gamePath(game) + (mode.search ?? '')
                  return (
                    <li key={path}>
                      <Link to={path}>
                        {mode.title && <span>{standardMathDigits(entry.title[language])} · </span>}
                        {standardMathDigits((mode.title ?? entry.title)[language])}
                      </Link>
                      {activity.contentLanguage === 'en' && <small>{copy.english}</small>}
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      </details>
    </li>
  )
}

function lessonLocation(search, lesson) {
  const params = new URLSearchParams(search)
  if (lesson) params.set('lesson', lesson)
  else {
    params.delete('lesson')
    params.delete('practice')
  }
  return { pathname: '/math', search: params.toString() }
}

export default function MathAcademyMap({ language, mathMasterRecord, journey, parent = false, record }) {
  const { search } = useLocation()
  const copy = COPY[language]
  const slug = activeMathExperience(search)
  if (slug) {
    const Lesson = LESSONS[slug]
    const backTo = lessonLocation(search)
    return (
      <div className="math-map" id="math-learning-map" data-lesson-route={slug}>
        <LessonBoundary key={slug} backTo={backTo} copy={copy}>
          <Suspense fallback={<p role="status">{copy.loading}</p>}>
            <MathJourneyContext.Provider value={{ slug, record }}>
              <Lesson language={language} backTo={backTo} />
            </MathJourneyContext.Provider>
          </Suspense>
        </LessonBoundary>
      </div>
    )
  }
  const best = mathMasterBestAccuracy(mathMasterRecord)
  return (
    <section className="math-map" aria-labelledby="math-learning-map" data-math-map>
      <header className="math-map-heading">
        <h2 id="math-learning-map" tabIndex={-1}>{copy.title}</h2>
        <p>{copy.intro}</p>
        {best && <p>{copy.bestAccuracy(best.level, best.accuracy)}</p>}
      </header>
      <Link className="math-lesson-link" to="/math?practice=number-world">{copy.challenge}</Link>
      {MATH_BANDS.map((band, index) => (
        <section className="math-band ma:rounded-[1.25rem]" key={band.id} data-math-band={band.id} aria-labelledby={`math-band-${band.id}`}>
          <header>
            <span className="math-band-icon" aria-hidden="true">{BAND_ICONS[index]}</span>
            <h3 id={`math-band-${band.id}`}>{band.title[language]}</h3>
            <span className="math-band-age">{copy.ages(band.ages)}</span>
            <p>{band.description[language]}</p>
          </header>
          <ul className="math-unit-list">
            {MATH_UNITS.filter((unit) => unit.band === band.id).map((unit) => (
              <UnitCard key={unit.id} number={MATH_UNITS.indexOf(unit) + 1} unit={unit} language={language} copy={copy} search={search} parent={parent} completed={journey?.completed ?? []} />
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
