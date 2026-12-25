export const MASTERY_STORAGE_KEY = 'bulbuli.pro-coder.git.mastery.v1'
const SCHEMA_VERSION = 1

export function createEmptyMastery() {
  return {
    version: SCHEMA_VERSION,
    resumeQuestionId: null,
    dailyPractice: { lastStartedDate: null },
    questions: {},
    skills: {},
    commands: {},
    commandSkills: {},
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isRecord(value) {
  return isObject(value)
    && ['attempts', 'correct', 'incorrect', 'hints'].every((key) =>
      Number.isInteger(value[key]) && value[key] >= 0)
    && value.correct + value.incorrect === value.attempts
    && (value.lastAttemptedAt === null || typeof value.lastAttemptedAt === 'string')
    && (value.lastMissedAt === null || typeof value.lastMissedAt === 'string')
}

function isRecordMap(value) {
  return isObject(value) && Object.values(value).every(isRecord)
}

function isValidMastery(value) {
  return isObject(value)
    && value.version === SCHEMA_VERSION
    && (value.resumeQuestionId === null || typeof value.resumeQuestionId === 'string')
    && isObject(value.dailyPractice)
    && (value.dailyPractice.lastStartedDate === null || typeof value.dailyPractice.lastStartedDate === 'string')
    && isRecordMap(value.questions)
    && isRecordMap(value.skills)
    && isRecordMap(value.commands)
    && isRecordMap(value.commandSkills)
}

export function loadMastery(storage) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
    return {
      mastery: createEmptyMastery(),
      status: 'unavailable',
      canWrite: false,
      message: 'Browser storage is unavailable; mastery will only last for this visit.',
    }
  }

  let serialized
  try {
    serialized = storage.getItem(MASTERY_STORAGE_KEY)
  } catch (error) {
    return {
      mastery: createEmptyMastery(),
      status: 'unavailable',
      canWrite: false,
      message: 'Browser storage could not be read; mastery will only last for this visit.',
      error,
    }
  }
  if (serialized === null) {
    return { mastery: createEmptyMastery(), status: 'empty', canWrite: true, message: '' }
  }

  let saved
  try {
    saved = JSON.parse(serialized)
  } catch (error) {
    return {
      mastery: createEmptyMastery(),
      status: 'invalid',
      canWrite: false,
      message: 'Saved mastery data is unreadable and was left unchanged.',
      error,
    }
  }
  if (!isValidMastery(saved)) {
    return {
      mastery: createEmptyMastery(),
      status: 'invalid',
      canWrite: false,
      message: 'Saved mastery data has an unsupported format and was left unchanged.',
    }
  }
  return { mastery: saved, status: 'loaded', canWrite: true, message: '' }
}

export function saveMastery(storage, mastery) {
  if (!storage || typeof storage.setItem !== 'function') {
    return { ok: false, error: new Error('Browser storage is unavailable.') }
  }
  try {
    storage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(mastery))
    return { ok: true, error: null }
  } catch (error) {
    return { ok: false, error }
  }
}

function ensureRecord(records, key) {
  if (!records[key]) {
    records[key] = {
      attempts: 0,
      correct: 0,
      incorrect: 0,
      hints: 0,
      lastAttemptedAt: null,
      lastMissedAt: null,
    }
  }
  return records[key]
}

function recordAttempt(record, correct, timestamp) {
  record.attempts += 1
  record[correct ? 'correct' : 'incorrect'] += 1
  record.lastAttemptedAt = timestamp
  if (!correct) record.lastMissedAt = timestamp
}

export function recordQuestionAttempt(mastery, question, correct, timestamp = new Date().toISOString()) {
  const skill = question.skill ?? question.topic ?? 'General Git'
  recordAttempt(ensureRecord(mastery.questions, question.id), correct, timestamp)
  recordAttempt(ensureRecord(mastery.skills, skill), correct, timestamp)
  return mastery
}

