import { COUNTING_LESSON, PLACE_VALUE_LESSON, COMPARISON_LESSON, NUMBER_LINES_LESSON, JOIN_TAKE_LESSON, EXCHANGE_LESSON, MAKE_TEN_LESSON, INVERSE_LESSON, ARRAYS_LESSON, DIVISION_LESSON, REMAINDERS_LESSON, SHAPE_LESSON, SYMMETRY_LESSON, RULER_LESSON, AREA_LESSON, FRACTIONS_LESSON, DECIMALS_LESSON, FRACTION_AMOUNTS_LESSON, CLOCK_LESSON, ELAPSED_LESSON, CHANGE_LESSON, RATIO_LESSON, RATE_LESSON, PERCENT_LESSON, BALANCE_LESSON, CHART_LESSON, LINEAR_LESSON, PARTIAL_DIVISION_LESSON, VOLUME_LESSON, MIXED_FRACTIONS_LESSON, DECIMAL_OPERATIONS_LESSON, PROBABILITY_LESSON } from './lessons/lessonRoutes.js'
import { getCatalogEntry, playableModes } from './learningCatalog.js'

const bilingual = (en, bn) => ({ en, bn })

export const MATH_BANDS = [
  { id: 'foundation', ages: '6–8', title: bilingual('Foundation Explorer', 'ভিত্তির অভিযাত্রী'), description: bilingual('Count, build numbers and make sense of addition and subtraction.', 'গোনো, সংখ্যা গড়ো আর যোগ-বিয়োগ বুঝে নাও।') },
  { id: 'calculator', ages: '8–10', title: bilingual('Confident Calculator', 'আত্মবিশ্বাসী গণনাকারী'), description: bilingual('Work with equal groups, shapes, measurement, money and time.', 'সমান দল, আকার, পরিমাপ, টাকা আর সময় নিয়ে কাজ করো।') },
  { id: 'thinker', ages: '10–12', title: bilingual('Mathematical Thinker', 'গাণিতিক চিন্তাবিদ'), description: bilingual('Compare parts of a whole and reason about how quantities change together.', 'পূর্ণের অংশ তুলনা করো আর দুটি রাশি কীভাবে একসঙ্গে বদলায় তা বোঝো।') },
  { id: 'advanced', ages: '12–14', title: bilingual('Advanced Problem Solver', 'দক্ষ সমস্যা সমাধানকারী'), description: bilingual('Find rules, interpret data and use equations or graphs to solve problems.', 'নিয়ম খুঁজে বের করো, উপাত্ত বোঝো আর সমীকরণ বা লেখচিত্র দিয়ে সমস্যা সমাধান করো।') },
]

const hero = (modeId) => ({ entryId: 'math-hero', modeId })
const master = { entryId: 'math-master', modeId: 'play', contentLanguage: 'en' }
const shapes = { entryId: 'shape-explorer', modeId: 'play' }
const hop = { entryId: 'adventure-run', modeId: 'multiplication-hop' }

const unit = (skillId, band, title, objective, prerequisites, coverage, supported, missing, activities = [], lessons = []) => ({
  id: skillId,
  skillIds: [skillId],
  band, title, objective, prerequisites, coverage, supported, missing, activities, lessons,
})

