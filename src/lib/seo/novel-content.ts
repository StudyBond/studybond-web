/* The public study guide to JAMB's prescribed novel (/jamb/wounds-to-wings).

   Everything here is our own summary of the book, checked against the book
   itself. Quotes stay short (a line at most). No StudyBond questions on the
   book appear here: those stay inside the app. */

export const NOVEL = {
  slug: "wounds-to-wings",
  title: "Wounds to Wings",
  subtitle: "A Journey of Reclamation and Rise",
  author: "Samuel Adekoya",
  publisher: "Centurion Communication",
  exam: "2027 UTME",
  chapterCount: 11,
  /** Bump when the page's content changes. */
  dateModified: "2026-12-24",
  datePublished: "2026-12-24",
};

export const NOVEL_FACTS: { label: string; value: string }[] = [
  { label: "Author", value: "Samuel Adekoya" },
  { label: "Subtitle", value: "A Journey of Reclamation and Rise" },
  { label: "Chapters", value: "11" },
  { label: "Told by", value: "Ade, in the first person" },
  { label: "Set in", value: "Nigeria, in the present day" },
  { label: "Read for", value: "2027 UTME Use of English" },
];

export type NovelChapter = {
  n: number;
  title: string;
  /** One line, shown before the chapter is opened. */
  hook: string;
  summary: string[];
  /** Short things worth remembering from the chapter. */
  remember: string[];
};