export function recordCommandAttempt(mastery, command, correct, timestamp = new Date().toISOString()) {
  recordAttempt(ensureRecord(mastery.commands, command.id), correct, timestamp)
  recordAttempt(ensureRecord(mastery.commandSkills, command.skill), correct, timestamp)
  return mastery
}

export function recordHintUse(mastery, questionId) {
  ensureRecord(mastery.questions, questionId).hints += 1
  return mastery
}

export function setResumeQuestion(mastery, questionId) {
  mastery.resumeQuestionId = questionId ?? null
  return mastery
}

export function recordDailyPracticeStart(mastery, date = new Date().toISOString().slice(0, 10)) {
  mastery.dailyPractice.lastStartedDate = date
  return mastery
}

function accuracy(record) {
  return record?.attempts ? Math.round((record.correct / record.attempts) * 100) : null
}

export function getSkillMastery(mastery, limit = Infinity) {
  return Object.entries(mastery.skills)
    .map(([skill, record]) => ({ skill, ...record, accuracy: accuracy(record) }))
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts || a.skill.localeCompare(b.skill))
    .slice(0, limit)
}

export function getCommandMastery(commands, mastery, limit = Infinity) {
  return commands
    .map((command) => {
      const record = mastery.commands[command.id] ?? null
      return { command, ...(record ?? {}), accuracy: accuracy(record) }
    })
    .sort((a, b) => {
      if (a.accuracy === null && b.accuracy !== null) return 1
      if (b.accuracy === null && a.accuracy !== null) return -1
      return (a.accuracy ?? 101) - (b.accuracy ?? 101)
        || (b.attempts ?? 0) - (a.attempts ?? 0)
        || a.command.prompt.localeCompare(b.command.prompt)
    })
    .slice(0, limit)
}

export function getMistakeQuestions(questions, mastery, limit = Infinity) {
  const questionById = new Map(questions.map((question) => [question.id, question]))
  return Object.entries(mastery.questions)
    .filter(([id, record]) => record.incorrect > 0 && questionById.has(id))
    .map(([id, record]) => ({ question: questionById.get(id), ...record, accuracy: accuracy(record) }))
    .sort((a, b) => b.incorrect - a.incorrect
      || a.accuracy - b.accuracy
      || (b.lastMissedAt ?? '').localeCompare(a.lastMissedAt ?? ''))
    .slice(0, limit)
}

export function selectReviewQuestions(questions, mastery, limit = 5, fallbackQuestionId = null) {
  if (!questions.length || limit <= 0) return []
  const start = Math.max(0, questions.findIndex((question) => question.id === fallbackQuestionId))
  const fallback = Array.from({ length: questions.length }, (_, offset) =>
    questions[(start + offset) % questions.length])
  const ranked = questions.map((question, index) => {
    const questionRecord = mastery.questions[question.id]
    const skillRecord = mastery.skills[question.skill ?? question.topic ?? 'General Git']
    const questionWeakness = questionRecord?.attempts
      ? questionRecord.incorrect / questionRecord.attempts
      : 0
    const skillWeakness = skillRecord?.attempts
      ? skillRecord.incorrect / skillRecord.attempts
      : 0
    return {
      question,
      index,
      score: questionWeakness * 100 + skillWeakness * 50 + (questionRecord?.incorrect ? 10 : 0),
      lastMissedAt: questionRecord?.lastMissedAt ?? '',
    }
  })
  const prioritized = ranked
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.lastMissedAt.localeCompare(a.lastMissedAt) || a.index - b.index)
    .map((entry) => entry.question)
  const selectedIds = new Set(prioritized.slice(0, limit).map((question) => question.id))
  const selected = prioritized.slice(0, limit)
  for (const question of fallback) {
    if (selected.length >= limit) break
    if (!selectedIds.has(question.id)) {
      selected.push(question)
      selectedIds.add(question.id)
    }
  }
  return selected
}
