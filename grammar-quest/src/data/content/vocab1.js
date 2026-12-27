/**
 * Educational Content – Topics 1 to 3
 * 1. Synonym
 * 2. Antonym
 * 3. Singular – Plural
 *
 * Each topic has:
 * - learning: Dashboard 1 (Rules, Definitions, Examples, Common Mistakes, Key Points)
 * - practice: Dashboard 2 (EXACTLY 10 mixed questions: mcq, fill_blank, match, correction)
 * - quiz:     Dashboard 3 (EXACTLY 15 unique MCQ questions, separate from practice)
 */

export const VOCAB1_CONTENT = {
  synonym: {
    learning: {
      introduction:
        'Synonyms are tested right at the start of the Tamil Nadu 10th Standard SSLC English Public Examination (Questions 1–3). Mastering prose glossary words from Units 1 to 7 helps you score full marks quickly and understand passages better.',
      definition:
        'A synonym is a word that has the same or nearly the same meaning as another word in the same context (e.g., happy → joyful, muster → gather).',
      rules: [
        {
          title: 'Match the Part of Speech',
          explanation:
            'Always replace a noun with a noun, a verb with a verb, an adjective with an adjective, and an adverb with an adverb.',
        },
        {
          title: 'Read the Full Sentence Context',
          explanation:
            'Many English words have more than one meaning. Check how the underlined word is used inside the sentence before picking your option.',
        },
        {
          title: 'Eliminate Opposite Words First',
          explanation:
            'Exam options often include antonyms as traps. Cross out obvious opposites immediately to narrow your choices.',
        },
        {
          title: 'Study Textbook Prose Glossaries',
          explanation:
            'Units 1–7 (His First Flight, The Night the Ghost Got In, Empowered Women Navigating the World, The Attic, Tech Bloomers, The Last Lesson, The Dying Detective) contain high-priority glossary words.',
        },
      ],
      examples: [
        { prompt: 'Ledge (Unit 1: His First Flight)', answer: 'A narrow horizontal shelf projecting from a cliff or wall' },
        { prompt: 'Muster (Unit 1: His First Flight)', answer: 'Gather / summon (courage or strength)' },
        { prompt: 'Hullabaloo (Unit 2: The Night the Ghost Got In)', answer: 'A lot of loud noise / commotion' },
        { prompt: 'Indignant (Unit 2: The Night the Ghost Got In)', answer: 'Angry at unfair treatment / resentful' },
        { prompt: 'Voyage (Unit 3: Empowered Women...)', answer: 'A long journey, especially by sea' },
        { prompt: 'Affluent (Unit 4: The Attic)', answer: 'Wealthy / prosperous' },
        { prompt: 'Empowered (Unit 5: Tech Bloomers)', answer: 'Given power, authority, or confidence' },
        { prompt: 'Gaunt (Unit 7: The Dying Detective)', answer: 'Very thin and weak / emaciated' },
      ],
      common_mistakes: [
        {
          wrong: 'Picking a word that looks similar in spelling (e.g., "contagious" → "continuous").',
          right: 'Focus on meaning: "contagious" means infectious / spread by contact.',
        },
        {
          wrong: 'Choosing an antonym by rushing in the exam hall.',
          right: 'Re-read the question heading carefully to confirm whether it asks for Synonym or Antonym.',
        },
        {
          wrong: 'Ignoring the tense or word form (e.g., matching "devour" with "eaten").',
          right: 'Match base form with base form: "devour" → "consume / eat hungrily".',
        },
      ],
      remember_points: [
        'Prose Unit 1: brink = edge, whet = sharpen, ascending = rising, gnawed = chewed.',
        'Prose Unit 2: gruffly = harshly, slammed = shut loudly, yanked = pulled sharply, hysterical = wildly emotional.',
        'Prose Unit 4: bifurcated = divided into two branches, unperturbed = calm, ascertained = verified.',
        'Prose Unit 6 & 7: dread = fear, reproach = blame, listless = lacking energy, reluctant = unwilling.',
      ],
      source_attribution:
        'Vocabulary drawn from Samacheer Kalvi 10th Standard English Prose Glossaries (Units 1–7) and clearly supplemented with standard exam-style practice sentences.',
      is_textbook_based: true,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Choose the synonym for the underlined word: The young seagull stood at the *brink* of the cliff.',
        options: ['Centre', 'Edge', 'Bottom', 'Shadow'],
        correct_answer: 'Edge',
        explanation: 'In "His First Flight", "brink" means the extreme edge of land before a steep drop.',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Choose the synonym for the underlined word: He could not *muster* up courage to fly.',
        options: ['Lose', 'Gather', 'Hide', 'Borrow'],
        correct_answer: 'Gather',
        explanation: '"Muster" means to gather or summon strength, courage, or people.',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank with a one-word synonym of "very wealthy" (Unit 4 – The Attic): The family was rich and _______.',
        options: ['affluent', 'gaunt', 'listless', 'reluctant'],
        correct_answer: 'affluent',
        explanation: '"Affluent" means having plenty of wealth or money.',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each textbook word with its correct synonym:',
        match_pairs: [
          { left: 'Hullabaloo', right: 'Commotion' },
          { left: 'Whet', right: 'Sharpen' },
          { left: 'Gaunt', right: 'Thin and frail' },
          { left: 'Dread', right: 'Great fear' },
        ],
        correct_answer: 'Hullabaloo → Commotion, Whet → Sharpen, Gaunt → Thin and frail, Dread → Great fear',
        explanation: 'Each pair matches words from the Samacheer Kalvi 10th prose glossaries with their closest meanings.',
      },
      {
        order_index: 5,
        question_type: 'mcq',
        prompt: 'Choose the synonym for the underlined word: The road *bifurcated* near the village temple.',
        options: ['Ended', 'Divided into two', 'Widened', 'Disappeared'],
        correct_answer: 'Divided into two',
        explanation: '"Bifurcated" comes from "bi" (two) and means split or divided into two branches.',
      },
      {
        order_index: 6,
        question_type: 'correction',
        prompt: 'Correct the wrongly chosen synonym in this sentence: "The police officer spoke gruffly — meaning politely."',
        options: ['roughly', 'quietly', 'cheerfully', 'slowly'],
        correct_answer: 'roughly',
        explanation: '"Gruffly" means speaking in a rough, harsh, or abrupt manner — not politely.',
      },
      {
        order_index: 7,
        question_type: 'mcq',
        prompt: 'Choose the synonym for the underlined word: Modern tools have *empowered* differently-abled learners.',
        options: ['Weakened', 'Enabled', 'Stopped', 'Confused'],
        correct_answer: 'Enabled',
        explanation: '"Empowered" means given strength, authority, or capability (Unit 5: Tech Bloomers).',
      },
      {
        order_index: 8,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank with a synonym of "hesitant / unwilling": He was _______ to lend his notes.',
        options: ['reluctant', 'eager', 'solemn', 'affluent'],
        correct_answer: 'reluctant',
        explanation: '"Reluctant" describes someone who is unwilling or hesitant to do something.',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'Choose the synonym for the underlined word: The crew completed an inspiring sea *voyage*.',
        options: ['Journey', 'Speech', 'Meeting', 'Painting'],
        correct_answer: 'Journey',
        explanation: '"Voyage" refers to a long journey, usually by sea or in space (Unit 3).',
      },
      {
        order_index: 10,
        question_type: 'correction',
        prompt: 'Replace the wrong word with the correct synonym of "ascertained": "The detective guessed the truth for certain."',
        options: ['verified', 'ignored', 'forgot', 'doubted'],
        correct_answer: 'verified',
        explanation: '"Ascertained" means found out for certain or verified (Unit 4: The Attic).',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Choose the correct synonym of "devour":', options: ['Consume hungrily', 'Leave behind', 'Throw away', 'Cook slowly'], correct_option_index: 0, explanation: '"Devour" means to eat quickly and hungrily.' },
      { order_index: 2, difficulty: 'easy', prompt: 'Choose the correct synonym of "ascending":', options: ['Falling', 'Rising', 'Resting', 'Hiding'], correct_option_index: 1, explanation: '"Ascending" means moving or climbing upward.' },
      { order_index: 3, difficulty: 'medium', prompt: 'Choose the correct synonym of "shrilly":', options: ['Softly', 'Sweetly', 'Piercingly', 'Calmly'], correct_option_index: 2, explanation: '"Shrilly" means making a sharp, high-pitched, piercing sound.' },
      { order_index: 4, difficulty: 'medium', prompt: 'Choose the correct synonym of "gnawed":', options: ['Built', 'Chewed persistently', 'Painted', 'Lifted'], correct_option_index: 1, explanation: '"Gnawed" means bit or chewed repeatedly.' },
      { order_index: 5, difficulty: 'easy', prompt: 'Choose the correct synonym of "attic":', options: ['Basement', 'Loft under the roof', 'Garden', 'Balcony'], correct_option_index: 1, explanation: 'An "attic" is a storage room or space just beneath the roof of a house.' },
      { order_index: 6, difficulty: 'medium', prompt: 'Choose the correct synonym of "indignant":', options: ['Sleepy', 'Angry at unfairness', 'Proud', 'Amused'], correct_option_index: 1, explanation: '"Indignant" means feeling anger or annoyance at something perceived as unfair.' },
      { order_index: 7, difficulty: 'hard', prompt: 'Choose the correct synonym of "hysterical":', options: ['Peaceful', 'Wildly emotional', 'Logical', 'Ordinary'], correct_option_index: 1, explanation: '"Hysterical" means affected by uncontrolled extreme emotion or panic.' },
      { order_index: 8, difficulty: 'medium', prompt: 'Choose the correct synonym of "yanked":', options: ['Pushed softly', 'Pulled sharply', 'Dropped slowly', 'Wrapped neatly'], correct_option_index: 1, explanation: '"Yanked" means pulled with a sudden sharp jerk.' },
      { order_index: 9, difficulty: 'medium', prompt: 'Choose the correct synonym of "steadfast":', options: ['Unsteady', 'Firm and unwavering', 'Fearful', 'Lazy'], correct_option_index: 1, explanation: '"Steadfast" means resolutely firm and loyal.' },
      { order_index: 10, difficulty: 'hard', prompt: 'Choose the correct synonym of "unperturbed":', options: ['Disturbed', 'Calm and untroubled', 'Confused', 'Exhausted'], correct_option_index: 1, explanation: '"Unperturbed" means remaining calm and not upset by trouble.' },
      { order_index: 11, difficulty: 'medium', prompt: 'Choose the correct synonym of "contagious":', options: ['Harmless', 'Infectious', 'Permanent', 'Ancient'], correct_option_index: 1, explanation: '"Contagious" means spread from one person to another by contact.' },
      { order_index: 12, difficulty: 'medium', prompt: 'Choose the correct synonym of "listless":', options: ['Energetic', 'Lacking energy', 'Talkative', 'Strict'], correct_option_index: 1, explanation: '"Listless" means sluggish or lacking energy and enthusiasm.' },
      { order_index: 13, difficulty: 'easy', prompt: 'Choose the correct synonym of "reproach":', options: ['Praise', 'Blame', 'Celebrate', 'Forget'], correct_option_index: 1, explanation: '"Reproach" means to express disapproval or blame.' },
      { order_index: 14, difficulty: 'hard', prompt: 'Choose the correct synonym of "solemn":', options: ['Playful', 'Serious and formal', 'Noisy', 'Careless'], correct_option_index: 1, explanation: '"Solemn" means grave, serious, and dignified.' },
      { order_index: 15, difficulty: 'easy', prompt: 'Choose the correct synonym of "frantically":', options: ['Calmly', 'Desperately in a hurry', 'Silently', 'Lazily'], correct_option_index: 1, explanation: '"Frantically" means acting in a hurried, anxious, desperate manner.' },
    ],
  },

  antonym: {
    learning: {
      introduction:
        'Antonyms test whether you truly understand a word’s meaning by asking for its exact opposite. They carry crucial 1-mark questions in the Tamil Nadu 10th Standard SSLC English Public Examination.',
      definition:
        'An antonym is a word that expresses the opposite meaning of another word (e.g., ascending × descending, affluent × poor).',
      rules: [
        {
          title: 'Use Opposite Prefixes Wisely',
          explanation:
            'Many English antonyms are formed using negative prefixes such as un-, in-, im-, il-, ir-, dis-, and non- (e.g., patient × impatient, voluntary × involuntary).',
        },
        {
          title: 'Preserve the Tense and Part of Speech',
          explanation:
            'If the underlined word is an adverb like "shrilly", its antonym must also be an adverb like "softly".',
        },
        {
          title: 'Watch Context-Dependent Opposites',
          explanation:
            'In "The Dying Detective", "sinking" means failing in health, so its opposite is "recovering" (not "floating").',
        },
        {
          title: 'Never Pick a Synonym by Mistake',
          explanation:
            'Examiners always place a close synonym inside the four options. Double-check that you are picking the OPPOSITE word.',
        },
      ],
      examples: [
        { prompt: 'Ascending × ?', answer: 'Descending' },
        { prompt: 'Courage × ?', answer: 'Cowardice' },
        { prompt: 'Gruffly × ?', answer: 'Politely / Softly' },
        { prompt: 'Affluent × ?', answer: 'Poor / Impoverished' },
        { prompt: 'Unperturbed × ?', answer: 'Agitated / Disturbed' },
        { prompt: 'Empower × ?', answer: 'Weaken / Disempower' },
        { prompt: 'Patience × ?', answer: 'Impatience' },
        { prompt: 'Contagious × ?', answer: 'Non-contagious / Harmless' },
      ],
      common_mistakes: [
        {
          wrong: 'Selecting "unpatient" instead of "impatient".',
          right: 'Words starting with "p", "m", or "b" usually take "im-" (impatient, impossible, imbalance).',
        },
        {
          wrong: 'Choosing "sad" as the opposite of "gaunt".',
          right: '"Gaunt" refers to body appearance (very thin), so its antonym is "plump / stout".',
        },
        {
          wrong: 'Ignoring context: matching "sinking health" with "swimming".',
          right: 'In context of illness, "sinking" × "recovering".',
        },
      ],
      remember_points: [
        'Unit 1: shrilly × softly, steep × flat, devour × nibble.',
        'Unit 2: hysterical × calm, indignant × pleased, loud × quiet.',
        'Unit 3: steadfast × wavering, apprehension × confidence, exemplary × poor.',
        'Unit 6 & 7: dread × calm/confidence, reproach × praise, reluctant × eager.',
      ],
      source_attribution:
        'Antonym pairs are grounded in Samacheer Kalvi 10th Standard English Prose Glossaries (Units 1–7) and clearly supplemented with standard exam-style practice items.',
      is_textbook_based: true,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Choose the antonym of the underlined word: The bird began *ascending* into the sky.',
        options: ['Rising', 'Descending', 'Climbing', 'Soaring'],
        correct_answer: 'Descending',
        explanation: '"Ascending" means going up; its exact opposite is "descending" (going down).',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Choose the antonym of the underlined word: She stayed *unperturbed* during the storm.',
        options: ['Calm', 'Agitated', 'Silent', 'Patient'],
        correct_answer: 'Agitated',
        explanation: '"Unperturbed" means calm and undisturbed, so its antonym is "agitated".',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the opposite of "affluent": Despite losing his fortune, he remained cheerful even when he became _______.',
        options: ['poor', 'wealthy', 'solemn', 'gruff'],
        correct_answer: 'poor',
        explanation: '"Affluent" means wealthy; its opposite is "poor" (or impoverished).',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each word with its correct antonym:',
        match_pairs: [
          { left: 'Courage', right: 'Cowardice' },
          { left: 'Reproach', right: 'Praise' },
          { left: 'Reluctant', right: 'Eager' },
          { left: 'Hysterical', right: 'Calm' },
        ],
        correct_answer: 'Courage → Cowardice, Reproach → Praise, Reluctant → Eager, Hysterical → Calm',
        explanation: 'Every pair connects a key textbook word with its direct opposite.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the wrong prefix for the opposite of "patience": "His unpatience cost him the match."',
        options: ['impatience', 'dispatience', 'ilpatience', 'irpatience'],
        correct_answer: 'impatience',
        explanation: 'The correct negative prefix before "p" in "patience" is "im-".',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Choose the antonym of the underlined word: M. Hamel waited with great *dread* for the inspector.',
        options: ['Terror', 'Confidence', 'Anger', 'Worry'],
        correct_answer: 'Confidence',
        explanation: '"Dread" means intense fear; its opposite is "confidence" or calmness.',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Fill in the opposite of "listless": After a good sleep, Ravi felt fresh and _______.',
        options: ['energetic', 'tired', 'sluggish', 'gaunt'],
        correct_answer: 'energetic',
        explanation: '"Listless" means lacking energy, so its antonym is "energetic".',
      },
      {
        order_index: 8,
        question_type: 'mcq',
        prompt: 'Choose the antonym of the underlined word: He answered the question *gruffly*.',
        options: ['Harshly', 'Politely', 'Loudly', 'Roughly'],
        correct_answer: 'Politely',
        explanation: '"Gruffly" means in a rough/harsh tone; its opposite is "politely".',
      },
      {
        order_index: 9,
        question_type: 'correction',
        prompt: 'Choose the correct opposite of "gaunt" (very thin): "The healthy wrestler looked gaunt."',
        options: ['plump', 'frail', 'weak', 'narrow'],
        correct_answer: 'plump',
        explanation: '"Gaunt" describes someone painfully thin; the opposite is "plump" or stout.',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Choose the antonym of the underlined word: The crew showed *steadfast* determination.',
        options: ['Firm', 'Loyal', 'Wavering', 'Strong'],
        correct_answer: 'Wavering',
        explanation: '"Steadfast" means firm and unchanging; "wavering" means unsteady or hesitant.',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Choose the antonym of "inclusion":', options: ['Addition', 'Exclusion', 'Selection', 'Growth'], correct_option_index: 1, explanation: '"Inclusion" means being included; its direct opposite is "exclusion".' },
      { order_index: 2, difficulty: 'easy', prompt: 'Choose the antonym of "artificial":', options: ['Synthetic', 'Natural', 'Modern', 'Complex'], correct_option_index: 1, explanation: '"Artificial" means man-made; its opposite is "natural".' },
      { order_index: 3, difficulty: 'easy', prompt: 'Choose the antonym of "commence":', options: ['Begin', 'Start', 'Conclude', 'Launch'], correct_option_index: 2, explanation: '"Commence" means to begin; its opposite is "conclude" (finish).' },
      { order_index: 4, difficulty: 'medium', prompt: 'Choose the antonym of "voluntary":', options: ['Willing', 'Optional', 'Compulsory', 'Free'], correct_option_index: 2, explanation: '"Voluntary" means done by choice; "compulsory" means required by rule.' },
      { order_index: 5, difficulty: 'medium', prompt: 'Choose the antonym of "indignant":', options: ['Furious', 'Pleased', 'Bitter', 'Upset'], correct_option_index: 1, explanation: '"Indignant" means angry at unfairness; "pleased" means satisfied.' },
      { order_index: 6, difficulty: 'medium', prompt: 'Choose the antonym of "shrilly":', options: ['Piercingly', 'Sharply', 'Softly', 'Loudly'], correct_option_index: 2, explanation: '"Shrilly" describes a piercing high sound; "softly" is its opposite.' },
      { order_index: 7, difficulty: 'medium', prompt: 'Choose the antonym of "dejected":', options: ['Depressed', 'Sad', 'Cheerful', 'Gloomy'], correct_option_index: 2, explanation: '"Dejected" means sad and discouraged; "cheerful" means happy.' },
      { order_index: 8, difficulty: 'hard', prompt: 'Choose the antonym of "mettle" (courage):', options: ['Spirit', 'Bravery', 'Cowardice', 'Strength'], correct_option_index: 2, explanation: '"Mettle" means spirit and bravery; its opposite is "cowardice".' },
      { order_index: 9, difficulty: 'medium', prompt: 'Choose the antonym of "suppress":', options: ['Restrain', 'Curb', 'Encourage', 'Silence'], correct_option_index: 2, explanation: '"Suppress" means to hold back; "encourage" means to support or let grow.' },
      { order_index: 10, difficulty: 'hard', prompt: 'Choose the antonym of "apprehension":', options: ['Anxiety', 'Fear', 'Confidence', 'Doubt'], correct_option_index: 2, explanation: '"Apprehension" means anxious fear; "confidence" is its opposite.' },
      { order_index: 11, difficulty: 'easy', prompt: 'Choose the antonym of "ancestral":', options: ['Old', 'Inherited', 'Modern', 'Traditional'], correct_option_index: 2, explanation: '"Ancestral" relates to past generations; "modern" relates to the present.' },
      { order_index: 12, difficulty: 'medium', prompt: 'Choose the antonym of "contagious":', options: ['Infectious', 'Spreading', 'Non-contagious', 'Deadly'], correct_option_index: 2, explanation: '"Non-contagious" means it cannot be transmitted by contact.' },
      { order_index: 13, difficulty: 'easy', prompt: 'Choose the antonym of "assist":', options: ['Help', 'Support', 'Hinder', 'Aid'], correct_option_index: 2, explanation: '"Assist" means to help; "hinder" means to obstruct or make harder.' },
      { order_index: 14, difficulty: 'hard', prompt: 'Choose the antonym of "melancholy":', options: ['Sorrowful', 'Mournful', 'Joyful', 'Solemn'], correct_option_index: 2, explanation: '"Melancholy" means deeply sad; "joyful" means full of happiness.' },
      { order_index: 15, difficulty: 'easy', prompt: 'Choose the antonym of "frantically":', options: ['Wildly', 'Anxiously', 'Calmly', 'Hurriedly'], correct_option_index: 2, explanation: '"Frantically" means wildly panicked; "calmly" is its opposite.' },
    ],
  },

  'singular-plural': {
    learning: {
      introduction:
        'In the TN 10th Standard English exam, Singular – Plural questions often test foreign (Latin/Greek) endings, compound nouns, and irregular plurals rather than simple "-s" words.',
      definition:
        'A singular noun refers to one person, place, or thing, while a plural noun refers to more than one (e.g., datum → data, radius → radii).',
      rules: [
        {
          title: 'Words ending in -is → -es',
          explanation:
            'Greek-origin nouns ending in "-is" change to "-es" in the plural: analysis → analyses, basis → bases, crisis → crises, hypothesis → hypotheses.',
        },
        {
          title: 'Words ending in -um / -on → -a',
          explanation:
            'Latin/Greek nouns ending in "-um" or "-on" often take "-a": bacterium → bacteria, datum → data, medium → media, curriculum → curricula, criterion → criteria, phenomenon → phenomena.',
        },
        {
          title: 'Words ending in -us → -i',
          explanation:
            'Nouns like radius → radii, syllabus → syllabi (also syllabuses), alumnus → alumni, focus → foci change "-us" to "-i".',
        },
        {
          title: 'Words ending in -f / -fe → -ves & Irregulars',
          explanation:
            'Knife → knives, leaf → leaves, wolf → wolves (exceptions: roof → roofs, chef → chefs). Irregulars: child → children, tooth → teeth, mouse → mice, ox → oxen.',
        },
        {
          title: 'Same Form & Compound Nouns',
          explanation:
            'Some nouns do not change: deer, sheep, aircraft, furniture, scenery. In compound nouns, pluralize the main noun: passer-by → passers-by, son-in-law → sons-in-law.',
        },
      ],
      examples: [
        { prompt: 'Analysis', answer: 'Analyses' },
        { prompt: 'Crisis', answer: 'Crises' },
        { prompt: 'Radius', answer: 'Radii' },
        { prompt: 'Criterion', answer: 'Criteria' },
        { prompt: 'Bacterium', answer: 'Bacteria' },
        { prompt: 'Phenomenon', answer: 'Phenomena' },
        { prompt: 'Passer-by', answer: 'Passers-by' },
        { prompt: 'Sheep / Deer', answer: 'Sheep / Deer (unchanged)' },
      ],
      common_mistakes: [
        {
          wrong: 'Writing "datas", "informations", or "furnitures".',
          right: '"Data" is already plural (singular: datum). "Information" and "furniture" are uncountable and never take -s.',
        },
        {
          wrong: 'Writing "son-in-laws" or "passer-bys".',
          right: 'Add -s to the principal noun: "sons-in-law" and "passers-by".',
        },
        {
          wrong: 'Writing "sheeps" or "deers".',
          right: 'The plural of "sheep" and "deer" remains "sheep" and "deer".',
        },
      ],
      remember_points: [
        '-is → -es (crisis → crises, oasis → oases, axis → axes).',
        '-um → -a (medium → media, curriculum → curricula).',
        '-us → -i (alumnus → alumni, fungus → fungi, radius → radii).',
        'Formula → formulae / formulas; index → indices / indexes.',
      ],
      source_attribution:
        'Supplementary practice material aligned with the Tamil Nadu 10th Standard SSLC English grammar syllabus for Singular – Plural forms.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'What is the plural form of "criterion"?',
        options: ['Criterions', 'Criteria', 'Criterias', 'Criterion'],
        correct_answer: 'Criteria',
        explanation: 'Greek nouns ending in "-on" change to "-a" in the plural: criterion → criteria.',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'What is the plural form of "analysis"?',
        options: ['Analysises', 'Analysi', 'Analyses', 'Analys'],
        correct_answer: 'Analyses',
        explanation: 'Nouns ending in "-is" take "-es": analysis → analyses.',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank with the plural of "radius": Two _______ meet at the centre of the circle.',
        options: ['radii', 'radiuses', 'radia', 'radi'],
        correct_answer: 'radii',
        explanation: 'The Latin plural of "radius" is "radii".',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each singular noun with its correct plural form:',
        match_pairs: [
          { left: 'Phenomenon', right: 'Phenomena' },
          { left: 'Bacterium', right: 'Bacteria' },
          { left: 'Crisis', right: 'Crises' },
          { left: 'Ox', right: 'Oxen' },
        ],
        correct_answer: 'Phenomenon → Phenomena, Bacterium → Bacteria, Crisis → Crises, Ox → Oxen',
        explanation: 'Each follows a core foreign or irregular pluralization rule.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Correct the plural noun in the sentence: "Three passer-bys helped the injured cyclist."',
        options: ['passers-by', 'passer-bies', 'passers-bys', 'passer-by'],
        correct_answer: 'passers-by',
        explanation: 'In compound nouns, the head noun "passer" takes the plural "-s".',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'What is the plural form of "alumnus"?',
        options: ['Alumnuses', 'Alumni', 'Alumna', 'Alumnis'],
        correct_answer: 'Alumni',
        explanation: 'Nouns ending in "-us" typically take "-i": alumnus → alumni.',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank with the plural of "deer": We spotted five _______ near the river.',
        options: ['deer', 'deers', 'deeres', 'deeri'],
        correct_answer: 'deer',
        explanation: '"Deer" has the exact same singular and plural form.',
      },
      {
        order_index: 8,
        question_type: 'correction',
        prompt: 'Correct the error: "Please move the furnitures out of the hall."',
        options: ['furniture', 'furnituries', 'furniturs', 'piece of furnitures'],
        correct_answer: 'furniture',
        explanation: '"Furniture" is an uncountable noun and never adds "-s".',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'What is the plural form of "loaf"?',
        options: ['Loafs', 'Loaves', 'Loafes', 'Loavi'],
        correct_answer: 'Loaves',
        explanation: 'Many nouns ending in "-f" change to "-ves": loaf → loaves.',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'What is the plural form of "son-in-law"?',
        options: ['Son-in-laws', 'Sons-in-law', 'Sons-in-laws', 'Son-ins-law'],
        correct_answer: 'Sons-in-law',
        explanation: 'Pluralize the main noun "son", giving "sons-in-law".',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Choose the plural form of "child":', options: ['Childs', 'Children', 'Childrens', 'Childes'], correct_option_index: 1, explanation: '"Child" has the irregular plural "children".' },
      { order_index: 2, difficulty: 'medium', prompt: 'Choose the plural form of "datum":', options: ['Datums', 'Datas', 'Data', 'Date'], correct_option_index: 2, explanation: '"Datum" changes from "-um" to "-a" → "data".' },
      { order_index: 3, difficulty: 'medium', prompt: 'Choose the plural form of "basis":', options: ['Basises', 'Bases', 'Basi', 'Basas'], correct_option_index: 1, explanation: '"Basis" ends in "-is", so its plural is "bases".' },
      { order_index: 4, difficulty: 'hard', prompt: 'Choose the plural form of "hypothesis":', options: ['Hypothesises', 'Hypothesi', 'Hypotheses', 'Hypothesas'], correct_option_index: 2, explanation: '"-is" changes to "-es": hypothesis → hypotheses.' },
      { order_index: 5, difficulty: 'medium', prompt: 'Choose the plural form of "curriculum":', options: ['Curriculums only', 'Curricula', 'Curriculi', 'Curricules'], correct_option_index: 1, explanation: 'The Latin plural of "curriculum" is "curricula".' },
      { order_index: 6, difficulty: 'easy', prompt: 'Choose the plural form of "sheep":', options: ['Sheeps', 'Sheepes', 'Sheep', 'Sheepi'], correct_option_index: 2, explanation: '"Sheep" stays identical in both singular and plural.' },
      { order_index: 7, difficulty: 'medium', prompt: 'Choose the plural form of "medium":', options: ['Mediums', 'Media', 'Medias', 'Medi'], correct_option_index: 1, explanation: '"Medium" becomes "media" in the plural.' },
      { order_index: 8, difficulty: 'easy', prompt: 'Choose the plural form of "roof":', options: ['Rooves', 'Roofs', 'Roofes', 'Roofies'], correct_option_index: 1, explanation: '"Roof" is an exception to the -f → -ves rule; its plural is "roofs".' },
      { order_index: 9, difficulty: 'medium', prompt: 'Choose the plural form of "fungus":', options: ['Funguses', 'Fungis', 'Fungi', 'Funga'], correct_option_index: 2, explanation: '"Fungus" changes "-us" to "-i" → "fungi".' },
      { order_index: 10, difficulty: 'hard', prompt: 'Choose the plural form of "commander-in-chief":', options: ['Commander-in-chiefs', 'Commanders-in-chief', 'Commanders-in-chiefs', 'Commander-ins-chief'], correct_option_index: 1, explanation: 'Pluralize the core noun "commander" → "commanders-in-chief".' },
      { order_index: 11, difficulty: 'easy', prompt: 'Choose the plural form of "tooth":', options: ['Tooths', 'Toothes', 'Teeth', 'Teeths'], correct_option_index: 2, explanation: '"Tooth" undergoes an internal vowel change to "teeth".' },
      { order_index: 12, difficulty: 'medium', prompt: 'Choose the plural form of "oasis":', options: ['Oasises', 'Oases', 'Oasi', 'Oasas'], correct_option_index: 1, explanation: '"Oasis" changes "-is" to "-es" → "oases".' },
      { order_index: 13, difficulty: 'hard', prompt: 'Choose the plural form of "stratum":', options: ['Stratums', 'Strati', 'Strata', 'Stratas'], correct_option_index: 2, explanation: '"Stratum" ends in "-um", so its plural is "strata".' },
      { order_index: 14, difficulty: 'easy', prompt: 'Choose the plural form of "mouse":', options: ['Mouses', 'Mice', 'Mices', 'Mousies'], correct_option_index: 1, explanation: '"Mouse" has the irregular plural "mice".' },
      { order_index: 15, difficulty: 'medium', prompt: 'Choose the plural form of "axis":', options: ['Axises', 'Axi', 'Axes', 'Axas'], correct_option_index: 2, explanation: '"Axis" changes "-is" to "-es" → "axes".' },
    ],
  },
};