export const NOVEL_CHAPTERS: NovelChapter[] = [
  {
    n: 1,
    title: "Reality Check",
    hook: "A trip to celebrate Ade's WAEC result ends at the hospital.",
    summary: [
      "Ade has just made eight A's and one B in WAEC, as he promised his father. As a reward, his father drives him and Uncle Deji to the zoo on a Monday morning. On the way, his father has a seizure at the wheel. Uncle Deji grabs the steering, swaps seats and races to the nearest hospital.",
      "While the nurses and doctors fight for his father's life, Ade waits and remembers. He recalls how he became friends with Jerry, and the lessons his father taught him about discipline, including the story of Agbara and Ara and their ten blocks.",
    ],
    remember: [
      "The novel opens on Uncle Deji's shout: \"He's choking, please!\"",
      "Ade's father measures success by how much of your potential you use.",
      "Ara succeeds with his blocks through discipline, not talent.",
    ],
  },
  {
    n: 2,
    title: "Fragility",
    hook: "Ade loses his father and blames himself.",
    summary: [
      "Uncle Deji comes back with the news: the doctors could not save Ade's father. Ade stops his uncle from phoning his wife, because saying it out loud would make it true. He blames himself for pushing for the trip.",
      "At home, he remembers his father, who called him \"Doctor\", and the blind drummer who first made him want to become an eye doctor. With no other relatives (his mother had been raised in an orphanage), Ade goes to live with Uncle Deji, his father's only sibling. The chapter closes with the autopsy result.",
    ],
    remember: [
      "Ade's dream: to become an ophthalmologist (an eye doctor).",
      "Uncle Deji has two children, David and Simi.",
      "The autopsy says Ade's father died of asphyxia.",
    ],
  },
  {
    n: 3,
    title: "The Tides",
    hook: "Life in Uncle Deji's house, and a pay packet that never arrives.",
    summary: [
      "Mrs Deji, a lawyer who also runs a drinks business, welcomes Ade, and Simi makes him feel at home. But Mrs Deji earns more than her husband and lets everyone know it. After a year of house chores, Ade chooses to learn a skill and trains in graphic design under Mr Gideon, where he meets Amaka, who is waiting to study Nursing.",
      "To buy a laptop, Ade works in Mrs Deji's shop. On pay day she hands him a receipt instead: she has spent his pay on foodstuff for the house. Soon he is told to quit his training and hawk on the street. Simi keeps his dream alive with a Medicine book every Friday, and one night she hands him a letter from Mr Fredrick.",
    ],
    remember: [
      "Ade picks a skill because a skilled person is hard to replace.",
      "Mr Gideon says jotting instead of practising is \"pouring water into a tightly knitted basket\".",
      "Mr Fredrick is the counsellor at Simi's school.",
    ],
  },
  {
    n: 4,
    title: "Reasons and Reality",
    hook: "A morning with Mr Fredrick, then a wrap of white powder.",
    summary: [
      "In Mr Fredrick's library, Ade trips and falls forward, and Mr Fredrick takes it for a Yoruba greeting and praises his regard for culture. Mr Fredrick shows him his time management chart and teaches through stories: a nurse sorting casualties, and a hunter who faces a wolf. His advice is to tell your story with scars, not open wounds. He gives Ade a small Nokia phone.",
      "Ade changes how he looks at his troubles, and Uncle Deji's return brings peace for a while. Then Mrs Deji's necklace goes missing. When the boys' bags are searched, a wrap of white powder turns up in Ade's. David calls it cocaine, Uncle Deji threatens to call the NDLEA, and Mrs Deji says Ade must leave.",
    ],
    remember: [
      "The Nokia phone matters later. Watch it.",
      "The book never says who put the powder in Ade's bag.",
    ],
  },
  {
    n: 5,
    title: "Through the Milestone",
    hook: "Thrown out, Ade turns down Jerry's offer and spends the night at a hotel gate.",
    summary: [
      "Ade walks the streets looking for work. Mr Fredrick has moved away, and no shop will hire him. He rests outside The Pathfinder Orphanage and thinks of how his parents met. He decides that what is happening to him has a purpose.",
      "Jerry, his old school friend, pulls up in a car with three of his \"guys\" and offers him a way out: a gang living on robbery. He shows Ade bundles of cash, and Ade spots a pistol. Ade refuses. A gun is pressed to his head before he is let go. He runs until he reaches a hotel and hides by the gate. He switches on his phone's recorder to sing, and overhears a man named Dominic Otche boasting about a killing.",
    ],
    remember: [
      "Jerry's \"mature tree\" stands for quick money from crime.",
      "Ade never meant to record the men. He wanted to sing.",
    ],
  },
  {
    n: 6,
    title: "Gratitude",
    hook: "Mr Nagoma finds Ade at the gate and takes him in.",
    summary: [
      "In the morning a Hausa man with a torchlight finds Ade at the gate. This is Mr Nagoma, from Katsina State. Ade takes him for the gateman, but he is Mrs Bunmi's driver, and he also owns a water factory and a poultry farm of his own.",
      "Mrs Bunmi owns the hotel, and she is in detention: a business partner has accused her of murder. Mr Nagoma gives Ade a job at his water factory. When Ade prostrates to thank him, Mr Nagoma, like Mr Fredrick before him, praises the boy for keeping his culture.",
    ],
    remember: [
      "In Mr Nagoma's culture, Nagoma means \"the tenth child\".",
      "Mrs Bunmi pushed her driver to build something of his own.",
    ],
  },
  {
    n: 7,
    title: "The Verdict",
    hook: "In court, Ade takes the biggest risk of his life.",
    summary: [
      "Mrs Bunmi Akintunde stands trial, defended by Barrister Jide. The case is going Mr Dominic's way, and Ade realises that Mr Dominic is the man he heard at the hotel gate. Mr Nagoma warns that the recording is too muffled to use.",
      "Ade stands up in court anyway. With the bailiff's audio equipment, the recording is played clearly, and the truth comes out.",
    ],
    remember: [
      "Ade speaks because staying quiet would trouble his conscience.",
    ],
  },
  {
    n: 8,
    title: "The Written Words",
    hook: "Mrs Bunmi is free, and Ade gets a new family.",
    summary: [
      "This is the only chapter that opens with a quotation, a line from the author himself. At a gathering after the trial, Mrs Bunmi thanks everyone, and we learn how the case began. She, Mr Dominic and Clara were partners in De-Classic Group, and Mr Dominic accused her of killing Clara to raise her shares. Barrister Jide speaks about corruption and the courage to speak up.",
      "Ade starts to tell his story and breaks down. Mrs Bunmi asks to adopt him as her son. Within months he is studying Medicine and Surgery at one of the best universities in Nigeria. He becomes an ophthalmologist and later founds his own hospital.",
    ],
    remember: [
      "Barrister Jide: \"It takes just one eagle to scatter the peaceful gathering of chicks.\"",
      "Prison taught Mrs Bunmi to value her liberty most.",
    ],
  },
  {
    n: 9,
    title: "The Four Letters of 'Love'",
    hook: "A car ride full of lessons, and a familiar face at a traffic light.",
    summary: [
      "Years later, Ade, Mrs Bunmi (now \"Mum\") and Mr Nagoma drive out to visit a prison, to celebrate the new eye hospital by giving. On the way, Mum talks about giving, purpose and marriage, which she calls a lifetime course.",
      "At a traffic light, a boy selling oranges reminds Ade of his own hawking days. Then a young lady selling cold drinks comes to the window. It is Simi. She joins them on the trip.",
    ],
    remember: [
      "Mum: what matters in a gift is the mind behind it.",
      "The orange and apple seed: love alone does not change a person's character.",
    ],
  },
  {
    n: 10,
    title: "The Cost of Freedom",
    hook: "Inside the prison, Ade meets Jimmy, and then Jerry.",
    summary: [
      "At the prison, Officer Duke guides them through. Ade talks with Jimmy, an artist jailed for drug trafficking, about beating a bad habit by putting a good one in its place. To Ade, the inmates are dreams denied the time to grow.",
      "In the high-risk wing, a man who can barely stand turns out to be Jerry. His leg was damaged by a bullet, and he weeps: \"I failed my generation.\" As the visitors leave, he cries out, \"Had I known!\"",
    ],
    remember: [
      "An inmate quotes Mahatma Gandhi on freedom.",
      "Jerry's end is the cost of the shortcut he chose in Chapter 5.",
    ],
  },
  {
    n: 11,
    title: "Collision",
    hook: "Ade's past and present meet in his own hospital.",
    summary: [
      "Simi tells Ade what became of her family. Mrs Deji went blind after an eye infection and the surgery that followed it. Her business collapsed after she was duped. Uncle Deji is battling an addiction, and David is abroad and never calls. Ade decides to operate on Mrs Deji himself, and keeps his part a secret, with Dr Eze speaking to the family.",
      "The surgery works. When Mrs Deji can see again, she learns that her surgeon is Ade, the boy she once sent away. She says sorry. Ade answers, \"Thank you for the pain.\" Uncle Deji walks up in tears, the two embrace, and the broken family bond is mended.",
    ],
    remember: [
      "The team gave Mrs Deji only a 30% chance of seeing again.",
      "\"Collision\" is the meeting of Ade's past and present.",
    ],
  },
];

