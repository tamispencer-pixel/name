// Comprehensive data for Syllabus, Encyclopedia, Almanac, Math Charts, Financial Station, Phonics, State Agencies, and Relaxation Audio

export interface SyllabusModule {
  week: number;
  title: string;
  theme: string;
  targetAges: string;
  coreObjectives: string[];
  vocabularyWords: string[];
  lifeLesson: string;
  practicalActivity: string;
  directorNote: string;
}

export interface EncyclopediaArticle {
  id: string;
  title: string;
  category: "science_nature" | "history_civics" | "language_speech" | "moral_discernment" | "special_needs";
  summary: string;
  readingTime: string;
  content: string[];
  keyTerms: { term: string; definition: string }[];
  lifeTakeaway: string;
}

export interface AlmanacEntry {
  category: "calendar_seasons" | "geography_states" | "park_nutrition" | "emergency_disaster" | "youth_organizations";
  title: string;
  subtitle: string;
  highlights: string[];
  dataPoints: { label: string; value: string }[];
}

export interface PhonicsStory {
  id: string;
  title: string;
  gradeLevel: string;
  theme: string;
  summary: string;
  paragraphs: string[];
  targetWords: {
    word: string;
    syllables: string;
    phonetic: string;
    definition: string;
    example: string;
  }[];
  comprehensionQuestions: {
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }[];
}

export interface StateAgencyResource {
  id: string;
  state: "California" | "Mississippi" | "National / Federal";
  name: string;
  department: string;
  focusArea: string;
  phone: string;
  website: string;
  description: string;
  servicesProvided: string[];
  eligibility: string;
  directorRecommendation: string;
}

