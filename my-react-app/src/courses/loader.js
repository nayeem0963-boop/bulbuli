// Loads one Pro Coder course on demand, so the quiz page downloads only the course being played
// (quiz/start.js). src/courses/index.js keeps the full registry for tests and tools.
// Keep the ids here in step with index.js; courses.test.js checks that they match.
const LOADERS = {
  html: () => import('./html/index.js'),
  css: () => import('./css/index.js'),
  javascript: () => import('./javascript/index.js'),
  python: () => import('./python/index.js'),
  git: () => import('./git/index.js'),
  web: () => import('./web/index.js'),
}

export const LOADABLE_COURSE_IDS = Object.keys(LOADERS)

/** The course for an id, or the HTML course if the id is unknown or missing. */
export async function loadCourse(id) {
  const load = typeof id === 'string' && Object.hasOwn(LOADERS, id) ? LOADERS[id] : LOADERS.html
  return (await load()).default
}
