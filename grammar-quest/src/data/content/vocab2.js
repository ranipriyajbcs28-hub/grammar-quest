/**
 * Educational Content – Topics 4 to 5
 * 4. Abbreviation
 * 5. Prefix – Suffix
 */

export const VOCAB2_CONTENT = {
  abbreviation: {
    learning: {
      introduction:
        'Abbreviations and acronyms appear frequently in the 1-mark vocabulary section of the Tamil Nadu 10th Standard SSLC English exam. Examiners test exact spellings and full expansions of national, scientific, technology, and banking terms.',
      definition:
        'An abbreviation is a shortened form of a word or phrase pronounced letter-by-letter (e.g., ATM, LED), while an acronym is formed from initial letters and pronounced as one word (e.g., ISRO, NASA, SIM).',
      rules: [
        {
          title: 'Abbreviation vs. Acronym',
          explanation:
            'If you spell out each letter (I-A-S, C-B-I, H-D-M-I), it is an abbreviation (initialism). If you pronounce it as a word (NASA, UNESCO, RAM, PAN), it is an acronym.',
        },
        {
          title: 'Check Every Single Word Carefully',
          explanation:
            'Exam distractors swap one tiny word, such as "Organisation" vs "Office", or "Teller" vs "Transaction". Memorize the exact full form word-for-word.',
        },
        {
          title: 'Watch Singular vs. Plural Words',
          explanation:
            'Pay attention to exact forms: "World Health Organization" (not "Organizations"), "Automated Teller Machine" (not "Automatic" or "Machines").',
        },
        {
          title: 'Group Them by Theme for Faster Recall',
          explanation:
            'Group into Science & Space (ISRO, NASA, LED, GPS), Banking & Exams (ATM, PAN, IAS, UPSC), and Technology (RAM, ROM, SIM, HDMI, GIF).',
        },
      ],
      examples: [
        { prompt: 'IAS', answer: 'Indian Administrative Service' },
        { prompt: 'ISRO', answer: 'Indian Space Research Organisation' },
        { prompt: 'WHO', answer: 'World Health Organization' },
        { prompt: 'ATM', answer: 'Automated Teller Machine' },
        { prompt: 'PAN', answer: 'Permanent Account Number' },
        { prompt: 'SIM', answer: 'Subscriber Identity Module' },
        { prompt: 'HDMI', answer: 'High-Definition Multimedia Interface' },
        { prompt: 'UNESCO', answer: 'United Nations Educational, Scientific and Cultural Organization' },
      ],
      common_mistakes: [
        {
          wrong: 'ATM = Automatic Teller Machine.',
          right: 'ATM = Automated Teller Machine.',
        },
        {
          wrong: 'SIM = Subscriber Identification Memory.',
          right: 'SIM = Subscriber Identity Module.',
        },
        {
          wrong: 'LED = Light Energy Display.',
          right: 'LED = Light Emitting Diode.',
        },
      ],
      remember_points: [
        'RAM = Random Access Memory; ROM = Read-Only Memory.',
        'GIF = Graphics Interchange Format; GPS = Global Positioning System.',
        'CBI = Central Bureau of Investigation; UPSC = Union Public Service Commission.',
        'VAT = Value Added Tax; GST = Goods and Services Tax.',
      ],
      source_attribution:
        'Aligned with TN 10th Standard SSLC English syllabus; combines well-known exam-repeated abbreviations with supplementary practice terms.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Expand the abbreviation "ATM":',
        options: ['Automatic Teller Machine', 'Automated Teller Machine', 'Automated Transfer Machine', 'Any Time Money'],
        correct_answer: 'Automated Teller Machine',
        explanation: 'The official expansion of ATM is "Automated Teller Machine".',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Expand the acronym "ISRO":',
        options: ['Indian Scientific Research Office', 'Indian Space Research Organisation', 'International Space Research Organisation', 'Indian Satellite Rocket Office'],
        correct_answer: 'Indian Space Research Organisation',
        explanation: 'ISRO stands for India’s national space agency: Indian Space Research Organisation.',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Complete the expansion of SIM: Subscriber _______ Module.',
        options: ['Identity', 'Internet', 'Information', 'Internal'],
        correct_answer: 'Identity',
        explanation: 'SIM stands for Subscriber Identity Module.',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each abbreviation/acronym with its correct expansion:',
        match_pairs: [
          { left: 'RAM', right: 'Random Access Memory' },
          { left: 'LED', right: 'Light Emitting Diode' },
          { left: 'PAN', right: 'Permanent Account Number' },
          { left: 'WHO', right: 'World Health Organization' },
        ],
        correct_answer: 'RAM → Random Access Memory, LED → Light Emitting Diode, PAN → Permanent Account Number, WHO → World Health Organization',
        explanation: 'All four are high-frequency exam abbreviations/acronyms.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the wrong word in this expansion of IAS: "Indian Administration Service".',
        options: ['Administrative', 'Administrator', 'Advisory', 'Academy'],
        correct_answer: 'Administrative',
        explanation: 'The exact expansion of IAS is "Indian Administrative Service".',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Expand the abbreviation "HDMI":',
        options: ['High-Data Media Input', 'High-Definition Multimedia Interface', 'High-Digital Monitor Interface', 'High-Device Media Index'],
        correct_answer: 'High-Definition Multimedia Interface',
        explanation: 'HDMI is a standard cable/port meaning High-Definition Multimedia Interface.',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Complete the expansion of GIF: Graphics _______ Format.',
        options: ['Interchange', 'Internet', 'Internal', 'Interactive'],
        correct_answer: 'Interchange',
        explanation: 'GIF stands for Graphics Interchange Format.',
      },
      {
        order_index: 8,
        question_type: 'mcq',
        prompt: 'Which of these is pronounced as a word (an acronym)?',
        options: ['CBI', 'UPSC', 'UNESCO', 'LED'],
        correct_answer: 'UNESCO',
        explanation: 'UNESCO is pronounced as a single word ("you-nes-co"), making it an acronym.',
      },
      {
        order_index: 9,
        question_type: 'correction',
        prompt: 'Fix the wrong word in "GPS = Global Position System":',
        options: ['Positioning', 'Postal', 'Portable', 'Power'],
        correct_answer: 'Positioning',
        explanation: 'GPS stands for "Global Positioning System".',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Expand "VAT":',
        options: ['Value Added Tax', 'Verified Account Tax', 'Value Assessment Tariff', 'Variable Asset Tax'],
        correct_answer: 'Value Added Tax',
        explanation: 'VAT expands to "Value Added Tax".',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Choose the correct expansion of "WHO":', options: ['World Help Organisation', 'World Health Organization', 'World Human Office', 'Wide Health Organization'], correct_option_index: 1, explanation: 'WHO is the World Health Organization.' },
      { order_index: 2, difficulty: 'easy', prompt: 'Choose the correct expansion of "CBI":', options: ['Central Bank of India', 'Central Bureau of Investigation', 'Civil Board of India', 'Central Branch of Intelligence'], correct_option_index: 1, explanation: 'In governance/exams, CBI commonly stands for Central Bureau of Investigation.' },
      { order_index: 3, difficulty: 'medium', prompt: 'Choose the correct expansion of "UPSC":', options: ['United Public School Council', 'Union Public Service Commission', 'Union Police Selection Committee', 'United Peoples Service Council'], correct_option_index: 1, explanation: 'UPSC is the Union Public Service Commission.' },
      { order_index: 4, difficulty: 'easy', prompt: 'Choose the correct expansion of "ROM":', options: ['Read-Only Memory', 'Random Output Module', 'Rapid Operating Memory', 'Read-On Machine'], correct_option_index: 0, explanation: 'ROM stands for Read-Only Memory.' },
      { order_index: 5, difficulty: 'medium', prompt: 'Choose the correct expansion of "UNESCO":', options: ['United Nations Energy, Science and Culture Office', 'United Nations Educational, Scientific and Cultural Organization', 'United Nations Economic, Social and Cultural Organization', 'Universal Nations Educational School Council'], correct_option_index: 1, explanation: 'UNESCO stands for United Nations Educational, Scientific and Cultural Organization.' },
      { order_index: 6, difficulty: 'easy', prompt: 'Choose the correct expansion of "CPU":', options: ['Central Processing Unit', 'Computer Power Unit', 'Central Program Utility', 'Control Panel Unit'], correct_option_index: 0, explanation: 'CPU is Central Processing Unit.' },
      { order_index: 7, difficulty: 'medium', prompt: 'Choose the correct expansion of "NASA":', options: ['National Aeronautics and Space Administration', 'North American Science Agency', 'National Aerospace Security Association', 'New Aeronautics and Satellite Agency'], correct_option_index: 0, explanation: 'NASA stands for National Aeronautics and Space Administration.' },
      { order_index: 8, difficulty: 'medium', prompt: 'Choose the correct expansion of "CBSE":', options: ['Central Board of Secondary Education', 'Council of Basic School Education', 'Central Bureau of School Exams', 'Commission for Basic Secondary Education'], correct_option_index: 0, explanation: 'CBSE stands for Central Board of Secondary Education.' },
      { order_index: 9, difficulty: 'medium', prompt: 'Choose the correct expansion of "PDF":', options: ['Personal Data File', 'Portable Document Format', 'Printed Digital Form', 'Public Document File'], correct_option_index: 1, explanation: 'PDF expands to Portable Document Format.' },
      { order_index: 10, difficulty: 'hard', prompt: 'Choose the correct expansion of "MRI":', options: ['Medical Radiation Index', 'Magnetic Resonance Imaging', 'Micro Ray Inspection', 'Molecular Research Instrument'], correct_option_index: 1, explanation: 'MRI stands for Magnetic Resonance Imaging.' },
      { order_index: 11, difficulty: 'easy', prompt: 'Choose the correct expansion of "USB":', options: ['Universal Serial Bus', 'Unified System Board', 'Universal Storage Box', 'User Signal Bridge'], correct_option_index: 0, explanation: 'USB stands for Universal Serial Bus.' },
      { order_index: 12, difficulty: 'medium', prompt: 'Choose the correct expansion of "GST":', options: ['General Sales Tariff', 'Goods and Services Tax', 'Government Service Tax', 'Global Supply Tax'], correct_option_index: 1, explanation: 'GST stands for Goods and Services Tax.' },
      { order_index: 13, difficulty: 'medium', prompt: 'Choose the correct expansion of "UNICEF":', options: ['United Nations International Children’s Emergency Fund', 'United Nations Indian Cultural Education Fund', 'Universal Nations Child Education Foundation', 'United Nations Information Center for Education'], correct_option_index: 0, explanation: 'UNICEF is known for United Nations International Children’s Emergency Fund.' },
      { order_index: 14, difficulty: 'easy', prompt: 'Choose the correct expansion of "URL":', options: ['Universal Resource Link', 'Uniform Resource Locator', 'Unified Reference List', 'User Routing Location'], correct_option_index: 1, explanation: 'URL stands for Uniform Resource Locator.' },
      { order_index: 15, difficulty: 'hard', prompt: 'Choose the correct expansion of "RADAR":', options: ['Radio Detection and Ranging', 'Rapid Data and Recording', 'Remote Aerial Device and Receiver', 'Radio Direction and Relay'], correct_option_index: 0, explanation: 'RADAR is an acronym for Radio Detection and Ranging.' },
    ],
  },

  'prefix-suffix': {
    learning: {
      introduction:
        'Prefixes and suffixes (affixes) are powerful word-building blocks. In the TN 10th Standard English exam, you will be asked to attach the correct prefix or suffix to form a meaningful word, often matching a sentence context.',
      definition:
        'A prefix is added to the BEGINNING of a root word to change its meaning (e.g., un- + happy = unhappy). A suffix is added to the END of a root word to change its meaning or part of speech (e.g., care + -less = careless).',
      rules: [
        {
          title: 'Negative Prefixes Change Meaning to Opposite',
          explanation:
            'Common negative prefixes: un- (unfair, unkind), dis- (disagree, dishonest), in- (incorrect, invisible), im- before p/m/b (impolite, impossible), il- before l (illegal, illiterate), ir- before r (irregular, irresponsible).',
        },
        {
          title: 'Other Useful Prefixes',
          explanation:
            're- (again: rewrite), mis- (wrongly: misunderstand), pre- (before: preview), multi- (many: multinational), bi- (two: bicycle), sub- (under: submarine), anti- (against: antibiotic).',
        },
        {
          title: 'Noun-Forming Suffixes',
          explanation:
            'Add -ness (kindness), -ment (development), -tion/-sion (education, decision), -ity (ability), -ship (friendship), -hood (childhood), -er/-or (teacher, actor).',
        },
        {
          title: 'Adjective & Adverb Suffixes',
          explanation:
            'Adjectives: -ful (helpful), -less (fearless), -ous (dangerous), -able/-ible (readable, visible), -al (national). Adverbs: -ly (quickly, politely).',
        },
        {
          title: 'Watch Minor Spelling Changes',
          explanation:
            'When adding a suffix, final "y" often becomes "i" (happy → happiness) and silent "e" drops before a vowel suffix (create → creation, care → caring).',
        },
      ],
      examples: [
        { prompt: 'Prefix for "literate" (opposite)', answer: 'illiterate (il-)' },
        { prompt: 'Prefix for "regular" (opposite)', answer: 'irregular (ir-)' },
        { prompt: 'Prefix for "understand" (wrongly)', answer: 'misunderstand (mis-)' },
        { prompt: 'Prefix for "possible" (opposite)', answer: 'impossible (im-)' },
        { prompt: 'Suffix for "develop" (noun)', answer: 'development (-ment)' },
        { prompt: 'Suffix for "danger" (adjective)', answer: 'dangerous (-ous)' },
        { prompt: 'Suffix for "happy" (noun)', answer: 'happiness (-ness)' },
        { prompt: 'Suffix for "child" (noun)', answer: 'childhood (-hood)' },
      ],
      common_mistakes: [
        {
          wrong: 'Using "un-" everywhere (e.g., "unlegal", "unregular", "unpossible").',
          right: 'Match starting consonants: illegal (il-), irregular (ir-), impossible (im-).',
        },
        {
          wrong: 'Writing "happyness" or "beautyful".',
          right: 'Change "y" to "i": happiness, beautiful.',
        },
        {
          wrong: 'Adding a suffix that creates the wrong part of speech.',
          right: 'Check the sentence slot: "Her _______ (kind) won hearts" needs noun "kindness", not adjective "kindly".',
        },
      ],
      remember_points: [
        'im- goes before m, p, b (immortal, impatient, imbalance).',
        'il- goes before l (illegal, illogical).',
        'ir- goes before r (irregular, irrelevant).',
        'Suffix -ful has only ONE "l" (careful, useful, hopeful).',
      ],
      source_attribution:
        'Supplementary practice material aligned with the Tamil Nadu 10th Standard SSLC English grammar syllabus for Prefixes and Suffixes.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Choose the correct prefix to make the opposite of "legible":',
        options: ['un-', 'il-', 'ir-', 'dis-'],
        correct_answer: 'il-',
        explanation: 'Words starting with "l" take the negative prefix "il-" → illegible.',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Choose the correct suffix to form a noun from "announce":',
        options: ['-ness', '-ment', '-ful', '-ous'],
        correct_answer: '-ment',
        explanation: 'Adding "-ment" forms the noun "announcement".',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Attach the correct prefix to "national" to mean "involving many nations": _______national.',
        options: ['multi', 'sub', 'dis', 'mis'],
        correct_answer: 'multi',
        explanation: '"Multi-" means many, forming "multinational".',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each root word with its correct negative prefix:',
        match_pairs: [
          { left: 'Responsible', right: 'ir-' },
          { left: 'Polite', right: 'im-' },
          { left: 'Honest', right: 'dis-' },
          { left: 'Correct', right: 'in-' },
        ],
        correct_answer: 'Responsible → ir-, Polite → im-, Honest → dis-, Correct → in-',
        explanation: 'These form irresponsible, impolite, dishonest, and incorrect.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the misspelled suffixed word: "The view from the hill was beautyful."',
        options: ['beautiful', 'beautifull', 'beautyfull', 'beutiful'],
        correct_answer: 'beautiful',
        explanation: 'Change "y" to "i" and remember "-ful" ends with a single "l".',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Choose the right suffix for "danger" to fit: "That cliff is very _______."',
        options: ['-ment', '-ous', '-ness', '-ship'],
        correct_answer: '-ous',
        explanation: 'We need an adjective here: "dangerous".',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Complete the sentence with the right prefix: Please _______write the messy paragraph neatly.',
        options: ['re', 'pre', 'anti', 'sub'],
        correct_answer: 're',
        explanation: '"Re-" means again, so "rewrite" means write again.',
      },
      {
        order_index: 8,
        question_type: 'correction',
        prompt: 'Correct the prefix error: "Parking on the footpath is unlegal."',
        options: ['illegal', 'irlegal', 'inlegal', 'dislegal'],
        correct_answer: 'illegal',
        explanation: '"Legal" begins with "l", so the correct negative prefix is "il-".',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'Which suffix turns "friend" into an abstract noun meaning the bond between friends?',
        options: ['-hood', '-ship', '-less', '-ly'],
        correct_answer: '-ship',
        explanation: '"Friend" + "-ship" forms the abstract noun "friendship".',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Choose the prefix that means "wrongly" for the verb "behave":',
        options: ['mis-', 're-', 'bi-', 'pre-'],
        correct_answer: 'mis-',
        explanation: '"Mis-" means wrongly or badly, forming "misbehave".',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Choose the correct negative prefix for "patient":', options: ['un-', 'im-', 'il-', 'ir-'], correct_option_index: 1, explanation: '"Patient" starts with "p", so it takes "im-" → impatient.' },
      { order_index: 2, difficulty: 'easy', prompt: 'Choose the correct negative prefix for "obey":', options: ['dis-', 'im-', 'ir-', 'il-'], correct_option_index: 0, explanation: '"Dis-" + "obey" = "disobey".' },
      { order_index: 3, difficulty: 'medium', prompt: 'Choose the correct negative prefix for "relevant":', options: ['in-', 'un-', 'ir-', 'dis-'], correct_option_index: 2, explanation: '"Relevant" begins with "r", so it takes "ir-" → irrelevant.' },
      { order_index: 4, difficulty: 'easy', prompt: 'Choose the suffix to form a noun from "dark":', options: ['-ness', '-ful', '-ous', '-able'], correct_option_index: 0, explanation: '"Dark" + "-ness" = "darkness".' },
      { order_index: 5, difficulty: 'medium', prompt: 'Choose the suffix to form an adjective from "comfort":', options: ['-ment', '-able', '-ness', '-tion'], correct_option_index: 1, explanation: '"Comfort" + "-able" = "comfortable".' },
      { order_index: 6, difficulty: 'medium', prompt: 'Which prefix means "before"?', options: ['post-', 'pre-', 'sub-', 'anti-'], correct_option_index: 1, explanation: '"Pre-" means before (e.g., preview, preheat).' },
      { order_index: 7, difficulty: 'easy', prompt: 'Choose the correct suffix for "educate" to form a noun:', options: ['-tion', '-ness', '-ly', '-less'], correct_option_index: 0, explanation: '"Educate" drops the final "e" and takes "-ion/-tion" → education.' },
      { order_index: 8, difficulty: 'medium', prompt: 'Which word uses the suffix meaning "without"?', options: ['Hopeful', 'Hopeless', 'Hopping', 'Hoped'], correct_option_index: 1, explanation: '"-less" means without, so "hopeless" means without hope.' },
      { order_index: 9, difficulty: 'hard', prompt: 'Choose the correct prefix for "biography" meaning "written by oneself":', options: ['bio-', 'auto-', 'tele-', 'mono-'], correct_option_index: 1, explanation: '"Auto-" means self, forming "autobiography".' },
      { order_index: 10, difficulty: 'medium', prompt: 'Which prefix means "two"?', options: ['tri-', 'uni-', 'bi-', 'multi-'], correct_option_index: 2, explanation: '"Bi-" means two (bicycle, bilingual).' },
      { order_index: 11, difficulty: 'easy', prompt: 'Choose the correct suffix to make "happy" an adverb:', options: ['-ness', '-ly', '-ment', '-er'], correct_option_index: 1, explanation: 'Change "y" to "i" and add "-ly" → happily.' },
      { order_index: 12, difficulty: 'hard', prompt: 'Choose the correct prefix for "logical" (opposite):', options: ['un-', 'il-', 'in-', 'mis-'], correct_option_index: 1, explanation: '"Logical" starts with "l", taking "il-" → illogical.' },
      { order_index: 13, difficulty: 'medium', prompt: 'Choose the noun formed from "child" using a suffix:', options: ['Childish', 'Childly', 'Childhood', 'Childless'], correct_option_index: 2, explanation: '"Childhood" is a noun representing the state/time of being a child.' },
      { order_index: 14, difficulty: 'medium', prompt: 'Choose the correct prefix for "marine" meaning "under the sea":', options: ['super-', 'sub-', 're-', 'co-'], correct_option_index: 1, explanation: '"Sub-" means under, forming "submarine".' },
      { order_index: 15, difficulty: 'hard', prompt: 'Which suffix forms the noun meaning "capable of being decided" — "decide" → noun?', options: ['-sion', '-ness', '-ship', '-hood'], correct_option_index: 0, explanation: '"Decide" forms the noun "decision" using the "-sion" suffix.' },
    ],
  },
};