// -------------------------------------------------------------
// 1. MASTER SYLLABUS DATA (A Place Where There's Hope)
// -------------------------------------------------------------
export const MASTER_SYLLABUS_WEEKS: SyllabusModule[] = [
  {
    week: 1,
    title: "Manners, Self-Respect & The First Impression",
    theme: "Personal Dignity & Etiquette",
    targetAges: "Ages 10 - 24 (All Tiers)",
    coreObjectives: [
      "Master the 5 non-negotiable courtesies: 'Yes Ma'am/Sir', 'Please', 'Thank you', 'Excuse me', and eye contact.",
      "Understand why respect for parents and elders protects youth from street traps.",
      "Practice dignified posture, handshake, and active listening without eye-rolling or slouching."
    ],
    vocabularyWords: ["Courtesy", "Integrity", "Dignity", "Composure", "Respect"],
    lifeLesson: "How you carry yourself in the first 30 seconds determines whether people open doors for you or lock them.",
    practicalActivity: "Roleplay: Entering an office, speaking to an elder, and greeting a teacher with clear articulation.",
    directorNote: "Growing up, people told us to be quiet. But here, you learn how to carry yourself so people WANT to listen to you."
  },
  {
    week: 2,
    title: "Personal Hygiene, Grooming & Daily Self-Care",
    theme: "Caring for Your Temple",
    targetAges: "Ages 10 - 24",
    coreObjectives: [
      "Establish a daily hygiene routine: bathing, dental care, deodorant, clean clothes, hair grooming.",
      "Overcome hygiene insecurities with zero shame and free sanctuary care packs.",
      "Understand the connection between clean habits, mental alertness, and self-confidence."
    ],
    vocabularyWords: ["Hygiene", "Grooming", "Sanitation", "Presentation", "Self-Worth"],
    lifeLesson: "You don't need expensive designer clothes to be clean, sharp, and respected. Cleanliness is free royalty.",
    practicalActivity: "Build your personalized Daily Hygiene Checklist & pick up your free grooming kit from the sanctuary locker.",
    directorNote: "Annita taught me: keep your body washed, your clothes neat, and your hands clean no matter what couch you're sleeping on."
  },
  {
    week: 3,
    title: "Vocabulary of Power vs. Street Slang",
    theme: "Language & Articulation",
    targetAges: "Ages 12 - 24",
    coreObjectives: [
      "Recognize how casual profanity and aggressive slang shut down opportunities.",
      "Translate street tension into de-escalating professional speech.",
      "Expand everyday vocabulary with 25 'Words of Power' that command respect."
    ],
    vocabularyWords: ["Articulate", "Discernment", "Perspective", "Eloquent", "Resolution"],
    lifeLesson: "When you curse when angry, you give your power away. When you speak with calm vocabulary, you control the room.",
    practicalActivity: "Interactive 'Street Slang to Boardroom' Translation game in the learning lab.",
    directorNote: "Words have power to bless or curse. When they tell you 'you talk too much,' learn to speak words that change things."
  },
  {
    week: 4,
    title: "Dealing with Bullies, Peer Pressure & The Street Trap",
    theme: "Emotional Armor & Decision Making",
    targetAges: "Ages 10 - 18",
    coreObjectives: [
      "Identify the true root of bullying: insecurity, projection, and pain.",
      "Learn non-violent de-escalation tactics that protect your safety and your future.",
      "Recognize the dangerous cost of 'being easily led astray' by friends carrying weapons or drugs."
    ],
    vocabularyWords: ["De-escalation", "Boundary", "Accountability", "Vulnerability", "Courage"],
    lifeLesson: "Walking away from a fight isn't being soft—it's being smart enough not to trade 20 years in prison for 20 seconds of pride.",
    practicalActivity: "Scenario drill: What to do when someone steps on your shoes or tries to hand you a bag with contraband.",
    directorNote: "If someone cursed or disrespected you, it hurts. But giving in to that rage destroys YOU, not them. Keep your peace."
  },
  {
    week: 5,
    title: "Sam & Annita's Market Rules: Surviving & Hustling Right",
    theme: "Real-Life Survival & Budgeting",
    targetAges: "Ages 14 - 24",
    coreObjectives: [
      "Understand the difference between illegal street hustling and legal independent survival.",
      "Master Sam & Annita's Market Strategy: how to budget a paycheck, buy real food, and bag it up.",
      "Learn the golden rule: 'When you got money and you need something, you act like you're broke so you can save.'"
    ],
    vocabularyWords: ["Budget", "Necessity", "Expenditure", "Surplus", "Emergency Fund"],
    lifeLesson: "Having cash in your pocket is not an excuse to spend it. The quietest person with $500 in savings sleeps best.",
    practicalActivity: "Calculate a $200 grocery budget for two weeks with wholesome staples using our Financial Calculator.",
    directorNote: "Annita took me to the grocery market on payday and showed me: pay this bill first, buy this food, put the rest away."
  },
  {
    week: 6,
    title: "Math in the Real World: Money, Time & Measurements",
    theme: "Applied Mathematics",
    targetAges: "Ages 10 - 24",
    coreObjectives: [
      "Master core operations: Multiplications (1-12), Divisions, Additions, and Subtractions.",
      "Calculate sales tax, store discounts, and making exact change without relying blindly on a cash register.",
      "Understand hourly wages, timecards, and how much money you earn after taxes."
    ],
    vocabularyWords: ["Product", "Quotient", "Dividend", "Deduction", "Net Income"],
    lifeLesson: "If you don't know your math, people will cheat you out of your hard-earned dollars every single day.",
    practicalActivity: "Speed drill on the World Math Chart & Register Change Challenge.",
    directorNote: "Math isn't just schoolwork; it's how you make sure your landlord and your employer treat you fairly."
  },
  {
    week: 7,
    title: "Reading to Understand: Phonics, Comprehension & Discovery",
    theme: "Literacy & Intellectual Freedom",
    targetAges: "Ages 10 - 24",
    coreObjectives: [
      "Overcome reading anxiety through built-in audio read-along and speech pronunciation verification.",
      "Break down multi-syllable words into phonetic sound units.",
      "Read real-life inspirational biographies to understand how others made a difference."
    ],
    vocabularyWords: ["Phonics", "Comprehension", "Context", "Synthesis", "Inference"],
    lifeLesson: "When you read to understand, nobody can deceive you with fine print or empty promises.",
    practicalActivity: "Interactive read-aloud session with the Built-in Phonics Companion with microphone verification.",
    directorNote: "When I was young, finding things that intrigued me made me want to read. Once you read about life, you never stop."
  },
  {
    week: 8,
    title: "Disappointment, Accountability & Making Things Right",
    theme: "Character & Reconciliation",
    targetAges: "Ages 12 - 24",
    coreObjectives: [
      "Understand how it feels when someone expected greatness from you and you disappointed them.",
      "Recognize the destructive ripple effects of dishonesty on parents, foster families, and mentors.",
      "Learn the 4-step sincere apology and restorative action plan."
    ],
    vocabularyWords: ["Remorse", "Reconciliation", "Restitution", "Maturity", "Trustworthiness"],
    lifeLesson: "A mistake doesn't define you, but how you own up to it and repair the damage tells the world who you are.",
    practicalActivity: "Write a restorative letter to someone you hurt or disappointed, asking how you can rebuild trust.",
    directorNote: "People were disappointed in us not because we were worthless, but because they knew we had greatness in us."
  },
  {
    week: 9,
    title: "Neurodiversity, ADHD & Finding Your God-Given Discernment",
    theme: "Special Needs & Brain Strengths (Counselor / Volunteer Referral)",
    targetAges: "Ages 10 - 24",
    coreObjectives: [
      "Understand ADHD, hyperactivity, and sensory processing without stigma or shame.",
      "Discover how a racing mind can be redirected into creative genius, athletics, or leadership.",
      "Connect by appointment or referral with assigned county counselors, qualified volunteers, or college mentors (Pending MOU / TBA)."
    ],
    vocabularyWords: ["Neurodiversity", "Discernment", "Focus", "Hyperactivity", "Accommodation"],
    lifeLesson: "They told you you couldn't sit still and talk too much. God gave you high energy; let's channel it into greatness.",
    practicalActivity: "Take the Learning Style & Gift Discovery inventory to find your best study environment.",
    directorNote: "Specialized tutoring and adaptive learning are coordinated by referral through assigned counselors, college students, and volunteers. Never let anyone say you can't learn."
  },
  {
    week: 10,
    title: "Expectant & Parenting Youth: Counselor Referrals, DCFS & Rights",
    theme: "Family Care & Official Counselor Referral (Pending / TBA)",
    targetAges: "Ages 14 - 24",
    coreObjectives: [
      "Understand your legal rights under state DCFS, Prop 36 court diversion, and family protection laws.",
      "Coordinate confidential referrals with assigned DCFS/Prop 36 counselors and parent/guardian support networks.",
      "Learn infant care basics: safe sleeping, nutrition, diapering, and emotional bonding."
    ],
    vocabularyWords: ["Diversion", "Guardianship", "Nursery", "Pre-natal", "Advocacy"],
    lifeLesson: "Becoming a parent early is hard, but you are not alone. With community wrap-around referrals and counselor support, you and your baby can thrive.",
    practicalActivity: "Review the Expectant & Parenting Teen Referral Checklist with your assigned counselor or parent/guardian.",
    directorNote: "Expectant and parenting youth are connected by official referral to accredited county counselors and verified alternative school programs so they can finish their education in dignity and privacy."
  },
  {
    week: 11,
    title: "Community Anchors: Multi-State Parks, Libraries & HHS MOU Readiness",
    theme: "Community Resilience & Civic Life (Pending MOU / TBA)",
    targetAges: "Ages 10 - 24",
    coreObjectives: [
      "Understand how public libraries and regional parks partner with 501(c)(3) organizations through formal Memorandums of Understanding (MOUs).",
      "Learn how community centers and emergency shelters support families during school breaks and emergencies.",
      "Explore historical youth movements: Boy Scouts, Girl Scouts, 4-H, and civic leadership."
    ],
    vocabularyWords: ["Civic", "Sanctuary", "Resilience", "Infrastructure", "Recreation"],
    lifeLesson: "A strong community builds respectful partnerships with public libraries, parks, and health services. Be an anchor.",
    practicalActivity: "Review the Multi-State Community Resource Directory and identify verified public youth support agencies.",
    directorNote: "All regional park and library appearances are scheduled in strict compliance with Department of Health and Human Services (HHS) and county MOU approvals (Pending / To Be Announced)."
  },
  {
    week: 12,
    title: "Second Chances Academy: Teen Talk, Expressions & Voices Graduation",
    theme: "Leadership, Expressions & Youth Voices",
    targetAges: "Ages 10 - 24",
    coreObjectives: [
      "Demonstrate mastery of the 9 Core Character Pillars: Love, Joy, Peace, Patience, Kindness, Goodness, Faithfulness, Gentleness, Self-Control.",
      "Present your completed Portfolio: Resume, Budget Plan, Restorative Certificate, and Reading Log.",
      "Receive the $500 HHS Youth Ambassador Stipend & Peer Mentor Credential."
    ],
    vocabularyWords: ["Ambassador", "Credential", "Expression", "Legacy", "Stewardship"],
    lifeLesson: "You came in looking for a chance before the streets took you. You leave as a leader equipped to pull others up.",
    practicalActivity: "Graduation ceremony, official certificate signing by the Founder & Executive Director, and pinning.",
    directorNote: "Every young person deserves mentors in their corner who believe in their future. Now it's our turn to pay it forward to every participant who walks in."
  }
];

