import { LESSON_TEXT } from './lessonText.js'

export const VISUAL_CHOICE_TEXT = {
  en: {
    ...LESSON_TEXT.en,
    answerLabel: 'Your answer',
    correct: 'That’s right.',
    independent: 'Try each question on your own. Explanations appear in Review.',
    score: (n, total) => `${n} of ${total} correct on the first try.`,
    response: (first, expected) => `First answer: ${first}. Correct answer: ${expected}.`,
  },
  bn: {
    ...LESSON_TEXT.bn,
    answerLabel: 'তোমার উত্তর',
    correct: 'ঠিক বলেছ।',
    independent: 'প্রতিটি প্রশ্ন নিজে চেষ্টা করো। ফিরে দেখার ধাপে ব্যাখ্যা পাবে।',
    score: (n, total) => `প্রথম চেষ্টায় ${total}টির মধ্যে ${n}টি সঠিক।`,
    response: (first, expected) => `প্রথম উত্তর: ${first}। সঠিক উত্তর: ${expected}।`,
  },
}
