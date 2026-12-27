// Website ka sara text yahan hai. Kuch badalna ho to sirf yeh file edit karein.

export const links = {
  email: 'aisha.munir.web@gmail.com',
  location: 'Vehari, Punjab, Pakistan',
  x: 'https://x.com/ayesha_munir_',
  form: 'https://formspree.io/f/mdaedbow',
  github: 'https://github.com/Aishamunirweb-art',
  linkedin: 'https://www.linkedin.com/in/ayesha-muneer-405b97396/',
  research: 'https://github.com/Aishamunirweb-art/Academic-Portfolio',
  cv: '/Ayesha_Muneer_CV.pdf',
}

export const hero = {
  firstName: 'Ayesha',
  lastName: 'Muneer',
  headline: 'Full-stack developer building real-time web apps',
  intro: 'Final-year Computer Science student at COMSATS. I have also built a compiler and tested how well AI models handle Roman Urdu.',
}

// Hero ke neeche teen sachay saboot. Gold Smith website abhi deliver nahi hui, is liye "live client website" na likhein.
export const proof = [
  { text: 'Final-year project deployed online', href: 'https://p01--bidstream-auction--g8myscd7scsd.code.run/' },
  { text: 'Client storefront and admin panel built', href: '#goldsmith' },
  { text: 'Web development internship at WebTech', href: '#experience' },
]

// Research section: ek Urdu lafz, kai Roman Urdu spellings
export const words = [
  { urdu: 'اچھا', english: 'good', spellings: ['acha', 'achha', 'accha'] },
  { urdu: 'بہت', english: 'very', spellings: ['bohat', 'bahut', 'bohot'] },
  { urdu: 'نہیں', english: 'no', spellings: ['nahi', 'nahin', 'nhi'] },
  { urdu: 'شکریہ', english: 'thanks', spellings: ['shukriya', 'shukria'] },
]

export const research = {
  title: 'Roman Urdu Sentiment Analysis: How Well Do LLMs Handle a Low-Resource Language?',
  line: 'On newly written comments, no significant difference was found between the two AI models.', // Skills panel mein
  // Charts se pehle teen lines
  summary: [
    ['Question', 'Do AI models handle Roman Urdu as well on new comments as they do on a public benchmark?'],
    ['Method', 'I compared Gemini 3.5 Flash-Lite with a fine-tuned XLM-RoBERTa on 400 benchmark reviews and on 165 new comments that I collected and labelled.'],
    ['Finding', 'Gemini won clearly on the benchmark. On the new comments, no significant difference was found, but that test set is small.'],
  ],
  chartTitle: 'No significant difference on the new comments',
  // Accuracy in percent
  chart: {
    gemini: { benchmark: 90.8, fresh: 80.0 },
    xlmr: { benchmark: 83.0, fresh: 81.2 },
  },
  chartNote:
    'Vertical scale is zoomed in, not from zero. Gemini 3.5 Flash-Lite was shown a few examples (few-shot). XLM-RoBERTa was trained on labelled examples (fine-tuned). On the new comments, 15 unclear Gemini answers count as wrong.',
  points: [
    {
      heading: 'On the public benchmark, the large language model (LLM) won clearly',
      text: 'RUSAD has 10,973 reviews after cleaning. On a test sample of 400, the difference is unlikely to be chance alone (McNemar test, p = 0.0001).',
    },
    {
      heading: 'Then I tested on newly written comments',
      text: 'I collected and labelled 165 YouTube comments from November and December 2026. No significant difference was found (p = 0.86).',
    },
    {
      heading: 'What this does and does not show',
      text: 'It is consistent with benchmark contamination, where a model has already seen the public test data. Domain shift is an alternative explanation: the new comments may simply be a different kind of text. The new test set is also small.',
    },
  ],
}