// -------------------------------------------------------------
// 2. ENCYCLOPEDIA ARTICLES DATA
// -------------------------------------------------------------
export const ENCYCLOPEDIA_ARTICLES: EncyclopediaArticle[] = [
  {
    id: "enc-hygiene-biology",
    title: "Human Biology, Sweat Glands & The Science of Hygiene",
    category: "science_nature",
    summary: "Why our bodies produce odor, how sweat glands operate during adolescence, and the scientific reasons daily hygiene protects your health.",
    readingTime: "4 min read",
    content: [
      "During puberty and adolescence (typically between ages 10 and 16), the endocrine system triggers the activation of apocrine sweat glands. Unlike eccrine sweat glands which produce mostly water to cool you down, apocrine glands release a thicker, nutrient-rich fluid in areas like the armpits and groin.",
      "Bacteria that live naturally on human skin feed on this fluid. As the bacteria break down proteins and lipids, they produce chemical byproducts—primarily volatile sulfur and fatty acids—which create what we recognize as body odor.",
      "Daily washing with soap and warm water physically breaks down the bacterial colonies and washes away skin sebum. Applying antiperspirant or deodorant afterward creates a barrier that halts bacterial growth for 24 to 48 hours.",
      "Dental hygiene is equally vital: bacteria left on teeth feed on sugars, producing lactic acid that dissolves tooth enamel. Brushing twice daily for two minutes removes the biofilm (plaque) before it can harden into tartar.",
      "Taking care of your hygiene isn't vanity—it is basic biological self-defense that prevents infections, boosts self-esteem, and ensures people feel comfortable around you."
    ],
    keyTerms: [
      { term: "Apocrine Gland", definition: "Specialized sweat gland activated during puberty that secretes protein-rich fluid." },
      { term: "Biofilm (Plaque)", definition: "A sticky coating of bacteria that forms on teeth and must be brushed off daily." },
      { term: "Endocrine System", definition: "The body's network of hormone glands regulating growth, metabolism, and mood." }
    ],
    lifeTakeaway: "A clean body gives you an invisible shield of dignity. Annita always said: keep yourself clean, regardless of where you rest your head."
  },
  {
    id: "enc-brain-adhd",
    title: "The Neurodivergent Brain: ADHD, Hyperactivity & God-Given Energy",
    category: "special_needs",
    summary: "Understanding how dopamine regulation affects attention, why children with ADHD aren't 'bad', and how hyper-focus can be channeled into extraordinary gifts.",
    readingTime: "5 min read",
    content: [
      "Attention Deficit Hyperactivity Disorder (ADHD) is not a lack of intelligence, nor is it a character flaw. It is a neurodevelopmental difference in the way the brain processes dopamine and norepinephrine—the neurotransmitters responsible for motivation, reward, and executive function.",
      "In a neurodivergent brain, dopamine levels in the prefrontal cortex drop quickly when doing repetitive or boring tasks. This causes restlessness, fidgeting, and a natural craving for stimulation. When teachers or parents say 'sit still and be quiet,' they often don't realize the brain is physically searching for neurochemical fuel.",
      "However, when someone with ADHD encounters something they find genuinely interesting—music, hands-on mechanical work, storytelling, athletics, or crisis resolution—their brain enters a state called 'hyper-focus.' In hyper-focus, people with ADHD often outperform neurotypical peers in creativity and problem-solving speed.",
      "Historically, many of the world's greatest innovators, musicians, and leaders had ADHD or similar traits. Instead of punishing children for moving, educators and mentors are learning to provide sensory tools, structured movement breaks, and project-based learning.",
      "Accredited county special education counselors, college student mentors, and qualified volunteers (by appointment or official referral) help connect youth with individualized educational plans (IEPs) that celebrate these unique minds."
    ],
    keyTerms: [
      { term: "Dopamine", definition: "A brain neurotransmitter that governs attention, motivation, and feelings of reward." },
      { term: "Executive Function", definition: "The mental processes that enable us to plan, focus, remember instructions, and juggle tasks." },
      { term: "Hyper-Focus", definition: "An intense state of deep concentration on subjects or activities that engage a person's curiosity." }
    ],
    lifeTakeaway: "Don't let anyone shut down your energy and call you bad. That restlessness is raw horsepower waiting for the right steering wheel."
  },
  {
    id: "enc-civil-rights-youth",
    title: "Youth on the Frontlines: The Children's Crusade & Civil Rights",
    category: "history_civics",
    summary: "How thousands of middle and high school students in 1963 marched in Birmingham to change American history, proving young voices hold immense power.",
    readingTime: "5 min read",
    content: [
      "In May 1963, in Birmingham, Alabama, the movement for racial justice appeared stalled. Many adult protesters faced immediate retaliation: their employers would fire them, and banks would foreclose on their mortgages if they marched.",
      "Rev. Dr. Martin Luther King Jr. and organizer James Bevel made a daring decision: invite the youth. Thousands of students—some as young as 9, up to high school seniors—gathered at 16th Street Baptist Church.",
      "Over four days, over 1,000 children walked out of school in peaceful protest against segregation. They faced police dogs, high-pressure fire hoses, and mass arrests with calm singing and spiritual hymns.",
      "Images of brave young people standing peaceful against water hoses shocked the world. President John F. Kennedy saw the photos and declared that civil rights had become a moral issue. Within months, Birmingham desegregated, and the landmark Civil Rights Act of 1964 was introduced.",
      "This history proves that young people are not just the leaders of tomorrow—they are powerful changemakers today when they choose dignity, courage, and peaceful moral resolve over violence."
    ],
    keyTerms: [
      { term: "Children's Crusade", definition: "May 1963 march in Birmingham where youth walked out to demand equal civil rights." },
      { term: "Non-Violent Resistance", definition: "Achieving social change through peaceful demonstrations, boycotts, and moral persuasion." },
      { term: "Civil Rights Act of 1964", definition: "Federal law prohibiting discrimination on the basis of race, color, religion, sex, or national origin." }
    ],
    lifeTakeaway: "Your age does not limit your impact. When you stand up for what is right with manners and composure, the whole world listens."
  },
  {
    id: "enc-language-power",
    title: "The Architecture of Speech: Grammar, Spelling & Words of Dignity",
    category: "language_speech",
    summary: "How mastering English grammar and expansive vocabulary levels the playing field for underprivileged youth and prevents stereotyping.",
    readingTime: "4 min read",
    content: [
      "Language is the most powerful tool humans ever invented. Words build alliances, draft laws, close financial deals, and heal broken hearts. Conversely, poor communication can cause misunderstandings, provoke street violence, and close employment doors.",
      "Sociolinguists study 'code-switching'—the ability to adapt speech style, vocabulary, and pronunciation depending on the setting. While community slang expresses local culture and warmth, professional settings demand clarity, grammatical precision, and respectful tone.",
      "When someone says 'They don't have no sense of vocabulary or manners,' society often makes unfair snap judgments. Mastering subject-verb agreement, expanding synonyms, and eliminating filler profanity allows youth to articulate their deepest thoughts without being dismissed.",
      "Vocabulary expansion literally changes brain architecture: when you learn a word like 'discernment' or 'integrity,' your mind gains a new conceptual lens to evaluate real-life dilemmas before acting impulsively.",
      "At A Place Where There's Hope, we believe every child has a voice. Our reading programs and vocabulary drills give you the tools to make that voice unforgettable."
    ],
    keyTerms: [
      { term: "Code-Switching", definition: "Alternating between two or more languages or communication styles based on social context." },
      { term: "Articulation", definition: "The clear and distinct formation of words in speech to convey ideas effectively." },
      { term: "Etymology", definition: "The study of the origin and historical development of words and their meanings." }
    ],
    lifeTakeaway: "Speak with intention. When you master your language, you gain the power to negotiate, persuade, and lead anywhere on earth."
  },
  {
    id: "enc-disappointment-moral",
    title: "Handling Disappointment: Why Expectations Matter & How to Heal",
    category: "moral_discernment",
    summary: "Understanding the emotional weight of disappointing someone who believed in you, and the practical steps to rebuild broken trust.",
    readingTime: "5 min read",
    content: [
      "One of the hardest experiences in youth is knowing that someone you care about—a mother, grandmother, teacher, or mentor like Annita—is deeply disappointed in your choices.",
      "Disappointment hurts more than anger. When someone yells in anger, they are reacting to a moment. But when someone is disappointed, it means they held a vision of your potential, and watched you settle for something far beneath who you truly are.",
      "Often, youth make bad decisions because they are 'easily led astray' by peers who do not care about their future. Riding in a stolen car, holding an illegal substance, or cursing out an elder might feel like peer loyalty in the heat of the moment, but the cost always falls on you and your family.",
      "The path to healing broken trust involves four essential steps:\n1. Acknowledge without excuses: Say 'I made a bad choice. I was wrong.'\n2. Empathize with the pain: 'I understand why this hurt you and broke your trust.'\n3. Take restorative action: Offer to make it right through chores, grades, or service.\n4. Demonstrate consistency: Trust is not rebuilt with apologies; it is rebuilt with 30 days of quiet, faithful behavior.",
      "Remember: people only feel disappointed in you when they know you have something valuable inside you. Use that pain as fuel to rise up."
    ],
    keyTerms: [
      { term: "Accountability", definition: "Willingness to accept responsibility for one's actions without shifting blame." },
      { term: "Restitution", definition: "The act of restoring something lost, damaged, or paying back a moral debt." },
      { term: "Discernment", definition: "The ability to judge well, see through peer pressure, and recognize true intentions." }
    ],
    lifeTakeaway: "If you fell down and disappointed someone, get back up. The best apology is a changed life."
  },
  {
    id: "enc-court-prop36",
    title: "Understanding DCFS, California Prop 36 & Restorative Diversion",
    category: "history_civics",
    summary: "A practical guide for youth on court diversion, juvenile rights, substance intervention, and how community programs keep records clean.",
    readingTime: "6 min read",
    content: [
      "The California Department of Children and Family Services (DCFS) and the juvenile justice system interact with thousands of youth each year. For decades, minor infractions or family disruptions often resulted in harsh detention.",
      "However, modern legal frameworks—including Proposition 36 and county restorative diversion initiatives—recognize that youth who struggle with substance experimentation, truancy, or curfew violations need supportive life skills and mentorship, not jail cells.",
      "Under court-approved diversion programs (like the Structured Academy at A Place Where There's Hope), youth can complete designated life skills hours, attend counseling, and participate in community service in lieu of criminal prosecution.",
      "When a youth successfully completes the 12-week module, the court officer or social worker receives an official verified completion report, allowing cases to be dismissed and juvenile records to be permanently sealed.",
      "Understanding your legal protections, maintaining contact with your court officer, and keeping authenticated records is key to preserving your clean slate for college, military service, or professional licensing."
    ],
    keyTerms: [
      { term: "Prop 36 Diversion", definition: "A statutory program allowing qualifying nonviolent individuals to receive treatment and education instead of incarceration." },
      { term: "Record Sealing", definition: "The legal process making juvenile court records inaccessible to the general public and employers." },
      { term: "Restorative Justice", definition: "An approach to justice that focuses on repairing harm through constructive community dialogue and growth." }
    ],
    lifeTakeaway: "A mistake at age 14 or 16 should not ruin your life at 26. Work your diversion hours faithfully and protect your future."
  }
];

