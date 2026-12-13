export interface LifeSkillScenario {
  id: string;
  title: string;
  ageTier: "adolescent_10_13" | "teen_14_17" | "young_adult_18_24";
  summary: string;
  setup: string;
  choices: Array<{
    text: string;
    isAnitaWay: boolean;
    consequence: string;
    anitaAdvice: string;
    reflectionQuestion: string;
  }>;
}

export interface VocabularyWord {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  streetMisconception: string;
  realLifeExample: string;
  anitaNote: string;
}

export interface MannersHabit {
  category: "speech" | "hygiene" | "elders" | "conflict";
  title: string;
  whyItMatters: string;
  actionableStep: string;
  streetSlangVsRespect: {
    poorChoice: string;
    dignifiedChoice: string;
  };
}

export const LIFE_SKILLS_FOUNDATION_DATA = {
  sectionTitle: "Youth Life Skills & Financial Plan B Foundations",
  subtitle: "Practical Survival Wisdom, Self-Respect & Second-Chance Leadership",
  coreRules: [
    {
      ruleNumber: 1,
      title: "Build Honest Income & Keep a Plan B Savings Cushion",
      summary: "Work hard, develop a reliable secondary skill or trade, and build a personal emergency backup fund so temporary setbacks never knock you off course."
    },
    {
      ruleNumber: 2,
      title: "Live Below Your Means So Your Savings Grow",
      summary: "When money comes in, cover essentials first—food, shelter, transportation, and responsibilities—before spending on trends or impulse wants."
    },
    {
      ruleNumber: 3,
      title: "Keep Your Hands Clean & Protect Your Good Name",
      summary: "Never touch stolen property, carry questionable packages for anyone, or trade your clean record for fast cash. Integrity opens doors money cannot buy."
    },
    {
      ruleNumber: 4,
      title: "Practice Discernment — Stay Above Gossip & Street Traps",
      summary: "Observe carefully, guard your words, avoid petty drama, and speak only what is honest, constructive, and grounded in self-respect."
    },
    {
      ruleNumber: 5,
      title: "Respect the Roof Over Your Head & Those Who Invest in You",
      summary: "Honor parents, guardians, mentors, and safe community spaces with gratitude, clean habits, and daily accountability."
    },
    {
      ruleNumber: 6,
      title: "Choose Honest Effort Over Fast Shortcuts",
      summary: "Build real-world skills, show up on time, and take pride in earning independence step by step."
    }
  ]
};