// Naya screenshot: file public/projects/ mein rakhein, phir yahan [file ka naam, caption] likhein
export const projects = {
  bidstream: {
    category: 'Web',
    name: 'BidStream',
    headline: 'Every bidder sees new bids in real time',
    short: 'An auction platform with buyer, seller and admin roles. I worked on interface design, frontend architecture and backend APIs.',
    kind: 'Final year group project, started during my internship at WebTech',
    // Card par: masla, mera kaam, nateeja
    card: {
      problem: 'In a live auction, every bidder needs to see a new bid the moment it is placed.',
      role: 'In a team of two, I designed the frontend, worked on the backend APIs and built the authentication features, including Google login and password reset by email.',
      result: 'Deployed and running online, with real-time bidding and separate buyer, seller and admin roles.',
    },
    text: 'An auction platform where every bidder sees new bids in real time, with buyer, seller and admin roles. I worked on interface design, frontend architecture and backend APIs.',
    role:
      'In a team of two, I designed the frontend, worked on the backend APIs, and built authentication features, including forgot password, email sending through SMTP and Google login. About half of the project was built during my internship at WebTech, and we then restarted it as our final year project.',
    tech: 'React, Node.js, Express, MongoDB, Socket.IO',
    live: 'https://p01--bidstream-auction--g8myscd7scsd.code.run/',
    link: 'https://github.com/Aishamunirweb-art/BidStream',
    shots: [
      ['bidstream-sold', 'Recently sold lots'],
      ['bidstream-home', 'Home page'],
      ['bidstream-categories', 'Browse by category'],
      ['bidstream-login', 'Sign in with email or Google'],
    ],
  },
  schedlang: {
    category: 'Compiler',
    name: 'SchedLang',
    headline: 'A language for writing university timetables',
    short: 'A four-phase compiler finds room, teacher and section clashes. All 28 automated tests pass.',
    kind: 'Compiler and language',
    card: {
      problem: 'A university timetable can put two classes in one room, or one teacher in two places, at the same time.',
      role: 'I designed the language and built the four-phase compiler and its Windows app in C#.',
      result: 'It finds room, teacher and section clashes. All 28 automated tests pass, and a browser version runs on this page.',
    },
    text: 'A language for writing university timetables, with a four-phase compiler that finds room, teacher and section clashes. All 28 automated tests pass.',
    tech: 'C#, .NET, Windows Forms',
    link: 'https://github.com/Aishamunirweb-art/Academic-Portfolio/tree/main/projects/SchedLang',
    shots: [
      ['schedlang-compiler', 'A timetable compiled with no errors'],
      ['schedlang-errors', 'Clashes and mistakes found by the compiler'],
      ['schedlang-tests', 'All 28 automated tests passing'],
    ],
  },
  goldsmith: {
    category: 'Web',
    name: 'Al Makkah Madina Gold Smith',
    headline: 'A website for a jewellery shop in Khairpur Tamewali',
    short: 'I redesigned the React storefront and built an admin panel for managing products, gold rates and inquiries.',
    kind: 'Freelance client project',
    card: {
      problem: 'The shop sold gold only locally, from its premises in a rural area. The owner wanted to grow by going online.',
      role: 'I did all the work myself: I redesigned the storefront and built the admin panel for products, gold rates and inquiries.',
      result: 'The storefront demo is online. The owner tried the admin panel and found it suitable. The full website is not delivered yet.',
    },
    text: 'A website for a jewellery shop in Khairpur Tamewali. I redesigned the React storefront and built an admin panel for managing products, gold rates and inquiries.',
    // Popup mein dikhte hain. Baqi projects ke facts milne par wahan bhi yahi do lines likhein.
    problem:
      'The shop sold gold only locally, from its premises in Khairpur Tamewali, a rural area. The owner wanted to grow the business by taking it online.',
    role:
      'I did all the work myself, including redesigning the storefront and building the admin panel. I showed the panel to the owner, who tried it and found it suitable; it will come into real use once the full website is delivered.',
    tech: 'React, TypeScript, Express, PostgreSQL',
    live: 'https://al-makkah-madina-gold-smith.netlify.app/',
    liveLabel: 'View storefront demo',
    shots: [
      ['gold-home', 'Home page'],
      ['gold-featured', 'Featured pieces'],
      ['gold-savings', 'Gold savings calculator'],
      ['gold-admin', 'Admin panel: overview'],
      ['gold-admin-products', 'Admin panel: products'],
      ['gold-admin-rates', 'Admin panel: gold rates'],
    ],
  },
}