// -------------------------------------------------------------
// 3. ALMANAC DATA
// -------------------------------------------------------------
export const ALMANAC_ENTRIES: AlmanacEntry[] = [
  {
    category: "park_nutrition",
    title: "LA County Parks Free Break Lunch & Meal Operations",
    subtitle: "Monday – Friday 90-Minute to 2-Hour Window Operations",
    highlights: [
      "Offered across all major Los Angeles County and municipal parks during school breaks.",
      "Covers: Spring Break, Easter Week, Thanksgiving Week, Christmas / Winter Break, and 10 Weeks of Summer.",
      "Zero paperwork, zero ID, and zero cost: any child age 18 and under eats free.",
      "Nutritious balanced meals: fresh fruit, milk, whole grain sandwich or warm entree, and crisp vegetables."
    ],
    dataPoints: [
      { label: "Daily Distribution Time", value: "11:30 AM – 1:30 PM (2-Hour Window)" },
      { label: "Eligible Age Bracket", value: "Toddlers up to Age 18" },
      { label: "Flagship Lennox Park Site", value: "10828 Condon Ave, Lennox, CA" },
      { label: "Annual Lunches Served", value: "Over 350,000 across LA County Parks" }
    ]
  },
  {
    category: "emergency_disaster",
    title: "Park Gymnasiums as Emergency Sanctuaries & Disaster Hubs",
    subtitle: "Community Disaster Preparedness & Shelter Logistics",
    highlights: [
      "County and city park gymnasiums are pre-designated emergency mass-care facilities in earthquakes, wildfires, and floods.",
      "Equipped with backup generators, industrial kitchens, ADA-accessible shower facilities, and emergency cot staging.",
      "Partnership between Red Cross, Department of Public Health, and licensed 501(c)(3) community organizations.",
      "Safe shelter protocol: safe zones for unaccompanied youth, nursing mothers, and families with special needs."
    ],
    dataPoints: [
      { label: "Shelter Mobilization Time", value: "Within 4 hours of County Declaration" },
      { label: "Cot Capacity (Lennox/South LA)", value: "150 - 300 individuals per facility" },
      { label: "Emergency Hotline", value: "211 (LA County) / 311 (City)" },
      { label: "Supply Staging", value: "Water, MREs, blankets, baby formula, first aid" }
    ]
  },
  {
    category: "geography_states",
    title: "Comparative State Profiles: California vs. Mississippi",
    subtitle: "Youth Demographics, Education Systems & Rural/Urban Resources",
    highlights: [
      "California: 58 Counties, world's 5th largest economy, extensive county-based social safety net (DCFS, DMH, CalFresh).",
      "Mississippi: 82 Counties, historic home of the 4-H Youth Agricultural Movement, statewide literacy initiatives (Mississippi Department of Education).",
      "Shared Challenge: Bridging the opportunity gap in underserved urban neighborhoods (South LA) and rural communities (Delta region).",
      "Educational Programs: Mississippi's Literacy-Based Promotion Act raised early reading scores nationally, providing a model for phonics mastery."
    ],
    dataPoints: [
      { label: "California Population", value: "39.0 Million (10.2M youth)" },
      { label: "Mississippi Population", value: "2.9 Million (700K youth)" },
      { label: "CA Youth Services Anchor", value: "LA County DCFS & DMH Network" },
      { label: "MS Youth Services Anchor", value: "Mississippi Dept. of Human Services & MDE" }
    ]
  },
  {
    category: "youth_organizations",
    title: "A History of Youth Mentorship: Boy Scouts, Girl Scouts & 4-H",
    subtitle: "Over 100 Years of Character Building, Camperships & Trust",
    highlights: [
      "4-H (Head, Heart, Hands, Health): Founded in 1902; pioneered experiential youth learning, public speaking, and community leadership across Mississippi and nationwide.",
      "Boy Scouts of America (1910) & Girl Scouts (1912): Built on outdoor survival skills, moral oaths, peer brotherhood/sisterhood, and community trust.",
      "Modern Relevance: Bridging traditional scout camp values with contemporary urban street diversion and adolescent life skills.",
      "Trust in Mentors: Having trusted camping leaders and mentors like Sam & Annita who teach how to build a fire, budget a dollar, and stay safe."
    ],
    dataPoints: [
      { label: "4-H Four Pillars", value: "Head (Thinking), Heart (Loyalty), Hands (Service), Health (Living)" },
      { label: "Scout Oath Core", value: "Duty to God and Country, To help other people at all times, Keep physically strong" },
      { label: "Total Historic Alumni", value: "Over 150 Million Americans" }
    ]
  }
];