export const ANITAS_SCENARIOS: LifeSkillScenario[] = [
  {
    id: "scen-01",
    title: "The Hop-In Trap: Easily Led Astray",
    ageTier: "teen_14_17",
    summary: "A friend pulls up with two older guys in the car and asks you to hop in for a quick run.",
    setup: "You're walking home from the community library at 5:00 PM. A classmate you know from the neighborhood pulls up in a tinted sedan with two older guys you don't know. He yells, 'Yo! Hop in, we just going to the plaza to grab some food and drop off a bag. You with us or you scary?' You know your mother is expecting you home for dinner.",
    choices: [
      {
        text: "Hop in the car because you don't want to look 'scary' or weak in front of the neighborhood guys.",
        isAnitaWay: false,
        consequence: "Two blocks down Century Blvd, LAPD cruisers box the car in. The older guy shoves the backpack under your feet. It contains an unregistered firearm and pills. You are handcuffed on the curb while neighbors drive by. Your mother gets the call from Lennox Sheriff Station at 9:00 PM, weeping because she believed you were studying.",
        anitaAdvice: "Mentor Guidance: Being pressured because you were afraid of someone calling you scary can cost your freedom. Real friends never put your record at risk. Learn to say NO and keep walking with your head high.",
        reflectionQuestion: "Why is being called 'scary' by fake friends less painful than seeing your family cry at a juvenile detention center?"
      },
      {
        text: "Say: 'I got family waiting on me, I'm good. Y'all stay safe,' and keep walking straight home.",
        isAnitaWay: true,
        consequence: "You arrive home safe at 5:15 PM, eat dinner with your family, and do your schoolwork. The next morning, you hear the sedan was pulled over on Prairie Ave and everyone in the car was detained. You preserved your clean record, your freedom, and your mother's peace of mind.",
        anitaAdvice: "Mentor Guidance: Well done—you kept your hands clean and your head up. You never owe anyone an excuse for walking home safely to your family. True strength is walking away.",
        reflectionQuestion: "How does it feel to know that one simple decision to walk away saved your entire school year?"
      }
    ]
  },
  {
    id: "scen-02",
    title: "Cooling Down Conflict at Home & Staying Safe",
    ageTier: "adolescent_10_13",
    summary: "Your mother took your phone because your grades dropped. You feel like screaming and walking out.",
    setup: "Your mom checks your report card and sees three D's. She takes your phone and tells you you can't go to the park until your homework is turned in. You feel your blood boiling and want to argue, slam the door, and walk out to a friend's house.",
    choices: [
      {
        text: "Cursing at your mother, kick the door open, pack a backpack, and storm out into the night.",
        isAnitaWay: false,
        consequence: "By 10:30 PM, your friend's mother says you can't stay there because she doesn't want trouble. You end up sitting at a dark bus stop in the cold with nowhere safe to sleep, realizing nobody outside is taking responsibility for your wellbeing.",
        anitaAdvice: "Mentor Guidance: Walking out in anger throws away safety and shelter just to prove a point. Swallow your pride, honor the household trying to guide you, and walk back through that front door.",
        reflectionQuestion: "Is having your phone taken away worth being outside with nowhere safe to sleep?"
      },
      {
        text: "Take 5 deep breaths, go to your room to cool down, and come back out to say: 'Mom, I'm upset, but I hear you. Show me how to fix these grades.'",
        isAnitaWay: true,
        consequence: "Your mom is stunned by your maturity. Instead of an explosive screaming match, she sits down with you at the kitchen table, helps you with your math assignments, and agrees to return your phone on Friday if your missing assignments are turned in.",
        anitaAdvice: "Mentor Guidance: Manners and self-control are superpowers. Speaking calmly to your elders earns genuine respect as a young leader.",
        reflectionQuestion: "What changed in your home when you chose calm words instead of disrespect?"
      }
    ]
  },
  {
    id: "scen-03",
    title: "Annita's Payday Lesson: The $400 Check",
    ageTier: "teen_14_17",
    summary: "You cashed your very first paycheck from your after-school job. What happens to the money?",
    setup: "You worked 25 hours at a grocery store or youth recreation job. You just cashed your check for $410 cash. You're walking past the shoe store, and the new designer kicks you've been dreaming about are in the window for $240. All your friends have them. You also know your family needs help with groceries, and you have no savings account.",
    choices: [
      {
        text: "Buy the $240 shoes immediately, buy fast food for your friends, and have $20 left by Monday morning.",
        isAnitaWay: false,
        consequence: "You show up to school with fresh shoes. Your friends say 'Dope kicks' for about 30 seconds. On Tuesday, your bus card expires, you have no lunch money, and your mom asks if you have $40 to help buy milk and bread. You have to admit you blew your entire paycheck. You feel ashamed and broke all over again.",
        anitaAdvice: "Annita says: 'You acted rich for three minutes to impress people who won't loan you a dollar next week. Now you're walking around in $240 shoes with zero dollars in your pocket! You got your priorities upside down, little buddy.'",
        reflectionQuestion: "Why is having money in your pocket more powerful than wearing expensive shoes with an empty wallet?"
      },
      {
        text: "Apply Annita's Rule: Hand your mom $60 for groceries, open a free savings account with $200, buy essential hygiene & school supplies for $50, and keep $100 for your weekly budget.",
        isAnitaWay: true,
        consequence: "Your mother tears up with pride because you contributed like a grown leader. You walk into school clean, well-fed, with $200 securely growing in your bank account. In three months, you have $1,000 saved for your future apartment and emergency buffer.",
        anitaAdvice: "Annita says: 'THAT is how you survive! You act like you're broke even when you have money. You pay your bills first, buy your groceries, and stash the rest. That is how you build real independence that nobody can take from you.'",
        reflectionQuestion: "How does it feel to see your bank balance grow instead of constantly stressing about being broke?"
      }
    ]
  },
  {
    id: "scen-04",
    title: "Manners, Grammar & The First Job Interview",
    ageTier: "teen_14_17",
    summary: "How you speak, dress, and present your hygiene determines whether you get hired or turned away.",
    setup: "You have an interview at an office or community recreation center at 3:00 PM. You've been hanging out with friends who talk using heavy slang, mumble, and sag their pants. You have to decide how you're walking into that interview room.",
    choices: [
      {
        text: "Walk in wearing your oversized hoodie, chewing gum, looking at your phone, and answering questions with 'Yeah', 'Nah', and 'You feel me?'.",
        isAnitaWay: false,
        consequence: "The hiring manager smiles politely but crosses your resume out the moment the door closes. You receive an automated rejection email two hours later: 'Thank you for your time, but we have chosen another candidate.' You complain to your friends that the manager was 'tripping'.",
        anitaAdvice: "Annita says: 'Nobody is tripping except you! If you speak like you don't care, people assume you won't care about their business or their customers. You didn't show respect for the room, and you lost the job before you even sat down.'",
        reflectionQuestion: "Would you hire someone to represent your business if they couldn't even put their phone down and say 'Good afternoon'?"
      },
      {
        text: "Shower, wear clean ironed clothes, look the interviewer in the eye, give a firm handshake, speak clearly using complete sentences: 'Good afternoon, thank you for considering me.'",
        isAnitaWay: true,
        consequence: "The manager is impressed by your composure, clean hygiene, and polite manners. They offer you the position on the spot for $18.50/hour, noting: 'You presented yourself with real dignity and respect.'",
        anitaAdvice: "Annita says: 'Yes! Manners and clean presentation cost zero dollars, but they will take you into rooms that money alone can never buy. Keep that weapon sharp.'",
        reflectionQuestion: "What makes clear speech and good hygiene more impressive than street posturing?"
      }
    ]
  },
  {
    id: "scen-05",
    title: "Dealing with Bullying & Fighting at School",
    ageTier: "adolescent_10_13",
    summary: "A kid at school is pushing your buttons in the hallway, trying to get a crowd to cheer for a fight.",
    setup: "You're 12 years old walking to class. An older student bumps your shoulder hard, knocks your notebook to the floor, and laughs: 'Watch where you're going, little fool!' A group of kids pulls out their phones, shouting 'Fight! Fight! Don't let him do you like that!' Your heart is racing.",
    choices: [
      {
        text: "Swing immediately, start swinging wildly, and get into a hallway brawl for the cell phone cameras.",
        isAnitaWay: false,
        consequence: "Campus security tackles both of you. You receive a 5-day suspension, your school record is flagged for physical violence, your sports eligibility is cancelled, and the video is posted online where people laugh at you. Your grandmother has to take time off work without pay to attend the disciplinary hearing.",
        anitaAdvice: "Annita says: 'You let a clown with a phone battery make your decisions for you! Now your grandma is losing pay at work, and you got a suspension record. Fighting for an audience that doesn't care about you is the quickest way to ruin your school year.'",
        reflectionQuestion: "Why do bystanders love cheering for fights when they don't have to face the suspension or consequences?"
      },
      {
        text: "Stand tall, look him in the eye without flinching, pick up your notebook with calm dignity, say: 'I'm trying to get to class and graduate,' and walk into your classroom.",
        isAnitaWay: true,
        consequence: "The crowd goes quiet because you didn't flinch or give them the circus show they wanted. The teacher saw the whole thing, reports the bully to the dean, and praises you for keeping your composure. You keep your clean record, your sports spot, and your dignity intact.",
        anitaAdvice: "Annita says: 'Self-control is true courage! A fool can throw a punch, but a leader knows how to stand firm without letting someone drag them into the dirt. I am proud of you.'",
        reflectionQuestion: "How does walking away with your head up show more power than swinging?"
      }
    ]
  }
];

