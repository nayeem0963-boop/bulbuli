// Small, data-free summaries of each course for the home page (src/arcade/QuizTile.jsx), so the
// home bundle doesn't load every question and lesson. courses.test.js checks these numbers
// against the real course data.
export const COURSE_CATALOG = [
  {
    id: 'html',
    href: '/quiz/?course=html',
    // The home-page card's name. The course is now Pro Coder; its id, route (/quiz/?course=html)
    // and the course content itself keep their HTML names.
    title: { en: 'Pro Coder', bn: 'Pro Coder' },
    questionCount: 70,
    levelCount: 10,
    skill: { en: 'Web Dev & HTML', bn: 'ওয়েব ডেভ ও HTML' },
    short: { en: 'HTML', bn: 'HTML' }, // the name on the course's button in the mode picker
    learn: { en: 'Structure, text, links, forms, semantic HTML and accessibility', bn: 'কাঠামো, লেখা, লিংক, ফর্ম, সেমান্টিক HTML ও অ্যাক্সেসিবিলিটি' },
    ages: '12+',
    zone: 'build-create', // home-page section (see src/games/categories.js)
  },
  {
    id: 'css',
    href: '/quiz/?course=css',
    title: { en: 'Pro Coder: CSS', bn: 'Pro Coder: CSS' },
    questionCount: 36,
    levelCount: 6,
    skill: { en: 'Web Design & CSS', bn: 'ওয়েব ডিজাইন ও CSS' },
    short: { en: 'CSS', bn: 'CSS' },
    learn: { en: 'Selectors, colour and text, the box model, flexbox and pages that fit any screen', bn: 'সিলেক্টর, রং ও লেখা, বক্স মডেল, ফ্লেক্সবক্স আর সব স্ক্রিনে মানানসই পেজ' },
    ages: '12+',
    zone: 'build-create',
  },
  {
    id: 'javascript',
    href: '/quiz/?course=javascript',
    title: { en: 'Pro Coder: JavaScript', bn: 'Pro Coder: JavaScript' },
    questionCount: 36,
    levelCount: 6,
    skill: { en: 'Programming & JavaScript', bn: 'প্রোগ্রামিং ও JavaScript' },
    short: { en: 'JavaScript', bn: 'JavaScript' },
    learn: { en: 'Variables, decisions, loops, functions, arrays and reacting to clicks', bn: 'ভ্যারিয়েবল, সিদ্ধান্ত, লুপ, ফাংশন, অ্যারে আর ক্লিকে সাড়া দেওয়া' },
    ages: '12+',
    zone: 'build-create',
  },
  {
    id: 'python',
    href: '/quiz/?course=python',
    title: { en: 'Pro Coder: Python', bn: 'Pro Coder: Python' },
    questionCount: 36,
    levelCount: 6,
    skill: { en: 'Programming & Python', bn: 'প্রোগ্রামিং ও Python' },
    short: { en: 'Python', bn: 'Python' },
    learn: { en: 'print and input, numbers and text, loops, lists, dictionaries, functions and handling errors', bn: 'print ও input, সংখ্যা ও লেখা, লুপ, লিস্ট, ডিকশনারি, ফাংশন আর ভুল সামলানো' },
    ages: '12+',
    zone: 'build-create',
  },
  {
    id: 'git',
    href: '/quiz/?course=git',
    title: { en: 'Pro Coder: Git & GitHub', bn: 'Pro Coder: Git ও GitHub' },
    questionCount: 36,
    levelCount: 6,
    skill: { en: 'Teamwork & Git', bn: 'দলগত কাজ ও Git' },
    short: { en: 'Git & GitHub', bn: 'Git ও GitHub' },
    learn: { en: 'Commits, branches, merging, pull requests and good habits for working with others', bn: 'কমিট, ব্রাঞ্চ, মার্জ, পুল রিকোয়েস্ট আর অন্যদের সঙ্গে কাজের ভালো অভ্যাস' },
    ages: '12+',
    zone: 'build-create',
  },
  {
    id: 'web',
    href: '/quiz/?course=web',
    title: { en: 'Pro Coder: Web Basics', bn: 'Pro Coder: ওয়েবের মূল কথা' },
    questionCount: 36,
    levelCount: 6,
    skill: { en: 'How the Web Works', bn: 'ওয়েব কীভাবে কাজ করে' },
    short: { en: 'Web Basics', bn: 'ওয়েবের মূল কথা' },
    learn: { en: 'Browsers and servers, URLs and DNS, requests, staying safe and how websites are built', bn: 'ব্রাউজার ও সার্ভার, URL ও DNS, রিকোয়েস্ট, নিরাপদ থাকা আর ওয়েবসাইট কীভাবে বানানো হয়' },
    ages: '12+',
    zone: 'build-create',
  },
]