// -------------------------------------------------------------
// 4. PHONICS & READING COMPANION DATA
// -------------------------------------------------------------
export const PHONICS_STORIES: PhonicsStory[] = [
  {
    id: "story-anita-market",
    title: "The Market Lesson: Learning What Truly Matters",
    gradeLevel: "Middle & High School (Ages 11-17)",
    theme: "Survival, Financial Wisdom & Gratitude",
    summary: "A young person learns the difference between street flexing and real survival when their mentor takes them grocery shopping on payday.",
    paragraphs: [
      "When my first paycheck arrived, my heart was racing with excitement. I had ninety-eight dollars folded in my back pocket. I wanted to show off. I wanted new sneakers, sweet candy, and something shiny to show everybody on the block.",
      "Miss Annita grabbed my shoulder firmly and shook her head with a gentle smile. 'Put that pride away, baby,' she said. 'Nobody out there is going to pay your rent or feed your belly. Let's go to the market.'",
      "She handed me a silver shopping cart. 'First, you buy the rice, the beans, the oatmeal, and the greens. You buy what nourishes your body so you can think clearly in school. Then you bag it up yourself. When you finish, you put your bill money to the side.'",
      "Then she looked straight into my eyes and gave me the rule that saved my life: 'When you are broke and need something, you do without. But now that you have a little money in your pocket, you act like you are still broke so you can build your savings.'",
      "From that afternoon forward, I never wasted another dollar on foolish pride. A quiet dollar in your pocket gives you peace that no pair of shoes can ever buy."
    ],
    targetWords: [
      { word: "Excitement", syllables: "ex•cite•ment", phonetic: "ik-SAHYT-muhnt", definition: "A feeling of great enthusiasm and eagerness.", example: "Her voice was filled with excitement when she got the job." },
      { word: "Nourishes", syllables: "nour•ish•es", phonetic: "NUR-ish-iz", definition: "Provides with the food or other substances necessary for growth and health.", example: "A wholesome meal nourishes your body for a long day." },
      { word: "Savings", syllables: "sav•ings", phonetic: "SEY-vingz", definition: "Money retained for future use rather than spent immediately.", example: "Putting ten dollars in savings every week creates a safety cushion." },
      { word: "Discipline", syllables: "dis•ci•pline", phonetic: "DIS-uh-plin", definition: "The ability to control oneself and make constructive choices.", example: "Financial discipline kept her out of debt." }
    ],
    comprehensionQuestions: [
      {
        question: "Why did Miss Annita take the narrator to the grocery market first?",
        options: [
          "To buy luxury snacks and candy",
          "To secure essential food staples and prioritize real needs before spending on wants",
          "Because the bank was closed",
          "To buy new shoes"
        ],
        correctAnswer: 1,
        explanation: "Miss Annita taught that real survival means taking care of nutrition and bills before spending on luxury items."
      },
      {
        question: "What does the rule 'Act like you are broke so you can save' mean?",
        options: [
          "Pretend to be poor so friends feel bad for you",
          "Never pay your bills",
          "Resist the urge to spend just because you have cash, keeping money safe for future emergencies",
          "Hide your money under a couch"
        ],
        correctAnswer: 2,
        explanation: "Acting like you are broke helps you resist impulse buying and build a protective financial safety net."
      },
      {
        question: "What true feeling did the narrator realize a quiet dollar in savings brings?",
        options: [
          "Boredom",
          "Deep inner peace that material items can never buy",
          "Fear of losing it",
          "Jealousy from friends"
        ],
        correctAnswer: 1,
        explanation: "Financial security brings lasting peace of mind that flashy designer items can never match."
      }
    ]
  },
  {
    id: "story-the-choice",
    title: "Standing Tall: Walking Away Before the Sirens",
    gradeLevel: "Adolescents & Senior Teens (Ages 12-18)",
    theme: "Peer Pressure, De-escalation & Discernment",
    summary: "Marcus is pressured by his neighborhood crew to hold a suspicious bag, but remembers his mother's expectations and chooses his future.",
    paragraphs: [
      "The sun was dipping beneath the telephone poles when Trey tossed a heavy black nylon backpack onto the park bench. 'Just hold this for twenty minutes behind the bleachers,' Trey whispered, glancing nervously down the boulevard.",
      "Marcus felt a knot tighten in his stomach. His heart was hammering like a bass drum. He knew what was inside. He knew the neighborhood boys would laugh and call him a coward if he said no. But he also remembered his grandmother's weary eyes.",
      "His grandmother had spent twelve hours on her feet cleaning hospital floors so Marcus could have books and a clean bed. If the police cruiser turned the corner, it would not be Trey going to juvenile hall—it would be Marcus holding the bag.",
      "'No, Trey,' Marcus said, his voice quiet but steady. 'I'm not carrying that. Take it with you right now.' Trey cursed at him and stormed off toward the alley.",
      "Three minutes later, two police patrol cruisers screeched to a halt by the alley. Marcus watched from the sanctuary library window, his hands trembling with relief. Walking away had taken immense courage, but it saved his freedom."
    ],
    targetWords: [
      { word: "Nervously", syllables: "ner•vous•ly", phonetic: "NUR-vuhs-lee", definition: "In an anxious or apprehensive manner.", example: "He tapped his foot nervously while waiting for the results." },
      { word: "Suspicious", syllables: "sus•pi•cious", phonetic: "suh-SPISH-uhs", definition: "Giving cause to suspect that something illegal or dishonest is occurring.", example: "The unattended backpack looked suspicious." },
      { word: "Courage", syllables: "cour•age", phonetic: "KUR-ij", definition: "The mental or moral strength to venture, persevere, and withstand fear.", example: "It took courage to say no when all his friends said yes." },
      { word: "Consequence", syllables: "con•se•quence", phonetic: "KON-si-kwens", definition: "A result or effect of an action or condition.", example: "Every choice in life carries an unavoidable consequence." }
    ],
    comprehensionQuestions: [
      {
        question: "What helped Marcus make the decision to say no to Trey?",
        options: [
          "He was waiting for a bus",
          "He remembered his grandmother's sacrifices and realized the terrible risk to his future",
          "Trey offered him money",
          "It started raining"
        ],
        correctAnswer: 1,
        explanation: "Remembering his grandmother's hard work and the reality of the consequences gave Marcus the strength to refuse."
      },
      {
        question: "What happened just three minutes after Marcus walked away?",
        options: [
          "Trey came back with ice cream",
          "Police cruisers arrived at the alley where Trey had run",
          "The park lights went out",
          "The library closed"
        ],
        correctAnswer: 1,
        explanation: "Police arrived almost immediately, confirming that saying no directly protected Marcus from an arrest."
      }
    ]
  },
  {
    id: "story-the-gift",
    title: "The Gift of Discernment: The Boy Who Couldn't Sit Still",
    gradeLevel: "Middle School to Young Adult (Ages 10-20)",
    theme: "Special Needs, ADHD, Purpose & Discernment",
    summary: "David struggled with severe ADHD and teachers who told him to be quiet, until an after-school mentor discovered his gift for audio engineering.",
    paragraphs: [
      "In the classroom, David felt like a motor that never stopped running. While other students sat quietly taking notes, his fingers tapped rhythms on the wooden desk, and his feet bounced tirelessly against the linoleum floor.",
      "His fifth-grade report card had one sentence repeated four times: 'David talks too much and disrupts the class.' He began to believe he was broken, an annoyance to everyone around him.",
      "Then his older brother connected him by counselor referral to a community after-school mentorship session. A volunteer mentor named Mr. Thomas watched David tapping his pencils. Instead of yelling, Mr. Thomas walked over and placed high-fidelity headphones over David's ears.",
      "'You're not broken, David,' Mr. Thomas said with a warm grin. 'You have a high-frequency mind. Listen to this multitrack recording and tell me what instruments are out of sync.'",
      "Within forty seconds, David pointed out that the bass drum was lagging by half a beat and the piano chord was sharp. David's heightened sensory awareness was not a disorder to be extinguished; it was the rare gift of a master sound engineer."
    ],
    targetWords: [
      { word: "Disrupts", syllables: "dis•rupts", phonetic: "dis-RUHPTS", definition: "Interrupts by causing a disturbance or problem.", example: "Loud talking disrupts a quiet study session." },
      { word: "Perception", syllables: "per•cep•tion", phonetic: "per-SEP-shuhn", definition: "The ability to see, hear, or become aware of something through the senses.", example: "His sharp perception allowed him to catch tiny audio mistakes." },
      { word: "Discernment", syllables: "dis•cern•ment", phonetic: "dih-SURN-muhnt", definition: "The ability to judge well, see the deeper truth, and make wise distinctions.", example: "Discernment helped him see his energetic brain as a unique gift." },
      { word: "Resilience", syllables: "re•sil•ience", phonetic: "ri-ZIL-yuhns", definition: "The capacity to recover quickly from difficulties or setbacks.", example: "Her mental resilience helped her overcome school bullying." }
    ],
    comprehensionQuestions: [
      {
        question: "How did Mr. Thomas view David's energetic tapping differently from his teachers?",
        options: [
          "He thought David needed detention",
          "He recognized it as heightened sensory awareness and musical timing",
          "He ignored David completely",
          "He told him to stop moving"
        ],
        correctAnswer: 1,
        explanation: "Mr. Thomas saw David's energy as a gift for rhythm and sound engineering rather than a behavioral flaw."
      }
    ]
  }
];

