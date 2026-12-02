import { verticesPhrase } from './shapes.js'

const name = (shape, language) => shape[language] ?? shape.en

export const COPY = {
  en: {
    title: 'Shape Explorer', intro: 'Meet flat shapes, turn them around and discover their parts.', discover: 'Explore', sort: 'Sort', challenge: 'Challenge',
    choose: 'Choose a shape to inspect', rotate: 'Turn shape', symmetry: 'Show symmetry', hideSymmetry: 'Hide symmetry', sides: 'Sides', edges: 'Edges', faces: 'Flat faces',
    vertices: 'Vertices', angles: 'Angles', symmetryLine: 'A line of symmetry', sortPrompt: 'Put each shape in the right group.', triangles: '3 sides', fourSides: '4 sides',
    fiveSides: '5 sides', circleBin: 'Curved', done: 'Great exploring!', next: 'New challenge', score: (n) => `Score ${n}`, storage: 'Your progress could not be saved on this device.',
    correct: 'That’s right!', tryAgain: 'Try another shape.', identify: 'Which shape has 3 vertices?', finish: 'Finish challenge',
    // audio and guide
    listen: 'Tap to listen', stop: 'Stop', audioOn: 'Audio: on', audioOff: 'Audio: off', noVoice: 'A voice for this language may be unavailable on this device. You can still read the text.',
    showCorners: 'Show corners', hideCorners: 'Hide corners',
    discoverGuide: 'Pick a shape. Turn it, show its corners, and look for the line of symmetry.',
    sortGuide: 'Drag each shape into the group with the same number of sides. Or tap a shape, then tap a group.',
    challengeGuide: 'Which shape has 3 vertices? Tap it.',
    placedRight: (shape, bin) => `Yes! The ${name(shape, 'en')} goes in the ${bin} group.`,
    placedWrong: (shape) => `Not quite. Count the sides of the ${name(shape, 'en')} and try again.`,
    challengeRight: (shape) => `That’s right! The ${name(shape, 'en')} has 3 vertices.`,
    challengeWrong: (shape) => `Not quite. The ${name(shape, 'en')} has ${verticesPhrase(shape, 'en')}. Try another shape.`,
  },
  bn: {
    title: 'শেপ এক্সপ্লোরার', intro: 'সমতল আকারের সঙ্গে পরিচিত হও, ঘোরাও আর তাদের অংশ আবিষ্কার করো।', discover: 'চেনো', sort: 'সাজাও', challenge: 'চ্যালেঞ্জ',
    choose: 'দেখতে একটি আকার বেছে নাও', rotate: 'আকার ঘোরাও', symmetry: 'প্রতিসাম্য দেখাও', hideSymmetry: 'প্রতিসাম্য লুকাও', sides: 'বাহু', edges: 'প্রান্ত', faces: 'সমতল তল',
    vertices: 'শীর্ষবিন্দু', angles: 'কোণ', symmetryLine: 'প্রতিসাম্যের রেখা', sortPrompt: 'প্রতিটি আকার সঠিক দলে রাখো।', triangles: '৩ বাহু', fourSides: '৪ বাহু',
    fiveSides: '৫ বাহু', circleBin: 'বক্র', done: 'চমৎকার আবিষ্কার!', next: 'নতুন চ্যালেঞ্জ', score: (n) => `স্কোর ${n}`, storage: 'এই ডিভাইসে অগ্রগতি সেভ করা যায়নি।',
    correct: 'ঠিক বলেছ!', tryAgain: 'আরেকটি আকার চেষ্টা করো।', identify: 'কোন আকারে ৩টি শীর্ষবিন্দু?', finish: 'চ্যালেঞ্জ শেষ করো',
    listen: 'শুনতে টোকা দাও', stop: 'থামাও', audioOn: 'অডিও: চালু', audioOff: 'অডিও: বন্ধ', noVoice: 'এই যন্ত্রে এই ভাষার কণ্ঠ নাও থাকতে পারে। লেখা পড়ে এগিয়ে যেতে পারো।',
    showCorners: 'কোণা দেখাও', hideCorners: 'কোণা লুকাও',
    discoverGuide: 'একটি আকার বেছে নাও। ঘোরাও, কোণা দেখাও আর প্রতিসাম্যের রেখা খুঁজে দেখো।',
    sortGuide: 'প্রতিটি আকার একই সংখ্যক বাহুর দলে টেনে আনো। চাইলে আকারে টোকা দিয়ে তারপর দলে টোকা দাও।',
    challengeGuide: 'কোন আকারে ৩টি শীর্ষবিন্দু? সেটিতে টোকা দাও।',
    placedRight: (shape, bin) => `ঠিক! ${name(shape, 'bn')} "${bin}" দলে যায়।`,
    placedWrong: (shape) => `একটু ভুল হয়েছে। ${name(shape, 'bn')}-এর বাহু গুনে আবার চেষ্টা করো।`,
    challengeRight: (shape) => `ঠিক বলেছ! ${name(shape, 'bn')}-এর ৩টি শীর্ষবিন্দু আছে।`,
    challengeWrong: (shape) => `একটু ভুল হয়েছে। ${name(shape, 'bn')}-এর ${verticesPhrase(shape, 'bn')}। আরেকটি আকার চেষ্টা করো।`,
  },
}
