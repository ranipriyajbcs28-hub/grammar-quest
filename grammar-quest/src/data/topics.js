/**
 * Exact 11 Tamil Nadu 10th Standard State Board (SSLC) English Grammar Topics
 * Ordered sequentially for the spinning wheel (11 equal segments = 32.727...° each)
 */
export const TOPICS = [
  {
    id: 1,
    slug: 'synonym',
    name: 'Synonym',
    shortName: 'Synonym',
    wheelOrder: 1,
    color: '#EF4444', // Coral Red
    accentColor: '#FCA5A5',
    icon: 'BookOpen',
    description: 'Find words with the closest meaning from Samacheer Kalvi 10th prose glossaries.',
    sourceNote: 'Based on TN 10th English (Samacheer Kalvi) prose glossaries (Units 1–7) plus supplementary practice items.',
    isTextbookBased: true,
  },
  {
    id: 2,
    slug: 'antonym',
    name: 'Antonym',
    shortName: 'Antonym',
    wheelOrder: 2,
    color: '#F97316', // Vibrant Orange
    accentColor: '#FDBA74',
    icon: 'ArrowLeftRight',
    description: 'Master opposite meanings frequently tested in SSLC 1-mark vocabulary questions.',
    sourceNote: 'Based on TN 10th English (Samacheer Kalvi) prose glossaries (Units 1–7) plus supplementary practice items.',
    isTextbookBased: true,
  },
  {
    id: 3,
    slug: 'singular-plural',
    name: 'Singular – Plural',
    shortName: 'Singular–Plural',
    wheelOrder: 3,
    color: '#F59E0B', // Golden Amber
    accentColor: '#FDE68A',
    icon: 'Copy',
    description: 'Convert regular, irregular, Latin, and Greek nouns cleanly into plural forms.',
    sourceNote: 'Aligned with TN 10th SSLC English syllabus; includes standard textbook-style and supplementary practice items.',
    isTextbookBased: false,
  },
  {
    id: 4,
    slug: 'abbreviation',
    name: 'Abbreviation',
    shortName: 'Abbreviation',
    wheelOrder: 4,
    color: '#10B981', // Emerald Green
    accentColor: '#6EE7B7',
    icon: 'Type',
    description: 'Expand important abbreviations and acronyms used in exams and everyday English.',
    sourceNote: 'Aligned with TN 10th SSLC English syllabus; mixes well-known textbook-listed and supplementary exam abbreviations.',
    isTextbookBased: false,
  },
  {
    id: 5,
    slug: 'prefix-suffix',
    name: 'Prefix – Suffix',
    shortName: 'Prefix–Suffix',
    wheelOrder: 5,
    color: '#06B6D4', // Cyan Teal
    accentColor: '#67E8F9',
    icon: 'Puzzle',
    description: 'Build new words accurately using prefixes before and suffixes after root words.',
    sourceNote: 'Supplementary practice material aligned with the Tamil Nadu 10th Standard English grammar syllabus.',
    isTextbookBased: false,
  },
  {
    id: 6,
    slug: 'tense',
    name: 'Tense',
    shortName: 'Tense',
    wheelOrder: 6,
    color: '#0EA5E9', // Sky Blue
    accentColor: '#7DD3FC',
    icon: 'Clock',
    description: 'Choose the right verb form across present, past, and future tenses with time clues.',
    sourceNote: 'Supplementary practice material aligned with the Tamil Nadu 10th Standard English grammar syllabus.',
    isTextbookBased: false,
  },
  {
    id: 7,
    slug: 'compound-words',
    name: 'Compound Words',
    shortName: 'Compound Words',
    wheelOrder: 7,
    color: '#3B82F6', // Royal Blue
    accentColor: '#93C5FD',
    icon: 'Link2',
    description: 'Combine two words using Noun, Verb, Adjective, Gerund, and Preposition patterns.',
    sourceNote: 'Aligned with TN 10th SSLC English syllabus; includes common textbook-style and supplementary combinations.',
    isTextbookBased: false,
  },
  {
    id: 8,
    slug: 'phrasal-verbs',
    name: 'Phrasal Verbs',
    shortName: 'Phrasal Verbs',
    wheelOrder: 8,
    color: '#6366F1', // Indigo
    accentColor: '#A5B4FC',
    icon: 'Sparkles',
    description: 'Understand verb + preposition/adverb idioms and use them correctly in sentences.',
    sourceNote: 'Aligned with TN 10th SSLC English syllabus; mixes textbook-commonly-taught and supplementary phrasal verbs.',
    isTextbookBased: false,
  },
  {
    id: 9,
    slug: 'simple-compound-complex',
    name: 'Simple, Compound and Complex Sentences',
    shortName: 'Simple / Comp.',
    wheelOrder: 9,
    color: '#8B5CF6', // Electric Violet
    accentColor: '#C4B5FD',
    icon: 'GitBranch',
    description: 'Identify and transform Simple, Compound, and Complex sentences confidently.',
    sourceNote: 'Supplementary practice material aligned with the Tamil Nadu 10th Standard English grammar syllabus.',
    isTextbookBased: false,
  },
  {
    id: 10,
    slug: 'reported-speech',
    name: 'Reported Speech',
    shortName: 'Reported Speech',
    wheelOrder: 10,
    color: '#D946EF', // Magenta Fuchsia
    accentColor: '#F0ABFC',
    icon: 'MessageSquareQuote',
    description: 'Transform Direct Speech to Indirect Speech across statements, questions, and commands.',
    sourceNote: 'Supplementary practice material aligned with the Tamil Nadu 10th Standard English grammar syllabus.',
    isTextbookBased: false,
  },
  {
    id: 11,
    slug: 'active-passive-voice',
    name: 'Active and Passive Voice',
    shortName: 'Active / Passive',
    wheelOrder: 11,
    color: '#EC4899', // Hot Pink
    accentColor: '#F9A8D4',
    icon: 'RefreshCw',
    description: 'Switch sentences between Active and Passive Voice while keeping tense and meaning intact.',
    sourceNote: 'Supplementary practice material aligned with the Tamil Nadu 10th Standard English grammar syllabus.',
    isTextbookBased: false,
  },
];

export const SEGMENT_ANGLE = 360 / TOPICS.length; // 32.7272727...°

export function getTopicBySlug(slug) {
  return TOPICS.find((t) => t.slug === slug) || null;
}

export function getTopicById(id) {
  return TOPICS.find((t) => t.id === Number(id)) || null;
}
