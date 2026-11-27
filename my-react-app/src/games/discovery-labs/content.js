const words = (en, bn) => ({ en, bn })

export const MODES = {
  weather: {
    icon: '🌦️',
    title: words('Cloud & Rain Lab', 'মেঘ ও বৃষ্টি ল্যাব'),
    description: words('Make a tiny water cycle.', 'ছোট্ট পানিচক্র তৈরি করো।'),
    steps: [
      { question: words('Turn on the sun to warm the water.', 'পানি গরম করতে সূর্য চালু করো।'), fact: words('Sunlight warms water and helps it evaporate into invisible water vapour.', 'সূর্যের আলো পানি গরম করে। এতে পানি বাষ্প হয়ে বাতাসে মিশে যায়।') },
      { question: words('Now cool the moist air to make a cloud.', 'এবার আর্দ্র বাতাস ঠান্ডা করে মেঘ বানাও।'), fact: words('When moist air cools, water vapour can condense into tiny cloud droplets.', 'আর্দ্র বাতাস ঠান্ডা হলে জলীয় বাষ্প ছোট ছোট পানির ফোঁটায় পরিণত হয়ে মেঘ গড়তে পারে।') },
      { question: words('Add more cloud water so droplets can grow and fall.', 'মেঘে আরও পানি যোগ করো, যাতে ফোঁটাগুলো বড় হয়ে ঝরে পড়ে।'), fact: words('When cloud droplets join and grow large enough, they can fall as rain.', 'মেঘের ফোঁটাগুলো একসাথে বড় হলে বৃষ্টি হয়ে পড়তে পারে।') },
    ],
  },
  solar: {
    icon: '🪐',
    title: words('Solar System Hop', 'সৌরজগতে লাফ'),
    description: words('Visit planets and their neighbours.', 'গ্রহ আর তাদের সঙ্গীদের চেনো।'),
    steps: [
      { icon: '☀️', question: words('Which planet is closest to the Sun?', 'সূর্যের সবচেয়ে কাছের গ্রহ কোনটি?'), options: [{ id: 'mercury', icon: '🪨', label: words('Mercury', 'বুধ') }, { id: 'earth', icon: '🌍', label: words('Earth', 'পৃথিবী') }, { id: 'neptune', icon: '🔵', label: words('Neptune', 'নেপচুন') }], answer: 'mercury', fact: words('Mercury is the first planet from the Sun. Venus, not Mercury, is the hottest planet.', 'বুধ সূর্য থেকে প্রথম গ্রহ। বুধ নয়, শুক্র সবচেয়ে উষ্ণ গ্রহ।') },
      { icon: '💍', question: words('Which planet is famous for its bright rings?', 'কোন গ্রহ তার উজ্জ্বল বলয়ের জন্য বিখ্যাত?'), options: [{ id: 'mars', icon: '🔴', label: words('Mars', 'মঙ্গল') }, { id: 'saturn', icon: '🪐', label: words('Saturn', 'শনি') }, { id: 'earth', icon: '🌍', label: words('Earth', 'পৃথিবী') }], answer: 'saturn', fact: words('Saturn has wide rings made mostly of pieces of ice and rock.', 'শনির বড় বলয় মূলত বরফ ও পাথরের টুকরা দিয়ে তৈরি।') },
      { icon: '🌙', question: words('What circles around Earth?', 'পৃথিবীর চারদিকে কে ঘোরে?'), options: [{ id: 'moon', icon: '🌙', label: words('The Moon', 'চাঁদ') }, { id: 'sun', icon: '☀️', label: words('The Sun', 'সূর্য') }, { id: 'mars', icon: '🔴', label: words('Mars', 'মঙ্গল') }], answer: 'moon', fact: words('The Moon is Earth’s natural satellite. It travels around Earth.', 'চাঁদ পৃথিবীর প্রাকৃতিক উপগ্রহ। এটি পৃথিবীর চারদিকে ঘোরে।') },
      { icon: '❄️', question: words('Which distant planet is very cold?', 'দূরের কোন গ্রহটি খুব ঠান্ডা?'), options: [{ id: 'venus', icon: '🟠', label: words('Venus', 'শুক্র') }, { id: 'neptune', icon: '🔵', label: words('Neptune', 'নেপচুন') }, { id: 'mercury', icon: '🪨', label: words('Mercury', 'বুধ') }], answer: 'neptune', fact: words('Neptune is the eighth planet and is far from the Sun, so it is very cold.', 'নেপচুন অষ্টম গ্রহ। সূর্য থেকে অনেক দূরে বলে এটি খুব ঠান্ডা।') },
    ],
  },
  habitats: {
    icon: '🌿',
    title: words('Habitat Match', 'আবাস মেলাও'),
    description: words('Find a home for living things.', 'জীবদের জন্য উপযুক্ত বাড়ি খুঁজে দাও।'),
    steps: [
      { icon: '🦌', question: words('Where might a deer find trees and plants to eat?', 'হরিণ গাছপালা আর খাবার কোথায় পেতে পারে?'), answer: 'forest', fact: words('Forests provide many animals with food and shelter among trees.', 'বনের গাছপালার মাঝে অনেক প্রাণী খাবার ও আশ্রয় পায়।') },
      { icon: '🐢', question: words('Where does a sea turtle spend most of its life?', 'সামুদ্রিক কচ্ছপ জীবনের বেশির ভাগ সময় কোথায় কাটায়?'), answer: 'ocean', fact: words('Sea turtles live in the ocean, but females come onto beaches to lay eggs.', 'সামুদ্রিক কচ্ছপ সমুদ্রে থাকে, তবে স্ত্রী কচ্ছপ বালুতটে ডিম পাড়ে।') },
      { icon: '🐻‍❄️', question: words('Where does a polar bear hunt seals on sea ice?', 'মেরুভালুক সামুদ্রিক বরফে সিল শিকার করে কোথায়?'), answer: 'polar', fact: words('Polar bears depend on Arctic sea ice to hunt seals.', 'মেরুভালুক সিল শিকারের জন্য উত্তর মেরুর সামুদ্রিক বরফের ওপর নির্ভর করে।') },
      { icon: '🌵', question: words('Where can a cactus grow with very little rain?', 'খুব কম বৃষ্টিতে ক্যাকটাস কোথায় বেড়ে উঠতে পারে?'), answer: 'desert', fact: words('Many cacti store water, helping them survive in dry deserts.', 'অনেক ক্যাকটাস পানি জমিয়ে রাখে, যা শুষ্ক মরুভূমিতে টিকে থাকতে সাহায্য করে।') },
    ],
  },
}

export const HABITATS = [
  { id: 'forest', icon: '🌲', label: words('Forest', 'বন') },
  { id: 'ocean', icon: '🌊', label: words('Ocean', 'সমুদ্র') },
  { id: 'polar', icon: '❄️', label: words('Polar', 'মেরু অঞ্চল') },
  { id: 'desert', icon: '🏜️', label: words('Desert', 'মরুভূমি') },
]
