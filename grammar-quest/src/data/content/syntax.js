/**
 * Educational Content – Topics 9 to 11
 * 9. Simple, Compound and Complex Sentences
 * 10. Reported Speech
 * 11. Active and Passive Voice
 */

export const SYNTAX_CONTENT = {
  'simple-compound-complex': {
    learning: {
      introduction:
        'Transforming sentences between Simple, Compound, and Complex is a signature 2-mark grammar area in the Tamil Nadu 10th Standard SSLC English exam. Once you memorize the connector chart, transformations become mechanical and fun!',
      definition:
        'A Simple sentence has 1 main clause (only 1 finite verb). A Compound sentence has 2 or more main clauses joined by coordinating conjunctions (FANBOYS). A Complex sentence has 1 main clause + 1 or more subordinate clauses joined by subordinating conjunctions.',
      rules: [
        {
          title: 'Simple Sentence Clues (1 Finite Verb)',
          explanation:
            'Uses phrases instead of extra clauses: In spite of / Despite, Due to / Owing to, On + V-ing, Too...to, Being + adjective, In order to + V1, Besides + V-ing.',
        },
        {
          title: 'Compound Sentence Clues (Main + Main)',
          explanation:
            'Uses coordinating conjunctions: and, but, yet, or, so, therefore, otherwise, else, and so, not only...but also.',
        },
        {
          title: 'Complex Sentence Clues (Main + Subordinate)',
          explanation:
            'Uses subordinating conjunctions: Though / Although / Even though, As / Since / Because, When / As soon as, If / Unless, So...that...not, Who / Which / That.',
        },
        {
          title: 'Golden Conversion Pairs',
          explanation:
            'Contrast: In spite of (Simple) ↔ but/yet (Compound) ↔ Though/Although (Complex). Reason: Owing to/Being (Simple) ↔ and so/therefore (Compound) ↔ As/Since/Because (Complex).',
        },
        {
          title: 'Check the Finite Verb Count',
          explanation:
            'Count verbs showing tense: 1 finite verb = Simple; 2 independent clauses = Compound; 1 dependent clause = Complex.',
        },
      ],
      examples: [
        { prompt: 'Simple: In spite of his poverty, he is honest.', answer: 'Compound: He is poor, yet he is honest. | Complex: Although he is poor, he is honest.' },
        { prompt: 'Simple: Being tired, she rested.', answer: 'Compound: She was tired and so she rested. | Complex: As she was tired, she rested.' },
        { prompt: 'Simple: He is too weak to walk.', answer: 'Compound: He is very weak and so he cannot walk. | Complex: He is so weak that he cannot walk.' },
        { prompt: 'Simple: On seeing the lion, he ran away.', answer: 'Compound: He saw the lion and immediately he ran away. | Complex: When he saw the lion, he ran away.' },
        { prompt: 'Simple: Work hard to pass.', answer: 'Compound: Work hard and you will pass. | Complex: If you work hard, you will pass.' },
      ],
      common_mistakes: [
        {
          wrong: 'Using BOTH "Although" and "but" together: "Although he worked hard, but he failed."',
          right: 'Never double up! Use either "Although he worked hard, he failed." OR "He worked hard, but he failed."',
        },
        {
          wrong: 'Writing "Despite of the rain, we played."',
          right: '"Despite" NEVER takes "of". Say "Despite the rain" OR "In spite of the rain".',
        },
        {
          wrong: 'Keeping two finite verbs inside a supposedly Simple sentence.',
          right: 'Convert the extra verb into a participle/gerund/infinitive ("Being tired...", "On seeing...", "to pass").',
        },
      ],
      remember_points: [
        'Simple ↔ Complex ↔ Compound is all about preserving exact meaning.',
        'FANBOYS: For, And, Nor, But, Or, Yet, So = Compound connectors.',
        'If...not = Unless (Complex) ↔ or/else/otherwise (Compound) ↔ In case of not / without (Simple).',
        'Never write "Despite of" or "Although...but".',
      ],
      source_attribution:
        'Supplementary practice material aligned with the Tamil Nadu 10th Standard SSLC English grammar syllabus for Simple, Compound, and Complex Sentences.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Identify the sentence type: "Although it rained heavily, the match continued."',
        options: ['Simple', 'Compound', 'Complex', 'Imperative'],
        correct_answer: 'Complex',
        explanation: '"Although" introduces a subordinate clause, making it a Complex sentence.',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Identify the sentence type: "He ran fast, yet he missed the bus."',
        options: ['Simple', 'Compound', 'Complex', 'Exclamatory'],
        correct_answer: 'Compound',
        explanation: '"Yet" is a coordinating conjunction joining two independent main clauses.',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Convert to Simple: "As he was ill, he stayed home." → "_______ ill, he stayed home."',
        options: ['Being', 'Though', 'So', 'Because'],
        correct_answer: 'Being',
        explanation: 'Use the participle "Being" to replace the subordinate clause and keep only one finite verb.',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each connector with its sentence type:',
        match_pairs: [
          { left: 'In spite of', right: 'Simple' },
          { left: 'and so / yet', right: 'Compound' },
          { left: 'Although / Unless', right: 'Complex' },
          { left: 'Too ... to', right: 'Simple' },
        ],
        correct_answer: 'In spite of → Simple, and so / yet → Compound, Although / Unless → Complex, Too ... to → Simple',
        explanation: 'Knowing the connector chart lets you identify or transform sentences in seconds.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the double-connector error: "Although she is young, but she is very wise."',
        options: ['Although she is young, she is very wise.', 'Although she is young yet she is very wise.', 'Despite of she is young, she is very wise.', 'Because she is young, but she is wise.'],
        correct_answer: 'Although she is young, she is very wise.',
        explanation: 'Never use "Although" and "but" in the same sentence.',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Convert to Complex: "The box is too heavy to lift."',
        options: ['The box is very heavy and cannot be lifted.', 'The box is so heavy that we cannot lift it.', 'In spite of being heavy, lift the box.', 'The heavy box cannot be lifted.'],
        correct_answer: 'The box is so heavy that we cannot lift it.',
        explanation: '"Too...to" (Simple) transforms to "so...that...cannot" (Complex).',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Convert to Compound: "If you do not hurry, you will miss the train." → "Hurry up, _______ you will miss the train."',
        options: ['otherwise', 'although', 'since', 'despite'],
        correct_answer: 'otherwise',
        explanation: 'Negative conditional "If...not" converts to Compound using "otherwise / or / else".',
      },
      {
        order_index: 8,
        question_type: 'correction',
        prompt: 'Fix the grammar error: "Despite of his injury, he scored a century."',
        options: ['Despite his injury, he scored a century.', 'Despite from his injury, he scored a century.', 'Despite by his injury, he scored a century.', 'Although of his injury, he scored a century.'],
        correct_answer: 'Despite his injury, he scored a century.',
        explanation: 'Use either "Despite" (without "of") or "In spite of".',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'Identify the sentence type: "On hearing the bell, the students left the hall."',
        options: ['Simple', 'Compound', 'Complex', 'None'],
        correct_answer: 'Simple',
        explanation: '"On hearing" is a prepositional gerund phrase, leaving only one finite verb ("left").',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Convert to Simple: "He worked hard so that he might succeed."',
        options: ['He worked hard and he succeeded.', 'He worked hard in order to succeed.', 'Because he worked hard, he succeeded.', 'He worked hard, yet he succeeded.'],
        correct_answer: 'He worked hard in order to succeed.',
        explanation: '"So that + subject + might" converts to Simple using the infinitive "in order to / to".',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Identify: "In spite of the cold, they went swimming."', options: ['Simple', 'Compound', 'Complex', 'Negative'], correct_option_index: 0, explanation: 'Only one finite verb ("went") with the phrase "In spite of".' },
      { order_index: 2, difficulty: 'easy', prompt: 'Identify: "She studied well, so she got first rank."', options: ['Simple', 'Compound', 'Complex', 'Interrogative'], correct_option_index: 1, explanation: '"So" joins two independent main clauses → Compound.' },
      { order_index: 3, difficulty: 'easy', prompt: 'Identify: "Unless you practise daily, you cannot win."', options: ['Simple', 'Compound', 'Complex', 'Imperative'], correct_option_index: 2, explanation: '"Unless" introduces a dependent conditional clause → Complex.' },
      { order_index: 4, difficulty: 'medium', prompt: 'Choose the Simple form of "When the sun set, we returned home."', options: ['The sun set and we returned home.', 'At sunset, we returned home.', 'Because the sun set, we returned home.', 'The sun set, so we returned home.'], correct_option_index: 1, explanation: '"At sunset" replaces the subordinate clause, leaving one finite verb ("returned").' },
      { order_index: 5, difficulty: 'medium', prompt: 'Choose the Compound form of "Owing to heavy traffic, I arrived late."', options: ['Because traffic was heavy, I arrived late.', 'Traffic was heavy and so I arrived late.', 'Despite heavy traffic, I arrived late.', 'Traffic being heavy, I arrived late.'], correct_option_index: 1, explanation: '"And so" joins two main clauses with a cause-effect relationship.' },
      { order_index: 6, difficulty: 'medium', prompt: 'Choose the Complex form of "He is poor, yet he is generous."', options: ['In spite of his poverty, he is generous.', 'Though he is poor, he is generous.', 'He is poor and generous.', 'Being poor, he is generous.'], correct_option_index: 1, explanation: '"Though" transforms contrast into a Complex sentence.' },
      { order_index: 7, difficulty: 'medium', prompt: 'Which of these belongs to FANBOYS (coordinating conjunctions)?', options: ['Because', 'Although', 'Yet', 'Unless'], correct_option_index: 2, explanation: 'FANBOYS = For, And, Nor, But, Or, Yet, So.' },
      { order_index: 8, difficulty: 'hard', prompt: 'Choose the Simple form of "Not only did he sing, but he also danced."', options: ['He sang and danced.', 'Besides singing, he danced.', 'When he sang, he danced.', 'As he sang, he danced.'], correct_option_index: 1, explanation: '"Not only...but also" converts to Simple using "Besides + V-ing".' },
      { order_index: 9, difficulty: 'medium', prompt: 'Choose the Complex form of "I saw a wounded bird."', options: ['I saw a bird and it was wounded.', 'I saw a bird which was wounded.', 'On seeing a bird, it was wounded.', 'Being wounded, I saw a bird.'], correct_option_index: 1, explanation: 'Adding the relative clause "which was wounded" makes it Complex.' },
      { order_index: 10, difficulty: 'easy', prompt: 'Which sentence is grammatically CORRECT?', options: ['Though he is rich, but he is humble.', 'Despite of his age, he runs fast.', 'Although he is rich, he is humble.', 'In spite his age, he runs fast.'], correct_option_index: 2, explanation: '"Although" without "but" is the grammatically correct contrast structure.' },
      { order_index: 11, difficulty: 'medium', prompt: 'Identify: "He came early so that he could get a front seat."', options: ['Simple', 'Compound', 'Complex', 'Exclamatory'], correct_option_index: 2, explanation: '"So that" introduces a subordinate clause of purpose → Complex.' },
      { order_index: 12, difficulty: 'hard', prompt: 'Choose the Compound form of "As soon as the whistle blew, the race started."', options: ['On blowing the whistle, the race started.', 'The whistle blew and at once the race started.', 'When the whistle blew, the race started.', 'Being blown, the race started.'], correct_option_index: 1, explanation: '"And at once" joins two independent clauses into a Compound sentence.' },
      { order_index: 13, difficulty: 'easy', prompt: 'Convert "Walk fast or you will be late" to Complex:', options: ['Unless you walk fast, you will be late.', 'Walking fast, you will be late.', 'In spite of walking fast, you will be late.', 'You walked fast and were not late.'], correct_option_index: 0, explanation: '"Or" (warning) converts cleanly to "Unless" (Complex).' },
      { order_index: 14, difficulty: 'hard', prompt: 'Identify: "Having finished his lunch, Arun resumed his study."', options: ['Simple', 'Compound', 'Complex', 'Passive'], correct_option_index: 0, explanation: '"Having finished" is a perfect participle phrase; the only finite verb is "resumed".' },
      { order_index: 15, difficulty: 'medium', prompt: 'Choose the Compound form of "Besides being a singer, she is a painter."', options: ['Though she is a singer, she is a painter.', 'She is not only a singer but also a painter.', 'As she is a singer, she is a painter.', 'In spite of singing, she paints.'], correct_option_index: 1, explanation: '"Besides + V-ing" (Simple) converts to "not only...but also" (Compound).' },
    ],
  },

  'reported-speech': {
    learning: {
      introduction:
        'Reported Speech (Direct to Indirect Speech) tests your command over pronouns, verb tenses, time words, and sentence types (statements, questions, commands, exclamations).',
      definition:
        'Direct Speech quotes the speaker’s exact words inside quotation marks ("..."). Indirect (Reported) Speech conveys the message without quotation marks, adjusting pronouns, tenses, and time expressions.',
      rules: [
        {
          title: 'Reporting Verbs & Connectors',
          explanation:
            'Statement: said/told + "that". Yes/No Question: asked + "if / whether". Wh-Question: asked + same Wh-word (no "that"). Command/Request: ordered/requested/advised + "to / not to" + V1. Exclamation: exclaimed with joy/sorrow + "that".',
        },
        {
          title: 'Backshift Tenses (when reporting verb is in past tense)',
          explanation:
            'Simple Present → Simple Past; Present Continuous → Past Continuous; Present Perfect → Past Perfect; Simple Past → Past Perfect; will → would; can → could; may → might.',
        },
        {
          title: 'Exception: Universal Truths Do NOT Shift',
          explanation:
            'If the quoted speech states a universal truth or scientific fact, keep the verb in Simple Present: The teacher said that the earth moves around the sun.',
        },
        {
          title: 'Change Time & Place Words',
          explanation:
            'now → then, today → that day, yesterday → the previous day, tomorrow → the next day, this → that, these → those, here → there, ago → before.',
        },
        {
          title: 'Question Word Order Rule',
          explanation:
            'In Indirect questions, switch from question order to statement order (Subject BEFORE Verb) and replace "?" with a full stop "."!',
        },
      ],
      examples: [
        { prompt: 'He said, "I am tired."', answer: 'He said that he was tired.' },
        { prompt: 'She said to me, "Do you like tea?"', answer: 'She asked me if I liked tea.' },
        { prompt: 'Ravi asked, "Where do you live?"', answer: 'Ravi asked where I lived.' },
        { prompt: 'Mother said, "Don’t touch the iron."', answer: 'Mother warned me not to touch the iron.' },
        { prompt: 'Teacher said, "Honesty is the best policy."', answer: 'The teacher said that honesty is the best policy. (No backshift!)' },
        { prompt: 'Anu said, "Hurrah! We won the match!"', answer: 'Anu exclaimed with joy that they had won the match.' },
      ],
      common_mistakes: [
        {
          wrong: 'Using "told" without a listener ("He told that he was busy").',
          right: '"Told" requires an object ("He told me that..."). Without an object, use "said".',
        },
        {
          wrong: 'Keeping question order in Indirect Speech ("He asked where did I go?").',
          right: 'Use statement order and a full stop: "He asked where I had gone."',
        },
        {
          wrong: 'Putting "that" before a Wh-word ("She asked that what I wanted").',
          right: 'Do NOT use "that" with questions: "She asked what I wanted."',
        },
      ],
      remember_points: [
        'said to → told (for statements); said to → asked (for questions).',
        'Universal truths keep Simple Present even after "said".',
        'Yesterday → the previous day; tomorrow → the next day / the following day.',
        'Always remove quotation marks and end Indirect questions with a period (.).',
      ],
      source_attribution:
        'Supplementary practice material aligned with the Tamil Nadu 10th Standard SSLC English grammar syllabus for Direct and Indirect (Reported) Speech.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Change into Indirect Speech: Ram said, "I play cricket every day."',
        options: ['Ram said that he played cricket every day.', 'Ram said that I played cricket every day.', 'Ram told that he plays cricket every day.', 'Ram said he is playing cricket every day.'],
        correct_answer: 'Ram said that he played cricket every day.',
        explanation: 'Pronoun "I" becomes "he" and Simple Present "play" shifts to Simple Past "played".',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Change into Indirect Speech: She asked me, "Are you ready?"',
        options: ['She asked me that I was ready.', 'She asked me if I was ready.', 'She asked me if was I ready?', 'She asked me whether am I ready.'],
        correct_answer: 'She asked me if I was ready.',
        explanation: 'Yes/No questions use "if/whether" + statement order (Subject before Verb).',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the time word: "I will visit you tomorrow." → He said he would visit me _______.',
        options: ['the next day', 'yesterday', 'that day', 'the previous day'],
        correct_answer: 'the next day',
        explanation: 'In Indirect Speech, "tomorrow" changes to "the next day" or "the following day".',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each Direct Speech word with its Indirect Speech change:',
        match_pairs: [
          { left: 'now', right: 'then' },
          { left: 'yesterday', right: 'the previous day' },
          { left: 'can', right: 'could' },
          { left: 'this', right: 'that' },
        ],
        correct_answer: 'now → then, yesterday → the previous day, can → could, this → that',
        explanation: 'All four follow standard backshift rules when the reporting verb is past tense.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the Indirect question: "He asked me that where was I going?"',
        options: ['He asked me where I was going.', 'He asked me where was I going.', 'He asked me that where I was going.', 'He asked me if where I was going.'],
        correct_answer: 'He asked me where I was going.',
        explanation: 'Remove "that", put Subject ("I") before Verb ("was going"), and end with a full stop.',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Change into Indirect Speech: The teacher said, "The sun rises in the east."',
        options: ['The teacher said that the sun rose in the east.', 'The teacher said that the sun rises in the east.', 'The teacher asked if the sun rises in the east.', 'The teacher told that the sun rose in the east.'],
        correct_answer: 'The teacher said that the sun rises in the east.',
        explanation: 'Universal truths do NOT change tense in Indirect Speech.',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Complete the command: The doctor said to him, "Don’t smoke." → The doctor advised him _______ smoke.',
        options: ['not to', 'to not', 'that not', 'do not'],
        correct_answer: 'not to',
        explanation: 'Negative imperatives become "not to + base verb".',
      },
      {
        order_index: 8,
        question_type: 'correction',
        prompt: 'Fix the reporting verb error: "Priya told that she had finished her work."',
        options: ['Priya said that she had finished her work.', 'Priya told that she finished her work.', 'Priya asked that she had finished her work.', 'Priya said to that she finished her work.'],
        correct_answer: 'Priya said that she had finished her work.',
        explanation: 'Use "said" when there is no listener/object after the verb.',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'Change into Indirect Speech: He said, "I have bought a bike."',
        options: ['He said that he has bought a bike.', 'He said that he had bought a bike.', 'He said that he bought a bike.', 'He said that he will buy a bike.'],
        correct_answer: 'He said that he had bought a bike.',
        explanation: 'Present Perfect ("have bought") shifts back to Past Perfect ("had bought").',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Change into Indirect Speech: Meena said, "What a beautiful painting!"',
        options: ['Meena asked what a beautiful painting it was.', 'Meena exclaimed that it was a very beautiful painting.', 'Meena told that it is a beautiful painting.', 'Meena said what beautiful painting.'],
        correct_answer: 'Meena exclaimed that it was a very beautiful painting.',
        explanation: 'Exclamations use "exclaimed (with joy/wonder) that..." and become normal statements.',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Convert: Sita said, "I am reading a novel."', options: ['Sita said that she is reading a novel.', 'Sita said that she was reading a novel.', 'Sita told that she was reading a novel.', 'Sita said she read a novel.'], correct_option_index: 1, explanation: '"Am reading" (Present Continuous) shifts to "was reading" (Past Continuous).' },
      { order_index: 2, difficulty: 'easy', prompt: 'In Indirect Speech, "today" changes to:', options: ['yesterday', 'that day', 'the next day', 'then'], correct_option_index: 1, explanation: '"Today" becomes "that day".' },
      { order_index: 3, difficulty: 'medium', prompt: 'Convert: "Will you help me?" he asked.', options: ['He asked if I will help him.', 'He asked if I would help him.', 'He asked that I would help him.', 'He asked would I help him.'], correct_option_index: 1, explanation: 'Yes/No question uses "if", "will" shifts to "would", and word order becomes statement form.' },
      { order_index: 4, difficulty: 'medium', prompt: 'Convert: "Please open the window," she said to Ravi.', options: ['She ordered Ravi open the window.', 'She requested Ravi to open the window.', 'She asked Ravi that open the window.', 'She said Ravi to open the window.'], correct_option_index: 1, explanation: '"Please" indicates a polite request → "requested + object + to + V1".' },
      { order_index: 5, difficulty: 'medium', prompt: 'Convert: "Where is my pen?" asked Kiran.', options: ['Kiran asked where was his pen.', 'Kiran asked where his pen was.', 'Kiran asked that where his pen was.', 'Kiran asked where is his pen?'], correct_option_index: 1, explanation: 'Use statement order: Subject ("his pen") before Verb ("was").' },
      { order_index: 6, difficulty: 'easy', prompt: 'In Indirect Speech, "yesterday" changes to:', options: ['that day', 'the previous day', 'the next day', 'before day'], correct_option_index: 1, explanation: '"Yesterday" becomes "the previous day" (or "the day before").' },
      { order_index: 7, difficulty: 'medium', prompt: 'Convert: "I may attend the meeting," said Arun.', options: ['Arun said that he may attend the meeting.', 'Arun said that he might attend the meeting.', 'Arun said that he would attend the meeting.', 'Arun told that he might attend the meeting.'], correct_option_index: 1, explanation: 'The modal "may" shifts to "might".' },
      { order_index: 8, difficulty: 'hard', prompt: 'Convert: "I met him two days ago," she said.', options: ['She said that she had met him two days before.', 'She said that she met him two days ago.', 'She said that she has met him two days before.', 'She said that she meets him two days before.'], correct_option_index: 0, explanation: 'Simple Past shifts to Past Perfect ("had met"), and "ago" becomes "before".' },
      { order_index: 9, difficulty: 'easy', prompt: 'Convert: He says, "I love coffee." (Reporting verb in Present!)', options: ['He says that he loved coffee.', 'He says that he loves coffee.', 'He said that he loved coffee.', 'He tells that he loves coffee.'], correct_option_index: 1, explanation: 'When the reporting verb is in the Present ("says"), do NOT backshift the verb tense.' },
      { order_index: 10, difficulty: 'medium', prompt: 'Convert: "Alas! We lost the game," the players cried.', options: ['The players exclaimed with sorrow that they had lost the game.', 'The players exclaimed with joy that they had lost the game.', 'The players asked that they lost the game.', 'The players warned that they lost the game.'], correct_option_index: 0, explanation: '"Alas!" expresses grief/sorrow; Simple Past "lost" shifts to Past Perfect "had lost".' },
      { order_index: 11, difficulty: 'easy', prompt: 'In Indirect Speech, "here" changes to:', options: ['near', 'there', 'that', 'then'], correct_option_index: 1, explanation: '"Here" shifts to "there".' },
      { order_index: 12, difficulty: 'medium', prompt: 'Convert: The captain said to the team, "Practise hard."', options: ['The captain advised the team to practise hard.', 'The captain advised the team that practise hard.', 'The captain asked the team if practise hard.', 'The captain told the team practise hard.'], correct_option_index: 0, explanation: 'Commands/advice use "advised/ordered + object + to + V1".' },
      { order_index: 13, difficulty: 'hard', prompt: 'Convert: "Did you see my sister?" she asked him.', options: ['She asked him if he saw her sister.', 'She asked him if he had seen her sister.', 'She asked him did he see her sister.', 'She asked him whether he sees her sister.'], correct_option_index: 1, explanation: 'Simple Past question ("Did you see") shifts to Past Perfect ("had seen").' },
      { order_index: 14, difficulty: 'medium', prompt: 'Convert: "I cannot solve this puzzle," said Anitha.', options: ['Anitha said that she cannot solve that puzzle.', 'Anitha said that she could not solve that puzzle.', 'Anitha said that she could not solve this puzzle.', 'Anitha told that she could not solve that puzzle.'], correct_option_index: 1, explanation: '"Cannot" → "could not", and "this" → "that".' },
      { order_index: 15, difficulty: 'medium', prompt: 'Convert: Teacher said, "Water boils at 100°C."', options: ['The teacher said that water boiled at 100°C.', 'The teacher said that water boils at 100°C.', 'The teacher asked that water boils at 100°C.', 'The teacher warned that water boils at 100°C.'], correct_option_index: 1, explanation: 'Scientific facts stay in Simple Present ("boils").' },
    ],
  },

  'active-passive-voice': {
    learning: {
      introduction:
        'Active and Passive Voice questions appear regularly in the TN 10th Standard SSLC English exam. The key rule is simple: swap Subject and Object, add the right form of "be" + V3 (past participle), and keep the exact same tense!',
      definition:
        'In Active Voice, the subject performs the action ("Priya wrote a poem"). In Passive Voice, the subject receives the action ("A poem was written by Priya").',
      rules: [
        {
          title: '5-Step Swap Formula',
          explanation:
            '1) Move Object → Subject. 2) Match tense with the right "be" verb. 3) Change main verb to V3 (Past Participle). 4) Add "by" + Subject (turned into object pronoun: I→me, he→him, she→her, they→them, we→us). 5) Keep tense identical!',
        },
        {
          title: 'Tense Conversion Table',
          explanation:
            'Simple Present: am/is/are + V3. Present Continuous: am/is/are + being + V3. Present Perfect: has/have + been + V3. Simple Past: was/were + V3. Past Continuous: was/were + being + V3. Past Perfect: had + been + V3.',
        },
        {
          title: 'Modals & Simple Future',
          explanation:
            'will/shall/can/may/must/should + V1 → modal + BE + V3 (e.g., "She will help you" → "You will be helped by her").',
        },
        {
          title: 'Imperative Sentences (Commands)',
          explanation:
            'Use "Let + object + be + V3": "Open the door" → "Let the door be opened." For polite requests ("Please..."), use "You are requested to + V1".',
        },
        {
          title: 'Only Transitive Verbs Can Be Passive',
          explanation:
            'Sentences with an object can become passive. Verbs without an object (intransitive like "Birds fly", "He sleeps") have NO passive form.',
        },
      ],
      examples: [
        { prompt: 'Active: She sings a song.', answer: 'Passive: A song is sung by her.' },
        { prompt: 'Active: They are painting the wall.', answer: 'Passive: The wall is being painted by them.' },
        { prompt: 'Active: Ravi has finished the work.', answer: 'Passive: The work has been finished by Ravi.' },
        { prompt: 'Active: The cat chased the mouse.', answer: 'Passive: The mouse was chased by the cat.' },
        { prompt: 'Active: We must obey the rules.', answer: 'Passive: The rules must be obeyed by us.' },
        { prompt: 'Active: Close the gate.', answer: 'Passive: Let the gate be closed.' },
      ],
      common_mistakes: [
        {
          wrong: 'Using V2 instead of V3 ("The cake was ate by him").',
          right: 'Passive ALWAYS uses V3: "The cake was eaten by him."',
        },
        {
          wrong: 'Forgetting "being" in Continuous tenses ("The wall is painted by them" for "are painting").',
          right: 'Keep continuous aspect with "being": "The wall is being painted by them."',
        },
        {
          wrong: 'Changing the tense ("She writes a letter" → "A letter was written by her").',
          right: 'Keep the tense unchanged: "A letter is written by her."',
        },
      ],
      remember_points: [
        'Simple = be + V3 | Continuous = be + being + V3 | Perfect = have/has/had + been + V3.',
        'Pronoun changes: I→me, we→us, he→him, she→her, they→them.',
        'With "Who" questions: "Who wrote this?" → "By whom was this written?"',
        'Commands start with "Let ... be + V3".',
      ],
      source_attribution:
        'Supplementary practice material aligned with the Tamil Nadu 10th Standard SSLC English grammar syllabus for Active and Passive Voice.',
      is_textbook_based: false,
    },
    practice: [
      {
        order_index: 1,
        question_type: 'mcq',
        prompt: 'Change into Passive Voice: "The chef cooks delicious food."',
        options: ['Delicious food was cooked by the chef.', 'Delicious food is cooked by the chef.', 'Delicious food is being cooked by the chef.', 'Delicious food cooked the chef.'],
        correct_answer: 'Delicious food is cooked by the chef.',
        explanation: 'Simple Present ("cooks") → is + V3 ("is cooked").',
      },
      {
        order_index: 2,
        question_type: 'mcq',
        prompt: 'Change into Passive Voice: "They are building a bridge."',
        options: ['A bridge is built by them.', 'A bridge is being built by them.', 'A bridge was being built by them.', 'A bridge has been built by them.'],
        correct_answer: 'A bridge is being built by them.',
        explanation: 'Present Continuous keeps the continuous aspect using "being" + V3.',
      },
      {
        order_index: 3,
        question_type: 'fill_blank',
        prompt: 'Fill in the missing words: "She has written a poem." → A poem _______ written by her.',
        options: ['has been', 'is being', 'was', 'have been'],
        correct_answer: 'has been',
        explanation: 'Present Perfect singular takes "has been" + V3.',
      },
      {
        order_index: 4,
        question_type: 'match',
        prompt: 'Match each Active tense with its Passive helper formula:',
        match_pairs: [
          { left: 'Simple Past (V2)', right: 'was / were + V3' },
          { left: 'Present Continuous', right: 'am / is / are + being + V3' },
          { left: 'Modal + V1', right: 'modal + be + V3' },
          { left: 'Past Perfect', right: 'had + been + V3' },
        ],
        correct_answer: 'Simple Past (V2) → was / were + V3, Present Continuous → am / is / are + being + V3, Modal + V1 → modal + be + V3, Past Perfect → had + been + V3',
        explanation: 'Using the right "be" helper preserves tense accurately.',
      },
      {
        order_index: 5,
        question_type: 'correction',
        prompt: 'Fix the verb form in this passive sentence: "The glass was broke by the ball."',
        options: ['broken', 'breaking', 'break', 'breaks'],
        correct_answer: 'broken',
        explanation: 'Passive voice always requires the past participle V3: "broken".',
      },
      {
        order_index: 6,
        question_type: 'mcq',
        prompt: 'Change into Passive Voice: "Open the book."',
        options: ['The book opened.', 'Let the book be opened.', 'Let the book opened.', 'You opened the book.'],
        correct_answer: 'Let the book be opened.',
        explanation: 'Imperative commands convert to Passive using "Let + object + be + V3".',
      },
      {
        order_index: 7,
        question_type: 'fill_blank',
        prompt: 'Complete the Passive form: "Who painted this?" → _______ was this painted?',
        options: ['By whom', 'By who', 'Whom by', 'For who'],
        correct_answer: 'By whom',
        explanation: '"Who" becomes "By whom" at the start of a passive question.',
      },
      {
        order_index: 8,
        question_type: 'correction',
        prompt: 'Fix the tense mismatch: Active "He writes stories." → Passive "Stories were written by him."',
        options: ['are written', 'is written', 'were being written', 'have been written'],
        correct_answer: 'are written',
        explanation: 'Keep Simple Present tense and match plural "Stories" → "are written".',
      },
      {
        order_index: 9,
        question_type: 'mcq',
        prompt: 'Change into Active Voice: "The match was won by our team."',
        options: ['Our team wins the match.', 'Our team won the match.', 'Our team has won the match.', 'Our team will win the match.'],
        correct_answer: 'Our team won the match.',
        explanation: '"Was won" (Simple Past passive) converts back to Simple Past active "won".',
      },
      {
        order_index: 10,
        question_type: 'mcq',
        prompt: 'Change into Passive Voice: "Please help the poor."',
        options: ['Let the poor helped.', 'You are requested to help the poor.', 'The poor is helped by you.', 'You requested help the poor.'],
        correct_answer: 'You are requested to help the poor.',
        explanation: 'Polite requests with "Please" use "You are requested to + V1".',
      },
    ],
    quiz: [
      { order_index: 1, difficulty: 'easy', prompt: 'Passive of "Ravi kicked the ball":', options: ['The ball is kicked by Ravi.', 'The ball was kicked by Ravi.', 'The ball kicked by Ravi.', 'The ball was being kicked by Ravi.'], correct_option_index: 1, explanation: 'Simple Past ("kicked") → "was kicked".' },
      { order_index: 2, difficulty: 'easy', prompt: 'Passive of "She will sing a song":', options: ['A song will sung by her.', 'A song will be sung by her.', 'A song is sung by her.', 'A song was sung by her.'], correct_option_index: 1, explanation: 'Modal/future "will + V1" → "will be + V3".' },
      { order_index: 3, difficulty: 'medium', prompt: 'Passive of "The boys were playing chess":', options: ['Chess was played by the boys.', 'Chess was being played by the boys.', 'Chess is being played by the boys.', 'Chess had been played by the boys.'], correct_option_index: 1, explanation: 'Past Continuous → "was/were + being + V3".' },
      { order_index: 4, difficulty: 'medium', prompt: 'Passive of "He had locked the door":', options: ['The door was locked by him.', 'The door had been locked by him.', 'The door has been locked by him.', 'The door is locked by him.'], correct_option_index: 1, explanation: 'Past Perfect → "had been + V3".' },
      { order_index: 5, difficulty: 'easy', prompt: 'Passive of "We respect our teachers":', options: ['Our teachers are respected by us.', 'Our teachers were respected by us.', 'Our teachers is respected by us.', 'Our teachers have been respected by us.'], correct_option_index: 0, explanation: 'Plural "teachers" in Simple Present takes "are respected".' },
      { order_index: 6, difficulty: 'medium', prompt: 'Passive of "Switch off the fan":', options: ['Let the fan be switched off.', 'The fan switched off.', 'Let the fan switched off.', 'The fan is being switched off.'], correct_option_index: 0, explanation: 'Command → "Let + object + be + V3".' },
      { order_index: 7, difficulty: 'medium', prompt: 'Passive of "Who broke the vase?":', options: ['Who was broken the vase?', 'By whom was the vase broken?', 'By who was the vase broke?', 'Whom broke the vase?'], correct_option_index: 1, explanation: '"Who" shifts to "By whom" + past passive "was ... broken".' },
      { order_index: 8, difficulty: 'easy', prompt: 'Active of "A letter is being written by Meera":', options: ['Meera writes a letter.', 'Meera is writing a letter.', 'Meera wrote a letter.', 'Meera has written a letter.'], correct_option_index: 1, explanation: '"Is being written" converts back to Present Continuous "is writing".' },
      { order_index: 9, difficulty: 'medium', prompt: 'Passive of "You must complete the task":', options: ['The task must completed by you.', 'The task must be completed by you.', 'The task is completed by you.', 'The task must have completed by you.'], correct_option_index: 1, explanation: 'Modal "must" takes "be + V3" → "must be completed".' },
      { order_index: 10, difficulty: 'easy', prompt: 'Which pronoun replaces "They" after "by" in Passive Voice?', options: ['they', 'their', 'them', 'theirs'], correct_option_index: 2, explanation: 'Object pronoun form of "they" is "them".' },
      { order_index: 11, difficulty: 'hard', prompt: 'Which sentence CANNOT be changed into Passive Voice?', options: ['She ate an apple.', 'He reads a book.', 'The baby slept peacefully.', 'We cleaned the room.'], correct_option_index: 2, explanation: '"Slept" is an intransitive verb with no object, so it cannot be passive.' },
      { order_index: 12, difficulty: 'medium', prompt: 'Passive of "Did she invite you?":', options: ['Were you invited by her?', 'Are you invited by her?', 'Was you invited by her?', 'Had you invited by her?'], correct_option_index: 0, explanation: 'Simple Past question with "you" uses "Were you + V3".' },
      { order_index: 13, difficulty: 'hard', prompt: 'Passive of "The manager has given them a bonus":', options: ['They have been given a bonus by the manager.', 'They has been given a bonus by the manager.', 'They were given a bonus by the manager.', 'A bonus was given to them.'], correct_option_index: 0, explanation: 'Present Perfect with plural subject "They" takes "have been given".' },
      { order_index: 14, difficulty: 'easy', prompt: 'Passive of "Please keep silence":', options: ['Let silence kept.', 'You are requested to keep silence.', 'Silence kept by you.', 'You ordered to keep silence.'], correct_option_index: 1, explanation: 'Polite request with "Please" → "You are requested to + V1".' },
      { order_index: 15, difficulty: 'medium', prompt: 'Active of "The stolen jewels were recovered by the police":', options: ['The police recover the stolen jewels.', 'The police recovered the stolen jewels.', 'The police have recovered the stolen jewels.', 'The police are recovering the stolen jewels.'], correct_option_index: 1, explanation: '"Were recovered" is Simple Past passive → Simple Past active "recovered".' },
    ],
  },
};
