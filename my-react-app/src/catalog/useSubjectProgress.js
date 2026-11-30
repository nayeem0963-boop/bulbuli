import { useEffect, useState } from 'react'
import { MATH_HERO_QUESTIONS_PER_LEVEL } from '../utils/mathHero.js'

const PROGRESS_EVENT = 'bulbuli:game-progress'

function isValidMathHeroRun(progress) {
  const question = progress?.question
  const expectedAnswer = question?.operator === '+' ? question.left + question.right
    : question?.operator === '-' ? question.left - question.right
      : question?.operator === '×' ? question.left * question.right
        : question?.operator === '÷' && question.right !== 0 ? question.left / question.right : null
  const gameOver = progress?.gameOver
  return Boolean(
    progress
    && Number.isInteger(progress.level) && progress.level >= 1
    && Number.isInteger(progress.questionNumber) && progress.questionNumber >= 1 && progress.questionNumber <= MATH_HERO_QUESTIONS_PER_LEVEL
    && Number.isSafeInteger(progress.totalXp) && progress.totalXp >= 0
    && Number.isInteger(progress.lives) && progress.lives >= 0
    && Number.isSafeInteger(progress.correctAnswers) && progress.correctAnswers >= 0
    && question && Number.isInteger(question.left) && question.left >= 0 && Number.isInteger(question.right) && question.right >= 0
    && ['+', '-', '×', '÷'].includes(question.operator) && Number.isInteger(question.answer) && question.answer >= 0 && question.answer === expectedAnswer
    && Array.isArray(question.options) && question.options.length === 4
    && question.options.every((option) => Number.isInteger(option) && option >= 0)
    && new Set(question.options).size === 4 && question.options.includes(question.answer)
    && (progress.deadline === null || (typeof progress.deadline === 'string' && !Number.isNaN(Date.parse(progress.deadline))))
    && (progress.feedback === null || (progress.feedback && ['incorrect', 'timeout'].includes(progress.feedback.type)
      && typeof progress.feedback.ready === 'boolean' && typeof progress.feedback.createdAt === 'string' && !Number.isNaN(Date.parse(progress.feedback.createdAt))))
    && (gameOver === null || (gameOver && Number.isSafeInteger(gameOver.finalScore) && gameOver.finalScore >= 0
      && Number.isInteger(gameOver.finalLevel) && gameOver.finalLevel >= 1
      && Number.isSafeInteger(gameOver.correctAnswers) && gameOver.correctAnswers >= 0
      && progress.level === 1 && progress.questionNumber === 1 && progress.lives === 1 && progress.totalXp === 0 && progress.deadline === null))
  )
}

/**
 * Read the existing useGameProgress local record for a learner without importing its XP writers.
 * This dashboard-only reader deliberately never repairs, migrates, or writes stored data.
 */
export function readSubjectProgress(playerId, storage) {
  if (typeof playerId !== 'string' || !playerId.trim()) return { games: {}, mathHeroProgress: null }
  const key = `bulbuli.tutorial-progress.v1.${encodeURIComponent(playerId)}`
  try {
    const raw = (storage ?? globalThis.window?.localStorage)?.getItem(key)
    if (raw === null) return { games: {}, mathHeroProgress: null }
    const saved = JSON.parse(raw)
    const games = saved?.games && typeof saved.games === 'object' && !Array.isArray(saved.games)
      ? Object.fromEntries(Object.entries(saved.games).filter(([id, record]) => (
        /^[a-z0-9-]+$/.test(id) && record && typeof record === 'object' && !Array.isArray(record)
      )))
      : {}
    const mathHeroProgress = isValidMathHeroRun(saved?.mathHeroProgress)
      ? saved.mathHeroProgress
      : null
    return { games, mathHeroProgress }
  } catch {
    return { games: {}, mathHeroProgress: null }
  }
}

export function useSubjectProgress(playerId) {
  const [state, setState] = useState(() => ({ playerId, snapshot: readSubjectProgress(playerId) }))
  // Avoid showing the previous learner's record for even one render when identity changes.
  const snapshot = state.playerId === playerId ? state.snapshot : readSubjectProgress(playerId)

  useEffect(() => {
    const refresh = (event) => {
      const expectedKey = `bulbuli.tutorial-progress.v1.${encodeURIComponent(playerId)}`
      if (event.type === PROGRESS_EVENT && event.detail?.storageKey !== expectedKey) return
      setState({ playerId, snapshot: readSubjectProgress(playerId) })
    }
    window.addEventListener('storage', refresh)
    window.addEventListener(PROGRESS_EVENT, refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener(PROGRESS_EVENT, refresh)
    }
  }, [playerId])

  return snapshot
}