// -------------------------------------------------------------
// 5. STATE AGENCIES & LEARNING ACTIVITIES DIRECTORY
// -------------------------------------------------------------
export const STATE_AGENCIES_DIRECTORY: StateAgencyResource[] = [
  {
    id: "agency-ca-dmh",
    state: "California",
    name: "Los Angeles County Department of Mental Health (DMH)",
    department: "Child, Adolescent & Transitional Age Youth (TAY) Bureau",
    focusArea: "Mental Health, Trauma Counseling, Crisis Stabilization",
    phone: "(800) 854-7771 (24/7 HelpLine)",
    website: "https://dmh.lacounty.gov",
    description: "The largest county mental health department in the nation, providing zero-cost clinical and field-based mental health services to youth, adolescents, and young adults facing depression, trauma, family stress, and ADHD.",
    servicesProvided: [
      "School-based behavioral counseling",
      "Transitional Age Youth (TAY) Drop-In Centers",
      "Mobile Crisis Response Teams (MERT)",
      "Trauma-Informed Cognitive Behavioral Therapy (TF-CBT)",
      "Specialized ADHD evaluation and medication support"
    ],
    eligibility: "All LA County youth ages 0-25; Medi-Cal or uninsured covered with zero out-of-pocket fees.",
    directorRecommendation: "If you feel overwhelmed or your mind is racing, call their 24/7 helpline. They treat you with dignity and privacy."
  },
  {
    id: "agency-ca-dcfs-prop36",
    state: "California",
    name: "Department of Children and Family Services & Prop 36 Diversion",
    department: "Youth Justice & Restorative Accountability Division",
    focusArea: "Foster Youth Support, Emancipation, Court Diversion",
    phone: "(800) 540-4000 (Child Protection & Youth Line)",
    website: "https://dcfs.lacounty.gov",
    description: "Administers foster youth support, independent living programs (ILP), and coordinates with juvenile courts for Proposition 36 diversion and restorative life skills certifications.",
    servicesProvided: [
      "Independent Living Program (ILP) stipends for youth 16-21",
      "Transitional housing vouchers and motel emergency bridge funds",
      "Court-approved diversion progress reporting",
      "College tuition fee waivers (Chafee Education Grant)",
      "Emancipation guidance and juvenile record sealing"
    ],
    eligibility: "Current or former foster youth, probation-involved youth, and court-referred adolescents.",
    directorRecommendation: "Work closely with your assigned social worker and ensure every hour completed at A Place Where There's Hope is logged in your official court binder."
  },
  {
    id: "agency-ca-counselor-referral",
    state: "California",
    name: "County Pupil Personnel, Special Needs & Parenting Teen Counselor Referral Network",
    department: "Alternative Education & Assigned Counselor Referral Services (Pending / TBA)",
    focusArea: "Special Education Referrals, Expectant & Parenting Teen Support, High School Diploma",
    phone: "(800) 540-4000 (Referral Desk)",
    website: "https://www.lacoe.edu",
    description: "Public educational referral network connecting adolescents with assigned county counselors, university student tutors, and accredited alternative school programs where expectant and parenting teens continue high school in safety and privacy.",
    servicesProvided: [
      "Counselor referrals for Individualized Education Programs (IEP) for ADHD and learning differences",
      "Accredited alternative school referrals for pregnant and parenting teens (with parent/guardian coordination)",
      "Volunteer & college student tutoring referrals (Pending Official MOU / TBA)",
      "Confidential prenatal health and family counselor referrals",
      "Public transit student pass assistance"
    ],
    eligibility: "Adolescents and young adults referred by parents/guardians, school counselors, DCFS, or Prop 36 caseworkers.",
    directorRecommendation: "Specialized tutoring, ADHD support, and parenting teen schooling are coordinated strictly by appointment or referral through assigned county counselors, college mentors, and volunteers."
  },
  {
    id: "agency-ms-mde-learning",
    state: "Mississippi",
    name: "Mississippi Department of Education (MDE) & Early Learning Collaborative",
    department: "Office of Elementary Education and Reading",
    focusArea: "Literacy, Phonics Instruction, State Youth Learning Modules",
    phone: "(601) 359-3513",
    website: "https://www.mdek12.org",
    description: "National benchmark in science-of-reading phonics instruction. Mississippi's 'Literacy-Based Promotion Act' achieved the highest reading score gains in the United States, providing rich open learning modules for students needing reading rehabilitation.",
    servicesProvided: [
      "Free K-12 phonics and reading decoding materials",
      "Family reading guides with syllable breakdowns",
      "Math fluency drills (Addition, Multiplication, Division)",
      "After-school tutoring curriculum for struggling readers",
      "Youth leadership and civic engagement guides"
    ],
    eligibility: "Open educational resources accessible nationwide to educators, parents, and students.",
    directorRecommendation: "Mississippi proved that phonics and reading fundamentals work when simplified and taught with patience. We use those same proven principles here."
  },
  {
    id: "agency-ms-4h-extension",
    state: "Mississippi",
    name: "Mississippi 4-H Youth Development (MSU Extension)",
    department: "Statewide Youth Leadership & Practical Skills",
    focusArea: "Agricultural Sciences, Financial Literacy, Civic Leadership",
    phone: "(662) 325-3350",
    website: "https://extension.msstate.edu/4-h",
    description: "One of the nation's premier rural and urban youth organizations, training young people in public speaking, livestock care, household budgeting, and community service across Mississippi's 82 counties.",
    servicesProvided: [
      "Project-based learning in science, health, and civics",
      "Youth summer camperships and outdoor leadership retreats",
      "Micro-grants for community improvement projects",
      "College scholarship pipeline for participating high schoolers"
    ],
    eligibility: "Youth ages 5-18; open enrollment through local county extension offices.",
    directorRecommendation: "4-H taught generations how to work with their hands, respect the land, and speak up with confidence. That legacy lives on in our academy."
  },
  {
    id: "agency-national-crisis",
    state: "National / Federal",
    name: "National 988 Suicide & Crisis Lifeline & 211 Community Help",
    department: "Federal Substance Abuse and Mental Health Services Administration (SAMHSA)",
    focusArea: "Immediate Crisis Support, Safe Shelters, Emergency Food",
    phone: "Dial 988 (Call or Text) / Dial 211 (Housing & Food)",
    website: "https://988lifeline.org",
    description: "Free, confidential 24/7/365 national lifelines connecting anyone experiencing emotional distress, substance crises, or emergency lodging needs to local trained counselors.",
    servicesProvided: [
      "Immediate emotional triage via phone or text in English and Spanish",
      "Specialized options for LGBTQ+ youth and military veterans",
      "Real-time dispatch to mobile community crisis teams",
      "211 database linking to local food pantries and park lunch programs"
    ],
    eligibility: "100% free and confidential to anyone in the United States.",
    directorRecommendation: "Never suffer in silence. If you are alone at 2 AM, pick up your phone and dial 988. People who care will answer."
  }
];