export const moreProjects = [
  {
    id: 'student-portal',
    category: 'Web',
    name: 'Student Portal',
    kind: 'Web',
    text: 'A university portal with course registration, a profile page, an academic calendar and light and dark themes.',
    tech: 'JavaScript, Bootstrap, Chart.js, LocalStorage',
    shots: [
      ['portal-home', 'Home page'],
      ['portal-registration', 'Registration form and course cart'],
      ['portal-courses', 'Courses in the dark theme'],
      ['portal-calendar', 'Academic calendar'],
    ],
  },
  {
    id: 'laravel-crud',
    category: 'Web',
    name: 'Laravel CRUD System',
    kind: 'Full stack',
    text: 'Manages products, categories and tags, with database relationships between them.',
    tech: 'Laravel 12, PHP, MySQL, Bootstrap',
    shots: [
      ['laravel-home', 'Home page'],
      ['laravel-products', 'Products'],
      ['laravel-categories', 'Categories'],
      ['laravel-tags', 'Tags'],
    ],
  },
  {
    id: 'weather-pro',
    category: 'Mobile',
    name: 'Weather Pro',
    kind: 'Mobile app',
    phone: true,
    text: 'Current weather with hourly and 6-day forecasts, based on location.',
    tech: 'Flutter, Dart, REST API, Firebase',
    shots: [
      ['weather-vehari', 'Forecast for Vehari'],
      ['weather-details', 'Weather details'],
      ['weather-multan', 'Forecast for Multan'],
    ],
  },
  {
    id: 'form-builder',
    category: 'Mobile',
    name: 'Form Builder',
    kind: 'Mobile app',
    phone: true,
    text: 'Collects form entries, stores them on the phone and shows analytics.',
    tech: 'Flutter, Dart, SQLite',
    shots: [
      ['forms-new', 'New entry form'],
      ['forms-analytics', 'Analytics dashboard'],
      ['forms-insights', 'Insights'],
    ],
  },
]

// Projects section ki tarteeb: pehle teen bare card, phir baqi
export const allProjects = [
  ...['bidstream', 'goldsmith', 'schedlang'].map((id) => ({ id, main: true, ...projects[id] })),
  ...moreProjects,
]

export const education = {
  degree: 'BS Computer Science',
  place: 'COMSATS University Islamabad, Vehari Campus',
  details: '2023 – 2027 (expected). CGPA 3.13 / 4.00',
}

export const experience = [
  {
    role: 'Web Development Intern, WebTech',
    text: 'Jun – Aug 2026. Worked on the design, frontend and APIs of BidStream.',
  },
  {
    role: 'Freelance Web Developer, Al Makkah Madina Gold Smith',
    text: '2026. Redesigned the React storefront and built an admin panel with Express and PostgreSQL.',
  },
]

export const skills = [
  { group: 'Programming', icon: 'code', items: 'Python, C#, JavaScript, TypeScript, PHP, SQL' },
  { group: 'Machine learning', icon: 'brain', items: 'pandas, scikit-learn, Hugging Face Transformers' },
  { group: 'Web and databases', icon: 'globe', items: 'React, Node.js, Express, Laravel, PostgreSQL, MongoDB, Socket.IO' },
  { group: 'Mobile', icon: 'phone', items: 'Flutter, Dart' },
]

// Kaunsi skill kis project mein waqai istemal hui. Yahan na likhein to panel khud "no linked project" likh deta hai.
export const skillUse = {
  Python: ['research'],
  'C#': ['schedlang'],
  JavaScript: ['bidstream', 'student-portal'],
  TypeScript: ['goldsmith'],
  PHP: ['laravel-crud'],
  SQL: ['goldsmith'],
  pandas: ['research'],
  'scikit-learn': ['research'],
  'Hugging Face Transformers': ['research'],
  React: ['bidstream', 'goldsmith'],
  'Node.js': ['bidstream', 'goldsmith'],
  Express: ['bidstream', 'goldsmith'],
  Laravel: ['laravel-crud'],
  PostgreSQL: ['goldsmith'],
  MongoDB: ['bidstream'],
  'Socket.IO': ['bidstream'],
  Flutter: ['weather-pro', 'form-builder'],
  Dart: ['weather-pro', 'form-builder'],
}

export const contactHeading = 'Have a project or a role in mind?'
export const contactStatus = 'Open to internships and freelance work'
export const canHelpWith = [
  { group: 'Web', icon: 'globe', items: ['Web apps', 'Admin panels', 'Website redesign', 'Responsive UI from Figma'] },
  { group: 'Backend', icon: 'code', items: ['REST APIs', 'Login and password reset', 'Database design', 'Real-time features'] },
  { group: 'Also', icon: 'brain', items: ['Text classification (NLP)', 'Simple Flutter apps'] },
]
