import { clockLabel, HOUR } from './clock.js'

export const elapsedMinutes = ({ start, end }) => end - start
export const nextHour = (start) => (Math.floor(start / HOUR) + 1) * HOUR
export const displayTime = (minutes) => clockLabel(minutes % 720)

export function elapsedSegments({ start, end }) {
  const boundary = nextHour(start)
  return end > boundary ? [boundary - start, end - boundary] : [end - start]
}

export function elapsedOptions(problem) {
  const correct = elapsedMinutes(problem)
  const clockDigits = Math.abs(problem.end % HOUR - problem.start % HOUR)
  return [...new Set([correct, clockDigits, correct - 5, correct + 5])]
    .slice(0, 3).sort((a, b) => a - b)
}

export const GUIDED_ELAPSED = [{ start: 230, end: 255 }, { start: 130, end: 150 }]

export function elapsedPractice(random = Math.random) {
  const hour = (1 + Math.floor(random() * 11)) * HOUR
  return [
    { start: hour + 15, end: hour + 40 },
    { start: hour + 45, end: hour + 75 },
    { start: hour + 40, end: hour + 60 },
    { start: hour + 55, end: hour + 70 },
  ]
}
