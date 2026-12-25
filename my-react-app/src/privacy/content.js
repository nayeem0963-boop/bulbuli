// DRAFT wording for /privacy, /terms and /parents. Not legal advice and not reviewed by a lawyer.
// Say only what the source code does. [[...]] marks what the owner still has to provide.
// Change this together with the code whenever data handling changes.

const en = {
  draft: 'DRAFT. Not final, not reviewed by a lawyer, and not yet a binding policy or agreement.',
  owner: 'Owner to provide',
  back: '‹ Back to Bulbuli',
  switch: 'বাংলা',
  operator: ['Who runs Bulbuli and how to reach us', [
    'Operator: [[legal name and address]]',
    'Contact for privacy and deletion requests: [[email or other contact]]',
    'Countries the service is offered in: [[countries]]',
    'Minimum age to have an account: [[minimum age, and how a parent gives permission]]',
  ]],
  deletion: (enabled) => ['Deleting an account and data', [
    enabled
      ? 'Signed in: open your progress page (My Progress), choose "Delete my account" and type DELETE.'
      : 'There is no delete button in this version. A parent or the account holder can ask: [[contact]].',
    'Account deletion is meant to remove the account, profile, XP, favorites, leaderboard scores and certificates. Game activity records and "How was it?" answers already stored may remain without the account link.',
    'Messages sent through the feedback form are not linked to an account and have to be found by hand.',
    'Downloaded or shared certificates are copies that cannot be recalled.',
    'Without an account, progress is only in your browser: clear this site’s data in the browser settings. Records already sent without an account cannot be matched to you.',
    'How a request is verified and how long it takes: [[process and time limit]]',
  ]],
  pages: {
    privacy: (enabled) => ({
      title: 'Privacy notice',
      sections: [
        ['Short version for children', ['You can play without an account.', 'Ask a grown-up before you sign in or send a message.', 'Do not type your full name, school, address or phone number.']],
        en.operator,
        ['Playing without an account', [
          'Saved in your browser: progress, XP, stars, badges, favorites, settings, names you type into games, and the code, drawings, beats and builds you make.',
          'Sent to our database: which games are started, finished or left, how long they lasted, scores and similar game details, favorite actions, and "How was it?" answers. No account id is attached.',
          'The game activity records are not sent if your browser asks not to be tracked (Global Privacy Control or Do Not Track). A "How was it?" answer you choose to send is still stored.',
          'Feedback form: the name you type (optional), a rating, a category and your message.',
          'To limit spam, a scrambled form of your network address is counted with feedback, game reactions and game activity records and deleted soon afterwards.',
        ]],
        ['If you sign in', [
          'Email address and password, or Google sign-in details, which can include your name and picture.',
          'A profile: username, picture address, avatar choice, XP, level, badges, game statistics and when you last played.',
          'XP records, typing-round details (length, correct characters, mistakes), favorite games and "How was it?" answers linked to your account.',
          'Game activity records are sent without your account id.',
          'Your first username may come from your Google name or the first part of your email address. You can change it on your progress page.',
        ]],
        ['What other people can see', [
          'Neon Velocity leaderboards: nothing is posted unless you turn posting on. A posted score, name, run details, replay and an internal account id can then be read by anyone. Use a made-up nickname.',
          'Certificates are created automatically when a signed-in player qualifies. Each link is public unless you turn it off, and by default shows the first word of the name, the badge, XP, date and code.',
        ]],
        ['Other companies', [
          'Supabase: sign-in and database.',
          'Google Fonts: your IP address and browser details when lettering loads.',
          'Google, if you use it to sign in or your profile picture comes from Google.',
          'Google speech audio: the Bangla Math Hero voice may send the sentence to be spoken to Google.',
          'Our website host: technical request details. [[hosting company]]',
          'A picture address typed into the HTML game is requested from that website.',
          'We do not use Google Analytics or advertising trackers.',
          'Where data is stored and how international transfers are protected: [[storage locations and safeguards]]',
        ]],
        ['How long data is kept', [
          'Account data: [[retention period]]',
          'Game activity records: [[retention period; no automatic deletion is switched on in the code]]',
          'Feedback messages and ratings: [[retention period]]',
          'Data in your browser stays until you clear it. Signing out does not remove it.',
        ]],
        en.deletion(enabled),
        ['Age and permission', ['Bulbuli does not check age and does not collect verified parental consent. The sum shown before some sign-in buttons is not age verification and not consent.', 'Your legal rights and who to complain to: [[rights and authority for each country]]']],
      ],
    }),
    terms: () => ({
      title: 'Terms of use',
      sections: [
        ['Using Bulbuli', ['Anyone can play without an account. To have an account you must be at least [[minimum age]] or have a parent’s or guardian’s permission: [[method]].', 'Parents and guardians supervise a child’s use and account.']],
        ['Names, messages and creations', ['Do not use real full names or personal details. Do not submit anything rude, harmful or unlawful.', 'Content may be removed and certificates revoked: [[moderation rules]]']],
        ['XP, badges and certificates', ['XP, badges and leaderboards are for fun and have no money value. They may be corrected or reset, including for cheating.', 'Certificates recognise activity in Bulbuli only. They are not academic or professional qualifications.']],
        ['Payments and availability', ['Payments or advertising: [[whether anything is sold or advertised; revise these drafts first]]', 'The service may change or stop. Progress saved only on a device can be lost.']],
        ['Legal matters', ['Ownership of site content and of your creations: [[ownership wording]]', 'Liability, disputes and governing law: [[lawyer-drafted wording]]']],
        en.operator,
      ],
    }),
    parents: (enabled) => ({
      title: 'For parents and guardians',
      sections: [
        ['What to know', [
          'Children can play without an account. An account is only needed to keep XP on other devices and to get certificates.',
          'The sum shown before some sign-in buttons only slows a young child down. It is not parental consent, and sign-in can be reached without it.',
          'Before an account is used, check the username, and check certificate links on the progress page.',
        ]],
        en.operator,
        en.deletion(enabled),
      ],
    }),
  },
}