/* Ade's fortunes through the book: our own reading, not a measurement.
   0 = lowest point, 100 = highest. The page says so next to the chart. */
export type JourneyPoint = { at: string; chapter: number; level: number; note: string; label?: string };

export const NOVEL_JOURNEY: JourneyPoint[] = [
  { at: "Ch 1", chapter: 1, level: 80, note: "Eight A's in WAEC and a trip to the zoo.", label: "WAEC result" },
  { at: "Ch 1", chapter: 1, level: 30, note: "His father's seizure on the road." },
  { at: "Ch 2", chapter: 2, level: 20, note: "His father dies. Ade moves to Uncle Deji's house.", label: "Father dies" },
  { at: "Ch 3", chapter: 3, level: 14, note: "His pay is spent, and he is sent to hawk." },
  { at: "Ch 4", chapter: 4, level: 44, note: "Mr Fredrick's library gives him hope." },
  { at: "Ch 4", chapter: 4, level: 10, note: "The powder in his bag. He is sent out." },
  { at: "Ch 5", chapter: 5, level: 4, note: "A gun to his head, a night at a hotel gate.", label: "Lowest point" },
  { at: "Ch 6", chapter: 6, level: 40, note: "Mr Nagoma takes him in and gives him work." },
  { at: "Ch 7", chapter: 7, level: 58, note: "His recording frees Mrs Bunmi." },
  { at: "Ch 8", chapter: 8, level: 86, note: "Adopted. He becomes an eye doctor.", label: "Adopted" },
  { at: "Ch 9", chapter: 9, level: 82, note: "He finds Simi hawking at a traffic light." },
  { at: "Ch 10", chapter: 10, level: 76, note: "He sees where Jerry's shortcut led." },
  { at: "Ch 11", chapter: 11, level: 96, note: "He restores Mrs Deji's sight and forgives.", label: "Restores her sight" },
];

export type NovelPerson = { name: string; role: string };

