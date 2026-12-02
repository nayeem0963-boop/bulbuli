export const HOUR = 60

export function clockHands(total) {
  return { hourAngle: total / 2, minuteAngle: (total % HOUR) * 6 }
}

export function clockLabel(total) {
  const hour = Math.floor(total / HOUR) || 12
  return `${hour}:${String(total % HOUR).padStart(2, '0')}`
}

export function clockChoices(total) {
  const nextHour = (total + HOUR) % 720
  const differentMinutes = Math.floor(total / HOUR) * HOUR + (total + 5) % HOUR
  return [total, nextHour, differentMinutes].sort((a, b) => a - b)
}

export const CLOCK_GUIDED = [180, 275]

export function clockPractice(random = Math.random) {
  const start = Math.floor(random() * 12)
  return [0, 15, 30, 55].map((minutes, index) => ((start + index * 3) % 12) * HOUR + minutes)
}
