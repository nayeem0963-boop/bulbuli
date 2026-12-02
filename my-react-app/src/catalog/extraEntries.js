// Learning-catalogue cards that live outside the protected shared catalogue (src/catalog/learningCatalog.js).
// They have the same shape as its entries and show on their subject page. If an entry is ever moved into
// learningCatalog.js (with owner approval), delete it here. No React, so node --test can check it.

const BUILD_CREATE = 'build-create'

export const EXTRA_ENTRIES = Object.freeze([
  {
    id: 'brain-challenge',
    primaryDiscipline: 'creative-design',
    zone: BUILD_CREATE,
    kind: 'tool',
    category: 'create',
    title: { en: 'Brain Challenge', bn: 'ব্রেন চ্যালেঞ্জ' },
    tagline: {
      en: 'Twenty brain puzzles: number patterns, picture grids, odd one out, words and turning shapes.',
      bn: 'বিশটি মাথা খাটানো ধাঁধা: সংখ্যার ছক, ছবির ছক, বেমানান কোনটি, শব্দ আর আকার ঘোরানো।',
    },
    learn: { en: 'Logical thinking, pattern spotting and spatial reasoning', bn: 'যুক্তিপূর্ণ চিন্তা, ছক চেনা ও স্থানিক বুদ্ধি' },
    ages: '9+',
    level: { en: 'Easy → Tricky', bn: 'সহজ → কঠিন' },
    color: 'grape',
    art: 'studio',
    favoriteIds: [],
    modes: [{ id: 'open', to: '/play/brain-challenge' }],
  },
])

/** The extra cards of one subject (a discipline such as 'creative-design'). */
export const extraEntriesFor = (discipline) => EXTRA_ENTRIES.filter((entry) => entry.primaryDiscipline === discipline)

/** The catalogue's own cards for a subject followed by the extra ones. */
export const withExtraEntries = (discipline, entries) => [...entries, ...extraEntriesFor(discipline)]
