/** Pure helpers for Key Quest's live feedback (streak milestones, word boundaries, symbol keys). No XP is involved. */
export const STREAK_MILESTONES = [5, 10, 20]

/** The milestone a streak just reached (5, 10, 20, then every 20 after that), or 0 when it did not just reach one. */
export function streakMilestone(previous, next) {
  if (!(next > previous)) return 0
  if (STREAK_MILESTONES.includes(next)) return next
  return next > 20 && next % 20 === 0 ? next : 0
}

/** The next milestone above a streak, for a "next goal" hint. */
export function nextStreakGoal(streak) {
  return STREAK_MILESTONES.find((goal) => goal > streak) ?? (Math.floor(streak / 20) + 1) * 20
}

/** True when typing the character at `position` finishes a word (the next character is a space or the end). */
export function completesWord(prompt, position) {
  if (!prompt || position < 0 || position >= prompt.length || prompt[position] === ' ') return false
  return position + 1 >= prompt.length || prompt[position + 1] === ' '
}

/** Splits a prompt into words with their start index, so each word can be drawn (and wrapped) as one unit. */
export function splitWords(prompt) {
  const words = []
  let start = 0
  for (let index = 0; index <= prompt.length; index += 1) {
    if (index === prompt.length || prompt[index] === ' ') {
      if (index > start) words.push({ text: prompt.slice(start, index), start })
      start = index + 1
    }
  }
  return words
}

/** Characters in a prompt that are not on the three letter rows (capitals count as letters): punctuation and digits. */
export function extraSymbols(prompt) {
  const seen = []
  for (const character of prompt ?? '') {
    if (/[a-z; ]/i.test(character) || seen.includes(character)) continue
    seen.push(character)
  }
  return seen
}
