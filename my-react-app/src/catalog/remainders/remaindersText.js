import { LESSON_TEXT } from '../lessons/lessonText.js'

export const REMAINDERS_TEXT = {
  en: {
    ...LESSON_TEXT.en,
    title: 'What Do We Do with the Leftovers?',
    intro: 'Division tells us how many full groups we have and how many items are left. The story tells us what to do with those items.',
    explore: 'Switch stories. The total and the number each box holds stay the same. Look at what happens to the leftovers.',
    full: 'Count only full boxes', all: 'Pack every pencil',
    choice: 'Choose a goal', answer: 'Number of boxes',
    model: (full, capacity, left, packed) => `${full} full boxes with ${capacity} pencils each. ${left} pencils ${packed ? 'in an extra box' : 'outside the boxes'}.`,
    fullLabel: 'Full boxes', looseLabel: 'Outside the boxes', extraLabel: 'Extra box',
    prompt: {
      full: ({ total, divisor }) => `You have ${total} pencils. A box holds ${divisor}. How many full boxes can you make?`,
      all: ({ total, divisor }) => `You have ${total} pencils. A box holds up to ${divisor}. How many boxes do you need to pack every pencil?`,
    },
    reason: {
      full: (left) => `The ${left} leftover pencils don’t fill a box, so count only the full boxes.`,
      all: (left) => `The ${left} leftover pencils need one more box, even though it won’t be full.`,
      exact: 'There are no leftovers, so the full boxes are enough.',
    },
    hint: {
      full: 'The question asks for full boxes. Would a box with only the leftover pencils be full?',
      all: 'The question asks you to pack every pencil. Is there room for the leftovers in the full boxes?',
      exact: 'Check the remainder. If it is 0, do you need any extra space?',
    },
    correct: 'That fits the story.',
    independent: 'Decide how many boxes the story needs. You’ll see the worked answers in Review.',
    score: (correct, total) => `${correct} of ${total} correct on the first try.`,
    response: (answer, expected) => `Your first answer: ${answer}. Correct answer: ${expected}.`,
  },
  bn: {
    ...LESSON_TEXT.bn,
    title: 'বাকি জিনিসগুলো কী করব?',
    intro: 'ভাগ করলে বোঝা যায় কয়টি পূর্ণ দল হবে আর কয়টি জিনিস বাকি থাকবে। বাকি জিনিসগুলো কী করব, তা গল্পের প্রশ্ন থেকে বুঝতে হয়।',
    explore: 'গল্প বদলাও। মোট পেন্সিল আর প্রতি বাক্সের ধারণক্ষমতা একই থাকবে। বাকি পেন্সিলগুলোর কী হয় দেখো।',
    full: 'শুধু পূর্ণ বাক্স গোনো', all: 'সব পেন্সিল বাক্সে রাখো',
    choice: 'একটি লক্ষ্য বেছে নাও', answer: 'বাক্সের সংখ্যা',
    model: (full, capacity, left, packed) => `${full}টি পূর্ণ বাক্স, প্রতিটিতে ${capacity}টি পেন্সিল। ${left}টি পেন্সিল ${packed ? 'আরও একটি বাক্সে' : 'বাক্সের বাইরে'}।`,
    fullLabel: 'পূর্ণ বাক্স', looseLabel: 'বাক্সের বাইরে', extraLabel: 'বাড়তি বাক্স',
    prompt: {
      full: ({ total, divisor }) => `তোমার কাছে ${total}টি পেন্সিল আছে। একটি বাক্সে ${divisor}টি ধরে। কয়টি বাক্স পুরোপুরি ভরতে পারবে?`,
      all: ({ total, divisor }) => `তোমার কাছে ${total}টি পেন্সিল আছে। একটি বাক্সে সর্বোচ্চ ${divisor}টি ধরে। সব পেন্সিল রাখতে কয়টি বাক্স লাগবে?`,
    },
    reason: {
      full: (left) => `বাকি ${left}টি পেন্সিল দিয়ে একটি বাক্স ভরবে না। তাই শুধু পূর্ণ বাক্সগুলো গোনো।`,
      all: (left) => `বাকি ${left}টি পেন্সিলের জন্য আরও একটি বাক্স লাগবে, যদিও সেটি পুরো ভরবে না।`,
      exact: 'কোনো পেন্সিল বাকি নেই। তাই পূর্ণ বাক্সগুলোই যথেষ্ট।',
    },
    hint: {
      full: 'প্রশ্নে শুধু পূর্ণ বাক্স চেয়েছে। বাকি পেন্সিলগুলো দিয়ে কি একটি বাক্স পুরো ভরবে?',
      all: 'প্রশ্নে সব পেন্সিল রাখতে বলেছে। পূর্ণ বাক্সে কি বাকি পেন্সিলগুলোর জায়গা আছে?',
      exact: 'ভাগশেষ দেখো। ভাগশেষ 0 হলে কি বাড়তি জায়গা লাগবে?',
    },
    correct: 'উত্তরটি গল্পের সঙ্গে মেলে।',
    independent: 'গল্পে কয়টি বাক্স লাগবে ঠিক করো। ফিরে দেখার ধাপে সমাধানগুলো দেখবে।',
    score: (correct, total) => `প্রথম চেষ্টায় ${total}টির মধ্যে ${correct}টি সঠিক।`,
    response: (answer, expected) => `প্রথম উত্তর: ${answer}। সঠিক উত্তর: ${expected}।`,
  },
}