// Coverage applies to the audited objective, including instruction and evidence.
// Existing links open the whole activity at its supported route, with no level parameter.
export const MATH_UNITS = [
  unit(COUNTING_LESSON.unitId, 'foundation',
    bilingual('Counting and Comparing', 'গোনা ও তুলনা'),
    bilingual('Match objects to numerals and compare groups even when their arrangement changes.', 'বস্তুর সঙ্গে সংখ্যা মেলাও আর সাজানো বদলালেও দলের সংখ্যা তুলনা করো।'),
    [], 'partial',
    bilingual('Count and rearrange collections, locate whole numbers on a number line, and compare and order numbers up to 999.', 'জিনিস গোনো ও সাজানো বদলাও, সংখ্যারেখায় সংখ্যা খুঁজে নাও, আর 999 পর্যন্ত সংখ্যা তুলনা করো ও সাজাও।'),
    bilingual('Explain with new examples why the count stays the same when objects are rearranged.', 'নতুন উদাহরণে বোঝাও সাজানো বদলালেও সংখ্যা কেন একই থাকে।'),
    [], [COUNTING_LESSON.slug, COMPARISON_LESSON.slug, NUMBER_LINES_LESSON.slug]),
  unit(PLACE_VALUE_LESSON.unitId, 'foundation',
    bilingual('Place Value', 'স্থানীয় মান'),
    bilingual('Build and compare numbers using ones, tens and hundreds. Explain the role of zero.', 'একক, দশক ও শতক দিয়ে সংখ্যা গড়ো ও তুলনা করো। শূন্যের ভূমিকা বোঝাও।'),
    ['number.count-compare'], 'partial',
    bilingual('Build numbers from 0 to 999, trade base-ten blocks and practice expanded form. For multi-digit comparison, see Compare and Order Numbers.', '0 থেকে 999 পর্যন্ত সংখ্যা গড়ো, একক-দশক-শতক বদলাও ও বিস্তৃত রূপ অনুশীলন করো। একাধিক অঙ্কের সংখ্যা তুলনার জন্য সংখ্যা তুলনা ও সাজানোর পাঠ দেখো।'),
    bilingual('Explain place value in unfamiliar contexts.', 'নতুন পরিস্থিতিতে স্থানীয় মান ব্যাখ্যা করো।'),
    [], [PLACE_VALUE_LESSON.slug]),
  unit(JOIN_TAKE_LESSON.unitId, 'foundation',
    bilingual('Addition and Subtraction', 'যোগ ও বিয়োগ'),
    bilingual('Explain joining, taking away and finding the difference, including when you regroup.', 'একত্র করা, সরিয়ে নেওয়া আর পার্থক্য বের করা বোঝাও। প্রয়োজনে একক-দশক বদলাও।'),
    ['number.place-value'], 'partial',
    bilingual('Join and take away with objects and equations up to 20 (suggested ages 6–8). Regroup ones, tens and hundreds, including subtraction across a zero tens column. Check answers with the inverse operation.', 'বস্তু ও সমীকরণ দিয়ে 20 পর্যন্ত যোগ-বিয়োগ করো (প্রস্তাবিত বয়স 6–8)। যোগ-বিয়োগে একক, দশক আর শতক বদলাও, এমনকি দশকের ঘরে 0 থাকলেও। বিপরীত ক্রিয়া দিয়ে উত্তর যাচাই করো।'),
    bilingual('Regrouping with larger operands and across thousands.', 'বড় সংখ্যা ও হাজারের ঘর পেরিয়ে যোগ-বিয়োগে স্থান বদলানো।'),
    [hero('starter'), hero('challenge')], [JOIN_TAKE_LESSON.slug, EXCHANGE_LESSON.slug, MAKE_TEN_LESSON.slug, INVERSE_LESSON.slug]),
  unit(ARRAYS_LESSON.unitId, 'calculator',
    bilingual('Multiplication and Division', 'গুণ ও ভাগ'),
    bilingual('Connect skip counting, arrays and fair shares. Explain what a remainder means.', 'ধাপে গোনা, সারি-কলাম আর সমান ভাগের সম্পর্ক দেখো। ভাগশেষের অর্থ বোঝাও।'),
    ['arithmetic.add-subtract'], 'partial',
    bilingual('Build arrays, share and group, and use partial quotients for multi-digit division.', 'সারি বানাও, সমান ভাগ ও দল বানানো বোঝো, আর ধাপে ধাপে বড় সংখ্যা ভাগ করো।'),
    bilingual('Problems where a leftover quantity can be split into equal parts.', 'বাকি পরিমাণকে সমান অংশে ভাগ করার সমস্যা।'),
    [hop, hero('challenge'), hero('starter')], [ARRAYS_LESSON.slug, DIVISION_LESSON.slug, REMAINDERS_LESSON.slug, PARTIAL_DIVISION_LESSON.slug]),
  unit(SHAPE_LESSON.unitId, 'calculator',
    bilingual('Shape Properties', 'আকারের বৈশিষ্ট্য'),
    bilingual('Classify flat shapes by their properties, even after they turn. Explain symmetry.', 'সমতল আকার ঘুরলেও বৈশিষ্ট্য দেখে দলে সাজাও। প্রতিসাম্য বোঝাও।'),
    ['number.count-compare'], 'learn-practice',
    bilingual('Rotate and classify triangles, rectangles and other quadrilaterals by sides and corners. Test lines of symmetry by reflecting figures.', 'বাহু ও কোণ দেখে ত্রিভুজ, আয়তক্ষেত্র আর অন্য চতুর্ভুজ ঘোরাও ও সাজাও। প্রতিফলন দিয়ে প্রতিসাম্যের রেখা যাচাই করো।'),
    bilingual('Explore more polygon families and find every symmetry line of a shape.', 'আরও ধরনের বহুভুজ দেখো এবং একটি আকারের সব প্রতিসাম্য রেখা খুঁজে বের করো।'),
    [shapes], [SHAPE_LESSON.slug, SYMMETRY_LESSON.slug]),
  unit(RULER_LESSON.unitId, 'calculator',
    bilingual('Geometry and Measurement', 'জ্যামিতি ও পরিমাপ'),
    bilingual('Measure length and tell perimeter, area and volume apart.', 'দৈর্ঘ্য মাপো এবং পরিসীমা, ক্ষেত্রফল ও আয়তনের পার্থক্য বোঝো।'),
    ['geometry.shape-properties', 'arithmetic.multiply-divide'], 'partial',
    bilingual('Choose ruler units, compare perimeter and area, split composite shapes, and build volume in layers.', 'দৈর্ঘ্যের একক বাছাই করো, পরিসীমা ও ক্ষেত্রফল তুলনা করো, যৌগিক আকার ভাগ করো আর স্তর দিয়ে আয়তন গড়ো।'),
    bilingual('Selecting units in unfamiliar contexts and measuring curved or non-grid figures.', 'নতুন পরিস্থিতিতে একক বাছাই এবং বাঁকা বা ছক ছাড়া আকার মাপা।'),
    [hero('advanced'), master], [RULER_LESSON.slug, AREA_LESSON.slug, VOLUME_LESSON.slug]),
  unit(CLOCK_LESSON.unitId, 'calculator',
    bilingual('Money and Time', 'টাকা ও সময়'),
    bilingual('Calculate change and work out elapsed time across an hour boundary.', 'ফেরত টাকা হিসাব করো আর ঘণ্টা পেরিয়ে কত সময় কেটেছে বের করো।'),
    ['arithmetic.add-subtract', 'arithmetic.multiply-divide'], 'partial',
    bilingual('Read clocks, compare trip durations, and make change for a basket in taka.', 'কাঁটার ঘড়ি পড়ো, যাত্রার সময় তুলনা করো আর একাধিক জিনিসের ফেরত টাকা বের করো।'),
    bilingual('Reading to the minute and comparing multi-day schedules.', 'মিনিট পর্যন্ত ঘড়ি পড়া আর একাধিক দিনের সময়সূচি তুলনা করা।'),
    [hero('challenge'), hero('advanced'), master], [CLOCK_LESSON.slug, ELAPSED_LESSON.slug, CHANGE_LESSON.slug]),
  unit(FRACTIONS_LESSON.unitId, 'thinker',
    bilingual('Fractions and Decimals', 'ভগ্নাংশ ও দশমিক'),
    bilingual('Compare fractions, build equivalent fractions and connect tenths and hundredths to decimals.', 'ভগ্নাংশ তুলনা করো, সমতুল্য ভগ্নাংশ বানাও আর দশমাংশ ও শতাংশের সঙ্গে দশমিকের যোগ দেখো।'),
    ['number.place-value', 'arithmetic.multiply-divide'], 'partial',
    bilingual('Compare fractions, build mixed numbers, and model decimal addition and subtraction.', 'ভগ্নাংশ তুলনা করো, মিশ্র সংখ্যা বানাও, আর দশমিকের যোগ ও বিয়োগ মডেলে দেখো।'),
    bilingual('Fraction operations and decimal multiplication and division.', 'ভগ্নাংশ দিয়ে হিসাব করো এবং দশমিকের গুণ ও ভাগ শেখো।'),
    [hero('challenge'), hero('advanced'), master], [FRACTIONS_LESSON.slug, FRACTION_AMOUNTS_LESSON.slug, DECIMALS_LESSON.slug, MIXED_FRACTIONS_LESSON.slug, DECIMAL_OPERATIONS_LESSON.slug]),
  unit(RATIO_LESSON.unitId, 'thinker',
    bilingual('Percentages, Ratios and Rates', 'শতকরা, অনুপাত ও হার'),
    bilingual('Explain unit rates, percent change and proportional relationships.', 'একক হার, শতকরা পরিবর্তন ও সমানুপাতিক সম্পর্ক বোঝাও।'),
    ['number.fraction-decimal', 'applied.money-time'], 'partial',
    bilingual('Build equal batches, test equivalent ratios, and compare unit prices using ratio tables, and calculate percentage discounts and increases.', 'একই রকম প্যাকেট বানিয়ে সমতুল্য অনুপাত যাচাই করো আর অনুপাতের সারণি দিয়ে একক দাম তুলনা করো ও শতকরা ছাড় এবং মূল্যবৃদ্ধি বের করো।'),
    bilingual('Compare successive percent changes and unfamiliar rate contexts.', 'পরপর শতকরা পরিবর্তন এবং নতুন পরিস্থিতিতে একক হার তুলনা করো।'),
    [hero('advanced'), master], [RATIO_LESSON.slug, RATE_LESSON.slug, PERCENT_LESSON.slug]),
  unit(NUMBER_LINES_LESSON.unitIds[1], 'advanced',
    bilingual('Patterns and Equations', 'ধারা ও সমীকরণ'),
    bilingual('Describe patterns, solve equations and explain why a move preserves equality.', 'ধারার নিয়ম বলো, সমীকরণ সমাধান করো আর কোন ধাপে সমতা বজায় থাকে তা বোঝাও।'),
    ['arithmetic.multiply-divide', 'number.fraction-decimal'], 'partial',
    bilingual('Explore increasing and decreasing sequences on a number line. Practice missing values, order of operations and balancing both sides of an equation.', 'সংখ্যারেখায় বাড়তে ও কমতে থাকা ধারা দেখো। অজানা মান, ক্রিয়ার ক্রম ও সমীকরণ অনুশীলন করো।'),
    bilingual('Building more patterns and solving equations with variables on both sides.', 'আরও ধারা গড়ো এবং দুই পাশে চলক থাকা সমীকরণ সমাধান করো।'),
    [hero('challenge'), hero('advanced'), master], [NUMBER_LINES_LESSON.slug, BALANCE_LESSON.slug]),
  unit(CHART_LESSON.unitId, 'advanced',
    bilingual('Data, Statistics and Reasoning', 'উপাত্ত, পরিসংখ্যান ও যুক্তি'),
    bilingual('Read and build charts, test claims and distinguish frequency from probability.', 'চার্ট পড়ো ও বানাও, দাবি যাচাই করো আর ঘটনার সংখ্যা ও সম্ভাবনা আলাদা করো।'),
    ['number.count-compare', 'arithmetic.add-subtract'], 'partial',
    bilingual('Build a bar chart from tallies, check claims, and compare predictions with repeated draws.', 'গুনে স্তম্ভচিত্র বানাও, দাবি যাচাই করো আর বারবার টোকেন তুলে অনুমানের সঙ্গে ফল মেলাও।'),
    bilingual('Collecting survey data and reasoning about sampling and compound events.', 'জরিপের উপাত্ত সংগ্রহ এবং নমুনা ও যৌগিক ঘটনা নিয়ে যুক্তি দাও।'),
    [master], [CHART_LESSON.slug, PROBABILITY_LESSON.slug]),
  unit(LINEAR_LESSON.unitId, 'advanced',
    bilingual('Algebraic Models and Graphs', 'বীজগাণিতিক মডেল ও লেখচিত্র'),
    bilingual('Connect equations, tables and graphs and choose a method for a multi-step problem.', 'সমীকরণ, সারণি ও লেখচিত্রের যোগসূত্র খুঁজে বহু ধাপের অঙ্কের পদ্ধতি বেছে নাও।'),
    ['algebra.pattern-equation', 'applied.proportion', 'data.interpret-reason'], 'practice',
    bilingual('Connect a rule to its table and graph, match a rental model to data and check its limits.', 'নিয়মের সঙ্গে সারণি ও লেখচিত্র মেলাও, ভাড়ার উপাত্তে মডেল যাচাই করো ও তার সীমা দেখো।'),
    bilingual('Compare competing models in unfamiliar multi-step situations.', 'নতুন বহু ধাপের পরিস্থিতিতে ভিন্ন মডেল তুলনা করো।'),
    [master], [LINEAR_LESSON.slug]),
]

export function resolveMathActivity({ entryId, modeId }) {
  const entry = getCatalogEntry(entryId)
  if (entry?.primaryDiscipline !== 'math') return null
  const mode = playableModes(entry).find((item) => item.id === modeId)
  return mode?.gameId ? { mode, entry } : null
}

export const standardMathDigits = (value) => String(value).replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - '০'.charCodeAt(0)))

export function mathMasterBestAccuracy(record) {
  const levels = record?.levels
  if (!levels || typeof levels !== 'object' || Array.isArray(levels)) return null
  const results = Object.entries(levels).flatMap(([level, result]) => {
    const accuracy = result?.bestAccuracy
    return /^(?:[1-9]|10)$/.test(level) && Number.isInteger(accuracy) && accuracy >= 0 && accuracy <= 100
      ? [{ level: Number(level), accuracy }]
      : []
  })
  return results.sort((a, b) => b.accuracy - a.accuracy || a.level - b.level)[0] ?? null
}
