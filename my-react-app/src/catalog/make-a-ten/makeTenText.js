import { LESSON_TEXT } from '../lessons/lessonText.js'

export const MAKE_TEN_TEXT = {
  en: {
    ...LESSON_TEXT.en,
    title: 'Make a Ten', intro: 'When you add enough ones to make a group of 10, you can bundle them into 1 ten. Bundling changes the blocks. It keeps the total the same.',
    stagesExample: ['Start with 27', 'Add 5 ones', 'Bundle 10 ones'], choose: 'Choose an addition problem',
    workspace: 'Add the ones first. Then bundle 10 ones into 1 ten and look at the total again.',
    add: (n) => `Add ${n} ones`, bundle: 'Bundle 10 ones', total: 'Total',
    note: 'The total stayed the same when you bundled the ones.', tens: 'Tens', ones: 'Ones',
    blocks: (a,b,n) => `${a} tens and ${b} ones make ${n}.`,
    prompt: {
      ones: (a,b) => `You have ${a} and add ${b} ones. After bundling 10 ones, how many loose ones are left?`,
      total: (a,b) => `Add ${b} ones to ${a} and bundle 10 ones. What is the total?`,
    },
    hint: {
      ones: 'Add the loose ones first. Move 10 of them into the new ten, then count the ones outside the bundle.',
      total: 'Count the tens after bundling. Then add the loose ones to find the total.',
    },
    explanation: (n, tens, ones, total) => `${n} ones become 1 ten and ${ones} loose ones. Now ${tens} tens and ${ones} ones make ${total}.`,
    answer: 'Your answer', correct: 'That’s right.', independent: 'Try each problem on your own. You’ll see the explanations in Review.',
    guidedReview: 'Guided practice', independentReview: 'Independent practice',
    accuracy: (first,total) => `${first} of ${total} correct on the first try.`,
    eventual: (total) => `You solved all ${total} guided problems by the end.`,
    response: (first,answer,expected) => `First answer: ${first}. Final answer: ${answer}. Correct answer: ${expected}.`,
  },
  bn: {
    ...LESSON_TEXT.bn,
    title: 'দশক বানাও', intro: 'যোগ করে 10টি একক হলে সেগুলো একসঙ্গে করে 1 দশক বানাতে পারো। এতে দল বদলায়, কিন্তু মোট মান একই থাকে।',
    stagesExample: ['27 দিয়ে শুরু করো', '5 একক যোগ করো', '10 একক একসঙ্গে করো'], choose: 'একটি যোগ বেছে নাও',
    workspace: 'আগে এককগুলো যোগ করো। তারপর 10 একক দিয়ে 1 দশক বানাও আর মোট মান আবার দেখো।',
    add: (n) => `${n} একক যোগ করো`, bundle: '10 একক একসঙ্গে করো', total: 'মোট',
    note: 'এককগুলো একসঙ্গে করলেও মোট মান একই আছে।', tens: 'দশক', ones: 'একক',
    blocks: (a,b,n) => `${a} দশক আর ${b} একক মিলে ${n}।`,
    prompt: {
      ones: (a,b) => `${a}-এর সঙ্গে ${b} একক যোগ করো। 10 একক দিয়ে দশক বানালে কয়টি খোলা একক থাকবে?`,
      total: (a,b) => `${a}-এর সঙ্গে ${b} একক যোগ করো আর 10 একক দিয়ে দশক বানাও। মোট কত?`,
    },
    hint: {
      ones: 'আগে খোলা এককগুলো যোগ করো। 10টি দিয়ে নতুন দশক বানাও, তারপর বাকি একক গোনো।',
      total: 'দশক বানানোর পর মোট দশক গোনো। তারপর খোলা একক যোগ করো।',
    },
    explanation: (n, tens, ones, total) => `${n} একক থেকে 1 দশক আর ${ones} খোলা একক হয়। এখন ${tens} দশক আর ${ones} একক মিলে ${total}।`,
    answer: 'তোমার উত্তর', correct: 'ঠিক বলেছ।', independent: 'প্রতিটি অঙ্ক নিজে চেষ্টা করো। শেষে ব্যাখ্যাগুলো দেখতে পাবে।',
    guidedReview: 'সহায়তা নিয়ে অনুশীলন', independentReview: 'নিজে অনুশীলন',
    accuracy: (first,total) => `প্রথম চেষ্টায় ${total}টির মধ্যে ${first}টি সঠিক।`,
    eventual: (total) => `শেষে সহায়তা নিয়ে সব ${total}টি অঙ্কই ঠিক করেছ।`,
    response: (first,answer,expected) => `প্রথম উত্তর: ${first}। শেষ উত্তর: ${answer}। সঠিক উত্তর: ${expected}।`,
  },
}
