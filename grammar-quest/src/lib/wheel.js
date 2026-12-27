import { TOPICS, SEGMENT_ANGLE } from '../data/topics.js';

/**
 * Computes which topic index sits directly beneath the TOP (12 o'clock) pointer
 * after the wheel has rotated clockwise by `rotationDeg` degrees.
 *
 * Wheel drawing convention:
 * - Segment i occupies angles [i * SEGMENT_ANGLE, (i + 1) * SEGMENT_ANGLE]
 *   measured clockwise starting from 12 o'clock (0°).
 * - Rotating the wheel clockwise by R degrees places original angle
 *   `pointerLocal = (360 - (R % 360)) % 360` directly under the 12 o'clock pointer!
 */
export function getTopicIndexFromRotation(rotationDeg, count = TOPICS.length) {
  const segAngle = 360 / count;
  const normalized = ((rotationDeg % 360) + 360) % 360;
  const pointerLocal = (360 - normalized) % 360;
  return Math.floor(pointerLocal / segAngle) % count;
}

/**
 * Generates a realistic target clockwise rotation so the wheel spins 5–7 full turns
 * and lands cleanly INSIDE segment `targetIndex` (avoiding ambiguous boundary edges!).
 */
export function computeSpinTargetRotation(currentRotation, targetIndex, count = TOPICS.length, rng = Math.random) {
  const segAngle = 360 / count;
  const fullSpins = 5 + Math.floor(rng() * 3); // 5, 6, or 7 full rotations
  // Stay inside 20%..80% of the segment so the pointer clearly points at the winning slice
  const offsetInsideSegment = (0.2 + rng() * 0.6) * segAngle;
  const desiredLocalAngle = targetIndex * segAngle + offsetInsideSegment;
  const desiredNormalizedMod = (360 - desiredLocalAngle + 360) % 360;

  const currentMod = ((currentRotation % 360) + 360) % 360;
  const deltaToTarget = (desiredNormalizedMod - currentMod + 360) % 360;

  return currentRotation + fullSpins * 360 + deltaToTarget;
}

export function getSegmentCenterAngle(index) {
  return index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
}