export const NOVEL_CAST: { group: string; people: NovelPerson[] }[] = [
  {
    group: "Ade and his family",
    people: [
      { name: "Ade (Ade Deji)", role: "The narrator and main character. An orphan who dreams of becoming an eye doctor." },
      { name: "Ade's father", role: "A secretary who calls his son \"Doctor\". His death starts the story." },
      { name: "Uncle Deji", role: "His father's only sibling. Takes Ade in, then sends him out." },
      { name: "Mrs Deji", role: "Uncle Deji's wife, a lawyer with a drinks business. Hard on Ade." },
      { name: "Simi (Similoluwa)", role: "Ade's young cousin, kind to him from start to end." },
      { name: "David", role: "Ade's cousin, the one who names the powder cocaine." },
    ],
  },
  {
    group: "The people who lift him",
    people: [
      { name: "Mr Fredrick", role: "Simi's school counsellor. Teaches Ade planning and gives him a phone." },
      { name: "Mr Nagoma", role: "A Hausa man from Katsina State, Mrs Bunmi's driver, with a factory of his own. Takes Ade in." },
      { name: "Mrs Bunmi Akintunde", role: "Owns the hotel and leads De-Classic Group. Adopts Ade." },
      { name: "Barrister Jide", role: "Mrs Bunmi's lawyer. Speaks against corruption." },
      { name: "Mr Gideon", role: "Ade's boss at graphic design training." },
      { name: "Amaka", role: "A fellow trainee waiting to study Nursing. Reads with Ade." },
    ],
  },
  {
    group: "Friends, rivals and others",
    people: [
      { name: "Jerry", role: "Ade's school friend who chooses robbery. Ade's foil." },
      { name: "Mr Dominic Otche", role: "Mrs Bunmi's partner, who accuses her of murder until Ade's recording exposes him." },
      { name: "Clara", role: "The partner whose death leads to the trial." },
      { name: "Officer Duke", role: "The officer who guides the prison visit." },
      { name: "Jimmy", role: "An artist in prison, whom Ade advises on breaking a bad habit." },
      { name: "Dr Eze", role: "The eye doctor who speaks to the Deji family while Ade stays hidden." },
    ],
  },
];

export type NovelTheme = { name: string; text: string; where: string };

export const NOVEL_THEMES: NovelTheme[] = [
  {
    name: "Triumph over adversity",
    text: "The big one. Ade is grieving, mistreated, falsely accused, thrown out and threatened, and he still rises. The title says it: wounds become wings.",
    where: "The whole book, from Chapter 1 to Chapter 11",
  },
  {
    name: "Discipline and hard work",
    text: "Talent is not enough. Success comes from planning, small daily steps and keeping going.",
    where: "Ara's ten blocks in Chapter 1; Mr Fredrick's chart and sticky notes in Chapter 4",
  },
  {
    name: "The get-rich-quick spirit",
    text: "The shortcut looks sweet but ends badly. Jerry takes it, Ade refuses it, and their endings show the difference.",
    where: "Jerry's offer in Chapter 5; his prison cell in Chapter 10",
  },
  {
    name: "Family beyond blood",
    text: "The people who wound Ade are his relatives. The ones who raise him up are strangers who choose to treat him as their own.",
    where: "Mr Nagoma and Mrs Bunmi, against the Dejis",
  },
  {
    name: "Forgiveness",
    text: "Ade repays pain with kindness. He heals the woman who hurt him and thanks her for the pain.",
    where: "Ade and Mrs Deji in Chapter 11",
  },
  {
    name: "Speaking up against wrong",
    text: "Silence lets corruption grow. One person telling the truth can save another's life.",
    where: "Ade in court; Barrister Jide's speech in Chapter 8",
  },
  {
    name: "Respect for culture",
    text: "Ade's Yoruba greeting is praised by an Igbo man and a Hausa man. Your culture is worth keeping, and other people's are worth honouring.",
    where: "Mr Fredrick in Chapter 4; Mr Nagoma in Chapter 6",
  },
  {
    name: "Purpose",
    text: "Ade reads meaning into his suffering. Nothing that happens to him is wasted, and his life ends up serving others.",
    where: "The orphanage in Chapter 5; the eye hospital",
  },
  {
    name: "Love and marriage",
    text: "Love is chosen and practised, not just felt. Choosing a partner takes more than love alone.",
    where: "The car ride with Mum and Mr Nagoma in Chapter 9",
  },
];

export type NovelDevice = { name: string; text: string; line?: string };

export const NOVEL_STYLE: NovelDevice[] = [
  {
    name: "First-person narration",
    text: "Ade tells his own story, looking back on it as a grown man. We see everything through his eyes.",
  },
  {
    name: "Starting in the middle of things",
    text: "The book opens on a shout for help, before we know where the family was going. The background comes after.",
  },
  {
    name: "Flashback",
    text: "Ade keeps going back in time: memories in the hospital waiting room, and his father's story of how he met Ade's mother.",
  },
  {
    name: "Stories within the story",
    text: "Characters teach through short tales: Agbara and Ara's blocks, the nurse and her casualties, the hunter and the wolf, the man who plants the wrong seed.",
  },
  {
    name: "Quotations",
    text: "Characters quote famous people, among them Warren Buffett, André Gide, Norman Cousins, Mahatma Gandhi and John Lennon. Chapter 8 opens with the author's own line.",
  },
  { name: "Personification", text: "Things are given human actions.", line: "the road stretched before us, serenaded with the drone of the engine" },
  { name: "Simile", text: "A comparison with like or as.", line: "My story started like an interesting book interrupted by trials." },
  { name: "Antithesis", text: "Two opposite ideas set side by side.", line: "the big brain full of knowledge of laws, but the small heart that broke them with ease" },
  { name: "Paradox", text: "A statement that sounds impossible but holds a truth.", line: "I married myself and gave birth to myself." },
  {
    name: "Irony",
    text: "The woman who could not see the boy's future gets her sight back from him.",
  },
];

