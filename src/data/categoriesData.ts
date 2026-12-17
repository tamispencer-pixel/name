import {
  FruitCategory,
  DatabaseCollectionSchemaDefinition,
  ContentTheme,
  ContentFormat,
  LifeStage,
} from "../types";

export const CONTENT_THEMES: Array<{
  id: ContentTheme;
  label: string;
  description: string;
}> = [
  {
    id: "fruits_of_spirit",
    label: "Teen Talk Core Values",
    description: "Love, Joy, Peace, Patience, Kindness, Goodness, Faithfulness, Gentleness & Self-Control"
  },
  {
    id: "life_transformation",
    label: "Life Transformation & Second Chances",
    description: "True redemption testimonies, resilience, and starting fresh after setbacks"
  },
  {
    id: "financial_life_skills",
    label: "Financial & Plan B Survival",
    description: "Career readiness, disciplined saving, clean habits, and avoiding street traps"
  },
  {
    id: "restorative_accountability",
    label: "Restorative Accountability & Leadership",
    description: "De-escalation, emotional control, positive peer influence, and character accountability"
  }
];

export const CONTENT_FORMATS: Array<{
  id: ContentFormat;
  label: string;
  description: string;
}> = [
  { id: "video", label: "Video Classes", description: "Visual documentary stories & mentorship lessons" },
  { id: "audio", label: "Talk Radio & Podcasts", description: "Deep audio dialogues & late-night reflections" },
  { id: "gallery", label: "Visual Story Galleries", description: "Photo narratives, scriptures & peaceful imagery" },
  { id: "text", label: "Study Guides", description: "Reading lessons, journaling prompts & vocabulary" }
];

export const LIFE_STAGES: Array<{
  id: LifeStage;
  label: string;
  ageRange: string;
  focus: string;
}> = [
  {
    id: "early_youth_10_13",
    label: "Early Youth",
    ageRange: "Ages 10–13",
    focus: "Building respect at home, choosing good friends, and handling school challenges calmly"
  },
  {
    id: "teen_14_17",
    label: "Teens & High School",
    ageRange: "Ages 14–17",
    focus: "Peer-pressure resistance, first paychecks, emotional self-control, and graduation paths"
  },
  {
    id: "young_adult_18_24",
    label: "Young Adults",
    ageRange: "Ages 18–24",
    focus: "Independent living, Plan B career security, leadership, and second chances"
  },
  {
    id: "parent_mentor",
    label: "Parents, Caregivers & Mentors",
    ageRange: "Support Network",
    focus: "Family communication, counselor referrals, and community mentorship tools"
  }
];

