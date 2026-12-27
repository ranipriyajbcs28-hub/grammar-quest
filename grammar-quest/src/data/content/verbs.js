/**
 * Educational Content – Topics 6 to 8
 * 6. Tense
 * 7. Compound Words
 * 8. Phrasal Verbs
 */

export const VERBS_CONTENT = {
  tense: {
    learning: {
      introduction:
        'Tenses tell us WHEN an action takes place — in the past, present, or future — and whether it is simple, continuous, perfect, or perfect continuous. Time clue words make tense questions easy to solve!',
      definition:
        'Tense is the form taken by a verb to indicate the time and state of an action (Present, Past, or Future).',
      rules: [
        {
          title: 'Simple Present & Present Continuous',
          explanation:
            'Simple Present (V1 / V1+s/es) shows habits, daily routines, and universal truths (clues: always, daily, every day, usually). Present Continuous (am/is/are + V-ing) shows actions happening right now (clues: now, at present, look!).',
        },
        {
          title: 'Present Perfect & Present Perfect Continuous',
          explanation:
            'Present Perfect (has/have + V3) links a past action to the present (clues: just, already, yet, ever, since, for). Perfect Continuous (has/have been + V-ing) stresses ongoing duration with "since" / "for".',
        },
        {
          title: 'Simple Past & Past Continuous',
          explanation:
            'Simple Past (V2) shows finished past actions (clues: yesterday, last week, ago, in 2010). Past Continuous (was/were + V-ing) shows an ongoing action interrupted by a Simple Past event.',
        },
        {
          title: 'Past Perfect (The "Earlier Past")',
          explanation:
            'When two actions happened in the past, the EARLIER action takes Past Perfect (had + V3) and the later action takes Simple Past (V2): "The train had left before we reached the station."',
        },
        {
          title: 'Future Tense Forms',
          explanation:
            'Simple Future (will/shall + V1) for tomorrow/next week. Future Continuous (will be + V-ing) for an action in progress at a future time. Future Perfect (will have + V3) with "by tomorrow / by 2027".',
        },
      ],
      examples: [
        { prompt: 'The sun _______ (rise) in the east.', answer: 'rises (Universal truth → Simple Present)' },
        { prompt: 'Listen! The baby _______ (cry).', answer: 'is crying (Happening now → Present Continuous)' },
        { prompt: 'She _______ (finish) her homework just now.', answer: 'has finished (Clue: just now → Present Perfect)' },
        { prompt: 'We _______ (live) here since 2018.', answer: 'have been living (Clue: since 2018 → Present Perfect Continuous)' },
        { prompt: 'When I arrived, he _______ (read) a novel.', answer: 'was reading (Interrupted action → Past Continuous)' },
        { prompt: 'The bell _______ (ring) before we entered the class.', answer: 'had rung (Earlier past action → Past Perfect)' },
        { prompt: 'By next month, they _______ (complete) the bridge.', answer: 'will have completed (Clue: by next month → Future Perfect)' },
      ],
      common_mistakes: [
        {
          wrong: 'Using "am living" with "since 2018".',
          right: 'Use Present Perfect Continuous: "have been living since 2018".',
        },
        {
          wrong: 'Writing "I didn’t went to school yesterday."',
          right: 'After "did/didn’t", always use base verb V1: "I didn’t go to school yesterday."',
        },
        {
          wrong: 'Forgetting "s/es" for third-person singular in Simple Present ("He go to school").',
          right: 'Add -s/-es with he/she/it: "He goes to school."',
        },
      ],
      remember_points: [
        '"Since" = starting point (since 2020, since Monday); "For" = duration (for 3 years, for two hours).',
        '"Ago / yesterday / last year" always signal Simple Past (V2).',
        '"By + future time" signals Future Perfect (will have + V3).',
        'Two past actions with "before/after": earlier action = had + V3.',
      ],
      source_attribution:
        'Supplementary practice material aligned with the Tamil Nadu 10th Standard SSLC English grammar syllabus for Tenses.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Choose the correct verb form: Water _______ at 100 degrees Celsius.',
        options: ['boil', 'boils', 'is boiling', 'boiled'],
        correct_answer: 'boils',
        explanation: 'Scientific facts use Simple Present tense; singular "water" takes "boils".',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Choose the correct verb form: The train _______ before we reached the platform.',
        options: ['left', 'has left', 'had left', 'will leave'],
        correct_answer: 'had left',
        explanation: 'When two past actions occur, the earlier one takes Past Perfect (had + V3).',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank: I _______ (study) in this school for five years.',
        options: ['have been studying', 'am studying', 'studied', 'will study'],
        correct_answer: 'have been studying',
        explanation: '"For five years" indicates an ongoing duration from past to present → Present Perfect Continuous.',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each time clue with the tense it usually signals:',
        match_pairs: [
          { left: 'Yesterday / ago', right: 'Simple Past' },
          { left: 'Every day / always', right: 'Simple Present' },
          { left: 'At this moment / now', right: 'Present Continuous' },
          { left: 'By next year', right: 'Future Perfect' },
        ],
        correct_answer: 'Yesterday / ago → Simple Past, Every day / always → Simple Present, At this moment / now → Present Continuous, By next year → Future Perfect',
        explanation: 'Time marker words are the fastest clue for choosing the correct tense.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Correct the verb error: "She did not wrote the test yesterday."',
        options: ['write', 'written', 'writing', 'writes'],
        correct_answer: 'write',
        explanation: 'After "did not", always use the base verb (V1): "write".',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Choose the correct form: While I _______ TV, the lights went out.',
        options: ['watch', 'was watching', 'have watched', 'will watch'],
        correct_answer: 'was watching',
        explanation: 'An ongoing past action interrupted by a Simple Past event uses Past Continuous.',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank: Look! The boys _______ football in the rain.',
        options: ['are playing', 'play', 'played', 'have played'],
        correct_answer: 'are playing',
        explanation: '"Look!" tells us the action is happening right now → Present Continuous.',
      },
      {
        order_index: 8,
        question_type: 'correction',
        prompt: 'Correct the error: "He go to the library every evening."',
        options: ['goes', 'going', 'gone', 'went'],
        correct_answer: 'goes',
        explanation: 'In Simple Present, third-person singular ("he") requires "-s/-es" → "goes".',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'Choose the correct form: My uncle _______ from Mumbai tomorrow.',
        options: ['arrived', 'will arrive', 'has arrived', 'had arrived'],
        correct_answer: 'will arrive',
        explanation: '"Tomorrow" signals future time → Simple Future ("will arrive").',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Choose the correct form: Kavya _______ already _______ her project.',
        options: ['has / completed', 'have / completed', 'is / completing', 'did / completed'],
        correct_answer: 'has / completed',
        explanation: '"Already" signals Present Perfect; singular "Kavya" takes "has completed".',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'She _______ to music every morning.', options: ['listen', 'listens', 'listening', 'have listened'], correct_option_index: 1, explanation: '"Every morning" = habitual action (Simple Present); singular "she" takes "listens".' },
      { order_index: 2, difficulty: 'easy', prompt: 'We _______ a great film last Sunday.', options: ['watch', 'watched', 'have watched', 'will watch'], correct_option_index: 1, explanation: '"Last Sunday" indicates a finished past event → Simple Past.' },
      { order_index: 3, difficulty: 'medium', prompt: 'By 2028, engineers _______ the new metro line.', options: ['complete', 'completed', 'will have completed', 'are completing'], correct_option_index: 2, explanation: '"By + future time" signals Future Perfect (will have + V3).' },
      { order_index: 4, difficulty: 'medium', prompt: 'It _______ heavily since 6 a.m.', options: ['rains', 'is raining', 'has been raining', 'rained'], correct_option_index: 2, explanation: '"Since 6 a.m." signals ongoing duration → Present Perfect Continuous.' },
      { order_index: 5, difficulty: 'medium', prompt: 'After he _______ his dinner, he went for a walk.', options: ['eats', 'had eaten', 'is eating', 'will eat'], correct_option_index: 1, explanation: 'Earlier of two past actions takes Past Perfect ("had eaten").' },
      { order_index: 6, difficulty: 'easy', prompt: 'Right now, the students _______ for the quiz.', options: ['prepare', 'are preparing', 'prepared', 'had prepared'], correct_option_index: 1, explanation: '"Right now" signals Present Continuous ("are preparing").' },
      { order_index: 7, difficulty: 'medium', prompt: 'They _______ in Chennai for ten years before moving to Madurai.', options: ['live', 'have lived', 'had lived', 'will live'], correct_option_index: 2, explanation: 'Duration completed before another past action takes Past Perfect.' },
      { order_index: 8, difficulty: 'easy', prompt: 'I _______ my keys; I cannot open the door.', options: ['lost', 'have lost', 'had lost', 'will lose'], correct_option_index: 1, explanation: 'Past event with a present result ("cannot open the door") takes Present Perfect.' },
      { order_index: 9, difficulty: 'medium', prompt: 'At 8 p.m. tomorrow, we _______ dinner with our cousins.', options: ['have', 'will be having', 'had', 'have had'], correct_option_index: 1, explanation: 'Action in progress at a specific future time takes Future Continuous.' },
      { order_index: 10, difficulty: 'hard', prompt: 'Hardly had I stepped out when it _______ to pour.', options: ['begins', 'began', 'has begun', 'had begun'], correct_option_index: 1, explanation: 'In "Hardly had + V3 ... when + V2", the second clause uses Simple Past.' },
      { order_index: 11, difficulty: 'easy', prompt: 'When I saw Priya, she _______ a letter.', options: ['writes', 'was writing', 'has written', 'will write'], correct_option_index: 1, explanation: 'Action ongoing at the moment of another past event → Past Continuous.' },
      { order_index: 12, difficulty: 'medium', prompt: 'Have you ever _______ to Kanyakumari?', options: ['go', 'went', 'been', 'going'], correct_option_index: 2, explanation: '"Have you ever" requires the past participle V3: "been".' },
      { order_index: 13, difficulty: 'easy', prompt: 'Two and two _______ four.', options: ['make', 'makes', 'made', 'making'], correct_option_index: 0, explanation: 'Universal mathematical truth; plural subject takes "make" in Simple Present.' },
      { order_index: 14, difficulty: 'medium', prompt: 'She _______ her assignment yet.', options: ['didn’t finish', 'hasn’t finished', 'doesn’t finish', 'won’t finish'], correct_option_index: 1, explanation: '"Yet" in a negative sentence signals Present Perfect ("hasn’t finished").' },
      { order_index: 15, difficulty: 'hard', prompt: 'Before the doctor arrived, the patient _______ quietly.', options: ['sleeps', 'slept', 'had slept', 'had fallen asleep'], correct_option_index: 3, explanation: 'The earlier completed past action uses Past Perfect ("had fallen asleep").' },
    ],
  },

  'compound-words': {
    learning: {
      introduction:
        'Compound words are tested in two ways in the TN 10th Standard SSLC English exam: (1) combining two words to form a meaningful compound word, and (2) identifying the grammatical pattern (e.g., Noun + Noun, Gerund + Noun).',
      definition:
        'A compound word is formed when two or more words join together to create a single new word or phrase with a distinct meaning (e.g., sun + flower = sunflower, waiting + room = waiting room).',
      rules: [
        {
          title: 'Noun + Noun',
          explanation: 'Examples: sunflower, moonlight, bus stand, football, textbook, rainbow.',
        },
        {
          title: 'Gerund (V-ing) + Noun',
          explanation: 'Examples: waiting room, drawing room, walking stick, swimming pool, washing machine.',
        },
        {
          title: 'Adjective + Noun',
          explanation: 'Examples: blackboard, green house, safeguard, red tape, gentleman, whitewash.',
        },
        {
          title: 'Noun + Verb / Verb + Noun',
          explanation: 'Noun + Verb: snowfall, rainfall, sunrise, sunset. Verb + Noun: spendthrift, pickpocket, breakwater, wristwatch (Noun + Noun — be careful!).',
        },
        {
          title: 'Preposition / Adverb Combinations',
          explanation: 'Preposition + Noun: underground, outpatient, overtime. Preposition + Verb: undergo, overload, overtake. Adverb + Verb: outrun, upstart.',
        },
      ],
      examples: [
        { prompt: 'Snow + fall', answer: 'Snowfall (Noun + Verb)' },
        { prompt: 'Waiting + room', answer: 'Waiting room (Gerund + Noun)' },
        { prompt: 'Under + ground', answer: 'Underground (Preposition + Noun)' },
        { prompt: 'Black + board', answer: 'Blackboard (Adjective + Noun)' },
        { prompt: 'Sun + light', answer: 'Sunlight (Noun + Noun)' },
        { prompt: 'Over + load', answer: 'Overload (Preposition + Verb)' },
        { prompt: 'Washing + machine', answer: 'Washing machine (Gerund + Noun)' },
      ],
      common_mistakes: [
        {
          wrong: 'Confusing "Gerund + Noun" (walking stick) with "Noun + Verb".',
          right: 'If the first word ends in "-ing" describing a purpose ("stick for walking"), it is Gerund + Noun.',
        },
        {
          wrong: 'Pairing unrelated words in exams (e.g., "moon + stand").',
          right: 'Test whether the combined phrase is a real, standard English term ("moonlight", "bus stand").',
        },
        {
          wrong: 'Mixing up "overcoat" (Preposition + Noun) with "overtake" (Preposition + Verb).',
          right: 'Check the part of speech of the second word: "coat" = noun, "take" = verb.',
        },
      ],
      remember_points: [
        'Three forms exist: closed (sunflower), hyphenated (well-known), and open (bus stand).',
        'Gerunds end in "-ing" and act as noun modifiers (dining table, reading room).',
        'Ask: "What part of speech is word 1? What is word 2?" before picking the pattern.',
      ],
      source_attribution:
        'Aligned with TN 10th Standard SSLC English syllabus; includes standard compound patterns and supplementary practice items.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Choose the right word to form a compound word with "traffic":',
        options: ['jam', 'book', 'stick', 'ball'],
        correct_answer: 'jam',
        explanation: '"Traffic jam" is a standard Noun + Noun compound word.',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Identify the grammatical pattern of "swimming pool":',
        options: ['Noun + Noun', 'Gerund + Noun', 'Adjective + Noun', 'Verb + Adverb'],
        correct_answer: 'Gerund + Noun',
        explanation: '"Swimming" is a gerund (V-ing) and "pool" is a noun.',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank to form a compound word: Please take your _______stick when you climb the hill.',
        options: ['walking', 'sleep', 'black', 'over'],
        correct_answer: 'walking',
        explanation: '"Walking stick" is a Gerund + Noun compound word.',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each compound word with its pattern:',
        match_pairs: [
          { left: 'Blackboard', right: 'Adjective + Noun' },
          { left: 'Snowfall', right: 'Noun + Verb' },
          { left: 'Underground', right: 'Preposition + Noun' },
          { left: 'Drawing room', right: 'Gerund + Noun' },
        ],
        correct_answer: 'Blackboard → Adjective + Noun, Snowfall → Noun + Verb, Underground → Preposition + Noun, Drawing room → Gerund + Noun',
        explanation: 'Identify the word class of each half to match cleanly.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the mismatched compound word: "He waited in the sleep room at the railway station."',
        options: ['waiting room', 'walking room', 'black room', 'down room'],
        correct_answer: 'waiting room',
        explanation: 'The correct compound term for a station lounge is "waiting room".',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Which word combines with "alarm" to form a meaningful compound word?',
        options: ['clock', 'leaf', 'gate', 'spoon'],
        correct_answer: 'clock',
        explanation: '"Alarm clock" is a standard Noun + Noun compound.',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Complete the compound word: Wear a warm _______coat in winter.',
        options: ['over', 'under', 'sun', 'wash'],
        correct_answer: 'over',
        explanation: '"Overcoat" is a Preposition + Noun compound word.',
      },
      {
        order_index: 8,
        question_type: 'mcq',
        prompt: 'What is the pattern of "pickpocket"?',
        options: ['Noun + Noun', 'Verb + Noun', 'Adjective + Verb', 'Preposition + Noun'],
        correct_answer: 'Verb + Noun',
        explanation: '"Pick" (verb) + "pocket" (noun) = "pickpocket".',
      },
      {
        order_index: 9,
        question_type: 'correction',
        prompt: 'Replace the wrong pattern label: "Sunlight is Adjective + Noun."',
        options: ['Noun + Noun', 'Gerund + Noun', 'Verb + Noun', 'Preposition + Verb'],
        correct_answer: 'Noun + Noun',
        explanation: 'Both "sun" and "light" are nouns → Noun + Noun.',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Choose the word that pairs with "sea" to form a compound word:',
        options: ['shore', 'clock', 'room', 'jam'],
        correct_answer: 'shore',
        explanation: '"Seashore" is a closed Noun + Noun compound word.',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Choose the word that combines with "sun" to form a compound word:', options: ['flower', 'stand', 'stick', 'desk'], correct_option_index: 0, explanation: '"Sunflower" is a classic Noun + Noun compound word.' },
      { order_index: 2, difficulty: 'easy', prompt: 'Choose the pattern for "washing machine":', options: ['Noun + Noun', 'Gerund + Noun', 'Adjective + Noun', 'Verb + Adverb'], correct_option_index: 1, explanation: '"Washing" is a gerund + "machine" (noun).' },
      { order_index: 3, difficulty: 'medium', prompt: 'Choose the pattern for "outpatient":', options: ['Preposition + Noun', 'Noun + Verb', 'Gerund + Noun', 'Verb + Noun'], correct_option_index: 0, explanation: '"Out" (preposition/adverb) + "patient" (noun).' },
      { order_index: 4, difficulty: 'easy', prompt: 'Which word goes before "fall" to mean rain?', options: ['Sun', 'Rain', 'Moon', 'Star'], correct_option_index: 1, explanation: '"Rainfall" is a Noun + Verb compound word.' },
      { order_index: 5, difficulty: 'medium', prompt: 'Choose the pattern for "overtake":', options: ['Noun + Verb', 'Preposition + Verb', 'Adjective + Noun', 'Verb + Noun'], correct_option_index: 1, explanation: '"Over" (preposition) + "take" (verb).' },
      { order_index: 6, difficulty: 'medium', prompt: 'Choose the word that combines with "soft" to form a tech compound word:', options: ['ware', 'ball', 'coat', 'line'], correct_option_index: 0, explanation: '"Software" = Adjective + Noun compound.' },
      { order_index: 7, difficulty: 'easy', prompt: 'Choose the pattern for "greenhouse":', options: ['Noun + Noun', 'Adjective + Noun', 'Gerund + Noun', 'Verb + Noun'], correct_option_index: 1, explanation: '"Green" (adjective) + "house" (noun).' },
      { order_index: 8, difficulty: 'medium', prompt: 'Which word pairs with "wind" to form a compound word?', options: ['mill', 'clock', 'jam', 'table'], correct_option_index: 0, explanation: '"Windmill" is a Noun + Noun compound word.' },
      { order_index: 9, difficulty: 'hard', prompt: 'Choose the pattern for "spendthrift":', options: ['Noun + Noun', 'Verb + Noun', 'Adjective + Noun', 'Preposition + Noun'], correct_option_index: 1, explanation: '"Spend" (verb) + "thrift" (noun) = someone who spends carelessly.' },
      { order_index: 10, difficulty: 'easy', prompt: 'Choose the word that pairs with "bus":', options: ['stand', 'flower', 'pool', 'light'], correct_option_index: 0, explanation: '"Bus stand" is an open Noun + Noun compound.' },
      { order_index: 11, difficulty: 'medium', prompt: 'Choose the pattern for "dining table":', options: ['Noun + Noun', 'Adjective + Noun', 'Gerund + Noun', 'Preposition + Noun'], correct_option_index: 2, explanation: '"Dining" is a gerund + "table" (noun).' },
      { order_index: 12, difficulty: 'medium', prompt: 'Which word pairs with "head" to form a compound word meaning leader of a school?', options: ['master', 'clock', 'ball', 'fall'], correct_option_index: 0, explanation: '"Headmaster" is a closed Noun + Noun compound word.' },
      { order_index: 13, difficulty: 'hard', prompt: 'Choose the pattern for "sunrise":', options: ['Adjective + Noun', 'Noun + Verb', 'Gerund + Noun', 'Preposition + Verb'], correct_option_index: 1, explanation: '"Sun" (noun) + "rise" (verb).' },
      { order_index: 14, difficulty: 'easy', prompt: 'Choose the word that pairs with "play" to make a place for sports:', options: ['ground', 'coat', 'jam', 'stick'], correct_option_index: 0, explanation: '"Playground" is a closed compound word.' },
      { order_index: 15, difficulty: 'medium', prompt: 'Choose the pattern for "safeguard":', options: ['Adjective + Noun', 'Gerund + Noun', 'Preposition + Noun', 'Verb + Adverb'], correct_option_index: 0, explanation: '"Safe" (adjective) + "guard" (noun) = "safeguard".' },
    ],
  },

  'phrasal-verbs': {
    learning: {
      introduction:
        'A phrasal verb gets a brand-new idiomatic meaning when a small preposition or adverb attaches to a verb. Tamil Nadu 10th SSLC exams often ask you to replace an underlined word with a matching phrasal verb — or vice versa!',
      definition:
        'A phrasal verb is a combination of a main verb and a preposition or adverb (or both) that acts as a single unit with an idiomatic meaning (e.g., give up = stop trying / surrender, call off = cancel).',
      rules: [
        {
          title: 'Do NOT Translate Word by Word',
          explanation:
            '"Look after" does not mean looking behind someone — it means "take care of". "Run out of" means "have no more left".',
        },
        {
          title: 'Keep the Tense on the Main Verb',
          explanation:
            'Only the main verb changes tense: "They called off the match" (past), "She gives up easily" (present). The particle (off, up) stays unchanged.',
        },
        {
          title: 'Learn Common Exam Pairs',
          explanation:
            'Focus on high-frequency verbs: put (put on, put off, put out), turn (turn down, turn up), call (call off, call on), get (get through, get up), give (give up, give in).',
        },
        {
          title: 'Replace the Exact Meaning in Context',
          explanation:
            'Read the full sentence before picking: "He put on his coat" (wore), whereas "He put off the meeting" (postponed).',
        },
      ],
      examples: [
        { prompt: 'Make out', answer: 'Understand / read with difficulty' },
        { prompt: 'Put on', answer: 'Wear (clothes / shoes)' },
        { prompt: 'Put off', answer: 'Postpone / delay' },
        { prompt: 'Call off', answer: 'Cancel' },
        { prompt: 'Turn down', answer: 'Reject / refuse' },
        { prompt: 'Get through', answer: 'Succeed / pass an exam' },
        { prompt: 'Give up', answer: 'Stop trying / surrender' },
        { prompt: 'Take care of / Look after', answer: 'Safeguard / care for' },
      ],
      common_mistakes: [
        {
          wrong: 'Mixing up "put on" (wear), "put off" (postpone), and "put out" (extinguish fire).',
          right: 'Memorize each particle distinctly: on = wear, off = postpone, out = extinguish.',
        },
        {
          wrong: 'Forgetting to change the verb tense ("Yesterday she call off the trip").',
          right: 'Conjugate the verb: "Yesterday she called off the trip."',
        },
        {
          wrong: 'Confusing "look after" (take care of) with "look for" (search for).',
          right: 'After = care for; for = search for; into = investigate.',
        },
      ],
      remember_points: [
        'Pull together = work harmoniously / cooperate.',
        'Tell upon = harm / ruin (e.g., overwork tells upon health).',
        'Call on = visit someone; Call off = cancel an event.',
        'Break down = stop working (for machines / vehicles).',
      ],
      source_attribution:
        'Aligned with TN 10th Standard SSLC English syllabus; blends widely taught book-back phrasal verbs with supplementary practice items.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Replace the underlined word with a phrasal verb: They had to *cancel* the match due to rain.',
        options: ['call on', 'call off', 'call out', 'call in'],
        correct_answer: 'call off',
        explanation: '"Call off" means to cancel a planned event.',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'What does the phrasal verb "turn down" mean?',
        options: ['Accept eagerly', 'Reject / refuse', 'Increase volume', 'Start quickly'],
        correct_answer: 'Reject / refuse',
        explanation: '"Turn down" means to refuse or reject an offer/request.',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank: I cannot _______ what is written on the faded signboard.',
        options: ['make out', 'put off', 'give up', 'run into'],
        correct_answer: 'make out',
        explanation: '"Make out" means to understand or decipher something with difficulty.',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each phrasal verb with its correct meaning:',
        match_pairs: [
          { left: 'Put on', right: 'Wear' },
          { left: 'Get through', right: 'Succeed / pass' },
          { left: 'Give up', right: 'Surrender' },
          { left: 'Put out', right: 'Extinguish' },
        ],
        correct_answer: 'Put on → Wear, Get through → Succeed / pass, Give up → Surrender, Put out → Extinguish',
        explanation: 'Every pair uses a high-frequency SSLC phrasal verb.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the wrong phrasal verb: "Please put off your raincoat before going into the rain."',
        options: ['put on', 'put out', 'put away', 'put down'],
        correct_answer: 'put on',
        explanation: '"Put on" means to wear clothes; "put off" means postpone.',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Choose the right phrasal verb: The firefighters quickly _______ the blaze.',
        options: ['put on', 'put out', 'put off', 'put up'],
        correct_answer: 'put out',
        explanation: '"Put out" means to extinguish a fire.',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Fill in the blank: Never _______ when you face a tough chapter.',
        options: ['give up', 'look after', 'call off', 'break down'],
        correct_answer: 'give up',
        explanation: '"Give up" means to stop trying or quit.',
      },
      {
        order_index: 8,
        question_type: 'correction',
        prompt: 'Correct the tense of the phrasal verb: "The bus break down on the highway yesterday."',
        options: ['broke down', 'breaking down', 'broken down', 'breaks down'],
        correct_answer: 'broke down',
        explanation: 'Past clue "yesterday" requires the past tense "broke down".',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'Choose the meaning of "pull together":',
        options: ['Argue loudly', 'Work harmoniously', 'Run away', 'Separate quickly'],
        correct_answer: 'Work harmoniously',
        explanation: '"Pull together" means to cooperate and work as a team.',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'What does "look after" mean?',
        options: ['Search for', 'Take care of', 'Ignore', 'Chase'],
        correct_answer: 'Take care of',
        explanation: '"Look after" means to care for or protect someone/something.',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'What does "put off" mean?', options: ['Wear', 'Postpone', 'Extinguish', 'Repair'], correct_option_index: 1, explanation: '"Put off" means to postpone or delay.' },
      { order_index: 2, difficulty: 'easy', prompt: 'What does "get through" mean?', options: ['Fail badly', 'Pass / succeed', 'Sleep late', 'Escape silently'], correct_option_index: 1, explanation: '"Get through" means to succeed or pass an exam/challenge.' },
      { order_index: 3, difficulty: 'medium', prompt: 'Choose the right phrasal verb: Lack of sleep will _______ your health.', options: ['put on', 'tell upon', 'make out', 'look up'], correct_option_index: 1, explanation: '"Tell upon" means to adversely affect or harm.' },
      { order_index: 4, difficulty: 'easy', prompt: 'Choose the phrasal verb meaning "search for":', options: ['look for', 'look after', 'look out', 'look down'], correct_option_index: 0, explanation: '"Look for" means to search for something lost or needed.' },
      { order_index: 5, difficulty: 'medium', prompt: 'The police promised to _______ the robbery carefully.', options: ['look into', 'look after', 'give in', 'call off'], correct_option_index: 0, explanation: '"Look into" means to investigate.' },
      { order_index: 6, difficulty: 'medium', prompt: 'Choose the meaning of "call on":', options: ['Cancel', 'Visit someone', 'Shout', 'Forget'], correct_option_index: 1, explanation: '"Call on" means to visit someone formally or briefly.' },
      { order_index: 7, difficulty: 'easy', prompt: 'Choose the phrasal verb meaning "stop working" (for a car/machine):', options: ['break down', 'turn up', 'take off', 'carry on'], correct_option_index: 0, explanation: 'Vehicles and machines "break down" when they stop working.' },
      { order_index: 8, difficulty: 'medium', prompt: 'What does "carry on" mean?', options: ['Stop immediately', 'Continue', 'Cancel', 'Return'], correct_option_index: 1, explanation: '"Carry on" means to continue doing something.' },
      { order_index: 9, difficulty: 'easy', prompt: 'What does "take off" mean when referring to an aeroplane?', options: ['Land safely', 'Leave the ground and fly', 'Turn around', 'Stop suddenly'], correct_option_index: 1, explanation: '"Take off" means to become airborne / depart.' },
      { order_index: 10, difficulty: 'medium', prompt: 'She _______ her old grandmother every weekend.', options: ['looks after', 'puts off', 'calls off', 'runs out'], correct_option_index: 0, explanation: '"Looks after" means takes care of.' },
      { order_index: 11, difficulty: 'hard', prompt: 'We have _______ sugar; let’s buy some.', options: ['run out of', 'given up on', 'put up with', 'looked up to'], correct_option_index: 0, explanation: '"Run out of" means to have none left.' },
      { order_index: 12, difficulty: 'hard', prompt: 'It is hard to _______ such constant noise.', options: ['put up with', 'put out', 'make out', 'turn down'], correct_option_index: 0, explanation: '"Put up with" means to tolerate patiently.' },
      { order_index: 13, difficulty: 'medium', prompt: 'Students should _______ good dictionaries when unsure of spelling.', options: ['give in', 'look up', 'break out', 'call off'], correct_option_index: 1, explanation: '"Look up" means to search for information in a reference book or online.' },
      { order_index: 14, difficulty: 'medium', prompt: 'What does "turn up" mean in "He turned up late to the party"?', options: ['Arrived / appeared', 'Refused', 'Cancelled', 'Fainted'], correct_option_index: 0, explanation: '"Turn up" means to arrive or appear.' },
      { order_index: 15, difficulty: 'hard', prompt: 'Choose the meaning of "set out":', options: ['Begin a journey', 'Close a shop', 'Clean a room', 'Refuse help'], correct_option_index: 0, explanation: '"Set out" means to start a journey or mission.' },
    ],
  },
};
