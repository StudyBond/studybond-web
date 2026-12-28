/* Everything the public JAMB pages (/jamb and /jamb/<subject>) say.

   Rules for this file:
   - Say only what is true and what StudyBond really does. No "#1", no
     "best", no ratings, no made-up results.
   - No question-bank counts or per-subject year lists (the user's call,
     2026-12-13: we show counts once the bank covers almost every year).
   - Anything that goes out of date lives in JAMB_CALENDAR with its "as of"
     date, so a stale fact is easy to find and fix.
   - Sample questions are real past UTME questions from our own bank, with
     our own explanations, shortened. Sentences only: no pictures, no maths
     typesetting. */

import { describePlan, type PremiumPlan } from "@/lib/premium/plans";

/* ── Facts that change every cycle ── */

export const JAMB_CALENDAR = {
  asOf: "December 2026",
  cycle: "2027 UTME",
  /** JAMB's 2027 timetable, released on 30 November 2026. */
  dates: [
    { label: "Registration PIN sales open", value: "Thursday, 3 December 2026" },
    { label: "UTME registration opens", value: "Monday, 7 December 2026" },
    { label: "Say you want the mock exam by", value: "Sunday, 20 December 2026" },
    { label: "Registration closes", value: "Mid-January 2027 (reports give 15 or 17 January)" },
    { label: "Optional mock exam", value: "Saturday, 20 February 2027" },
    { label: "UTME", value: "Monday, 15 March to Thursday, 25 March 2027" },
  ],
  datesNote:
    "Dates from JAMB's 2027 timetable as reported when it was released. Reports differ on the closing date, so check jamb.gov.ng before you plan around it.",
  /** Set at JAMB's policy meeting of 11 May 2026, for 2026/2027 admissions. */
  cutOffs: [
    { label: "Universities", value: "150" },
    { label: "Colleges of nursing sciences", value: "150" },
    { label: "Polytechnics and colleges of education", value: "100" },
  ],
  cutOffNote:
    "These are JAMB's national minimums for 2026/2027 admissions, set at its policy meeting on 11 May 2026. Many universities and courses ask for more, and most universities then run their own Post-UTME screening.",
} as const;

/* ── The exam itself ── */

export const JAMB_FORMAT = [
  { value: "4", label: "Subjects" },
  { value: "180", label: "Questions" },
  { value: "2 hrs", label: "One clock" },
  { value: "400", label: "Marked out of" },
] as const;

export type JambSample = {
  /** "UTME 1986" */
  source: string;
  instruction?: string;
  question: string;
  options: string[];
  /** Letter of the right option. */
  answer: string;
  /** Short, plain, from our own explanation. Paragraphs split on blank lines. */
  explanation: string;
};

export type JambSubject = {
  slug: string;
  /** The day this page's content last changed, for the sitemap. */
  updated: string;
  /** The subject's colour in the app (tabs, dots). */
  color: string;
  /** "Physics" */
  name: string;
  /** "Use of English" */
  fullName: string;
  questions: number;
  compulsory: boolean;
  /** One line for cards. */
  short: string;
  /** Opening paragraph of the subject page. */
  intro: string;
  /** Who usually writes it. Always followed by a note to check the brochure. */
  courses: string[];
  /** The syllabus, grouped the way JAMB's own syllabus groups it. */
  syllabus: { heading: string; topics: string[] }[];
  /** English only: how the 60 questions are shared out. */
  breakdown?: { part: string; questions: number }[];
  tips: string[];
  sample: JambSample;
  faq: { question: string; answer: string }[];
};

const BROCHURE_NOTE =
  "Your exact subject combination depends on the course and the school. Check JAMB's brochure (on the JAMB portal) for your course before you register.";

export const JAMB_BROCHURE_NOTE = BROCHURE_NOTE;