export const FRUIT_CATEGORIES: FruitCategory[] = [
  {
    id: "love",
    name: "Love (Charity)",
    color: "rose",
    icon: "Heart",
    popularity: 98,
    createdAt: "2026-01-15",
    minAgeGroup: "13-15",
    ageGuidance: "Youth Friendly (Ages 13+)",
    themes: ["fruits_of_spirit", "life_transformation"],
    lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24", "parent_mentor"],
    definition: "The unselfish devotion that seeks the absolute highest good of another person, with zero strings attached.",
    peaceStory: "When Marcus faced a difficult path after overcoming past mistakes, an encouraging mentor gave him a second chance and a key to a new community. Today, Marcus leads the 'Key of Hope Youth Kitchen', serving hundreds of families daily and teaching teens that unconditional love is the ultimate foundation of a fresh start.",
    sessions: [
      {
        id: "love-vid-1",
        title: "The Key of Hope Project",
        description: "Watch how Marcus turned a humble mentorship gift into a community safety net for youth.",
        duration: "14:20",
        author: "Marcus Vance",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600",
        storyExcerpt: "The moment someone believed in me without asking me to prove myself first... that is when the weight on my heart lifted.",
        popularity: 95,
        createdAt: "2026-02-10",
        minAgeGroup: "13-15",
        ageGuidance: "All Youth & Teens (13+)",
        themes: ["fruits_of_spirit", "life_transformation"],
        lifeStages: ["teen_14_17", "young_adult_18_24"],
        lifeStageFocus: "Starting fresh with community mentorship"
      },
      {
        id: "love-rad-1",
        title: "Late Night Grace: Rebuilding Friendships & Family",
        description: "Talk radio session covering how to express love when peer relationships or home life feel broken.",
        duration: "28:15",
        author: "Dr. Evelyn Ross",
        mediaType: "audio",
        quote: "Unconditional love is the currency of the second chance. It's not a transaction; it's a seed.",
        popularity: 88,
        createdAt: "2026-03-01",
        minAgeGroup: "13-15",
        ageGuidance: "Youth & Teen Discussion (13+)",
        themes: ["fruits_of_spirit", "restorative_accountability"],
        lifeStages: ["early_youth_10_13", "teen_14_17", "parent_mentor"],
        lifeStageFocus: "Healing strained family & friendship trust"
      },
      {
        id: "love-gal-1",
        title: "Faces of Redemption",
        description: "A photographic and text journey of individuals restored through neighborhood community grace.",
        author: "Clara Jennings",
        mediaType: "gallery",
        coverUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=600",
        storyExcerpt: "Every portrait represents a second chance. Someone who was forgotten, now holding their grandchild or steering a local trade.",
        popularity: 92,
        createdAt: "2026-03-12",
        minAgeGroup: "13-15",
        ageGuidance: "All Ages (13+)",
        themes: ["life_transformation", "fruits_of_spirit"],
        lifeStages: ["young_adult_18_24", "parent_mentor"],
        lifeStageFocus: "Visual stories of long-term restoration"
      }
    ]
  },
  {
    id: "joy",
    name: "Joy (Rejoicing)",
    color: "amber",
    icon: "Sun",
    popularity: 94,
    createdAt: "2026-01-20",
    minAgeGroup: "13-15",
    ageGuidance: "Youth Friendly (Ages 13+)",
    themes: ["fruits_of_spirit", "life_transformation"],
    lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24"],
    definition: "A profound internal gladness founded on grace and spiritual peace, persisting even under the weight of trials.",
    peaceStory: "Rebecca lost her business and her home in the same season. At 45 years old, sleeping in her car, she decided to start a 'Joy Journal' where she wrote down 3 small things she rejoiced in every single evening. Now, she runs local classes teaching kids how to protect their joy from outward misfortune.",
    sessions: [
      {
        id: "joy-vid-1",
        title: "Singing in the Downpour",
        description: "A short documentary film showing how Rebecca recaptured the song of her life amidst homelessness.",
        duration: "09:45",
        author: "Rebecca Thorne",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=600",
        storyExcerpt: "If your joy is dependent on your Bank Account, it's a fragile joy. But if your joy is rooted in your Breath, your Faith, and your Hope, nothing on Earth can shut it down.",
        popularity: 96,
        createdAt: "2026-02-18",
        minAgeGroup: "13-15",
        ageGuidance: "Teens & Young Adults (13+)",
        themes: ["life_transformation", "financial_life_skills"],
        lifeStages: ["teen_14_17", "young_adult_18_24"],
        lifeStageFocus: "Protecting inner joy during financial hardship"
      },
      {
        id: "joy-rad-1",
        title: "The Rejoicing Hour: Finding Joy in the Dark",
        description: "Podcast on reclaiming dynamic spiritual laughter after significant family grief.",
        duration: "32:40",
        author: "Pastor Thomas Clay",
        mediaType: "audio",
        quote: "Sorrow may last for a night, but joy has a secret passcode to your morning. You have to let it in.",
        popularity: 85,
        createdAt: "2026-01-28",
        minAgeGroup: "13-15",
        ageGuidance: "All Ages (13+)",
        themes: ["fruits_of_spirit", "life_transformation"],
        lifeStages: ["teen_14_17", "young_adult_18_24", "parent_mentor"],
        lifeStageFocus: "Moving forward after loss or grief"
      },
      {
        id: "joy-gal-1",
        title: "Captured Purity",
        description: "Visual stories of simple wonders: sunrise after storms, kids feeding birds, families laughing.",
        author: "Julian Vance",
        mediaType: "gallery",
        coverUrl: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=600",
        popularity: 90,
        createdAt: "2026-02-22",
        minAgeGroup: "13-15",
        ageGuidance: "All Youth (13+)",
        themes: ["fruits_of_spirit"],
        lifeStages: ["early_youth_10_13", "teen_14_17"],
        lifeStageFocus: "Daily gratitude & grounding for younger students"
      }
    ]
  },
  {
    id: "peace",
    name: "Peace (Shalom)",
    color: "cyan",
    icon: "Sparkles",
    popularity: 97,
    createdAt: "2026-01-10",
    minAgeGroup: "13-15",
    ageGuidance: "Youth & Teen Focused (Ages 13+)",
    themes: ["fruits_of_spirit", "restorative_accountability"],
    lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24", "parent_mentor"],
    definition: "An inner tranquility, harmony, and wholeness that aligns our soul with divine order, casting out anxiety and dread.",
    peaceStory: "Following combat action, Sarah struggled with debilitating noise and civilian isolation. She found peace through silent woodcarving and meditating on traditional scriptures of stillness. Sarah opened 'Shalom Sanctuary'—a rural workshop where troubled youth and veterans carve olive branches together to find quiet hearts.",
    sessions: [
      {
        id: "peace-vid-1",
        title: "Carving out Serenity",
        description: "Step inside the Shalom Sanctuary and hear how quiet hands repair fractured minds.",
        duration: "18:30",
        author: "Sarah Lindqvist",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=600",
        storyExcerpt: "In the silence, under the wood planer, you realize the noise of the world is optional. Real peace is the presence of an anchor in your boat, not the absence of waves.",
        popularity: 99,
        createdAt: "2026-03-05",
        minAgeGroup: "13-15",
        ageGuidance: "Teen & Youth Friendly (13+)",
        themes: ["fruits_of_spirit", "life_transformation"],
        lifeStages: ["early_youth_10_13", "teen_14_17"],
        lifeStageFocus: "Quieting anxiety & finding calm focus"
      },
      {
        id: "peace-rad-1",
        title: "The Quiet Broadcast: Overcoming Stress & Trauma",
        description: "Talk radio session tracing practical calm and peace for anxious minds.",
        duration: "45:00",
        author: "Father Joseph",
        mediaType: "audio",
        quote: "Peace is not the goal; Peace is the path you walk when the dark closes in.",
        popularity: 89,
        createdAt: "2026-02-05",
        minAgeGroup: "13-15",
        ageGuidance: "Youth Guidance (13+)",
        themes: ["fruits_of_spirit", "restorative_accountability"],
        lifeStages: ["young_adult_18_24", "parent_mentor"],
        lifeStageFocus: "Managing intense stress & restorative calm"
      },
      {
        id: "peace-gal-1",
        title: "Still Water Journeys",
        description: "Serene landscapes paired with scriptural peace statements and community testimonials.",
        author: "Sarah Lindqvist",
        mediaType: "gallery",
        coverUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=600",
        popularity: 93,
        createdAt: "2026-03-10",
        minAgeGroup: "13-15",
        ageGuidance: "All Ages (13+)",
        themes: ["fruits_of_spirit"],
        lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24"],
        lifeStageFocus: "Visual mindfulness for stressful days"
      }
    ]
  },
  {
    id: "patience",
    name: "Patience (Long-suffering)",
    color: "indigo",
    icon: "Hourglass",
    themes: ["fruits_of_spirit", "restorative_accountability"],
    lifeStages: ["early_youth_10_13", "teen_14_17", "parent_mentor"],
    definition: "The steadfast endurance to wait through delays, difficulties, or provocation without exploding or despairing.",
    peaceStory: "Elena spent 7 years mentoring a young girl in juvenile probation who refused to speak to her. Most would pack up and leave. Elena kept showing up every Saturday afternoon with two cups of hot chocolate. On year eight, the child cried, hugged Elena, and spoke her first words of hope. She is now a college graduate.",
    sessions: [
      {
        id: "patience-vid-1",
        title: "Lessons of the Seed",
        description: "Elena talks about how we rush crops yet expect souls to transform overnight.",
        duration: "12:15",
        author: "Elena Vasquez",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&q=80&w=600",
        themes: ["life_transformation", "fruits_of_spirit"],
        lifeStages: ["early_youth_10_13", "parent_mentor"],
        lifeStageFocus: "Steady mentorship & long-term growth"
      },
      {
        id: "patience-rad-1",
        title: "Wait Upon the Lord: The Delayed Answer",
        description: "Deep dive talk on trust during the un-answered seasons of healing.",
        duration: "24:10",
        author: "Pastor Samuel Cole",
        mediaType: "audio",
        quote: "Patience is not passive. Patience is holding your shield of trust high while the clock ticks down.",
        themes: ["fruits_of_spirit", "restorative_accountability"],
        lifeStages: ["teen_14_17", "young_adult_18_24"],
        lifeStageFocus: "Enduring setbacks without quitting"
      }
    ]
  },
  {
    id: "kindness",
    name: "Kindness (Benignity)",
    color: "emerald",
    icon: "Sparkles",
    themes: ["fruits_of_spirit", "life_transformation"],
    lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24"],
    definition: "The sweet, tender disposition that goes out of its way to lift up burdens, treating all life with dignity and care.",
    peaceStory: "In a busy high-stress clinic, Ken, a janitor, realized some homeless patients would leave without shoes. He started a secret 'shoe closet' using his own meager wages. When doctors found out, they built a massive neighborhood network. Now, every single person who leaves the building is wrapped in physical and spiritual warmth.",
    sessions: [
      {
        id: "kindness-vid-1",
        title: "Shoes for the Sole",
        description: "A touching view of Ken's secret shoe closet that revolutionized hospital culture.",
        duration: "11:50",
        author: "Ken Rivers",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=600",
        themes: ["life_transformation", "fruits_of_spirit"],
        lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24"],
        lifeStageFocus: "Practical generosity from modest means"
      },
      {
        id: "kindness-rad-1",
        title: "The Kind Neighbor: Echoes of Grace",
        description: "How simple modern micro-acts of kindness alter community climate.",
        duration: "20:00",
        author: "Dr. Ken Rivers",
        mediaType: "audio",
        quote: "A kind word is a medicine that bypasses the ego and addresses the nervous system directly.",
        themes: ["fruits_of_spirit"],
        lifeStages: ["teen_14_17", "parent_mentor"],
        lifeStageFocus: "De-escalating school & neighborhood tension"
      }
    ]
  },
  {
    id: "goodness",
    name: "Goodness (Integrity)",
    color: "teal",
    icon: "ShieldAlert",
    themes: ["fruits_of_spirit", "financial_life_skills", "restorative_accountability"],
    lifeStages: ["teen_14_17", "young_adult_18_24"],
    definition: "The active expression of goodness in daily moral courage—refusing to hide when injustice takes place.",
    peaceStory: "Gabriel had to choose between his lucrative corporate job and reporting a toxic run-off into local drinking water. He spoke up, lost his salary, and was blacklisted. But deep inside, Gabriel slept in deep peace. He eventually pioneered clean water filters for urban school systems, turning loss into a triumph of goodness.",
    sessions: [
      {
        id: "goodness-vid-1",
        title: "Standing Tall in the Wind",
        description: "Gabriel explains why moral goodness is the real armor of our children's future.",
        duration: "16:40",
        author: "Gabriel Ross",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=600",
        themes: ["restorative_accountability", "financial_life_skills"],
        lifeStages: ["teen_14_17", "young_adult_18_24"],
        lifeStageFocus: "Protecting your integrity on the job"
      }
    ]
  },
  {
    id: "faithfulness",
    name: "Faithfulness (Fidelity)",
    color: "violet",
    icon: "Anchor",
    themes: ["fruits_of_spirit", "financial_life_skills", "life_transformation"],
    lifeStages: ["teen_14_17", "young_adult_18_24", "parent_mentor"],
    definition: "Unwavering loyalty, consistency, and reliability in our commitments and relationships, mirroring God's covenant.",
    peaceStory: "Lila promised her late husband she would look after a community center they built in 1974. When budget cuts took the roof, Lila took 3 jobs at age 71 to pay the building mortgage herself. Fifty years later, the center has hosted 15,000 young people finding second directions in life.",
    sessions: [
      {
        id: "faith-vid-1",
        title: "The Golden Promise",
        description: "Documentary on how Lila's singular devotion created a neighborhood lighthouse.",
        duration: "13:30",
        author: "Lila Mercer",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=600",
        themes: ["life_transformation", "financial_life_skills"],
        lifeStages: ["young_adult_18_24", "parent_mentor"],
        lifeStageFocus: "Long-term commitment & stewardship"
      }
    ]
  },
  {
    id: "gentleness",
    name: "Gentleness (Meekness)",
    color: "sky",
    icon: "Feather",
    themes: ["fruits_of_spirit", "restorative_accountability"],
    lifeStages: ["early_youth_10_13", "teen_14_17"],
    definition: "Strength under control; correcting with kindness, operating without violence, and treating fragile spirits with extreme gentleness.",
    peaceStory: "Coach Ray, famous for his roaring temper in professional wrestling, faced a life-threatening heart attack and changed forever. He returned not with a roar, but with a whisper. He transformed his martial arts studio into a sanctuary for boys with sensory sensitivity, showing them that real strength isn't brute physical force, but profound calm control.",
    sessions: [
      {
        id: "gentle-vid-1",
        title: "The Silent Warrior",
        description: "Wrestling coach Ray demonstrates the healing properties of quiet physical mastery.",
        duration: "21:05",
        author: "Coach Ray",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=600",
        themes: ["restorative_accountability", "life_transformation"],
        lifeStages: ["early_youth_10_13", "teen_14_17"],
        lifeStageFocus: "Anger mastery & calm strength for boys & teens"
      }
    ]
  },
  {
    id: "selfcontrol",
    name: "Self-Control (Temperance)",
    color: "purple",
    icon: "Activity",
    themes: ["fruits_of_spirit", "restorative_accountability", "financial_life_skills"],
    lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24"],
    definition: "The masterful command over our passions, triggers, and impulses, aligning our daily steps with high purpose.",
    peaceStory: "Diana was a heavy gambler who lost everything including her relationships. In her rock-bottom moment, she entered a treatment center. To redirect her energy, she learned distance running, focusing her mind on the rhythm of single steps. Diana has now run 14 ultra-marathons, teaches self-control groups, and guides parents on screens and behavioral addiction.",
    sessions: [
      {
        id: "control-vid-1",
        title: "The 100-Mile Calm",
        description: "How Diana redirected addictive impulses to achieve ultra-running mastery.",
        duration: "25:15",
        author: "Diana Sterling",
        mediaType: "video",
        coverUrl: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=600",
        themes: ["life_transformation", "restorative_accountability"],
        lifeStages: ["young_adult_18_24", "parent_mentor"],
        lifeStageFocus: "Overcoming habits & building daily discipline"
      },
      {
        id: "control-rad-1",
        title: "Conquering the Impulse Trigger",
        description: "Talk radio session explaining the spiritual neurochemistry of building personal boundaries.",
        duration: "30:00",
        author: "Dr. Keith Vance",
        mediaType: "audio",
        quote: "He that ruleth his spirit is mightier than he that taketh a city. Self-control is freedom, not restriction.",
        themes: ["fruits_of_spirit", "financial_life_skills", "restorative_accountability"],
        lifeStages: ["early_youth_10_13", "teen_14_17", "young_adult_18_24"],
        lifeStageFocus: "Impulse control, budgeting & screen boundaries"
      }
    ]
  }
];
export const COMMUNITY_PROGRAMS: import("../types").CommunityProgram[] = [
  {
    id: "prog-riley-1",
    name: "Riley High School - Pregnant & Parenting Teen Education Academy",
    category: "parenting_teens",
    organization: "Riley Alternative Education & Youth Services",
    description: "A welcoming, dignity-first public alternative high school specifically designed for pregnant and parenting teenagers. Provides a supportive sanctuary to finish your high school diploma without embarrassment or stigma, maintain personal confidence, and learn nurturing parenting practices.",
    ageRange: "Ages 12 - 19 (Expecting & Parenting Teens)",
    location: "Riley High School Campus & Regional Learning Centers",
    landmark: "Riley High School Campus (Specialized School for Expectant & Parenting Teens)",
    cost: "100% Free Public Education & Full Childcare Support",
    subsidyAccepted: true,
    subsidyProvider: "Cal-Learn / Title 22 Infant Nursery Vouchers / State High School Funds",
    safetyVerified: true,
    licenseNumber: "CA-DOE-RILEY-9042",
    highlights: [
      "On-Site Licensed Infant & Toddler Nursery (Babies cared for right on campus while you learn)",
      "Safe, Confidence-Building Environment without Social Embarrassment or Judgment",
      "Accredited High School Diploma Coursework, Self-Paced Credit Recovery & Graduation",
      "Pre-Natal & Post-Partum Health Guidance, Pediatric Screenings, and Nutrition Support",
      "Free Bus Passes, Diapers, Infant Care Kits, and Cal-Learn Incentive Grants"
    ],
    contactEmail: "riley-intake@teenparentpathways.org",
    contactPhone: "(888) 745-3977"
  },
  {
    id: "prog-watts-1",
    name: "Watts 103rd & Central Youth Opportunity & Continuation Academy",
    category: "continuation",
    organization: "Watts Youth Educational Coalition / WLCAC Pathways",
    description: "Located right off 103rd Street and Central Avenue in Watts. Offers dedicated high school continuation classes, dropout recovery, flexible morning and afternoon shifts, teen job placement, and career certifications to give every young person a strong second chance.",
    ageRange: "Ages 14 - 24",
    location: "103rd St & Central Ave, Watts, Los Angeles, CA 90002",
    landmark: "Off 103rd St & Central Ave (Historic Watts Community Corridor)",
    cost: "100% Free / Funded by Youth Education Grants",
    subsidyAccepted: true,
    subsidyProvider: "WIOA Youth / LA County CalWORKs / LAUSD District Options",
    safetyVerified: true,
    licenseNumber: "WATTS-YOUTH-103C",
    highlights: [
      "Accelerated Credit Recovery & Direct High School Diploma Completion",
      "Flexible Hours for Working Teens and Parenting Youth",
      "Paid Teen Work Experience, Resume Coaching & Direct Job Referrals",
      "On-Site Case Management, Counseling & Brotherhood/Sisterhood Mentorship",
      "Free Metro TAP Cards, Food Pantry & School Supply Vouchers"
    ],
    contactEmail: "watts103@youthpathways.org",
    contactPhone: "(323) 564-9000"
  },
  {
    id: "prog-locke-1",
    name: "Locke Community Continuation & Youth Advancement Center (Avalon Blvd)",
    category: "continuation",
    organization: "Locke Community Pathways / South LA Youth Alliance",
    description: "Serving youth near Alain LeRoy Locke High School along the Avalon Boulevard corridor (111th to 120th). Dedicated to giving teenagers second chances to graduate, earn college credits through community college partnerships, gain job credentials, and access childcare support.",
    ageRange: "Ages 13 - 22",
    location: "S. Avalon Blvd (Between 111th & 120th St), Los Angeles, CA 90061",
    landmark: "Near Locke High School off Avalon Blvd (111th–120th St corridor)",
    cost: "Free Public Charter / Continuation Program",
    subsidyAccepted: true,
    subsidyProvider: "California Alternative Education Options & YouthSource",
    safetyVerified: true,
    licenseNumber: "LOCKE-AVALON-882",
    highlights: [
      "Dedicated 1-on-1 Graduation Navigators & Transcript Auditing",
      "Direct Pipeline to Los Angeles Southwest College & LATTC Dual Enrollment",
      "Youth Job Certifications (Culinary, IT Support, Healthcare Pre-Apprenticeship)",
      "Parenting Teen Accommodations & Daycare Assistance Linkage",
      "Safe Campus Refuge with Mental Wellness & Restorative Justice Circles"
    ],
    contactEmail: "lockepathways@avalonedu.org",
    contactPhone: "(323) 755-1200"
  },
  {
    id: "prog-pomona-1",
    name: "Pomona Alternative & Continuation High School Academy",
    category: "continuation",
    organization: "Pomona Unified Alternative Education & Youth Pathways",
    description: "Situated right next to Pomona High School, this continuation academy gives teenagers who fell behind or need a smaller, more personalized setting the opportunity to finish their diploma, take free college courses at Mt. SAC or Citrus College, and gain practical vocational trade skills.",
    ageRange: "Ages 14 - 20",
    location: "Next to Pomona High School, E. Franklin & Towne Ave, Pomona, CA 91766",
    landmark: "Adjacent to Pomona High School Campus (E. Franklin / S. Towne Ave)",
    cost: "100% Free Public Continuation School",
    subsidyAccepted: true,
    subsidyProvider: "Pomona Valley ROP & Mt. SAC Community College Bridge",
    safetyVerified: true,
    licenseNumber: "POMONA-ALT-7714",
    highlights: [
      "Small Classroom Sizes with Caring, Dedicated Instructors",
      "Mt. San Antonio College (Mt. SAC) Dual-Enrollment Bridge with Free College Credits",
      "Youth Workforce Training & Regional Occupational Program (ROP) Certificates",
      "Expectant & Teen Parent Support with Cal-Learn Coordination",
      "Flexible Independent Study & Evening Hybrid Coursework"
    ],
    contactEmail: "pomona-continuation@pusd-pathways.org",
    contactPhone: "(909) 397-4800"
  },
  {
    id: "prog-youthsource-1",
    name: "YouthSource Teen Career, Job Training & Paid Work Experience Hub",
    category: "jobs_training",
    organization: "City of Los Angeles Economic & Workforce Development / WIOA",
    description: "Provides teenagers and young adults with paid job training, interview clothing, transportation stipends, work experience placements ($17-$20/hr), diploma/GED tutoring, and direct job hiring with local business and municipal employers.",
    ageRange: "Ages 16 - 24",
    location: "Regional Hubs across South LA, Watts, East LA, and San Gabriel Valley",
    landmark: "Conveniently located near transit hubs in Watts, South LA, and Pomona",
    cost: "100% Free (Youth EARN $17-$20/hr during internships)",
    subsidyAccepted: true,
    subsidyProvider: "Workforce Innovation & Opportunity Act (WIOA) Youth Funds",
    safetyVerified: true,
    licenseNumber: "WIOA-CA-YOUTH-2026",
    highlights: [
      "Paid 120-160 Hour Work Experience: Earn competitive hourly wages while learning",
      "Industry Recognized Certifications (CPR/First Aid, OSHA-10, Food Handler, Google Career Certs)",
      "Free Professional Interview Clothes, Steel-Toe Boots, and Uniform Vouchers",
      "Direct Job Placement with Local Business Partners & City Departments",
      "High School Diploma & College Application Assistance"
    ],
    contactEmail: "youthjobs@workforce-la.org",
    contactPhone: "(888) 562-5277"
  },
  {
    id: "prog-callearn-1",
    name: "Cal-Learn Teen Parent Graduation & Childcare Assistance",
    category: "parenting_teens",
    organization: "California Department of Public Social Services (DPSS) / Cal-Learn",
    description: "A dedicated statewide assistance program for pregnant and parenting teens under 19. Provides 100% paid childcare subsidies while you attend school, transportation assistance, personal caseworkers, and cash reward bonuses for good grades and high school graduation.",
    ageRange: "Pregnant & Parenting Teens Under 19",
    location: "County-wide across Los Angeles, San Diego, San Bernardino & Riverside Counties",
    landmark: "School-Based & Community Clinic Caseworker Stations",
    cost: "Free Support + Cash Bonuses ($100-$500 per report card & diploma)",
    subsidyAccepted: true,
    subsidyProvider: "Cal-Learn / CalWORKs State Welfare-to-Work",
    safetyVerified: true,
    licenseNumber: "CAL-LEARN-DPSS-01",
    highlights: [
      "100% Paid Childcare while you attend High School or Continuation Classes",
      "Cash Financial Bonuses for Passing Grades ($100 per report card) & $500 Graduation Bonus",
      "Dedicated Personal Caseworker to assist with healthcare, housing & nursery needs",
      "Free Bus Passes, Baby Cribs, Strollers & Diaper Support Vouchers",
      "Legal and Educational Advocacy to protect teen parent rights in school"
    ],
    contactEmail: "callearn@dpss.lacounty.gov",
    contactPhone: "(866) 613-3777"
  },
  {
    id: "prog-cs-1",
    name: "Crystal Stairs Childcare Subsidy & Resource Program",
    category: "childcare",
    organization: "Crystal Stairs Inc. / State Child Development Services",
    description: "State-funded, licensed childcare subsidies and financial assistance for working parents, student parents, and youth caregivers. Zero-violation licensed family care and center providers.",
    ageRange: "Infants to Age 12 (Special Needs to 21)",
    location: "Metro Community Office & Remote Online Navigation",
    cost: "Free / Subsidized based on state income limits",
    subsidyAccepted: true,
    subsidyProvider: "Crystal Stairs / CalWORKs / Stage 1-3",
    safetyVerified: true,
    licenseNumber: "CA-DSS-LIC-008921",
    highlights: [
      "100% Background-Checked & TrustLine Fingerprinted Staff",
      "Full Tuition Assistance & Voucher Distribution",
      "Parent Support Line & Emergency Placement Support",
      "Zero-Citation Licensed Day Homes & Accredited Centers"
    ],
    contactEmail: "childcare-intake@communitysafety.org",
    contactPhone: "(888) 543-7227"
  },
  {
    id: "prog-ymca-1",
    name: "YMCA Youth Leadership & Sports Academy",
    category: "after_school",
    organization: "YMCA of Greater Metro",
    description: "Structured daily after-school mentoring, basketball and athletic leagues, STEM homework labs, and safe recreation for middle school and high school youth.",
    ageRange: "Ages 12 - 18",
    location: "Downtown & East Community YMCA Branches",
    cost: "$0 - $35/mo (Full fee waivers available upon inquiry)",
    subsidyAccepted: true,
    subsidyProvider: "YMCA Open Doors Financial Assistance",
    safetyVerified: true,
    licenseNumber: "YMCA-REC-2026-A",
    highlights: [
      "Daily Certified Tutoring & College Homework Assistance",
      "Youth Basketball, Track, and Conditioning Leagues",
      "Nutritious Hot After-School Meal Provided Daily",
      "Safe Transportation Pick-up from Local Middle & High Schools"
    ],
    contactEmail: "youthsports@ymca-metro.org",
    contactPhone: "(800) 872-9622"
  },
  {
    id: "prog-swc-1",
    name: "Southwestern College Youth Horizon & Career Bridge",
    category: "college_prep",
    organization: "Southwestern College Outreach & Dual Enrollment",
    description: "College campus tours, music production intro labs, vocational automotive/STEM workshops, and dual-enrollment college credits for high school youth and young adults.",
    ageRange: "Ages 14 - 24",
    location: "Southwestern College Main Campus - Student Center",
    cost: "100% Free Tuition for High School Students",
    subsidyAccepted: true,
    subsidyProvider: "California Promise & Outreach Grants",
    safetyVerified: true,
    highlights: [
      "Earn College Credits while still in High School",
      "Hands-on Audio Engineering & Songwriting Studio Labs",
      "Peer Mentorship with College Student Athletes",
      "Career Readiness, Resume Building & Trade Exploration"
    ],
    contactEmail: "outreach@swcollege-pathways.edu",
    contactPhone: "(619) 421-6700"
  },
  {
    id: "prog-voa-1",
    name: "Volunteers of America Hope Youth Empowerment Center",
    category: "after_school",
    organization: "Volunteers of America (VOA)",
    description: "Comprehensive after-school development, life skills training, restorative youth peer circles, and creative arts workshops for young men and young women.",
    ageRange: "Ages 13 - 21",
    location: "VOA Community Center - 4th Avenue Hub",
    cost: "Free Community Program",
    subsidyAccepted: true,
    subsidyProvider: "VOA Youth Community Grant",
    safetyVerified: true,
    licenseNumber: "VOA-CA-8832",
    highlights: [
      "Restorative Justice & Character Building Circles",
      "Paid Summer Youth Internship Opportunities",
      "Mental Health & Life Coaching Counselors on-site",
      "Family Grocery & Childcare Resource Linkage"
    ],
    contactEmail: "hopeyouth@voa-community.org",
    contactPhone: "(800) 899-0089"
  },
  {
    id: "prog-praise-1",
    name: "Praise Fellowship Creative Arts & Youth Fellowship",
    category: "after_school",
    organization: "Praise Community Youth Coalition",
    description: "Positive music ministry, youth choir, gospel rap/songwriting workshops, band instrumentation classes (drums, keys, guitar), and weekly brotherhood/sisterhood peer talks.",
    ageRange: "Ages 12 - 20",
    location: "Praise Fellowship Family Center - Studio B",
    cost: "Free & Open to All Community Youth",
    subsidyAccepted: true,
    safetyVerified: true,
    highlights: [
      "Live Drum, Keyboard & Bass Guitar Instruction",
      "Positive Songwriting & Faith-based Storytelling",
      "Weekly Free Friday Youth Fellowship & Dinners",
      "Safe, Violence-Free Environment with Dedicated Mentors"
    ],
    contactEmail: "praiseyouth@fellowshiparts.org",
    contactPhone: "(888) 772-4731"
  },
  {
    id: "prog-camps-1",
    name: "Summer & Winter Wilderness Leadership Camp",
    category: "camps",
    organization: "Alliance for Youth Outdoors & Camp Pine Crest",
    description: "Overnight and day camps featuring outdoor survival skills, team athletic tournaments, campfires, leadership retreats, and character building during school breaks.",
    ageRange: "Ages 11 - 17",
    location: "Pine Crest Mountain Retreat & Lake Recreation Area",
    cost: "$150 / session (90% Campership Scholarships available)",
    subsidyAccepted: true,
    subsidyProvider: "Campership Foundation & Community Sponsors",
    safetyVerified: true,
    licenseNumber: "CAMP-CA-99120",
    highlights: [
      "24/7 Certified Lifeguards, Camp Nurses & Counselors",
      "Archery, Ropes Course, Hiking, and Team Sports",
      "Evening Campfire Testimonies & Personal Goal Setting",
      "Full Gear, Meals, and Bus Transportation Provided"
    ],
    contactEmail: "camps@youthoutdoors.org",
    contactPhone: "(800) 442-2267"
  },
  {
    id: "prog-sports-1",
    name: "Apex Youth Sports & Character League",
    category: "sports",
    organization: "Apex Athletics Community Foundation",
    description: "Competitive and recreational youth basketball, 7v7 football, track & field, and fitness conditioning paired with mandatory GPA tracking and leadership workshops.",
    ageRange: "Ages 10 - 18",
    location: "Apex Athletic Complex & High School Gyms",
    cost: "$25 uniform fee (Fee waivers upon inquiry)",
    subsidyAccepted: true,
    safetyVerified: true,
    highlights: [
      "Certified Coaches with Background Clearances & First Aid",
      "Grade Point Average & School Attendance Accountability",
      "College Athletic Recruitment Guidance & Showcases",
      "Speed, Agility & Strength Conditioning"
    ],
    contactEmail: "leagues@apexyouthsports.org",
    contactPhone: "(877) 552-2739"
  }
];

