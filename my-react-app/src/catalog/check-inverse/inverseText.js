import { LESSON_TEXT } from '../lessons/lessonText.js'

export const INVERSE_TEXT = {
  en: {
    ...LESSON_TEXT.en,
    title: 'Check with the Inverse',
    intro: 'Start with 27 and add 5. To check 32, subtract the same 5. Getting back to 27 checks your answer.',
    workspace: 'Choose a story. Start with the blocks, find the result, then undo the change.',
    story: ({ start, change, operation }) => operation === '+'
      ? `You have ${start} blocks and get ${change} more. How many do you have now?`
      : `You have ${start} blocks and give away ${change}. How many do you have left?`,
    add: 'Add', subtract: 'Subtract', choose: 'Choose a story', join: 'Get more', take: 'Give some away',
    perform: 'Make the change', undo: 'Undo the change', reset: 'Reset the blocks',
    total: 'Blocks now', tens: 'Tens', ones: 'Ones',
    blocks: (tens, ones, total) => `${tens} tens and ${ones} ones make ${total}.`,
    operation: 'Which operation solves the story?', answer: 'How many blocks after the change?',
    checkWith: 'Which operation checks your answer?',
    hintOperation: 'Getting more means adding. Giving some away means subtracting.',
    hintTotal: 'Start with the blocks shown. Add or take away the amount in the story, then count what remains.',
    hintCheck: 'To go back to the starting number, undo the change with the other operation.',
    correct: 'That’s right.', independent: 'Solve each story and choose how to check it. Feedback appears in Review.',
    accuracy: (n, total) => `${n} of ${total} correct on the first try.`,
    response: (operation, total, check) => `First response: ${operation}, ${total}. Check: ${check}.`,
    explanation: 'The check gets back to the starting number.',
  },
  bn: {
    ...LESSON_TEXT.bn,
    title: 'বিপরীত ক্রিয়া দিয়ে যাচাই করো',
    intro: '27 দিয়ে শুরু করে 5 যোগ করো। 32 ঠিক কি না দেখতে একই 5 বিয়োগ করো। আবার 27 পেলে উত্তরটি ঠিক।',
    workspace: 'একটি গল্প বেছে নাও। ব্লকগুলো দিয়ে শুরু করো, ফল বের করো, তারপর পরিবর্তনটি উল্টে দাও।',
    story: ({ start, change, operation }) => operation === '+'
      ? `তোমার কাছে ${start}টি ব্লক আছে আর তুমি আরও ${change}টি পেলে। এখন কতটি ব্লক আছে?`
      : `তোমার কাছে ${start}টি ব্লক আছে আর তুমি ${change}টি দিয়ে দিলে। এখন কতটি ব্লক বাকি?`,
    add: 'যোগ', subtract: 'বিয়োগ', choose: 'একটি গল্প বেছে নাও', join: 'আরও পাও', take: 'কিছু দিয়ে দাও',
    perform: 'পরিবর্তন করো', undo: 'পরিবর্তন উল্টে দাও', reset: 'ব্লকগুলো আগের মতো করো',
    total: 'এখন মোট ব্লক', tens: 'দশক', ones: 'একক',
    blocks: (tens, ones, total) => `${tens} দশক আর ${ones} একক মিলে ${total}।`,
    operation: 'কোন ক্রিয়া দিয়ে গল্পের অঙ্কটি করবে?', answer: 'পরিবর্তনের পরে কতটি ব্লক আছে?',
    checkWith: 'কোন ক্রিয়া দিয়ে উত্তর যাচাই করবে?',
    hintOperation: 'আরও পেলে যোগ করো। কিছু দিয়ে দিলে বিয়োগ করো।',
    hintTotal: 'দেখানো ব্লকগুলো দিয়ে শুরু করো। গল্পে যতটি বলা হয়েছে, ততটি যোগ করো বা সরাও। তারপর যা আছে তা গোনো।',
    hintCheck: 'শুরুর সংখ্যায় ফিরতে অন্য ক্রিয়া দিয়ে পরিবর্তনটি উল্টে দাও।',
    correct: 'ঠিক বলেছ।', independent: 'প্রতিটি গল্পের অঙ্ক করো আর কীভাবে যাচাই করবে তা বেছে নাও। শেষে ব্যাখ্যা দেখতে পাবে।',
    accuracy: (n, total) => `প্রথম চেষ্টায় ${total}টির মধ্যে ${n}টি সঠিক।`,
    response: (operation, total, check) => `প্রথম উত্তর: ${operation}, ${total}। যাচাই: ${check}।`,
    explanation: 'যাচাই করলে আবার শুরুর সংখ্যাটি পাওয়া যায়।',
  },
}