export const VOCABULARY_POWER_LIST: VocabularyWord[] = [
  {
    word: "Accountability",
    phonetic: "/əˌkaʊn.təˈbɪl.ə.ti/",
    partOfSpeech: "noun",
    definition: "The willingness to accept responsibility for one's actions and outcomes without making excuses or blaming others.",
    streetMisconception: "Thinking that admitting a mistake makes you look weak or punked.",
    realLifeExample: "When Marcus broke curfew, instead of lying, he showed accountability: 'Mom, I lost track of time. It won't happen again.'",
    anitaNote: "Annita says: 'Real leaders don't point fingers. Stand on your mistakes, fix them, and keep moving.'"
  },
  {
    word: "Integrity",
    phonetic: "/ɪnˈteɡ.rə.ti/",
    partOfSpeech: "noun",
    definition: "Doing the right thing even when nobody is looking and there is no audience to applaud you.",
    streetMisconception: "Thinking you only have to follow the rules if you might get caught.",
    realLifeExample: "Finding a lost wallet at Lennox Community Park with $100 cash and turning it in to the library desk intact.",
    anitaNote: "Annita says: 'Integrity is what you are in the dark when nobody is watching. Keep your hands clean.'"
  },
  {
    word: "Resilience",
    phonetic: "/rɪˈzɪl.jəns/",
    partOfSpeech: "noun",
    definition: "The capacity to recover quickly from difficulties, grief, or setbacks; mental and emotional toughness.",
    streetMisconception: "Believing that if you fail a class or get fired once, your life is over and you might as well give up.",
    realLifeExample: "After getting turned down for his first job interview, Jordan studied interview etiquette and tried again the next week.",
    anitaNote: "Annita says: 'You get knocked down nine times, you stand up ten. Don't you ever lay down in defeat.'"
  },
  {
    word: "Decorum",
    phonetic: "/dɪˈkɔːr.əm/",
    partOfSpeech: "noun",
    definition: "Behavior in keeping with good taste, propriety, and etiquette; knowing how to conduct oneself with dignity in public.",
    streetMisconception: "Thinking you have to be loud, aggressive, and disrespectful in every room to get attention.",
    realLifeExample: "Lowering your voice on the Metro bus, taking off your hood inside a court building, and saying 'Excuse me'.",
    anitaNote: "Annita says: 'How you carry yourself in public tells the world what kind of respect you expect in return.'"
  },
  {
    word: "Discretion",
    phonetic: "/dɪˈskreʃ.ən/",
    partOfSpeech: "noun",
    definition: "The quality of behaving or speaking in such a way as to avoid causing offense, breaking trust, or revealing private information.",
    streetMisconception: "Broadcasting your business, your family's struggles, or your money all over Instagram or TikTok.",
    realLifeExample: "Keeping your paycheck amount private so people don't hound you for loans or target you for theft.",
    anitaNote: "Annita says: 'Move in silence. Everybody doesn't need to know what you got in your pocket or what you're doing next.'"
  },
  {
    word: "Stewardship",
    phonetic: "/ˈstjuː.əd.ʃp/",
    partOfSpeech: "noun",
    definition: "The careful and responsible management of something entrusted to one's care (money, health, property, time).",
    streetMisconception: "Treating borrowed cars, rental rooms, or public parks like trash because 'it's not mine'.",
    realLifeExample: "Cleaning up after yourself at the community library study room and treating the laptops like your own property.",
    anitaNote: "Annita says: 'If you can't take care of a small bedroom or a dollar bill, you won't be ready when God gives you a house.'"
  }
];