export const COURT_MODULES: import("../types").CourtModule[] = [
  {
    id: "court-mod-1",
    moduleNumber: 1,
    title: "Accountability & Personal Responsibility",
    durationHours: 2,
    corePrinciple: "Honesty & Ownership",
    description: "Understanding the difference between blaming outward circumstances and taking ownership of one's actions, decisions, and impact on others.",
    learningObjectives: [
      "Identify personal choices leading up to past conflict or incidents.",
      "Analyze the chain reaction of decisions on family and community.",
      "Formulate a personal accountability commitment contract."
    ],
    promptQuestion: "Describe a moment when you felt pressured or made a mistake. How did your choices affect you and those around you, and how do you take 100% ownership today?",
    practicalExercise: "Write out a personal 'Chain of Decision' chart showing 3 points where a different choice produces a constructive outcome."
  },
  {
    id: "court-mod-2",
    moduleNumber: 2,
    title: "Anger Management & Emotional Self-Control",
    durationHours: 3,
    corePrinciple: "Self-Control & Temperance",
    description: "Practical physiological and cognitive tools to identify anger triggers, pause in heated moments, and de-escalate confrontations before violence or legal infractions occur.",
    learningObjectives: [
      "Recognize physical warning signs of adrenaline and rage.",
      "Implement the 5-4-3-2-1 sensory grounding and tactical breathing rule.",
      "Replace aggressive verbal responses with assertive, calm communication."
    ],
    promptQuestion: "What are your top 3 personal anger triggers? What specific physical technique will you use next time you feel your temper rising in a peer confrontation?",
    practicalExercise: "Complete a 48-hour Trigger Tracking Log detailing sensations and successful de-escalation actions."
  },
  {
    id: "court-mod-3",
    moduleNumber: 3,
    title: "Conflict Resolution & Peer De-escalation",
    durationHours: 2.5,
    corePrinciple: "Peace & Wisdom",
    description: "Techniques for stepping back from street drama, peer group pressure, social media conflict, and neighborhood disputes.",
    learningObjectives: [
      "Master the 'Disengage & Walk Away' tactical exit without losing self-respect.",
      "Understand how social media comments escalate into real-world violence.",
      "Practice mediation roleplay strategies with peers or siblings."
    ],
    promptQuestion: "How do you handle someone testing your patience or disrespecting you in public without resorting to fighting or escalating the conflict?",
    practicalExercise: "Write a script demonstrating how you would de-escalate a confrontation with an aggressive acquaintance."
  },
  {
    id: "court-mod-4",
    moduleNumber: 4,
    title: "Restorative Justice & Repairing Community Harm",
    durationHours: 3,
    corePrinciple: "Goodness & Restitution",
    description: "The philosophy of making things right: acknowledging who was harmed, offering sincere amends, and investing positive service back into the neighborhood.",
    learningObjectives: [
      "Understand victim impact and family collateral consequences.",
      "Design a meaningful restitution and community service plan.",
      "Draft a sincere letter of apology and character turnaround."
    ],
    promptQuestion: "Who has been directly or indirectly impacted by your previous actions? What concrete steps can you take to rebuild trust and restore goodwill?",
    practicalExercise: "Draft a formal 3-paragraph Letter of Restitution emphasizing personal growth, regret for harm caused, and future constructive actions."
  },
  {
    id: "court-mod-5",
    moduleNumber: 5,
    title: "Substance Awareness, Health & Decision Making",
    durationHours: 2,
    corePrinciple: "Sobriety & Clarity",
    description: "Examining how drugs, alcohol, and impulsive coping mechanisms impair judgment, trigger legal violations, and damage long-term goals.",
    learningObjectives: [
      "Identify the connection between substance use and risky situations.",
      "Explore healthy stress outlets (music, sports, talk therapy, gym).",
      "Develop refusal skills when friends or acquaintances offer substances."
    ],
    promptQuestion: "What positive habits or activities (such as music, athletics, or vocational trades) will you use as your primary stress relief instead of substances or street drama?",
    practicalExercise: "Create a 7-day healthy routine schedule mapping out daily physical fitness, music/creative time, and positive peer interaction."
  },
  {
    id: "court-mod-6",
    moduleNumber: 6,
    title: "Goal Setting, Career Horizons & Future Vision",
    durationHours: 2.5,
    corePrinciple: "Faithfulness & Diligence",
    description: "Translating court compliance into lifelong success through trade skills, college exploration, resume building, and financial literacy.",
    learningObjectives: [
      "Set SMART short-term (90 days) and long-term (3 years) goals.",
      "Explore dual enrollment, trade apprenticeships, and employment programs.",
      "Draft a personal budget and income strategy."
    ],
    promptQuestion: "Where do you see yourself 2 years from now? What career or trade (music production, athletics, tech, construction, healthcare) are you committed to pursuing?",
    practicalExercise: "Complete a Career Pathway Roadmap detailing target certifications, required education, and next week's application steps."
  }
];