// -------------------------------------------------------------
// 6. RELAXATION, SLEEP & WORSHIP AUDIO PRESETS
// -------------------------------------------------------------
export interface AudioChannelPreset {
  id: string;
  name: string;
  genre: "soft_jazz" | "rnb_sleep" | "classical_mozart" | "classical_beethoven" | "soft_christmas" | "uplifting_gospel";
  description: string;
  artistInspiration: string;
  tempoBpm: number;
  keySignature: string;
  chords: string[];
  melodyNotes: number[]; // Frequencies in Hz or relative MIDI notes
  ambienceRecommendation: "soft_rain" | "night_crickets" | "gentle_waves" | "warm_hearth" | "none";
}

export const RELAXATION_AUDIO_CHANNELS: AudioChannelPreset[] = [
  {
    id: "ch-jazz-1",
    name: "Soft Jazz: Midnight Velvet",
    genre: "soft_jazz",
    description: "Mellow Rhodes electric piano, warm upright acoustic bass, and soft brushed cymbal rhythm for evening de-escalation.",
    artistInspiration: "Miles Davis & Bill Evans inspired velvet warmth",
    tempoBpm: 68,
    keySignature: "D minor 9",
    chords: ["Dm9", "G13", "Cmaj9", "A7#9"],
    melodyNotes: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23],
    ambienceRecommendation: "soft_rain"
  },
  {
    id: "ch-jazz-2",
    name: "Soft Jazz: Sunday Morning Breeze",
    genre: "soft_jazz",
    description: "Gentle nylon-string guitar and warm acoustic piano playing relaxing bossa-nova rhythms to start your day with peace.",
    artistInspiration: "Stan Getz & Antonio Carlos Jobim mellow sunshine",
    tempoBpm: 74,
    keySignature: "F Major 7",
    chords: ["Fmaj7", "Gm7", "Am7", "Bbmaj7", "C7sus4"],
    melodyNotes: [349.23, 392.0, 440.0, 493.88, 523.25, 440.0, 349.23],
    ambienceRecommendation: "gentle_waves"
  },
  {
    id: "ch-jazz-3",
    name: "Soft Jazz: Rainy Evening Reverie",
    genre: "soft_jazz",
    description: "Subtle muted trumpet tones and gentle jazz organ chords designed to melt away physical tension and racing thoughts.",
    artistInspiration: "Chet Baker late-night serenity",
    tempoBpm: 60,
    keySignature: "Bb Major",
    chords: ["Bbmaj7", "Ebmaj7", "Cm7", "F7"],
    melodyNotes: [233.08, 293.66, 349.23, 466.16, 349.23, 293.66],
    ambienceRecommendation: "soft_rain"
  },
  {
    id: "ch-rnb-sleep",
    name: "Jon B & Neo-Soul: Bedtime Serenade",
    genre: "rnb_sleep",
    description: "Smooth 90s R&B slow-jam chord progressions, lush analog synthesizers, and warm basslines calibrated for deep, restorative sleep.",
    artistInspiration: "Jon B 'They Don't Know' & Babyface silky midnight chords",
    tempoBpm: 58,
    keySignature: "Ab Major 9",
    chords: ["Abmaj9", "Fm9", "Bbm9", "Eb9sus"],
    melodyNotes: [207.65, 261.63, 311.13, 415.3, 311.13, 261.63],
    ambienceRecommendation: "night_crickets"
  },
  {
    id: "ch-mozart-calm",
    name: "Mozart: Classical Focus & Serenity",
    genre: "classical_mozart",
    description: "Harmonious woodwinds and crystalline piano playing the calming Romanze from Eine kleine Nachtmusik and Andante in C.",
    artistInspiration: "W.A. Mozart - Symphony No. 41 Andante & Clarinet Concerto",
    tempoBpm: 66,
    keySignature: "C Major",
    chords: ["C", "G/B", "Am", "F", "G7"],
    melodyNotes: [261.63, 293.66, 329.63, 349.23, 392.0, 329.63, 261.63],
    ambienceRecommendation: "none"
  },
  {
    id: "ch-beethoven-night",
    name: "Beethoven: Moonlight Serenity & Peace",
    genre: "classical_beethoven",
    description: "Deep, slow triplet piano arpeggios inspired by Moonlight Sonata (Adagio sostenuto) that quiet the nervous system.",
    artistInspiration: "Ludwig van Beethoven - Moonlight Sonata & Pastoral Symphony",
    tempoBpm: 52,
    keySignature: "C# minor",
    chords: ["C#m", "G#7", "A", "F#m", "G#"],
    melodyNotes: [277.18, 329.63, 415.3, 493.88, 440.0, 415.3, 329.63],
    ambienceRecommendation: "warm_hearth"
  },
  {
    id: "ch-christmas-soft",
    name: "Soft Christmas: Silent Night & Holiday Peace",
    genre: "soft_christmas",
    description: "Gentle music box chimes, warm acoustic cello, and soft choral hums playing timeless holiday lullabies of hope and good tidings.",
    artistInspiration: "Silent Night, Holy Night & O Holy Night peaceful chimes",
    tempoBpm: 62,
    keySignature: "Bb Major",
    chords: ["Bb", "F", "Eb", "Bb/D", "F7"],
    melodyNotes: [233.08, 261.63, 293.66, 349.23, 293.66, 233.08],
    ambienceRecommendation: "warm_hearth"
  },
  {
    id: "ch-gospel-hymns-1",
    name: "Uplifting Gospel: Amazing Grace & Blessed Assurance",
    genre: "uplifting_gospel",
    description: "Soul-stirring Hammond B3 organ, upright piano, and acoustic guitar playing uplifting hymns that instill faith, courage, and hope.",
    artistInspiration: "Traditional Sanctuary Gospel & Mahalia Jackson spiritual uplift",
    tempoBpm: 64,
    keySignature: "G Major",
    chords: ["G", "C/G", "G", "Em", "D7", "G"],
    melodyNotes: [196.0, 261.63, 329.63, 392.0, 329.63, 293.66, 261.63],
    ambienceRecommendation: "gentle_waves"
  },
  {
    id: "ch-gospel-hymns-2",
    name: "Uplifting Gospel: Precious Lord, Take My Hand & Oh Happy Day",
    genre: "uplifting_gospel",
    description: "Joyful, uplifting acoustic gospel progression that reminds youth that God gave them gifts, purpose, and a community of hope.",
    artistInspiration: "Thomas A. Dorsey & Edwin Hawkins inspirational gospel",
    tempoBpm: 72,
    keySignature: "Eb Major",
    chords: ["Eb", "Ab", "Bb", "Cm", "Fm7"],
    melodyNotes: [311.13, 349.23, 392.0, 466.16, 392.0, 349.23, 311.13],
    ambienceRecommendation: "none"
  }
];
