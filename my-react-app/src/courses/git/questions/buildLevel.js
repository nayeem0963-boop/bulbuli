export function buildLevelQuestions(level, entries) {
  return entries.map(([topic, question, options, correctIndex, hint, lesson], index) => {
    const inlineCode = /`([^`]+)`/g
    return {
      id: `git-${level}-${String(index + 1).padStart(2, '0')}`,
      level,
      topic,
      question: question.replace(inlineCode, '<code>$1</code>'),
      options: options.map((option) => option.replace(inlineCode, '$1')),
      correctIndex,
      hint,
      lesson,
    }
  })
}