const bn = {
  draft: 'খসড়া। এটি চূড়ান্ত নয়, কোনো আইনজীবী এটি পর্যালোচনা করেননি, এবং এটি এখনো বাধ্যতামূলক কোনো নীতি বা চুক্তি নয়।',
  owner: 'মালিককে জানাতে হবে',
  back: '‹ বুলবুলিতে ফিরে যাও',
  switch: 'English',
  operator: ['বুলবুলি কে চালায় এবং কীভাবে যোগাযোগ করবেন', [
    'পরিচালক: [[আইনি নাম ও ঠিকানা]]',
    'গোপনীয়তা ও ডেটা মোছার অনুরোধের যোগাযোগ: [[ইমেইল বা অন্য যোগাযোগ]]',
    'যেসব দেশে সেবা দেওয়া হয়: [[দেশের তালিকা]]',
    'অ্যাকাউন্ট রাখার সর্বনিম্ন বয়স: [[সর্বনিম্ন বয়স, এবং অভিভাবক কীভাবে অনুমতি দেবেন]]',
  ]],
  deletion: (enabled) => ['অ্যাকাউন্ট ও ডেটা মুছে ফেলা', [
    enabled
      ? 'সাইন ইন করা থাকলে: অগ্রগতির পাতা (My Progress) খুলে "Delete my account" বেছে নিন এবং DELETE লিখুন।'
      : 'এই সংস্করণে মুছে ফেলার কোনো বোতাম নেই। অভিভাবক বা অ্যাকাউন্টধারী অনুরোধ করতে পারেন: [[যোগাযোগ]]।',
    'অ্যাকাউন্ট মুছলে অ্যাকাউন্ট, প্রোফাইল, XP, প্রিয় গেম, লিডারবোর্ডের স্কোর ও সার্টিফিকেট মুছে যাওয়ার কথা। আগে জমা হওয়া গেমের ঘটনা এবং "কেমন লাগল?" উত্তর অ্যাকাউন্টের সংযোগ ছাড়া থেকে যেতে পারে।',
    'ফিডব্যাক ফর্মে পাঠানো বার্তা কোনো অ্যাকাউন্টের সঙ্গে যুক্ত নয়, তাই সেগুলো হাতে খুঁজে বের করতে হয়।',
    'ডাউনলোড বা শেয়ার করা সার্টিফিকেটের কপি ফিরিয়ে নেওয়া যায় না।',
    'অ্যাকাউন্ট ছাড়া খেললে অগ্রগতি শুধু ব্রাউজারে থাকে: ব্রাউজারের সেটিংস থেকে এই সাইটের ডেটা মুছে ফেলুন। অ্যাকাউন্ট ছাড়া আগে পাঠানো তথ্য কার, তা আর মেলানো যায় না।',
    'অনুরোধ কীভাবে যাচাই করা হবে এবং কত দিন লাগবে: [[প্রক্রিয়া ও সময়সীমা]]',
  ]],
  pages: {
    privacy: (enabled) => ({
      title: 'গোপনীয়তা বিজ্ঞপ্তি',
      sections: [
        ['ছোটদের জন্য সহজ কথা', ['অ্যাকাউন্ট ছাড়াই খেলতে পারো।', 'সাইন ইন করার বা বার্তা পাঠানোর আগে বড় কাউকে জিজ্ঞেস করো।', 'তোমার পুরো নাম, স্কুল, ঠিকানা বা ফোন নম্বর লিখো না।']],
        bn.operator,
        ['অ্যাকাউন্ট ছাড়া খেললে', [
          'তোমার ব্রাউজারে থাকে: অগ্রগতি, XP, তারা, ব্যাজ, প্রিয় গেম, সেটিংস, গেমে লেখা নাম, এবং তোমার বানানো কোড, ছবি, বিট ও বিল্ড।',
          'আমাদের ডেটাবেসে যায়: কোন গেম শুরু, শেষ বা বন্ধ হলো, কতক্ষণ চলল, স্কোর ও এ ধরনের গেমের তথ্য, প্রিয় হিসেবে বাছাই, এবং "কেমন লাগল?" উত্তর। কোনো অ্যাকাউন্ট আইডি যুক্ত থাকে না।',
          'ব্রাউজার অনুসরণ না করতে বললে (Global Privacy Control বা Do Not Track) গেমের কার্যকলাপের তথ্য পাঠানো হয় না। নিজে থেকে পাঠানো "কেমন লাগল?" উত্তর তবুও জমা থাকে।',
          'ফিডব্যাক ফর্ম: তোমার লেখা নাম (না দিলেও চলে), রেটিং, বিভাগ এবং বার্তা।',
          'স্প্যাম ঠেকাতে মতামত, গেমের প্রতিক্রিয়া ও খেলার কার্যকলাপের রেকর্ডের সঙ্গে তোমার নেটওয়ার্ক ঠিকানার একটি গোপন করা রূপ গোনা হয় এবং কিছু পরেই মুছে ফেলা হয়।',
        ]],
        ['সাইন ইন করলে', [
          'ইমেইল ঠিকানা ও পাসওয়ার্ড, অথবা গুগল সাইন-ইনের তথ্য, যাতে নাম ও ছবি থাকতে পারে।',
          'একটি প্রোফাইল: ইউজারনেম, ছবির ঠিকানা, অ্যাভাটার, XP, লেভেল, ব্যাজ, গেমের পরিসংখ্যান এবং শেষ কবে খেলা হয়েছে।',
          'XP-র হিসাব, টাইপিং রাউন্ডের তথ্য (সময়, সঠিক অক্ষর, ভুল), প্রিয় গেম এবং অ্যাকাউন্টের সঙ্গে যুক্ত "কেমন লাগল?" উত্তর।',
          'গেমের কার্যকলাপের তথ্য অ্যাকাউন্ট আইডি ছাড়া পাঠানো হয়।',
          'প্রথম ইউজারনেম গুগলের নাম বা ইমেইলের প্রথম অংশ থেকে আসতে পারে। অগ্রগতির পাতায় তা বদলানো যায়।',
        ]],
        ['অন্যরা যা দেখতে পারে', [
          'Neon Velocity লিডারবোর্ড: তুমি চালু না করলে কিছুই পোস্ট হয় না। পোস্ট করা স্কোর, নাম, খেলার বিবরণ, রিপ্লে এবং একটি অভ্যন্তরীণ অ্যাকাউন্ট আইডি যে কেউ পড়তে পারে। বানানো ডাকনাম ব্যবহার করো।',
          'সাইন ইন করা খেলোয়াড় যোগ্য হলে সার্টিফিকেট নিজে থেকেই তৈরি হয়। বন্ধ না করলে প্রতিটি লিংক সবার জন্য খোলা, এবং সাধারণভাবে নামের প্রথম শব্দ, ব্যাজ, XP, তারিখ ও কোড দেখায়।',
        ]],
        ['অন্যান্য প্রতিষ্ঠান', [
          'Supabase: সাইন-ইন ও ডেটাবেস।',
          'Google Fonts: অক্ষরের নকশা লোড হওয়ার সময় আপনার আইপি ঠিকানা ও ব্রাউজারের তথ্য।',
          'Google: যদি গুগল দিয়ে সাইন ইন করেন বা প্রোফাইল ছবি গুগল থেকে আসে।',
          'গুগলের কণ্ঠ: বাংলা Math Hero-র কথা শোনাতে বাক্যটি গুগলে পাঠানো হতে পারে।',
          'আমাদের ওয়েবসাইট হোস্ট: অনুরোধের প্রযুক্তিগত তথ্য। [[হোস্টিং প্রতিষ্ঠান]]',
          'HTML গেমে কোনো ছবির ঠিকানা লিখলে ছবিটি সেই ওয়েবসাইট থেকে আনা হয়।',
          'আমরা Google Analytics বা বিজ্ঞাপনের ট্র্যাকার ব্যবহার করি না।',
          'ডেটা কোথায় রাখা হয় এবং অন্য দেশে পাঠালে কীভাবে সুরক্ষিত থাকে: [[সংরক্ষণের স্থান ও সুরক্ষাব্যবস্থা]]',
        ]],
        ['তথ্য কত দিন রাখা হয়', [
          'অ্যাকাউন্টের তথ্য: [[সংরক্ষণের মেয়াদ]]',
          'গেমের কার্যকলাপের তথ্য: [[সংরক্ষণের মেয়াদ; কোডে স্বয়ংক্রিয় মোছা চালু করা নেই]]',
          'ফিডব্যাক বার্তা ও রেটিং: [[সংরক্ষণের মেয়াদ]]',
          'ব্রাউজারের তথ্য আপনি না মোছা পর্যন্ত থাকে। সাইন আউট করলে তা মোছে না।',
        ]],
        bn.deletion(enabled),
        ['বয়স ও অনুমতি', ['বুলবুলি বয়স যাচাই করে না এবং অভিভাবকের যাচাইকৃত সম্মতি নেয় না। কিছু সাইন-ইন বোতামের আগে যে অঙ্ক দেখানো হয়, তা বয়স যাচাই বা সম্মতি নয়।', 'আপনার আইনি অধিকার এবং কোথায় অভিযোগ করবেন: [[প্রতিটি দেশের অধিকার ও কর্তৃপক্ষ]]']],
      ],
    }),
    terms: () => ({
      title: 'ব্যবহারের শর্তাবলি',
      sections: [
        ['বুলবুলি ব্যবহার', ['অ্যাকাউন্ট ছাড়া যে কেউ খেলতে পারে। অ্যাকাউন্ট রাখতে বয়স কমপক্ষে [[সর্বনিম্ন বয়স]] হতে হবে, অথবা অভিভাবকের অনুমতি লাগবে: [[পদ্ধতি]]।', 'অভিভাবক শিশুর ব্যবহার ও অ্যাকাউন্টের দেখাশোনা করবেন।']],
        ['নাম, বার্তা ও সৃষ্টি', ['আসল পুরো নাম বা ব্যক্তিগত তথ্য ব্যবহার করবেন না। অশালীন, ক্ষতিকর বা বেআইনি কিছু জমা দেবেন না।', 'বিষয়বস্তু সরানো এবং সার্টিফিকেট বাতিল করা হতে পারে: [[তদারকির নিয়ম]]']],
        ['XP, ব্যাজ ও সার্টিফিকেট', ['XP, ব্যাজ ও লিডারবোর্ড শুধু আনন্দের জন্য; এগুলোর কোনো আর্থিক মূল্য নেই। প্রতারণা ধরা পড়লে বা অন্য কারণে এগুলো সংশোধন বা রিসেট করা হতে পারে।', 'সার্টিফিকেট শুধু বুলবুলিতে করা কাজের স্বীকৃতি। এটি কোনো শিক্ষাগত বা পেশাগত যোগ্যতা নয়।']],
        ['অর্থপ্রদান ও সেবার প্রাপ্যতা', ['অর্থপ্রদান বা বিজ্ঞাপন: [[কিছু বিক্রি বা বিজ্ঞাপন করা হয় কি না; করার আগে এই খসড়া সংশোধন করুন]]', 'সেবা বদলাতে বা বন্ধ হতে পারে। শুধু ডিভাইসে রাখা অগ্রগতি হারিয়ে যেতে পারে।']],
        ['আইনি বিষয়', ['সাইটের বিষয়বস্তু ও আপনার সৃষ্টির মালিকানা: [[মালিকানার ভাষ্য]]', 'দায়, বিরোধ ও প্রযোজ্য আইন: [[আইনজীবীর লেখা ভাষ্য]]']],
        bn.operator,
      ],
    }),
    parents: (enabled) => ({
      title: 'অভিভাবকদের জন্য',
      sections: [
        ['যা জানা দরকার', [
          'শিশুরা অ্যাকাউন্ট ছাড়াই খেলতে পারে। অন্য ডিভাইসে XP রাখতে এবং সার্টিফিকেট পেতে কেবল অ্যাকাউন্ট লাগে।',
          'কিছু সাইন-ইন বোতামের আগের অঙ্কটি কেবল ছোট শিশুকে একটু থামায়। এটি অভিভাবকের সম্মতি নয়, এবং এটি ছাড়াও সাইন ইন করা যায়।',
          'অ্যাকাউন্ট ব্যবহারের আগে ইউজারনেম দেখে নিন, এবং অগ্রগতির পাতায় সার্টিফিকেটের লিংকগুলো দেখুন।',
        ]],
        bn.operator,
        bn.deletion(enabled),
      ],
    }),
  },
}

export const LEGAL_CONTENT = { en, bn }
