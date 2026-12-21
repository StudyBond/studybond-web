import transcripts from "./video-transcripts.json";

/* Our public video lessons, one page each at /videos/<slug>. One list feeds
   the pages, /videos, the JAMB subject pages, the sitemap and llms.txt.

   To add a video: put it at the end here, and its spoken words in
   video-transcripts.json under the same day number. `published` is the
   YouTube upload time and `seconds` the length YouTube shows. The question
   and options are JAMB's own wording. */

export type VideoQuestion = {
  /** Which paper it is from, e.g. "JAMB 1987 Physics". */
  source: string;
  question: string;
  options: readonly string[];
  /** 0 = A, 1 = B... */
  key: number;
};

export type VideoLesson = VideoQuestion & {
  day: number;
  slug: string;
  youtubeId: string;
  seconds: number;
  published: string;
  /** Slug of its /jamb/<subject> page. */
  subject: string;
  /** The page's heading: the thing the video explains. */
  heading: string;
  /** Browser and search title. */
  title: string;
  /** One or two sentences: search description and the line under the heading. */
  summary: string;
  /** Other papers that asked it, or the same idea. */
  also?: string;
  /** The answer worked out, one step a line. */
  working: readonly string[];
  /** Why the tempting wrong options are wrong. */
  traps: readonly string[];
  /** The second question, asked at the end of the video (from Day 3 on). */
  next?: VideoQuestion;
};