export const JAMB_SUBJECTS: JambSubject[] = [
  {
    slug: "english",
    updated: "2026-12-24",
    color: "#fb7185",
    name: "English",
    fullName: "Use of English",
    questions: 60,
    compulsory: true,
    short: "Compulsory for everyone. Comprehension, lexis and structure, and oral English.",
    intro:
      "Use of English is the one UTME subject every candidate writes, whatever the course. It is also the longest paper: 60 questions, where every other subject has 40. It tests how well you read, how well you know words and grammar, and how well you know the sounds of English.",
    courses: ["Every course. Use of English is compulsory for all UTME candidates."],
    syllabus: [
      {
        heading: "Comprehension and summary",
        topics: ["Comprehension passages", "Cloze passages (fill the gaps)", "The reading text (a novel JAMB prescribes for the year)"],
      },
      {
        heading: "Lexis and structure",
        topics: [
          "Synonyms and antonyms",
          "Sentence interpretation",
          "Word classes and their functions",
          "Tense, aspect, mood and concord",
          "Question tags, punctuation and spelling",
          "Ordinary, figurative and idiomatic usage",
        ],
      },
      {
        heading: "Oral forms",
        topics: ["Vowels", "Consonants", "Rhymes", "Word stress", "Emphatic stress"],
      },
    ],
    breakdown: [
      { part: "Comprehension passage", questions: 5 },
      { part: "Cloze passage", questions: 10 },
      { part: "Reading text (the prescribed novel)", questions: 10 },
      { part: "Sentence interpretation", questions: 5 },
      { part: "Antonyms", questions: 5 },
      { part: "Synonyms", questions: 5 },
      { part: "Grammar", questions: 10 },
      { part: "Oral forms (vowels, consonants, rhymes, word and emphatic stress)", questions: 10 },
    ],
    tips: [
      "Oral English is 10 questions you can learn: vowel and consonant sounds, rhymes and stress follow rules. Learn the symbols once and they stop being guesswork.",
      "Read the prescribed novel itself, not only a summary. Its 10 questions ask about events and characters in detail.",
      "Near-look-alike words are JAMB's favourite trap: credible and credulous, affect and effect, principal and principle. Learn them in pairs.",
      "In a cloze passage, read the whole passage before filling any gap. The right word often depends on a sentence that comes later.",
    ],
    sample: {
      source: "UTME 1979",
      instruction: "Choose the option nearest in meaning to the words in capitals.",
      question: "The story told by the suspect was DIFFICULT TO BELIEVE.",
      options: ["incredulous", "credible", "incredible", "credulous", "ridiculous"],
      answer: "C",
      explanation:
        "Something difficult to believe is incredible: in- (not) + credible (believable). So the suspect's story was incredible, option C.\n\nThe trap is a pair of look-alikes. Credible and incredible describe a story: believable and unbelievable. Credulous and incredulous describe a person: one who believes things too easily, and one who cannot believe something. Incredulous (A) describes the listener who cannot believe the story, not the story itself.",
    },
    faq: [
      {
        question: "How many questions are in JAMB Use of English?",
        answer:
          "60, the most of any UTME subject. The other three subjects have 40 each, and all four share one 2-hour clock. Use of English is marked out of 100 like every other subject.",
      },
      {
        question: "Is Use of English compulsory in JAMB?",
        answer: "Yes. Every UTME candidate writes Use of English, whatever course they are applying for.",
      },
      {
        question: "Does JAMB English include a novel?",
        answer:
          "Yes. JAMB prescribes a reading text (a novel) for each UTME cycle, and about 10 Use of English questions come from it. For the 2027 UTME the book is **Wounds to Wings** by Samuel Adekoya: read our [chapter-by-chapter guide to Wounds to Wings](/jamb/wounds-to-wings).",
      },
    ],
  },
  {
    slug: "mathematics",
    updated: "2026-12-13",
    color: "#38bdf8",
    name: "Mathematics",
    fullName: "Mathematics",
    questions: 40,
    compulsory: false,
    short: "Numbers, algebra, geometry and trigonometry, calculus and statistics.",
    intro:
      "Mathematics is required for science, engineering, technology and most business and social science courses. The UTME paper has 40 questions across five areas, from number bases and indices to calculus and probability. Most questions are short calculations, so speed and accuracy matter as much as knowing the method.",
    courses: [
      "Engineering and Technology",
      "Computer Science",
      "Medicine and other health sciences (often, with Biology, Chemistry and Physics)",
      "Economics, Accounting, Banking and Finance",
      "Architecture, Statistics, Physics and other sciences",
    ],
    syllabus: [
      { heading: "Number and numeration", topics: ["Number bases and modular arithmetic", "Fractions, decimals, approximations and percentages", "Indices, logarithms and surds", "Sets"] },
      { heading: "Algebra", topics: ["Polynomials", "Variation", "Inequalities", "Progressions", "Binary operations", "Matrices and determinants"] },
      { heading: "Geometry and trigonometry", topics: ["Euclidean geometry", "Mensuration", "Loci", "Coordinate geometry", "Trigonometry"] },
      { heading: "Calculus", topics: ["Differentiation", "Applications of differentiation", "Integration"] },
      { heading: "Statistics", topics: ["Representation of data", "Mean, median and mode", "Range, variance and standard deviation", "Permutation and combination", "Probability"] },
    ],
    tips: [
      "Learn the standard formulas until you don't have to think about them: simple interest, the nth term of a progression, the quadratic formula, areas and volumes.",
      "Many questions can be checked by putting each option back into the question. When you are stuck, test the options.",
      "Write every step, even for short questions. Most lost marks are slips, not methods you didn't know.",
      "Statistics and probability come up every year and are some of the quickest marks once you know them.",
    ],
    sample: {
      source: "UTME 1986",
      question:
        "Udoh deposited ₦150.00 in the bank. At the end of 5 years the simple interest on the principal was ₦55.00. At what rate per annum was the interest paid?",
      options: ["11%", "7⅓%", "5%", "3½%"],
      answer: "B",
      explanation:
        "Simple interest is I = PRT ÷ 100, so the rate is R = 100I ÷ (PT).\n\nHere I = ₦55, P = ₦150 and T = 5 years: R = (100 × 55) ÷ (150 × 5) = 5500 ÷ 750 = 22/3 = 7⅓%. That is option B.",
    },
    faq: [
      {
        question: "How many questions are in JAMB Mathematics?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Which topics come up most in JAMB Mathematics?",
        answer:
          "Every area of the syllabus is tested. Indices and logarithms, progressions, mensuration, coordinate geometry, statistics and probability are among the topics that appear most years.",
      },
      {
        question: "Do I need Mathematics in JAMB?",
        answer: `It depends on your course. Engineering, sciences and most business courses need it. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "physics",
    updated: "2026-12-13",
    color: "#a78bfa",
    name: "Physics",
    fullName: "Physics",
    questions: 40,
    compulsory: false,
    short: "Mechanics, heat, waves and light, electricity and magnetism, modern physics.",
    intro:
      "Physics is required for engineering, the physical sciences and many health courses. The UTME paper has 40 questions running from measurement and motion to electricity and modern physics. About half are calculations, and the rest test whether you really understand the ideas behind the formulas.",
    courses: [
      "Engineering and Technology",
      "Medicine and Surgery (with Biology and Chemistry)",
      "Computer Science",
      "Architecture",
      "Physics, Geology and other physical sciences",
    ],
    syllabus: [
      { heading: "Mechanics and matter", topics: ["Measurements, units, scalars and vectors", "Motion and gravitational field", "Equilibrium of forces, friction and simple machines", "Work, energy and power", "Elasticity, pressure and liquids at rest"] },
      { heading: "Heat", topics: ["Temperature and thermal expansion", "Gas laws", "Quantity of heat, change of state and vapours", "Kinetic theory and heat transfer"] },
      { heading: "Waves, sound and light", topics: ["Waves and sound", "Reflection and refraction of light", "Optical instruments", "Dispersion of light and the electromagnetic spectrum"] },
      { heading: "Electricity and magnetism", topics: ["Electrostatics and capacitors", "Electric cells and current electricity", "Electrical energy and power", "Magnets, magnetic fields and electromagnetic induction", "Simple a.c. circuits"] },
      { heading: "Modern physics", topics: ["Conduction through liquids and gases", "Elementary modern physics (Bohr's theory, radioactivity)", "Introductory electronics"] },
    ],
    tips: [
      "Learn each formula with what every letter stands for and its unit. Many wrong options come from a unit that wasn't converted.",
      "Lenses and mirrors, current electricity and motion come up again and again. Practise them until the steps are automatic.",
      "For theory questions, picture the experiment. Most of them describe something you could set up in a school lab.",
    ],
    sample: {
      source: "UTME 1986",
      question:
        "A heavy object is suspended from a string and lowered into water so that it is completely submerged. The object appears lighter because",
      options: [
        "the density of water is less than that of the object",
        "the pressure is low just below the water surface",
        "it experiences an upthrust",
        "the tension in the string neutralizes part of the weight",
      ],
      answer: "C",
      explanation:
        "Water pushes up on anything in it. That upward push is the upthrust, and it is why the object seems lighter: option C.\n\nIt comes from pressure. Pressure grows with depth, so the water pushes up on the bottom of the object harder than it pushes down on the top. Archimedes' principle gives its size: the upthrust equals the weight of water the object pushes aside.\n\nA explains why the object sinks, not why it feels lighter. D gets it backwards: the tension is the apparent weight, and it drops because of the upthrust.",
    },
    faq: [
      {
        question: "How many questions are in JAMB Physics?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Is JAMB Physics mostly calculations?",
        answer:
          "A large share are calculations, especially on motion, electricity, lenses and mirrors, and heat. The rest test the ideas: why something happens, or what an instrument does.",
      },
      {
        question: "Which courses need Physics in JAMB?",
        answer: `Engineering, Medicine and most physical sciences. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "chemistry",
    updated: "2026-12-13",
    color: "#34d399",
    name: "Chemistry",
    fullName: "Chemistry",
    questions: 40,
    compulsory: false,
    short: "Atomic structure, the mole, acids and salts, electrolysis, organic chemistry.",
    intro:
      "Chemistry is required for Medicine, Pharmacy, Engineering and most science courses. The UTME paper has 40 questions across physical, inorganic and organic chemistry. It mixes calculations (moles, gas laws, electrolysis) with questions on reactions, properties and the chemistry of everyday materials.",
    courses: [
      "Medicine and Surgery, Pharmacy, Nursing",
      "Engineering and Technology",
      "Biochemistry, Microbiology and Chemistry",
      "Agriculture and food science",
    ],
    syllabus: [
      { heading: "Physical chemistry", topics: ["Separation of mixtures", "Chemical combination and the mole", "Kinetic theory and gas laws", "Atomic structure and bonding", "Energy changes, rates of reaction and equilibrium"] },
      { heading: "Inorganic chemistry", topics: ["Air and water", "Solubility", "Acids, bases and salts", "Oxidation and reduction", "Electrolysis", "Non-metals, metals and their compounds"] },
      { heading: "Organic chemistry", topics: ["Hydrocarbons and naming (IUPAC)", "Alkanols, alkanoic acids and esters", "Polymers, fats and sugars"] },
      { heading: "Chemistry and society", topics: ["Environmental pollution", "Chemistry and industry"] },
    ],
    tips: [
      "Know the first 20 elements: symbols, electron arrangement and valency. A lot of questions are quick once you do.",
      "Mole calculations sit under many topics, from gas volumes to electrolysis. Get the method solid once.",
      "For organic chemistry, learn the naming rules and the reactions of each family, not single compounds.",
    ],
    sample: {
      source: "UTME 1988",
      question:
        "A metallic ion X²⁺ with an inert gas structure contains 18 electrons. How many protons are there in this ion?",
      options: ["20", "18", "16", "2"],
      answer: "A",
      explanation:
        "The 2+ tells you the atom lost 2 electrons to become this ion. So the neutral atom had 18 + 2 = 20 electrons, and a neutral atom has as many protons as electrons.\n\nBecoming an ion changes only the electrons, never the protons. The ion still has 20 protons: option A. (X is calcium, and Ca²⁺ has the same electron arrangement as argon.)",
    },
    faq: [
      {
        question: "How many questions are in JAMB Chemistry?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "What is the hardest part of JAMB Chemistry?",
        answer:
          "Students most often lose marks on mole calculations and organic naming. Both follow fixed rules, so they improve quickly with practice.",
      },
      {
        question: "Which courses need Chemistry in JAMB?",
        answer: `Medicine, Pharmacy, Nursing, Engineering and most sciences. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "biology",
    updated: "2026-12-13",
    color: "#4ade80",
    name: "Biology",
    fullName: "Biology",
    questions: 40,
    compulsory: false,
    short: "Variety of organisms, form and function, ecology, heredity and evolution.",
    intro:
      "Biology is required for Medicine, Nursing, Pharmacy, Agriculture and the life sciences. The UTME paper has 40 questions, from classifying living things to genetics and evolution. It has fewer calculations than the other sciences and more questions on structure, function and the reasons behind them.",
    courses: [
      "Medicine and Surgery, Nursing, Pharmacy",
      "Microbiology, Biochemistry and other life sciences",
      "Agriculture, Forestry and Veterinary Medicine",
    ],
    syllabus: [
      { heading: "Variety of organisms", topics: ["Living organisms", "Classification of organisms", "Adaptations of organisms"] },
      { heading: "Form and functions", topics: ["Internal structure of a flowering plant and a mammal", "Nutrition, transport and respiration", "Excretion, support and movement", "Reproduction and growth", "Co-ordination and control"] },
      { heading: "Ecology", topics: ["Factors affecting where organisms live", "Symbiotic interactions", "Natural habitats and Nigerian biomes", "Populations, soil and humans and the environment"] },
      { heading: "Heredity and variation", topics: ["Variation in populations", "Heredity (genetic crosses)", "Biotechnology"] },
      { heading: "Evolution", topics: ["Theories of evolution", "Evidence of evolution"] },
    ],
    tips: [
      "Learn the reason behind each structure. JAMB asks why a feature helps an organism as often as it asks what the feature is.",
      "Genetic crosses (ratios, blood groups, sex-linked traits) come up every year and follow a few fixed patterns.",
      "Learn the examples the syllabus names, such as euglena, lichens and Nigerian biomes. JAMB keeps returning to them.",
    ],
    sample: {
      source: "UTME 1987",
      question: "An organism found on a bare rock surface has features of algae and fungi. The organism is",
      options: ["an epiphyte", "a lichen", "a bryophyte", "a fern"],
      answer: "B",
      explanation:
        "It is a lichen: option B. A lichen is not one organism but two living as one. A fungus gives the structure and holds moisture, and an alga living inside it makes food by photosynthesis for both.\n\nThat partnership is why a lichen shows features of algae and fungi, and why it can live on bare rock where little else can.",
    },
    faq: [
      {
        question: "How many questions are in JAMB Biology?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Which topics come up most in JAMB Biology?",
        answer:
          "Every section is tested. Classification, nutrition, transport, reproduction, ecology and genetics are among the topics that appear most years.",
      },
      {
        question: "Which courses need Biology in JAMB?",
        answer: `Medicine, Nursing, Pharmacy, Agriculture and the life sciences. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "government",
    updated: "2026-12-13",
    color: "#818cf8",
    name: "Government",
    fullName: "Government",
    questions: 40,
    compulsory: false,
    short: "Elements of government, Nigeria's political development, foreign policy.",
    intro:
      "Government is a common choice for Law, Political Science and other arts and social science courses. The UTME paper has 40 questions on how government works in general, how Nigeria's constitutions and institutions developed, and Nigeria's place in Africa and the world.",
    courses: [
      "Law (often with Literature in English)",
      "Political Science, Public Administration, International Relations",
      "Mass Communication, Sociology and other social sciences",
    ],
    syllabus: [
      { heading: "Elements of government", topics: ["Basic concepts and forms of government", "Arms and structures of government", "Constitutions and democratic principles", "Citizenship and the electoral process", "Political parties, pressure groups and public opinion", "The civil service"] },
      { heading: "Political development in Nigeria", topics: ["Pre-colonial polities", "Colonial rule and decolonisation", "Constitutional development, 1922 to 1999", "Federalism, public corporations and local government", "The military in Nigerian politics"] },
      { heading: "Foreign policy and international organisations", topics: ["Nigeria's foreign policy", "Nigeria's relations with African countries", "Nigeria in international organisations (UN, AU, ECOWAS, OPEC, the Commonwealth)"] },
    ],
    tips: [
      "Make a timeline of Nigeria's constitutions (Clifford 1922 to the 1999 Constitution) with what each one introduced. Many questions are about who did what, and when.",
      "Learn the exact meaning of each form of government: plutocracy, oligarchy, aristocracy, gerontocracy and the rest.",
      "Know the founding facts of the organisations Nigeria belongs to: when they began, where they are based and what they do.",
    ],
    sample: {
      source: "UTME 2021",
      question: "Government by the wealthy is known as",
      options: ["Democracy", "Plutocracy", "Oligarchy", "Aristocracy"],
      answer: "B",
      explanation:
        "Government by the wealthy is a plutocracy: option B. The word comes from Greek: ploutos means wealth, and kratos means rule.\n\nThe others are rule by the people (democracy), rule by a small group (oligarchy) and rule by a noble or privileged class (aristocracy).",
    },
    faq: [
      {
        question: "How many questions are in JAMB Government?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "What does JAMB Government test most?",
        answer:
          "Nigeria's constitutional and political history is a large part of every paper, alongside the general ideas of government and Nigeria's foreign relations.",
      },
      {
        question: "Which courses take Government in JAMB?",
        answer: `Law, Political Science, Public Administration and many other social science courses. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "economics",
    updated: "2026-12-13",
    color: "#2dd4bf",
    name: "Economics",
    fullName: "Economics",
    questions: 40,
    compulsory: false,
    short: "Demand and supply, production, money and banking, the Nigerian economy.",
    intro:
      "Economics is required for Economics, Accounting, Banking and Finance, Business Administration and many social sciences. The UTME paper has 40 questions on the theory of demand, supply and markets, national income and money, and how the Nigerian economy works.",
    courses: [
      "Economics, Accounting, Banking and Finance",
      "Business Administration and Marketing",
      "Many social science courses",
    ],
    syllabus: [
      { heading: "Basic ideas and tools", topics: ["Economics as a science", "Economic systems", "Methods and tools of economic analysis"] },
      { heading: "Demand, supply and markets", topics: ["Demand, consumer behaviour and supply", "Price determination", "Production, costs and revenue", "Market structures", "Factors of production"] },
      { heading: "The wider economy", topics: ["National income", "Money, inflation and financial institutions", "Public finance", "Economic growth and development", "Population"] },
      { heading: "Nigeria and the world", topics: ["Agriculture, industry and natural resources in Nigeria", "Business organisations", "International trade and economic organisations"] },
    ],
    tips: [
      "Learn to read demand and supply diagrams quickly: what shifts a curve, and what only moves along it.",
      "Elasticity, costs and market structures carry many calculation and graph questions. Practise them with numbers.",
      "Keep the Nigerian examples straight: the Central Bank's tools, the main exports, and the institutions in the syllabus.",
    ],
    sample: {
      source: "UTME 2026",
      question: "The factor of production that has the highest degree of mobility is",
      options: ["entrepreneurship", "labour", "land", "capital"],
      answer: "A",
      explanation:
        "The entrepreneur is the most mobile factor of production: option A. The skill of organising the other factors and bearing the risk can be used in almost any business, in almost any place.\n\nLand cannot move at all. Labour is held back by skills, family ties and distance, and much capital (machines, buildings) is tied to one use.",
    },
    faq: [
      {
        question: "How many questions are in JAMB Economics?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Is JAMB Economics hard?",
        answer:
          "Most of it is theory you can learn, plus diagrams and some simple calculations on elasticity, costs and national income. Practising with real past questions shows you how JAMB words them.",
      },
      {
        question: "Which courses need Economics in JAMB?",
        answer: `Economics, Accounting, Banking and Finance, and many business and social science courses. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "accounts",
    updated: "2026-12-16",
    color: "#22d3ee",
    name: "Accounts",
    fullName: "Principles of Accounts",
    questions: 40,
    compulsory: false,
    short: "Double entry, books of prime entry, final accounts, partnership and company accounts.",
    intro:
      "Principles of Accounts is taken by many candidates for Accounting, Banking and Finance and other business courses. The UTME paper has 40 questions on how business records are kept: double entry, the cash book and ledger, trial balance and final accounts, and the accounts of clubs, partnerships, companies and the public sector. Many of the questions are short calculations.",
    courses: [
      "Accounting, Banking and Finance",
      "Business Administration, Marketing and Insurance",
      "Many other business and social science courses",
    ],
    syllabus: [
      { heading: "Bookkeeping basics", topics: ["The nature and purpose of bookkeeping and accounting", "Source documents and books of prime entry", "The principles of double entry", "The ledger and its classes"] },
      { heading: "Cash and checks", topics: ["The cash book and petty cash book", "Bank reconciliation statements", "The trial balance", "Correction of errors and the suspense account", "Control accounts"] },
      { heading: "Final accounts", topics: ["Final accounts of a sole trader", "Accruals, prepayments and provisions", "Depreciation and disposal of fixed assets", "Stock valuation", "Incomplete records", "Manufacturing accounts"] },
      { heading: "Other organisations", topics: ["Not-for-profit organisations: receipts and payments, income and expenditure", "Departmental and branch accounts", "Partnership accounts", "Company accounts and the interpretation of accounts", "Public sector accounting"] },
    ],
    tips: [
      "Learn double entry until it is automatic: which side an asset, a liability, an expense or an income goes on. Most questions rest on it.",
      "Draw a quick T-account for any missing-figure question. The figure you need is usually the balancing figure.",
      "Watch for numbers put in to distract you. A question on raw materials may also give you wages; use only what the question needs.",
      "Know the differences JAMB likes to ask about: ordinary and preference shares, capital and revenue items, receipts and payments and income and expenditure.",
    ],
    sample: {
      source: "UTME 2026",
      question:
        "A cash book had an opening balance of ₦15,200, a closing balance of ₦18,400, and total cash received during the period of ₦36,000. What was the amount of cash paid out during the same period?",
      options: ["₦32,800", "₦29,200", "₦19,600", "₦17,800"],
      answer: "A",
      explanation:
        "A cash book follows one rule: opening balance plus cash received, minus cash paid out, gives the closing balance. Here the cash paid out is the missing figure.\n\nThe money that came in is ₦15,200 + ₦36,000 = ₦51,200. ₦18,400 of it is still there at the end, so ₦51,200 − ₦18,400 = ₦32,800 was paid out: option A.",
    },
    faq: [
      {
        question: "How many questions are in JAMB Principles of Accounts?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Is JAMB Accounts mostly calculation?",
        answer:
          "Many questions are short calculations, such as a missing figure in a cash book or the profit for the year. The rest test the rules and terms of bookkeeping. Practising with real past questions shows you how JAMB words both kinds.",
      },
      {
        question: "Which courses take Principles of Accounts in JAMB?",
        answer: `Accounting, Banking and Finance, Business Administration and other business courses. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "literature",
    updated: "2026-12-16",
    color: "#60a5fa",
    name: "Literature",
    fullName: "Literature in English",
    questions: 40,
    compulsory: false,
    short: "Drama, prose and poetry, literary terms, and unseen passages.",
    intro:
      "Literature in English is required for Law and many arts courses. The UTME paper has 40 questions on drama, prose and poetry, literary terms and devices, and literary appreciation, where you read an unseen poem or passage and answer questions on it. Part of the paper is on the plays, novels and poems JAMB sets for the year.",
    courses: [
      "Law",
      "English, Literary Studies, Theatre Arts and Linguistics",
      "Mass Communication and other arts courses",
    ],
    syllabus: [
      { heading: "Drama", topics: ["Types of drama: tragedy, comedy, tragicomedy and others", "Dramatic techniques: characterisation, dialogue, flashback, the aside and others", "The set plays"] },
      { heading: "Prose", topics: ["Types of prose: the novel, the short story, biography and others", "Narrative techniques: point of view, setting, plot and characterisation", "The set novels"] },
      { heading: "Poetry", topics: ["Types of poetry: the sonnet, the ode, the elegy, the ballad and others", "Poetic devices: imagery, rhyme, rhythm and figures of speech", "The set poems"] },
      { heading: "Literary terms and appreciation", topics: ["General literary terms", "Figures of speech", "Unseen poems and prose passages: subject matter, tone, mood and devices"] },
    ],
    tips: [
      "Read the set texts themselves, not only summaries. Questions ask who said a line, to whom, and what it shows about them.",
      "Learn the literary terms with an example of each. Many questions give a line and ask which device it uses.",
      "For an unseen poem, read it twice before looking at the options. Ask what it is about, then how the poet makes you feel it.",
    ],
    sample: {
      source: "UTME 2025",
      instruction: "Read the excerpt and answer the question.",
      question:
        "\"A thousand explosions in the belly of the earth / Bleeding rigs, bursting pipes / The oil flows / From the earth's sickbed / Because / The oil only flows / When the earth bleeds.\" The subject matter of the excerpt above is",
      options: ["despoliation", "contestation", "unification", "revolution"],
      answer: "A",
      explanation:
        "The poem is about the earth being torn open and wounded for its oil. That is despoliation, option A: the ruin of a place for what can be taken from it.\n\nLook at how the poet talks about the land. The rigs are \"bleeding\", the pipes are \"bursting\" and the earth lies on a \"sickbed\". The last lines make it a rule: the oil only flows when the earth bleeds. The earth is a living body, and oil drilling is the wound.\n\nContestation (B) means a struggle between sides, and no sides appear here. Unification (C) is the opposite of this broken land. Revolution (D) means overturning a system, and nobody in the excerpt rises up.",
    },
    faq: [
      {
        question: "How many questions are in JAMB Literature in English?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Do I need to read the set texts for JAMB Literature?",
        answer:
          "Yes. Part of the paper is on the plays, novels and poems JAMB sets for your year, and those questions go into detail. Check JAMB's syllabus for the current list. The rest of the paper, on literary terms and unseen passages, rewards wide reading and practice.",
      },
      {
        question: "Which courses need Literature in English in JAMB?",
        answer: `Law, English, Theatre Arts and many other arts courses. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "crs",
    updated: "2026-12-13",
    color: "#e879f9",
    name: "CRS",
    fullName: "Christian Religious Studies",
    questions: 40,
    compulsory: false,
    short: "Themes from the Old Testament, the Gospels and Acts, and the Epistles.",
    intro:
      "Christian Religious Studies (CRS) is taken by many arts and social science candidates, including for Law and Mass Communication. The UTME paper has 40 questions built around themes, such as covenant, leadership, faith and discipleship, drawn from the Old Testament, the Gospels and Acts, and the Epistles.",
    courses: [
      "Law, Mass Communication and other arts courses",
      "Religious Studies",
      "Many social science courses",
    ],
    syllabus: [
      { heading: "From Creation to the division of the kingdom", topics: ["The sovereignty of God and the covenant", "Leadership qualities", "Divine providence, guidance and protection", "Parental responsibility, obedience and disobedience", "Decision making"] },
      { heading: "From the division of the kingdom to the return from exile", topics: ["Greed and its effects", "Religious reforms in Judah", "Faith, courage and protection", "Social justice, true religion and divine love", "Holiness, divine call, punishment and hope"] },
      { heading: "The Gospels and Acts of the Apostles", topics: ["The birth, baptism and temptation of Jesus", "Discipleship, miracles and parables", "The Sermon on the Mount", "The trials, death and resurrection of Jesus", "The early Church and the mission to the Gentiles"] },
      { heading: "Selected Epistles", topics: ["Justification by faith, the law and grace", "New life in Christ, humility and forgiveness", "Spiritual gifts and Christian giving", "Civic responsibility and the dignity of labour", "The second coming of Christ and effective prayer", "Christian living in the community"] },
    ],
    tips: [
      "Read the passages the syllabus names, in the Bible itself. Questions often hinge on who said something, and to whom.",
      "Study by theme, the way the syllabus is set out. JAMB asks what a passage teaches about a theme, not only what happened.",
      "Keep a list of key verses with their book and chapter. Several questions each year quote a verse and ask about its setting.",
    ],
    sample: {
      source: "UTME 2025",
      question: "Abraham was referred to as a friend of God because he",
      options: ["fasted consistently", "prayed regularly", "was blessed by God", "never argued with God", "believed God"],
      answer: "E",
      explanation:
        "Abraham was called God's friend because he believed God: option E.\n\nJames puts it in one line: \"Abraham believed God, and it was reckoned to him as righteousness; and he was called the friend of God\" (James 2:23).",
    },
    faq: [
      {
        question: "How many questions are in JAMB CRS?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Which Bible passages does JAMB CRS cover?",
        answer:
          "The syllabus lists themes with set passages from the Old Testament, the four Gospels and Acts, and selected Epistles. Questions test what happened and what each passage teaches.",
      },
      {
        question: "Which courses take CRS in JAMB?",
        answer: `Law, Mass Communication, Religious Studies and other arts and social science courses. ${BROCHURE_NOTE}`,
      },
    ],
  },
  {
    slug: "irs",
    updated: "2026-12-13",
    color: "#a3e635",
    name: "IRS",
    fullName: "Islamic Religious Studies",
    questions: 40,
    compulsory: false,
    short: "The Qur'an and Hadith, Tawhid and Fiqh, and Islamic history.",
    intro:
      "Islamic Religious Studies (IRS) is taken by many arts and social science candidates, including for Law and Mass Communication. The UTME paper has 40 questions from three parts: the Qur'an and Hadith, Tawhid and Fiqh (belief, worship and Islamic law), and Islamic history and civilization, down to Islam in West Africa.",
    courses: [
      "Law, Mass Communication and other arts courses",
      "Islamic Studies and Religious Studies",
      "Many social science courses",
    ],
    syllabus: [
      { heading: "The Qur'an and Hadith", topics: ["Revelation, preservation and importance of the Qur'an", "Tafsir and Tajwid", "Al-Fatihah and Suwar 87 to 114, with selected ayat such as Ayatul-Kursiyy", "Hadith and the set ahadith of an-Nawawi", "Moral lessons in the Qur'an and Hadith"] },
      { heading: "Tawhid and worship", topics: ["Tawhid and the Shahadah", "Shirk and practices against Tawhid", "The articles of faith", "Ibadah and Taharah (purification)", "Salah, Zakah, Sawm and Hajj", "Jihad"] },
      { heading: "Fiqh: family, law and society", topics: ["Marriage and divorce", "Inheritance", "Sources and schools of Islamic law", "The Islamic economic system", "The Islamic political system"] },
      { heading: "Islamic history and civilization", topics: ["Pre-Islamic Arabia", "The life of Prophet Muhammad (SAW)", "The Rightly Guided Caliphs", "Early contact of Islam with Africa and its impact in West Africa", "Islam and education", "Muslim scholars and their contributions, such as Shaykh Uthman Dan Fodio"] },
    ],
    tips: [
      "Learn Al-Fatihah, Suwar 87 to 114 and the set ayat with their meanings. Some questions quote a verse, sometimes in Arabic, and ask what it teaches or where it comes from.",
      "Know the set ahadith of an-Nawawi by number, narrator and lesson.",
      "Keep one timeline: the Prophet's life, the four caliphs, then Islam in West Africa down to the Sokoto Caliphate. Many history questions turn on who did what, and when.",
    ],
    sample: {
      source: "UTME 2011",
      question: "The outcome of the Prophet's visit to Cave Hira was",
      options: [
        "compilation of the Glorious Qur'an",
        "revelation of the Glorious Qur'an",
        "award of chieftaincy title by the Makkan aristocrats",
        "his resolve to migrate to Madinah",
      ],
      answer: "B",
      explanation:
        "The Prophet's retreats in Cave Hira ended with the revelation of the Glorious Qur'an: option B.\n\nBefore his call, Muhammad (SAW) often went up to the cave on Mount an-Nur, outside Makkah, to be alone and reflect. During one of these retreats, in the month of Ramadan, Angel Jibril came to him with the first verses of Surah al-'Alaq: \"Proclaim! (or read!) in the name of thy Lord and Cherisher, Who created\" (Q.96:1). That is where the revelation of the Qur'an began.\n\nThe other options belong to other times. The compilation (A) came after the Prophet's death, under Abu Bakr. The Makkan leaders never gave him a title (C); they opposed his message. The migration to Madinah (D) came about thirteen years later, in 622 CE.",
    },
    faq: [
      {
        question: "How many questions are in JAMB IRS?",
        answer: "40, marked out of 100. It shares one 2-hour clock with Use of English and your other two subjects.",
      },
      {
        question: "Do I need to read Arabic for JAMB IRS?",
        answer:
          "Most questions are in English. Some quote a verse or a phrase in Arabic and ask what it means or where it comes from, so learn the short suwar and the set ayat in Arabic together with their meanings.",
      },
      {
        question: "Which courses take IRS in JAMB?",
        answer: `Law, Mass Communication, Islamic Studies and other arts and social science courses. Many courses that accept CRS accept IRS in its place. ${BROCHURE_NOTE}`,
      },
    ],
  },
];

export const JAMB_SUBJECT_SLUGS = JAMB_SUBJECTS.map((subject) => subject.slug);

const LETTERS = ["A", "B", "C", "D", "E"];

/** A sample in the shape quizJsonLd reads: lettered options, answer first by its letter. */
export function quizQuestion(sample: JambSample) {
  const options = sample.options.map((option, i) => `${LETTERS[i]}. ${option}`);
  return {
    question: [sample.instruction, sample.question].filter(Boolean).join(" "),
    options,
    correctAnswer: options[LETTERS.indexOf(sample.answer)] ?? sample.answer,
    explanation: sample.explanation.replace(/\n\n/g, " "),
  };
}

export function jambSubject(slug: string): JambSubject | undefined {
  return JAMB_SUBJECTS.find((subject) => subject.slug === slug);
}

/** Common course combinations. Examples only, always with the brochure note. */
export const JAMB_COMBINATIONS = [
  { course: "Medicine and Surgery", subjects: "Use of English, Biology, Chemistry, Physics" },
  { course: "Engineering", subjects: "Use of English, Mathematics, Physics, Chemistry" },
  { course: "Computer Science", subjects: "Use of English, Mathematics, Physics, and Chemistry, Biology or Economics" },
  { course: "Economics, Accounting", subjects: "Use of English, Mathematics, Economics, and one of Government or another social science" },
  { course: "Law", subjects: "Use of English, Literature in English, and two of Government, CRS or IRS, Economics or other arts subjects" },
] as const;

/* ── The overview page's FAQ ── */

export function jambPillarFaq(plan: PremiumPlan): { question: string; answer: string }[] {
  return [
    {
      question: "What is the JAMB UTME?",
      answer:
        "The Unified Tertiary Matriculation Examination (UTME) is the entrance exam the Joint Admissions and Matriculation Board (JAMB) runs for admission into Nigerian universities, polytechnics and colleges. It is a computer-based test you write at a JAMB-accredited centre, once a year.",
    },
    {
      question: "How many questions are in the UTME, and how long is it?",
      answer:
        "180 questions in 2 hours: 60 in Use of English and 40 in each of your three other subjects. All four papers share one clock, so you decide how to split your time between them.",
    },
    {
      question: "How is the UTME scored?",
      answer:
        "Each subject is marked out of 100, so the total is out of 400. Use of English has 60 questions and the others 40, but every subject carries the same 100 marks.",
    },
    {
      question: "Is there negative marking in JAMB?",
      answer: "No. A wrong answer scores nothing but takes nothing away, so never leave a question blank.",
    },
    {
      question: "Which subjects do I write?",
      answer: `Use of English plus three subjects that match your course. StudyBond has Mathematics, Physics, Chemistry, Biology, Government, Economics, Principles of Accounts, Literature in English, Christian Religious Studies and Islamic Religious Studies. ${BROCHURE_NOTE}`,
    },
    {
      question: "What is the JAMB cut-off mark?",
      answer: `For 2026/2027 admissions, JAMB set the national minimum at 150 for universities and colleges of nursing, and 100 for polytechnics and colleges of education (policy meeting, 11 May 2026). Many universities and courses ask for more, and most universities also run a Post-UTME screening.`,
    },
    {
      question: "When is the 2027 UTME?",
      answer:
        "JAMB's 2027 timetable puts the UTME between 15 and 25 March 2027. Registration opened on 7 December 2026 and closes in mid-January 2027, and the optional mock exam is on 20 February 2027. As of December 2026: check jamb.gov.ng for any change.",
    },
    {
      question: "Are these real JAMB past questions?",
      answer:
        "Yes. Every JAMB question on StudyBond comes from a real past UTME paper. We check every answer ourselves and explain each one step by step. JAMB sets many papers each year, so no bank holds them all, but every question you practise is one JAMB really asked.",
    },
    {
      question: "Can I practise one subject at a time?",
      answer:
        "Yes. You can sit a full four-subject paper on one clock, like the real exam, or a single subject on its own clock when you want to work on one weak area.",
    },
    {
      question: "Is StudyBond free for JAMB?",
      answer: `Yes, to start. Every new account gets one full JAMB paper with up to 3 tries, the daily challenge, taster duels, the weekly JAMB League and Word of the Day. JAMB premium (${describePlan(plan)}) gives up to 5 full papers a day or 20 single subjects a day, full-paper duels, and saved questions and words.`,
    },
  ];
}