export const SAFETY_POLICIES = {
  emergencyHotlines: [
    { name: "988 Suicide & Crisis Lifeline", number: "Call or Text 988", description: "24/7 free, confidential crisis support across the USA." },
    { name: "Teen Line (Peer to Peer Support)", number: "Text 'TEEN' to 839863", description: "Trained teens helping teens through tough issues (6pm-10pm PST)." },
    { name: "Crisis Text Line", number: "Text 'HOME' to 741741", description: "24/7 free crisis text counseling." },
    { name: "National Child Abuse Hotline", number: "1-800-422-4453", description: "24/7 dedicated professional counselors." }
  ],
  youthProtection:
    "A Place Where There's Hope™ (APWTH™) — Searching for a second chance at life™ — maintains a strict zero-tolerance sanctuary for boys, girls, teens, and young adults to communicate safely. Predatory conduct, grooming, sex offender solicitation, lewd acts, explicit material, harassment, extortion, or fraudulent payment/tariff scams trigger immediate automated session termination, danger/fraud alerts, device/IP security logging, and escalation to appropriate child-protection and law enforcement authorities. Strictly COPPA & California Title 22 aligned. Public inquiries: intake@apwth.org.",
  mandatedReporting:
    "All program facilitators and counselors operate under California & Federal Mandated Reporter protocols. Any confirmed disclosure or automated detection of child exploitation, imminent self-harm, abusive coercion, or financial fraud against minors is logged under encrypted audit trails and escalated immediately to county child welfare services (DCFS) or responding local authorities (911 / NCMEC CyberTipline).",
  portalSecurityArchitecture:
    "Secured for public & GoDaddy custom-domain SSL deployment under TLS encryption, noindex crawler lockdown, Role-Based Confidentiality Gates (participant disclosures, phone numbers, addresses, and documents accessible exclusively to verified Executive Director authorization), and automated input threat screening.",
  copyrightDisclaimer:
    "© 2006–2026 A Place Where There's Hope™ (APWTH™). All rights reserved. Searching for a second chance at life™ · NPI# 1770386245 · D&B · D-U-N-S® Registered · SAM.gov Active · Candid 2026 Platinum Seal · Apple Developer · Google Developer · EIN 68-0639086 · CA C2906901 · CT 0269575 · UEI VD9SSKVWEF45 · CAGE 4S0Z2. Multi-City Service: Compton, Watts, Pomona, Paramount, Inglewood, Los Angeles County · Multi-State Online: California (CA), Ohio (OH), Florida (FL), Arizona (AZ), Mississippi (MS). A Place Where There's Hope™ (APWTH™) is not affiliated with any other organization or entity using the same name or acronym. Please beware of imposters and fraud."
};