export const NOVEL_PLACES: { place: string; text: string }[] = [
  { place: "The hospital", text: "Where the story starts with a death, and where it ends with a healing." },
  { place: "Uncle Deji's house", text: "Chores, hawking, and the powder in the bag." },
  { place: "Mr Fredrick's library", text: "Books, sticky notes and the lessons that change Ade's thinking." },
  { place: "The Pathfinder Orphanage", text: "Where Ade rests on the night he is sent out, and finds a purpose." },
  { place: "Mrs Bunmi's hotel", text: "The gate where he sleeps, and the home he gains." },
  { place: "The courtroom", text: "Where Ade's recording turns the trial." },
  { place: "The prison", text: "Where Ade meets Jimmy, and sees Jerry again." },
];

/** What JAMB's questions on a set novel usually ask about. No questions shown. */
export const NOVEL_QUESTION_KINDS: string[] = [
  "What happens, and in what order",
  "Who said a line, and to whom",
  "Why a character did something",
  "What a word means in its sentence",
  "Figures of speech in a quoted line",
  "Themes, the title and the setting",
  "The author, the narrator and the main character",
];

export const NOVEL_TIPS: string[] = [
  "Read the whole book at least twice. A summary helps you revise, but the questions come from details in the text.",
  "Keep a list of characters as you read, with one line on what each one does.",
  "Note who says the lines people remember. \"Who said this?\" is a favourite kind of question.",
  "Learn the 11 chapter titles and what happens in each one.",
  "When you meet a hard word, work out its meaning from the sentence around it, then check it in a dictionary.",
];

export const NOVEL_FAQ: { question: string; answer: string }[] = [
  {
    question: "Who wrote Wounds to Wings?",
    answer:
      "**Samuel Adekoya**, a writer and registered nurse. Its full title is *Wounds to Wings: A Journey of Reclamation and Rise*, and it is his first book.",
  },
  {
    question: "Is Wounds to Wings the JAMB novel for the 2027 UTME?",
    answer:
      "Yes. It is the prescribed reading text for Use of English in the 2027 UTME. It takes over from *The Lekki Headmaster*.",
  },
  {
    question: "Does StudyBond have practice questions on Wounds to Wings?",
    answer:
      "Yes. Our JAMB English papers include questions we wrote on the book, from the first chapter to the last, each with the answer explained. They are marked as StudyBond questions, because JAMB has not set any on this book yet. You can [start a free JAMB paper](/signup?board=JAMB).",
  },
  {
    question: "What is Wounds to Wings about?",
    answer:
      "Ade loses his father after his WAEC exams and goes to live with his uncle's family, where he is mistreated, then thrown out over drugs found in his bag. He refuses a friend's offer to join a gang of robbers, helps clear an innocent woman of murder, is adopted by her, and becomes an eye surgeon. In the end he restores the sight of the aunt who once sent him away.",
  },
  {
    question: "Who is the main character in Wounds to Wings?",
    answer: "**Ade** (Ade Deji). He is also the narrator: the whole story is told in his own words.",
  },
  {
    question: "How many chapters does Wounds to Wings have?",
    answer:
      "11: Reality Check, Fragility, The Tides, Reasons and Reality, Through the Milestone, Gratitude, The Verdict, The Written Words, The Four Letters of 'Love', The Cost of Freedom, and Collision.",
  },
  {
    question: "What are the main themes of Wounds to Wings?",
    answer:
      "Triumph over adversity runs through the whole book. Others are discipline and hard work, the get-rich-quick spirit, family beyond blood, forgiveness, speaking up against wrong, respect for culture, purpose, and love and marriage.",
  },
  {
    question: "Where is Wounds to Wings set?",
    answer:
      "In Nigeria, in the present day. No city is named, but the clues are clear: mobile phones and laptops, naira prices, WAEC, the NDLEA, and characters who are Yoruba, Igbo and Hausa.",
  },
  {
    question: "How many JAMB questions come from the novel?",
    answer:
      "Usually about 10 of the 60 Use of English questions, in the first part of the paper. See how the whole paper is laid out on our [JAMB Use of English page](/jamb/english).",
  },
];
