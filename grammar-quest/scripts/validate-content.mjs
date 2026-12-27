import assert from 'node:assert/strict';
import { TOPICS } from '../src/data/topics.js';
import { TOPIC_CONTENT } from '../src/data/content/index.js';

assert.equal(TOPICS.length, 11, `Expected exactly 11 topics, got ${TOPICS.length}`);

const expectedNames = [
  'Synonym',
  'Antonym',
  'Singular – Plural',
  'Abbreviation',
  'Prefix – Suffix',
  'Tense',
  'Compound Words',
  'Phrasal Verbs',
  'Simple, Compound and Complex Sentences',
  'Reported Speech',
  'Active and Passive Voice',
];

let totalPractice = 0;
let totalQuiz = 0;

for (const topic of TOPICS) {
  assert.ok(expectedNames.includes(topic.name), `Unexpected topic name: ${topic.name}`);
  const bundle = TOPIC_CONTENT[topic.slug];
  assert.ok(bundle, `Missing content bundle for slug: ${topic.slug}`);

  // Validate Learning Material
  const { learning, practice, quiz } = bundle;
  assert.ok(learning.introduction?.length > 20, `${topic.slug}: missing introduction`);
  assert.ok(learning.definition?.length > 20, `${topic.slug}: missing definition`);
  assert.ok(Array.isArray(learning.rules) && learning.rules.length >= 3, `${topic.slug}: need >= 3 rules`);
  assert.ok(Array.isArray(learning.examples) && learning.examples.length >= 5, `${topic.slug}: need >= 5 examples`);
  assert.ok(Array.isArray(learning.common_mistakes) && learning.common_mistakes.length >= 3, `${topic.slug}: need >= 3 common mistakes`);
  assert.ok(Array.isArray(learning.remember_points) && learning.remember_points.length >= 3, `${topic.slug}: need >= 3 remember points`);
  assert.ok(learning.source_attribution?.length > 10, `${topic.slug}: missing source_attribution`);

  // Validate Practice (exactly 10)
  assert.equal(practice.length, 10, `${topic.slug}: expected 10 practice questions, got ${practice.length}`);
  const pPrompts = new Set();
  const typesSeen = new Set();
  for (const q of practice) {
    assert.ok(['mcq', 'fill_blank', 'match', 'correction'].includes(q.question_type), `${topic.slug}: invalid practice type ${q.question_type}`);
    typesSeen.add(q.question_type);
    const key = q.prompt.trim().toLowerCase();
    assert.ok(!pPrompts.has(key), `${topic.slug}: duplicate practice prompt: ${q.prompt}`);
    pPrompts.add(key);
    assert.ok(q.correct_answer?.length > 0, `${topic.slug}: missing practice correct_answer`);
    assert.ok(q.explanation?.length > 5, `${topic.slug}: missing practice explanation`);
    if (q.question_type === 'match') {
      assert.ok(Array.isArray(q.match_pairs) && q.match_pairs.length >= 3, `${topic.slug}: match question needs >= 3 pairs`);
    } else {
      assert.ok(Array.isArray(q.options) && q.options.length === 4, `${topic.slug}: practice question needs 4 options`);
      assert.ok(q.options.includes(q.correct_answer), `${topic.slug}: correct_answer "${q.correct_answer}" not found in options ${JSON.stringify(q.options)}`);
    }
    totalPractice++;
  }
  assert.equal(typesSeen.size, 4, `${topic.slug}: expected all 4 practice question types (mcq, fill_blank, match, correction), got ${[...typesSeen].join(', ')}`);

  // Validate Final Quiz (exactly 15, distinct from practice)
  assert.equal(quiz.length, 15, `${topic.slug}: expected 15 quiz questions, got ${quiz.length}`);
  const qPrompts = new Set();
  for (const q of quiz) {
    const key = q.prompt.trim().toLowerCase();
    assert.ok(!qPrompts.has(key), `${topic.slug}: duplicate quiz prompt: ${q.prompt}`);
    assert.ok(!pPrompts.has(key), `${topic.slug}: quiz prompt duplicates practice prompt: ${q.prompt}`);
    qPrompts.add(key);
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `${topic.slug}: quiz question needs 4 options`);
    const uniqueOpts = new Set(q.options.map((o) => o.trim().toLowerCase()));
    assert.equal(uniqueOpts.size, 4, `${topic.slug}: duplicate option in quiz question "${q.prompt}"`);
    assert.ok(Number.isInteger(q.correct_option_index) && q.correct_option_index >= 0 && q.correct_option_index <= 3, `${topic.slug}: invalid correct_option_index`);
    assert.ok(q.explanation?.length > 5, `${topic.slug}: missing quiz explanation`);
    totalQuiz++;
  }

  console.log(`✅ ${topic.wheelOrder.toString().padStart(2, ' ')}. ${topic.name} — 1 learn, ${practice.length} practice, ${quiz.length} quiz`);
}

console.log(`\n🎉 Content validation PASSED! 11 topics, ${totalPractice} practice questions, ${totalQuiz} quiz questions (${totalPractice + totalQuiz} total).`);