export const DATABASE_BLUEPRINT_SCHEMAS: DatabaseCollectionSchemaDefinition[] = [
  {
    collectionName: "transcriptions",
    purpose: "Stores user speech-to-text audio transcriptions, AI summaries, emotional tone, and action items.",
    relationships: "Each record links to the author's Firebase Auth UID. Queries filter by userId with orderBy createdAt desc.",
    fields: [
      { name: "id", type: "string", description: "Unique transcription document identifier." },
      { name: "userId", type: "string", description: "Firebase Auth UID of the user." },
      { name: "audioUrl", type: "string?", description: "Optional storage reference for recorded audio." },
      { name: "transcriptText", type: "string", description: "Full transcribed speech text from user audio." },
      { name: "aiSummary", type: "string", description: "Gemini-generated executive summary." },
      { name: "sentimentTone", type: "string", description: "Detected emotional tone and maturity level." },
      { name: "keyThemes", type: "string[]", description: "Extracted tags, topics, and values." },
      { name: "createdAt", type: "timestamp", description: "Server timestamp of record generation." }
    ]
  },
  {
    collectionName: "court_progress",
    purpose: "Tracks court-mandated and structured academy module submissions, AI evaluations, and verified completion certificates.",
    relationships: "Belongs to userId; verified certificates include SHA256 checksums for juvenile probation officers or caseworkers.",
    fields: [
      { name: "id", type: "string", description: "Unique progress submission document ID." },
      { name: "userId", type: "string", description: "Firebase Auth UID of participant." },
      { name: "moduleId", type: "string", description: "Identifier of the court curriculum module." },
      { name: "moduleNumber", type: "number", description: "Order index of the module (1 through 6)." },
      { name: "reflectionText", type: "string", description: "Participant written essay and accountability response." },
      { name: "aiEvaluationScore", type: "number", description: "Rubric score from 0-100 evaluating self-awareness." },
      { name: "aiFeedback", type: "string", description: "Constructive feedback and encouragement." },
      { name: "status", type: "string", description: "'in_progress' | 'passed' | 'revision_requested'." },
      { name: "certificateHash", type: "string?", description: "Cryptographic hash for official verification." },
      { name: "completedAt", type: "timestamp", description: "Timestamp of verified module completion." }
    ]
  },
  {
    collectionName: "music_creations",
    purpose: "Stores user youth songwriting pads, drum sequencer patterns, and uplifting song projects.",
    relationships: "Scoped to userId, exportable as lyrics drafts or downloadable audio stems.",
    fields: [
      { name: "id", type: "string", description: "Unique music project identifier." },
      { name: "userId", type: "string", description: "Firebase Auth UID of the songwriter." },
      { name: "title", type: "string", description: "Song title." },
      { name: "genre", type: "string", description: "Genre: 'Hip-Hop', 'Gospel', 'R&B', 'Acoustic', etc." },
      { name: "bpm", type: "number", description: "Beats per minute (60-160)." },
      { name: "lyrics", type: "string", description: "Youth-written uplifting lyrics." },
      { name: "rhymeSuggestions", type: "string[]", description: "AI-assisted positive vocabulary and rhyme schemes." },
      { name: "drumPattern", type: "object", description: "16-step sequencer trigger matrix for kick, snare, hi-hat, 808." },
      { name: "updatedAt", type: "timestamp", description: "Timestamp of last modification." }
    ]
  },
  {
    collectionName: "community_inquiries",
    purpose: "Tracks youth inquiries and applications for licensed childcare subsidies, after-school programs, sports camps, and college prep.",
    relationships: "Links user to selected community organization, generates formal inquiry ticket and email notification.",
    fields: [
      { name: "id", type: "string", description: "Unique inquiry ticket ID." },
      { name: "programId", type: "string", description: "Reference ID to community program." },
      { name: "programName", type: "string", description: "Name of the agency (YMCA, Crystal Stairs, etc.)." },
      { name: "youthName", type: "string", description: "Applicant youth or parent/guardian name." },
      { name: "contactEmail", type: "string", description: "Email for status notifications." },
      { name: "inquiryType", type: "string", description: "'childcare_subsidy' | 'after_school' | 'camp' | 'sports'." },
      { name: "additionalNotes", type: "string", description: "Specific assistance or subsidy questions." },
      { name: "status", type: "string", description: "'submitted' | 'forwarded' | 'approved'." },
      { name: "submittedAt", type: "timestamp", description: "Timestamp of inquiry submission." }
    ]
  }
];

