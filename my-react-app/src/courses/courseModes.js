// Turns a course card of the learning catalogue (src/catalog/learningCatalog.js, kind 'course') into a card with
// one mode per Pro Coder course, so "Pro Coder" offers HTML, CSS and JavaScript in the mode picker.
// The courses come from COURSE_CATALOG (src/courses/catalog.js), so adding a course there adds its button.
import { COURSE_CATALOG } from './catalog.js'

const LEARN = {
  en: 'Web pages (HTML, CSS, JavaScript), Python, Git and GitHub, and how the web itself works',
  bn: 'ওয়েব পেজ (HTML, CSS, JavaScript), Python, Git ও GitHub আর ওয়েব নিজে কীভাবে কাজ করে',
}

const names = (language) => COURSE_CATALOG.map((course) => course.short[language]).join(', ')
const tagline = () => ({
  en: `${COURSE_CATALOG.length} short courses: ${names('en')}. Every question has a hint and a mini-lesson.`,
  bn: `${COURSE_CATALOG.length}টি ছোট কোর্স: ${names('bn')}। প্রতিটি প্রশ্নের সাথে হিন্ট ও ছোট্ট পাঠ (ইংরেজিতে)।`,
})

/** The same entry for anything that is not a course; for a course, one mode per entry of COURSE_CATALOG. */
export function withCourseModes(entry) {
  if (entry?.kind !== 'course' || COURSE_CATALOG.length < 2) return entry
  return {
    ...entry,
    tagline: tagline(),
    learn: LEARN,
    modes: COURSE_CATALOG.map((course) => ({ id: course.id, href: course.href, ages: course.ages, title: course.short, learn: course.learn })),
  }
}