export const MANNERS_AND_HYGIENE_PILLARS: MannersHabit[] = [
  {
    category: "hygiene",
    title: "Daily Body Cleanliness & Presentation",
    whyItMatters: "Body odor, dirty fingernails, unbrushed teeth, and stale clothing make people instantly pull away from you in classrooms and jobs.",
    actionableStep: "Shower every single morning with soap, apply deodorant immediately, brush teeth twice daily, and keep fingernails trimmed and clean.",
    streetSlangVsRespect: {
      poorChoice: "Walking out the house smelling like weed or sweat with unwashed teeth and crusty eyes.",
      dignifiedChoice: "Fresh shower, clean tee, deodorant on, teeth brushed, hair brushed, standing tall."
    }
  },
  {
    category: "speech",
    title: "Manners: Speaking with Respect in Every Room",
    whyItMatters: "People judge your intelligence and maturity within 10 seconds of opening your mouth. Slang has its place, but manners open doors.",
    actionableStep: "Use 'Please', 'Thank you', 'Yes ma'am', 'No sir', 'Excuse me', and 'Good morning'. Look people directly in their eyes.",
    streetSlangVsRespect: {
      poorChoice: "'Man whatever', 'You trippin', 'Gimme that', 'Shut up'.",
      dignifiedChoice: "'Excuse me, could you clarify that?', 'Thank you for your help', 'I appreciate your time'."
    }
  },
  {
    category: "elders",
    title: "Respecting Parents, Grandparents & Guardians",
    whyItMatters: "Your elders sacrificed sleep, health, and paychecks to put food on your table and keep a roof over your head. Disrespect destroys the home.",
    actionableStep: "When an elder is speaking to you, put your phone face down, take your earbuds out, and listen without rolling your eyes.",
    streetSlangVsRespect: {
      poorChoice: "Sucking teeth, stomping off, slamming doors, calling your mother out of her name.",
      dignifiedChoice: "Listening quietly, replying calmly: 'I understand, Mom. I'll take care of it right now.'"
    }
  },
  {
    category: "conflict",
    title: "De-escalating Arguments Without Losing Your Cool",
    whyItMatters: "The streets teach you to blow up over every small disrespect. A true adult knows how to let foolish words roll off their back.",
    actionableStep: "When someone says something rude, pause for 3 seconds. Do not raise your voice. Speak lower and slower.",
    streetSlangVsRespect: {
      poorChoice: "'Who you talking to? I'll beat you up right now!'",
      dignifiedChoice: "'I don't argue on the street. I have goals to reach. Have a good day.'"
    }
  }
];

