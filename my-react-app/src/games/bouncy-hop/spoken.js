// What Bouncy Hop says aloud: a row's question and the working-out, turned from symbols into words a voice can read.
// Pure functions (tested in spoken.test.js); English and Bangla.

const SHAPE_WORDS = { '●': { en: 'circle', bn: 'বৃত্ত' }, '■': { en: 'square', bn: 'বর্গ' }, '▲': { en: 'triangle', bn: 'ত্রিভুজ' } }
const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
const digits = (value, language) => (language === 'bn' ? String(value).replace(/\d/g, (d) => BN_DIGITS[d]) : String(value))
const shapeNames = (text, language) => text.split(' ').filter((part) => SHAPE_WORDS[part]).map((part) => SHAPE_WORDS[part][language] ?? SHAPE_WORDS[part].en).join(', ')

/** A tile label as it is spoken: a shape symbol becomes its name, numbers get Bangla digits in Bangla. */
export const spokenLabel = (label, language = 'en') => SHAPE_WORDS[label]?.[language] ?? digits(label, language)

/** The question a row asks ("7 + ? = 10", "4, 8, 12, ?", "● ■ ● ?"), as a spoken question. '' if it is not one. */
export function spokenPrompt(prompt, language = 'en') {
  const bn = language === 'bn'
  let match = /^(\d+) \+ \? = (\d+)$/.exec(prompt ?? '')
  if (match) return bn ? `${digits(match[1], language)} এর সাথে কত যোগ করলে ${digits(match[2], language)} হয়?` : `${match[1]} plus what equals ${match[2]}?`
  match = /^(\d+) \+ (\d+) = \?$/.exec(prompt ?? '')
  if (match) return bn ? `${digits(match[1], language)} যোগ ${digits(match[2], language)} কত?` : `${match[1]} plus ${match[2]} equals what?`
  match = /^([\d, ]+), \?$/.exec(prompt ?? '')
  if (match) return bn ? `${digits(match[1], language)}। এরপর কোন সংখ্যা আসবে?` : `${match[1]}. What number comes next?`
  if (/[●■▲]/.test(prompt ?? '')) return bn ? `${shapeNames(prompt, language)}। এরপর কোন আকার আসবে?` : `${shapeNames(prompt, language)}. Which shape comes next?`
  return ''
}

/** The working-out shown after a mistake ("9 + 1 = 10", "0, 4, 8, 12", "■ ▲ ▲") as words. */
export function spokenExplain(explain, language = 'en') {
  const text = String(explain ?? '')
  if (/[●■▲]/.test(text)) return shapeNames(text, language)
  return digits(text, language).replace(' + ', language === 'bn' ? ' যোগ ' : ' plus ').replace(' = ', language === 'bn' ? ' সমান ' : ' equals ')
}