export const VIDEO_LESSONS: readonly VideoLesson[] = [
  {
    day: 1,
    slug: "white-roof-cooler-than-black-roof",
    youtubeId: "RFaIf6g5MQ0",
    seconds: 129,
    published: "2026-12-05T19:00:08Z",
    subject: "physics",
    heading: "Why is a white roof cooler than a black roof?",
    title: "Why a White Roof Is Cooler Than a Black Roof (JAMB Physics)",
    summary:
      "A white roof reflects most of the sunlight that lands on it, so less heat gets into the house. See it on two houses, then answer the JAMB question.",
    source: "JAMB 1987 Physics",
    question:
      "Which of the following phenomena explains the fact that a house whose roof is coated with white paint will be cooler in the hot season than one coated with black paint?",
    options: ["Conduction", "Convection", "Refraction", "Reflection"],
    key: 3,
    working: [
      "When sunlight lands on a surface, some of it bounces off. That is reflection. The rest soaks in. That is absorption, and the energy that soaks in turns into heat.",
      "The white roof reflects most of the sunlight, so the roof stays cooler, and so do the rooms under it.",
      "The black roof absorbs most of the sunlight. It gets very hot, and that heat comes down into the house.",
      "So the white roof is cooler because of reflection.",
    ],
    traps: [
      "Conduction and convection do happen here: heat passes through the roof sheet and warm air moves round the room. But they happen in both houses, so they can't explain the difference.",
      "Refraction is light bending as it passes from one material into another, like a spoon that looks bent in a glass of water.",
      "Also worth knowing: a good absorber is a good emitter. Black, dull surfaces take in heat well and give it out well. White, shiny surfaces do both poorly.",
    ],
  },
  {
    day: 2,
    slug: "internal-resistance-of-a-battery",
    youtubeId: "t88aQmuk-f0",
    seconds: 179,
    published: "2026-12-06T13:12:02Z",
    subject: "physics",
    heading: "Why do car headlights go dim when the engine starts?",
    title: "Internal Resistance of a Battery: JAMB Physics Question Solved",
    summary:
      "The starter pulls a big current, and some of the battery's voltage is lost inside the battery itself. Work out the internal resistance from two readings.",
    source: "JAMB 1993 Physics",
    question:
      "The terminal voltage of a battery is 4.0 V when supplying a current of 2.0 A, and 2.0 V when supplying a current of 3.0 A. The internal resistance of the battery is",
    options: ["0.5 Ω", "1.0 Ω", "2.0 Ω", "4.0 Ω"],
    key: 2,
    working: [
      "The e.m.f. is shared between the terminal voltage and the volts lost inside the battery: E = V + Ir. So V = E − Ir.",
      "First reading: 4 = E − 2r.",
      "Second reading: 2 = E − 3r.",
      "It is the same battery, so E is the same in both. Subtract the second from the first: 2 = r.",
      "The internal resistance is 2.0 Ω.",
    ],
    traps: [
      "A quicker way that also checks the answer: when the current went up by 1 A, the voltage dropped by 2 V. So r = change in V ÷ change in I = 2 ÷ 1 = 2 Ω.",
      "0.5 Ω is what you get when you flip it and divide the change in current by the change in voltage.",
    ],
  },
  {
    day: 3,
    slug: "order-of-adjectives",
    youtubeId: "uapyTP9H8lw",
    seconds: 121,
    published: "2026-12-07T16:30:22Z",
    subject: "english",
    heading: "What is the right order of adjectives?",
    title: "Order of Adjectives in English: JAMB Question Explained",
    summary:
      "Opinion comes first, purpose comes last, and everything else lines up in between. Learn the order with a red lunch pack and a real JAMB question.",
    source: "JAMB 2025 Use of English",
    question: "Put Chioma's meat in ______ pack.",
    options: ["shiny lunch red new", "new red lunch shiny", "shiny new red lunch", "red new shiny lunch"],
    key: 2,
    also: "JAMB asked almost the same lunch pack question two years in a row.",
    working: [
      "The order is: determiner (the, my, a), opinion, size, what it is like, age, shape, colour, origin, material, purpose, then the noun.",
      "Shiny is what the pack is like. New is its age. Red is its colour. Lunch is what the pack is for.",
      "So it is “shiny new red lunch pack”.",
    ],
    traps: [
      "“Lunch pack” works like one word, the way “school bag” does. Any option that puts another word between “lunch” and “pack” is wrong straight away.",
      "The same order works every time: “my lovely big new black leather school bag”.",
    ],
    next: {
      source: "JAMB 2026 Use of English",
      question: "The ______ lady is here.",
      options: ["beautiful strong young", "young beautiful strong", "beautiful young strong", "strong young beautiful"],
      key: 0,
    },
  },
  {
    day: 4,
    slug: "as-and-as-genotype-probability",
    youtubeId: "yZZPrzracNo",
    seconds: 145,
    published: "2026-12-08T17:00:15Z",
    subject: "biology",
    heading: "AS and AS: what is the chance of an SS child?",
    title: "AS and AS Genotype: Chance of an SS Child (JAMB Biology)",
    summary:
      "When both parents are AS, every child has a 25% chance of being SS. See why with four boxes, and why 25% does not mean one child in every four.",
    source: "JAMB 2023 Biology",
    question:
      "A man of AS genotype marries a woman of AS genotype. What is the probability of having a sickle cell anemia offspring?",
    options: ["0%", "25%", "50%", "100%"],
    key: 1,
    working: [
      "Everyone carries two of these letters, and each parent passes on just one: A or S.",
      "Put one parent's letters across the top and the other's down the side, then fill the boxes: AA, AS, AS, SS.",
      "One box out of four is SS, which is sickle cell anaemia. One in four is 25%.",
    ],
    traps: [
      "25% does not mean exactly one child in every four. Every child is a fresh chance, and it is one in four each time.",
      "50% is the chance of an AS child: a carrier, like the parents.",
    ],
    next: {
      source: "JAMB 1987 Biology",
      question:
        "The ratio of carriers to sicklers in the F1 generation derived from a parental cross of two carriers of haemoglobin S gene is",
      options: ["3 : 1", "1 : 3", "2 : 1", "1 : 2"],
      key: 2,
    },
  },
  {
    day: 5,
    slug: "what-the-ash-does-in-black-soap",
    youtubeId: "OLzEVLCBAOY",
    seconds: 177,
    published: "2026-12-09T17:32:29Z",
    subject: "chemistry",
    heading: "Black soap is made from ash. What does the ash do?",
    title: "Black Soap and Ash: Saponification in JAMB Chemistry",
    summary:
      "Every soap needs a fat or oil and an alkali. In black soap the palm oil is the fat, so the alkali has to come from the ash.",
    source: "JAMB 1987 Chemistry",
    question:
      "Local black soap is made by boiling palm oil with liquid extract of ash. The function of the ash is to provide the",
    options: ["acid", "ester of alkanoic acid", "alkali", "alkanol"],
    key: 2,
    working: [
      "Every soap needs two things: a fat or an oil, and an alkali. Boiled together, they give soap and glycerol.",
      "In black soap, the palm oil is the fat.",
      "Plants take up potassium from the soil, and it stays behind in the ash when they are burnt. Soak the ash in water and the liquid is strongly alkaline.",
      "So the ash provides the alkali.",
    ],
    traps: [
      "The ester is the palm oil itself. Fats and oils are esters.",
      "The alkanol is glycerol. It is not put in. It comes out at the end.",
      "An acid would cancel the alkali out, and there would be no soap.",
    ],
    next: {
      source: "JAMB 1986 Chemistry",
      question: "What reaction takes place when palm-oil is added to potash and foams are observed?",
      options: ["Neutralization", "Saponification", "Etherification", "Salting-out"],
      key: 1,
    },
  },
  {
    day: 6,
    slug: "average-speed-for-the-whole-journey",
    youtubeId: "YHuIdg0GGSc",
    seconds: 159,
    published: "2026-12-10T18:06:01Z",
    subject: "mathematics",
    heading: "90 km/h going, 45 coming back. What is the average speed?",
    title: "Average Speed for the Whole Journey: JAMB Maths Solved",
    summary:
      "Adding the two speeds and halving gives the wrong answer. Average speed is total distance divided by total time, and here is a shortcut too.",
    source: "JAMB 1987 Mathematics",
    question:
      "A train moves from P to Q at an average speed of 90km/hr and immediately returns from Q to P through the same route and at an average speed of 45km/h. Find the average speed for the entire journey.",
    options: ["55.00km/hr", "60.00km/hr", "67.50km/hr", "75.00km/hr"],
    key: 1,
    working: [
      "Average speed = total distance ÷ total time.",
      "The question gives no distance, so pick one that divides by both speeds: 90 km.",
      "Going: 90 km at 90 km/hr takes 1 hour. Coming back: 90 km at 45 km/hr takes 2 hours.",
      "That is 180 km in 3 hours. 180 ÷ 3 = 60 km/hr.",
      "Shortcut, when the distance is the same both ways: (2 × 90 × 45) ÷ (90 + 45) = 8,100 ÷ 135 = 60.",
    ],
    traps: [
      "67.5 is (90 + 45) ÷ 2. The train spends more time on the slow trip, so the slow speed counts for more and the answer must be below 67.5.",
    ],
    next: {
      source: "JAMB 1987 Mathematics",
      question:
        "If the length of a square is increased by 20% while its width is decreased by 20% to form a rectangle, what is the ratio of the area of the rectangle to the area of the square?",
      options: ["6:5", "25:24", "5:6", "24:25"],
      key: 3,
    },
  },
  {
    day: 7,
    slug: "tyre-pressure-and-temperature",
    youtubeId: "ZcPSAV-tzFs",
    seconds: 157,
    published: "2026-12-11T20:26:22Z",
    subject: "physics",
    heading: "Tyre pressure goes up after a drive. How hot is the air inside?",
    title: "Tyre Pressure and Temperature: JAMB Physics Pressure Law",
    summary:
      "At constant volume, pressure and temperature rise together, but only if the temperature is in kelvin. Two traps are waiting in this one.",
    source: "JAMB 1997 Physics",
    question:
      "Before starting a journey, the tyre pressure of a car was 3 × 10⁵ N m⁻² at 27°C. At the end of the journey, the pressure rose to 4 × 10⁵ N m⁻². Calculate the temperature of the tyre after the journey assuming the volume is constant.",
    options: ["400°C", "300°C", "273°C", "127°C"],
    key: 3,
    working: [
      "The volume stays the same, so P₁/T₁ = P₂/T₂, with the temperature in kelvin.",
      "T₁ = 27 + 273 = 300 K.",
      "(3 × 10⁵) ÷ 300 = (4 × 10⁵) ÷ T₂, so T₂ = 400 K.",
      "Back to Celsius: 400 − 273 = 127°C.",
    ],
    traps: [
      "Put 27 straight in and you get 36, which is not even an option. The formula only works in kelvin.",
      "400°C has the right number and the wrong unit. We found 400 K.",
    ],
    next: {
      source: "JAMB 1994 Physics",
      question:
        "A motor tyre is inflated to pressure of 2.0 × 10⁵ N m⁻² when the temperature of air is 27°C. What will be the pressure in it at 87°C assuming that the volume of the tyre does not change?",
      options: ["2.6 × 10⁵ N m⁻²", "2.4 × 10⁵ N m⁻²", "2.2 × 10⁵ N m⁻²", "1.3 × 10⁵ N m⁻²"],
      key: 1,
    },
  },
  {
    day: 8,
    slug: "it-is-high-time-you-stopped",
    youtubeId: "e3IYzdJPd7o",
    seconds: 130,
    published: "2026-12-12T18:12:51Z",
    subject: "english",
    heading: "“It is high time you…” stop or stopped?",
    title: "“It Is High Time You” Stop or Stopped? JAMB English Rule",
    summary:
      "After “it is high time” and the person, the verb goes into the past tense, even though you mean right now. Here is why, with a real JAMB question.",
    source: "JAMB 2025 Use of English",
    question: "It is high time you ______ visiting that friend of yours.",
    options: ["stopped", "should stop", "stop", "must stop"],
    key: 0,
    also: "The same pattern is in JAMB English papers from 1978, 1979, 1981 and 2019.",
    working: [
      "The pattern is: it is high time + the person + the verb in the past tense.",
      "The past is used because the right time has already gone by. You should have stopped already, and you haven't.",
      "So “stop” becomes “stopped”: it is high time you stopped visiting that friend of yours.",
    ],
    traps: [
      "Many people say “it is high time you stop” every day. In the exam it is wrong.",
      "“Should stop” and “must stop” are out because this pattern takes no helping verb.",
      "It works the same at home: “It's high time you went to bed.”",
    ],
    next: {
      source: "JAMB 2024 Use of English",
      question: "If her brother ______ here, he would call the police.",
      options: ["have been", "will be", "am", "were"],
      key: 3,
    },
  },
  {
    day: 9,
    slug: "blood-group-ab-can-receive",
    youtubeId: "jvhuD-xLg88",
    seconds: 157,
    published: "2026-12-13T20:13:24Z",
    subject: "biology",
    heading: "Which blood groups can an AB patient receive?",
    title: "Blood Group AB Can Receive Which Groups? JAMB Biology",
    summary:
      "Group AB has no antibodies against A or B, so it can receive O, A, B and AB. See the markers and the guards in a family that comes to donate.",
    source: "JAMB 2024 Biology",
    question: "In blood transfusion, a patient with group AB receives",
    options: ["Group A, B, AB", "Group O, A, B", "Group O, B, AB", "Group O, A, B, AB"],
    key: 3,
    also: "The same idea is in JAMB Biology papers from 1985, 1990, 2001, 2013, 2014 and 2022.",
    working: [
      "Red blood cells carry markers called antigens. Group A has the A marker, group B has the B marker, AB has both, and O has none.",
      "Your blood also has guards called antibodies. They attack any marker your own cells don't have, and that makes the blood clump.",
      "Group A has guards against B. Group B has guards against A. O has guards against both. AB has none.",
      "With no guards, nothing attacks the new cells. So an AB patient can receive O, A, B and AB.",
    ],
    traps: [
      "“Group A, B, AB” looks right because AB looks like A plus B, but it leaves out O. O cells carry no markers, so no guard has anything to attack.",
      "That is why AB is called the universal recipient and O the universal donor. In a real hospital, every bag is still tested and matched first.",
    ],
    next: {
      source: "JAMB 2023 Biology",
      question: "Agglutination occurs when blood is passed from blood group",
      options: ["A to AB", "AB to A", "O to AB", "O to A"],
      key: 1,
    },
  },
  {
    day: 10,
    slug: "generator-in-the-house-carbon-monoxide",
    youtubeId: "r-tH4bklzI4",
    seconds: 174,
    published: "2026-12-14T19:53:57Z",
    subject: "chemistry",
    heading: "Why is a generator inside the house so dangerous?",
    title: "Generator Fumes and Carbon Monoxide: JAMB Chemistry",
    summary:
      "Fuel that burns with too little air gives carbon(II) oxide, a gas with no colour and no smell. See where it comes from and why it is deadly in a closed room.",
    source: "JAMB 2025 Chemistry",
    question: "The source of carbon(II) oxide that acts as an air pollutant is",
    options: ["photochemical smog", "respiration", "combustion of fuel", "decomposition of sewage"],
    key: 2,
    also: "Carbon(II) oxide also comes up in JAMB Chemistry papers from 1984, 1990, 1997, 2010, 2012, 2024 and 2026.",
    working: [
      "Petrol, diesel, kerosene and charcoal are all rich in carbon.",
      "With plenty of air, each carbon picks up two oxygens: carbon(IV) oxide, CO₂.",
      "In a closed room the fire runs short of air, so each carbon gets only one oxygen: 2C + O₂ → 2CO. That is carbon(II) oxide, also called carbon monoxide.",
      "So it comes from burning fuel.",
    ],
    traps: [
      "Respiration gives out carbon(IV) oxide, CO₂, not carbon(II) oxide.",
      "Carbon(II) oxide holds on to red blood cells far more tightly than oxygen does, so the blood can't carry oxygen. People asleep in the room don't notice.",
      "Keep a generator outside, far from doors and windows. Never run it inside the house, not even with the windows open. The same goes for a coal pot brought in for warmth.",
    ],
    next: {
      source: "JAMB 1990 Chemistry",
      question: "Coal fire should not be used in poorly ventilated rooms because",
      options: [
        "of the accumulation of CO₂ which causes deep sleep",
        "it is usually too hot",
        "of the accumulation of CO which causes suffocation",
        "it removes most of the gases in the room",
      ],
      key: 2,
    },
  },
  {
    day: 11,
    slug: "probability-of-at-least-one-head",
    youtubeId: "lLguy70Bzk8",
    seconds: 158,
    published: "2026-12-15T20:21:03Z",
    subject: "mathematics",
    heading: "Two coins are tossed. What is the chance of at least one head?",
    title: "Probability of At Least One Head: Two Coins, JAMB Maths",
    summary:
      "Mum tosses two coins to decide who washes the plates. List the four results and you will see why her game was never 50-50.",
    source: "JAMB 1985 Mathematics",
    question: "If two fair coins are tossed, what is the probability of getting at least one head?",
    options: ["1/4", "1/2", "1", "2/3", "3/4"],
    key: 4,
    also: "The same idea came up again in JAMB 2022.",
    working: [
      "List everything that can happen: head-head, head-tail, tail-head, tail-tail. Four results, each just as likely.",
      "“At least one head” means one head or more. Three of the four have a head. Only tail-tail has none.",
      "So the probability is 3/4.",
    ],
    traps: [
      "1/2 is the chance of exactly one head. The question says at least one, so head-head counts too.",
      "2/3 comes from counting two heads, one head and no head as three equal results. But one head can happen in two ways.",
    ],
    next: {
      source: "JAMB 1984 Mathematics",
      question: "Two fair dice are rolled. What is the probability that both show up the same number of point?",
      options: ["1/36", "7/36", "1/2", "1/3", "1/6"],
      key: 4,
    },
  },
  {
    day: 12,
    slug: "nigerian-flag-in-yellow-light",
    youtubeId: "OGFYOs2RsJk",
    seconds: 150,
    published: "2026-12-16T17:33:55Z",
    subject: "physics",
    heading: "What colour is the Nigerian flag in pure yellow light?",
    title: "Nigerian Flag in Pure Yellow Light: JAMB Physics Colours",
    summary:
      "Under a pure yellow lamp the green stripes look black and the white one looks yellow. See why with a flag, a street lamp and a phone torch.",
    source: "JAMB 2026 Physics",
    question:
      "If the Nigerian flag (green, white, green) is viewed in pure yellow light, which of the following set of colours would be observed on the flag?",
    options: ["Red, yellow, red", "Green, yellow, green", "Green, white, green", "Black, yellow, black"],
    key: 3,
    also: "JAMB asked it in 1994 too, word for word.",
    working: [
      "You see a colour only when that light is reflected into your eye.",
      "White reflects every colour that falls on it, so in yellow light the white stripe looks yellow.",
      "Green reflects only green and absorbs the rest. Pure yellow light has no green in it, so nothing comes back and the green stripes look black.",
      "The flag looks black, yellow, black.",
    ],
    traps: [
      "“Green, yellow, green” is the tempting one. An ordinary yellowish bulb gives out some green too, so green can stay green under it. The question says pure yellow.",
    ],
    next: {
      source: "JAMB 1984 Physics",
      question: "What is the apparent colour of a RED SHIRT when viewed in PURE green light?",
      options: ["Red", "Green", "Yellow", "Black", "Blue"],
      key: 3,
    },
  },
  {
    day: 13,
    slug: "question-tags",
    youtubeId: "BKXRXrmHhis",
    seconds: 151,
    published: "2026-12-17T18:31:08Z",
    subject: "english",
    heading: "“You ate my meat, isn't it?” How do question tags work?",
    title: "Question Tags Explained With a Real JAMB English Question",
    summary:
      "A question tag copies the helping verb in the sentence and flips it. No helping verb? Borrow do, does or did. Learn it from a plate of missing meat.",
    source: "JAMB 2025 Use of English",
    question: "He presented a masterpiece at the conference, ______",
    options: ["was he?", "wasn't he?", "did he?", "didn't he?"],
    key: 3,
    working: [
      "The tag copies the helping verb in the sentence: “He was late, wasn't he?” “She can swim, can't she?”",
      "It also flips. A positive sentence takes a negative tag, and a negative sentence takes a positive one.",
      "“Presented” has no helping verb and it is in the past, so the tag borrows “did”.",
      "The sentence is positive, so the tag is negative: didn't he?",
    ],
    traps: [
      "“Wasn't he?” sounds natural, but there is no “was” in the sentence to copy.",
      "“Isn't it?” only fits a sentence with “it is” in it: “It's hot today, isn't it?”",
    ],
    next: {
      source: "JAMB 2026 Use of English",
      question: "Mary couldn't have said a thing like that, ______",
      options: ["did she?", "could she?", "can she?", "would she?"],
      key: 1,
    },
  },
  {
    day: 14,
    slug: "what-causes-yellow-fever",
    youtubeId: "g-dIOGFrN10",
    seconds: 135,
    published: "2026-12-18T20:34:43Z",
    subject: "biology",
    heading: "What causes yellow fever: the mosquito or the virus?",
    title: "What Causes Yellow Fever? Virus or Mosquito (JAMB Biology)",
    summary:
      "A virus causes yellow fever. The mosquito only carries it from one person to the next. Two words in the question decide the mark.",
    source: "JAMB 2022 Biology",
    question: "Yellow fever is caused by",
    options: ["Tsetse fly", "Female mosquito", "Blackfly", "Virus"],
    key: 3,
    working: [
      "“Caused by” means the germ: the thing that makes you sick. For yellow fever, that is a virus.",
      "“Spread by” means the carrier. The female mosquito picks up the virus from one person and passes it to the next. Biology calls her the vector.",
      "The question says “caused by”, so the answer is virus.",
    ],
    traps: [
      "Many people see “yellow fever”, think “mosquito” and stop reading.",
      "It works for other diseases too. Malaria is spread by a mosquito but caused by a parasite. Tsetse flies spread sleeping sickness. Blackflies spread river blindness.",
    ],
    next: {
      source: "JAMB 2010 Biology",
      question: "The vector for yellow fever is",
      options: ["Aedes mosquito", "Anopheles mosquito", "Tsetse fly", "Blackfly"],
      key: 0,
    },
  },
  {
    day: 15,
    slug: "what-is-rust-made-of",
    youtubeId: "vxW3hOHKYOI",
    seconds: 173,
    published: "2026-12-19T20:32:15Z",
    subject: "chemistry",
    heading: "What is rust really made of?",
    title: "What Is Rust Made Of? Hydrated Iron(III) Oxide, JAMB Chemistry",
    summary:
      "Rust is hydrated iron(III) oxide. Build the name one part at a time, and see why the other three options, which look almost the same, are wrong.",
    source: "JAMB 2026 Chemistry",
    question: "Rust on the surface of a metal sheet contains",
    options: [
      "iron(III) trioxocarbonate(IV)",
      "hydrated iron(III) oxide",
      "hydrated iron(II) oxide",
      "iron(III) hydroxide",
    ],
    key: 1,
    working: [
      "Rust forms when iron joins with oxygen and water.",
      "Iron joined with oxygen is an oxide. Water held inside the solid makes it hydrated. Each iron atom has lost three electrons, so it is iron(III).",
      "Put together: hydrated iron(III) oxide, Fe₂O₃·xH₂O. The x means the amount of water can change.",
    ],
    traps: [
      "Iron(III) hydroxide is the tricky one. It forms along the way, then loses some of its water, and what is left is the hydrated oxide.",
      "Iron(II) forms first, but the air soon turns it into iron(III).",
      "The trioxocarbonate(IV) is out because rust is made with oxygen and water, not carbonate.",
    ],
    next: {
      source: "JAMB 1997 Chemistry",
      question: "The removal of rust from iron by treatment with tetraoxosulphate(VI) acid is based on the",
      options: [
        "hydrolysis of the iron",
        "reaction of acid with base",
        "oxidation of the rust",
        "dehydration of the iron",
      ],
      key: 1,
    },
  },
  {
    day: 16,
    slug: "percentage-gain-with-repairs",
    youtubeId: "2VtUYOf6_FQ",
    seconds: 150,
    published: "2026-12-20T17:39:40Z",
    subject: "mathematics",
    heading: "He bought it, repaired it and sold it. What is the percentage gain?",
    title: "Percentage Gain With Repairs Added: JAMB Maths Solved",
    summary:
      "The cost price is everything he spent, repairs included. Find the full cost, then the gain, then the percentage, and see where each wrong option comes from.",
    source: "JAMB 2001 Mathematics",
    question:
      "A car dealer bought a second-hand car for ₦250,000 and spent ₦70,000 refurbishing it. He then sold the car for ₦400,000. What is the percentage gain?",
    options: ["60%", "32%", "25%", "20%"],
    key: 2,
    also: "JAMB set it again in 2017.",
    working: [
      "Cost price = ₦250,000 + ₦70,000 = ₦320,000.",
      "Gain = ₦400,000 − ₦320,000 = ₦80,000.",
      "Percentage gain = (₦80,000 ÷ ₦320,000) × 100 = 25%.",
    ],
    traps: [
      "60% forgets the repairs.",
      "32% gets the gain right but divides by the price of the car alone.",
      "20% divides by the selling price. Always divide by the full cost.",
    ],
    next: {
      source: "JAMB 2009 Mathematics",
      question:
        "A man bought a second-hand photocopying machine for ₦34,000. He serviced it at a cost of ₦2,000 and then sold it at a profit of 15%. What was the selling price?",
      options: ["₦37,550", "₦40,400", "₦41,400", "₦42,400"],
      key: 2,
    },
  },
  {
    day: 17,
    slug: "distance-of-thunder-from-lightning",
    youtubeId: "n4C0E6BXmwk",
    seconds: 178,
    published: "2026-12-21T19:34:12Z",
    subject: "physics",
    heading: "You hear thunder 2 seconds after the lightning. How far is the storm?",
    title: "How Far Away Is the Thunder? JAMB Physics Question Solved",
    summary:
      "You see the lightning almost at once, so the wait is only the sound travelling to you. Multiply that time by the speed of sound to get the distance.",
    source: "JAMB 1988 Physics",
    question:
      "The speed of sound in air at sea-level is 340 m s⁻¹ while that of light is 300,000 km s⁻¹. How far (to the nearest metre) from the center of a thunderstorm is an observer who hears a thunder 2 s after a lightning flash?",
    options: ["170 m", "340 m", "600 m", "680 m"],
    key: 3,
    also: "JAMB set it again in 2025 with new numbers.",
    working: [
      "The flash and the thunder happen at the same time. Light is so fast that you see the flash almost immediately, so the 2 s is the time the sound takes to reach you.",
      "Given: speed of sound = 340 m/s, time = 2 s. Find: distance.",
      "Distance = speed × time = 340 × 2 = 680 m.",
    ],
    traps: [
      "340 m treats it like an echo and divides by two. An echo goes and comes back, but thunder only comes.",
      "170 m divides the speed by the time instead of multiplying.",
      "The 300,000 km/s is the speed of light. You don't need it, because the sound is what you waited for.",
    ],
    next: {
      source: "JAMB 1994 Physics",
      question:
        "The sound from a source traveled to the bottom of the sea and the echo was heard 4 s later. If the speed of sound in sea water is 1500 m s⁻¹, the depth of the sea is",
      options: ["6000 m", "3000 m", "1500 m", "375 m"],
      key: 1,
    },
  },
];

export const YOUTUBE_CHANNEL = "https://www.youtube.com/@studybondapp";

export function videoLesson(slug: string): VideoLesson | undefined {
  return VIDEO_LESSONS.find((video) => video.slug === slug);
}

export function videosForSubject(subject: string): VideoLesson[] {
  return VIDEO_LESSONS.filter((video) => video.subject === subject);
}

export function optionLetter(index: number): string {
  return "ABCDE"[index];
}

/** YouTube's large still, for search engines and link previews. Use this one
 *  address everywhere a search engine reads it. */
export function videoThumbnail(video: VideoLesson): string {
  return `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`;
}

/** The small still for lists. The upright video sits in its middle. */
export function videoStill(video: VideoLesson): string {
  return `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`;
}

/** The player: YouTube's no-cookie one, like the rest of the site. */
export function videoEmbedUrl(video: VideoLesson): string {
  return `https://www.youtube-nocookie.com/embed/${video.youtubeId}`;
}

/** 129 → "2:09" */
export function videoClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export type TranscriptPart = { at: number; text: string };

export function videoTranscript(video: VideoLesson): TranscriptPart[] {
  return (transcripts as Record<string, TranscriptPart[]>)[String(video.day)] ?? [];
}
