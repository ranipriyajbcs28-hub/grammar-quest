import assert from 'node:assert/strict';
import { TOPICS } from '../src/data/topics.js';
import { getTopicIndexFromRotation, computeSpinTargetRotation } from '../src/lib/wheel.js';
import { detectLeaderboardEvents } from '../api/_lib/email.js';
import { formatDuration, getPerformanceMessage } from '../src/lib/format.js';

// 1. Test spinning wheel math for all 11 topics across 20 iterations each
let current = 0;
for (let target = 0; target < TOPICS.length; target++) {
  for (let i = 0; i < 20; i++) {
    const nextAngle = computeSpinTargetRotation(current, target, TOPICS.length);
    assert.ok(nextAngle > current + 5 * 360 - 1, 'Wheel should spin at least ~5 full rotations');
    const landed = getTopicIndexFromRotation(nextAngle, TOPICS.length);
    assert.equal(landed, target, `Expected wheel to land on ${target} (${TOPICS[target].name}), got ${landed} at angle ${nextAngle}`);
    current = nextAngle;
  }
}
console.log('✅ Spinning wheel geometry verified: 220/220 exact segment landings across all 11 topics.');

// 2. Test leaderboard notification event logic
const baseResult = {
  attempt_id: 'att-1',
  student_id: 'stu-1',
  student_name: 'Karthik',
  student_email: 'karthik@example.com',
  topic_id: 1,
  topic_name: 'Synonym',
  score_points: 140,
  overall_points: 420,
  is_new_best: true,
  previous_topic_rank: 5,
  new_topic_rank: 1,
  previous_overall_rank: 4,
  new_overall_rank: 2,
};

const ev1 = detectLeaderboardEvents(baseResult);
assert.equal(ev1.length, 1, 'Should send one consolidated email with both updated Topic & Overall leaderboards');
assert.equal(ev1[0].event_type, 'topic_rank_1', 'Should prioritize topic_rank_1 headline');

const evOverall = detectLeaderboardEvents({
  ...baseResult,
  previous_topic_rank: 5,
  new_topic_rank: 5,
  previous_overall_rank: 4,
  new_overall_rank: 2,
});
assert.equal(evOverall.length, 1);
assert.equal(evOverall[0].event_type, 'overall_top_3', 'Should trigger overall_top_3 headline');

// Non-best attempt should trigger ZERO emails
const ev2 = detectLeaderboardEvents({ ...baseResult, is_new_best: false });
assert.equal(ev2.length, 0, 'Non-best attempt must NOT send email notifications');

// Remaining at rank 10 after a new personal best MUST still email the updated leaderboard
const ev3 = detectLeaderboardEvents({
  ...baseResult,
  previous_topic_rank: 10,
  new_topic_rank: 10,
  previous_overall_rank: 9,
  new_overall_rank: 9,
});
assert.equal(ev3.length, 1, 'Every leaderboard update must send an email notification');
assert.equal(ev3[0].event_type, 'leaderboard_updated');

// Climbing from #8 to #5 (jump of 3) triggers topic_rank_climb
const ev4 = detectLeaderboardEvents({
  ...baseResult,
  previous_topic_rank: 8,
  new_topic_rank: 5,
  previous_overall_rank: 12,
  new_overall_rank: 11,
});
assert.equal(ev4.length, 1);
assert.equal(ev4[0].event_type, 'topic_rank_climb');

console.log('✅ Leaderboard notification event detection verified (sends on every update, skips non-best attempts).');

// 3. Test format helpers
assert.equal(formatDuration(45), '45s');
assert.equal(formatDuration(125), '2m 05s');
assert.ok(getPerformanceMessage(95).title.includes('Grandmaster'));
console.log('✅ Formatting & performance message helpers verified.');
console.log('\n🎉 All logic unit tests PASSED!');
