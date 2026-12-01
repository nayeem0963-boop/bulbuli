// Turns a course card of the learning catalogue (src/catalog/learningCatalog.js, kind 'course') into a card with
// one mode per Pro Coder course, so "Pro Coder" offers HTML, CSS and JavaScript in the mode picker.
// The courses come from COURSE_CATALOG (src/courses/catalog.js), so adding a course there adds its button.
import { COURSE_CATALOG } from './catalog.js'

const TAGLINE = {
  en: 'Three short courses: HTML, CSS and JavaScript. Every question has a hint and a mini-lesson.',
  bn: 'তিনটি ছোট কোর্স: HTML, CSS ও JavaScript। প্রতিটি প্রশ্নের সাথে হিন্ট ও ছোট্ট পাঠ (ইংরেজিতে)।',
}
const LEARN = {
  en: 'How real web pages are built: structure (HTML), style (CSS) and behaviour (JavaScript)',
  bn: 'আসল ওয়েব পেজ কীভাবে বানানো হয়: কাঠামো (HTML), সাজসজ্জা (CSS) ও আচরণ (JavaScript)',
}

/** The same entry for anything that is not a course; for a course, one mode per entry of COURSE_CATALOG. */
export function withCourseModes(entry) {
  if (entry?.kind !== 'course' || COURSE_CATALOG.length < 2) return entry
  return {
    ...entry,
    tagline: TAGLINE,
    learn: LEARN,
    modes: COURSE_CATALOG.map((course) => ({ id: course.id, href: course.href, ages: course.ages, title: course.short, learn: course.learn })),
  }
}
