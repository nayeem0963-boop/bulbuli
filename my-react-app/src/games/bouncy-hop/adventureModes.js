// Number Dash and Pattern Run: the two Adventure Run modes that used to say "Coming soon".
//
// Both are real learning targets of Bouncy Hop (engine.js: ?track=dash and ?track=patterns). The learning
// catalogue's own entry (src/catalog/learningCatalog.js, a protected shared file) still lists them as coming soon,
// so the card is completed here, the same way the Pro Coder card gets its courses (src/courses/courseModes.js).
// Once learningCatalog.js is updated with owner approval, this file can be deleted.

const MODES = {
  'number-dash': {
    id: 'number-dash',
    title: { en: 'Number Dash', bn: 'নম্বর ড্যাশ' },
    learn: {
      en: 'Number facts: make 10 and 20, and double numbers.',
      bn: 'যোগের হিসাব: ১০ ও ২০ বানাও আর সংখ্যা দ্বিগুণ করো।',
    },
    ages: '6–10',
    gameId: 'bouncy-hop',
    search: '?track=dash',
  },
  'pattern-run': {
    id: 'pattern-run',
    title: { en: 'Pattern Run', bn: 'প্যাটার্ন রান' },
    learn: {
      en: 'Spot the pattern, then hop to what comes next: numbers and shapes.',
      bn: 'ধারাটা ধরো, তারপর পরেরটায় লাফিয়ে নামো: সংখ্যা ও আকার।',
    },
    ages: '6–10',
    gameId: 'bouncy-hop',
    search: '?track=patterns',
  },
}

/** The Adventure Run card with its "coming soon" modes made playable; any other entry comes back unchanged. */
export function withAdventureModes(entry) {
  if (entry?.id !== 'adventure-run') return entry
  return {
    ...entry,
    tagline: {
      en: 'Hop onto the right number, pattern or letter to keep learning on the move.',
      bn: 'চলতে চলতে শিখতে ঠিক সংখ্যা, ধারা বা অক্ষরের ওপর লাফিয়ে নামো।',
    },
    learn: {
      en: 'Counting in 2s, 3s, 5s and 10s, vowels, number facts and patterns',
      bn: '২, ৩, ৫ ও ১০ করে গোনা, স্বরবর্ণ, যোগের হিসাব ও ধারা',
    },
    modes: entry.modes.map((mode) => (mode.comingSoon && MODES[mode.id] ? MODES[mode.id] : mode)),
  }
}