export const POSITIVE_AFTERSCHOOL_ORGANIZATIONS = [
  {
    name: "4-H Youth Development Program",
    tagline: "Head, Heart, Hands & Health",
    description: "Hands-on projects in science, agriculture, animal care, community service, and youth leadership. Built on the principle that young people thrive when they have positive adult mentors and meaningful community projects.",
    activities: ["Urban Gardening & Food Defense", "Public Speaking & Debate", "Hands-On Robotics & Tech", "Community Food Drives"],
    legacyNote: "Community-led 4-H programs give young people hands-on mentorship, practical life skills, and purpose."
  },
  {
    name: "Boy Scouts & Girl Scouts of Greater Los Angeles",
    tagline: "Prepared for Life & Outdoor Leadership",
    description: "Outdoor camping, campfire survival, first aid training, merit badges, and trusting camaraderie where youth learn survival skills away from city concrete.",
    activities: ["Wilderness Camping & Trail Hikes", "Emergency First Aid & CPR", "Knots, Navigation & Compass Mastery", "Civic Service"],
    legacyNote: "Camping gives youth clean air, quiet stars, and trusted role models who teach outdoor character."
  },
  {
    name: "Online & Referral Tutoring & Spell-Craft (In-Person Pending MOU / TBA)",
    tagline: "Words Are Power • Volunteer & Counselor Referrals",
    description: "Online study hall, grammar clinics, vocabulary challenges, and spelling practice coordinated with college student mentors, volunteers, and assigned counselors (In-person library & park appearances Pending Official HHS MOU / TBA).",
    activities: ["Grammar Defense & Essay Writing", "Vocabulary Flashcard Tournaments", "Volunteer & College Mentor Referral Tutoring (Pending / TBA)", "Online Study & Expression Circles"],
    legacyNote: "Replacing street slang with powerful words that build futures."
  }
];
