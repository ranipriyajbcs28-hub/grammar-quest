import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Play, RotateCw, ArrowRight, CheckCircle2 } from 'lucide-react';
import { TOPICS, SEGMENT_ANGLE } from '../data/topics';
import { computeSpinTargetRotation, getTopicIndexFromRotation } from '../lib/wheel';
import { useSound } from '../context/SoundContext';
import TopicIcon from './TopicIcon';

const WHEEL_SIZE = 500;
const CENTER = WHEEL_SIZE / 2;
const RADIUS = 222;
const LABEL_RADIUS = 148;

function polarToCartesian(cx, cy, r, angleFromTopDeg) {
  const rad = ((angleFromTopDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcSlice(startDeg, endDeg) {
  const start = polarToCartesian(CENTER, CENTER, RADIUS, startDeg);
  const end = polarToCartesian(CENTER, CENTER, RADIUS, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export default function SpinningWheel({ onTopicSelected, completedTopicIds = new Set(), onOpenTopic }) {
  const { sound } = useSound();
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [pointerBounce, setPointerBounce] = useState(false);
  const tickTimerRef = useRef(null);
  const lastSegRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (tickTimerRef.current) clearTimeout(tickTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSpin = () => {
    if (isSpinning) return; // Strictly prevent accidental multiple spins!

    sound.playSpinStart();
    setSelectedTopic(null);
    setIsSpinning(true);

    // Choose a random topic index (0..10) uniformly across all 11 equal sections
    const targetIndex = Math.floor(Math.random() * TOPICS.length);
    const startRotation = rotation;
    const targetRotation = computeSpinTargetRotation(startRotation, targetIndex, TOPICS.length);
    const durationMs = 4600;
    const startTime = performance.now();

    lastSegRef.current = getTopicIndexFromRotation(startRotation, TOPICS.length);

    // Smooth cubic ease-out animation driven by requestAnimationFrame
    // so sound ticks & pointer flap match the EXACT real-time wheel segment crossing!
    const animate = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Quintic ease-out for realistic heavy spinning wheel slowdown
      const eased = 1 - Math.pow(1 - t, 4.2);
      const currentDeg = startRotation + (targetRotation - startRotation) * eased;

      setRotation(currentDeg);

      const segNow = getTopicIndexFromRotation(currentDeg, TOPICS.length);
      if (segNow !== lastSegRef.current) {
        lastSegRef.current = segNow;
        sound.playTick();
        setPointerBounce(true);
        if (tickTimerRef.current) clearTimeout(tickTimerRef.current);
        tickTimerRef.current = setTimeout(() => setPointerBounce(false), 75);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        // Wheel has fully stopped: derive winning topic strictly from final angle!
        const finalIndex = getTopicIndexFromRotation(targetRotation, TOPICS.length);
        const winner = TOPICS[finalIndex];
        setRotation(targetRotation);
        setIsSpinning(false);
        setSelectedTopic(winner);
        sound.playWheelLand();

        if (onTopicSelected) {
          onTopicSelected(winner, Number((targetRotation % 360).toFixed(2)));
        }
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Wheel Stage */}
      <div className="relative w-full max-w-[440px] aspect-square flex items-center justify-center select-none">
        {/* Soft glowing ring behind wheel */}
        <div
          className={`absolute inset-3 rounded-full blur-2xl transition-opacity duration-500 ${
            isSpinning ? 'opacity-80 bg-gradient-to-tr from-yellow-400/50 via-fuchsia-500/50 to-cyan-400/50' : 'opacity-45 bg-gradient-to-tr from-violet-600/50 via-pink-500/40 to-cyan-500/40'
          }`}
        />

        {/* Top Pointer (12 o'clock) */}
        <motion.div
          animate={{ rotate: pointerBounce ? -18 : 0 }}
          transition={{ duration: 0.08 }}
          className="absolute -top-2 z-30 origin-top drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
        >
          <svg width="48" height="54" viewBox="0 0 48 54" aria-hidden="true">
            <defs>
              <linearGradient id="pointerGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
            </defs>
            <path
              d="M24 52 L6 14 Q4 4 16 4 L32 4 Q44 4 42 14 Z"
              fill="url(#pointerGrad)"
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <circle cx="24" cy="16" r="5" fill="#1E1B4B" />
          </svg>
        </motion.div>

        {/* Outer metallic rim with LED bulbs */}
        <div className="relative w-full h-full rounded-full p-2.5 bg-gradient-to-br from-yellow-300 via-amber-500 to-fuchsia-600 shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
          <div className="relative w-full h-full rounded-full bg-[#120d2e] overflow-hidden border-4 border-white/20">
            {/* Rotating SVG Wheel */}
            <svg
              viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
              className="w-full h-full"
              style={{
                transform: `rotate(${rotation}deg)`,
                willChange: 'transform',
              }}
              role="img"
              aria-label="Spinning wheel with 11 English grammar topics"
            >
              {/* 11 Equal Segments */}
              {TOPICS.map((topic, idx) => {
                const startDeg = idx * SEGMENT_ANGLE;
                const endDeg = (idx + 1) * SEGMENT_ANGLE;
                const midDeg = startDeg + SEGMENT_ANGLE / 2;
                const textPos = polarToCartesian(CENTER, CENTER, LABEL_RADIUS, midDeg);
                const badgePos = polarToCartesian(CENTER, CENTER, RADIUS - 16, midDeg);
                const isDone = completedTopicIds.has(topic.id);

                return (
                  <g key={topic.id}>
                    <path
                      d={describeArcSlice(startDeg, endDeg)}
                      fill={topic.color}
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="2"
                    />
                    {/* Subtle inner glossy overlay */}
                    <path
                      d={describeArcSlice(startDeg, endDeg)}
                      fill="url(#sliceSheen)"
                      opacity="0.18"
                    />
                    {/* Segment Number / Done Dot near rim */}
                    <circle
                      cx={badgePos.x}
                      cy={badgePos.y}
                      r="8"
                      fill={isDone ? '#10B981' : 'rgba(255,255,255,0.9)'}
                      stroke="rgba(15,23,42,0.4)"
                      strokeWidth="1.5"
                    />
                    <text
                      x={badgePos.x}
                      y={badgePos.y + 3.2}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="800"
                      fill={isDone ? '#FFFFFF' : '#1E1B4B'}
                    >
                      {isDone ? '✓' : idx + 1}
                    </text>

                    {/* Topic Label rotated radially outward for crisp readability */}
                    <g transform={`translate(${textPos.x}, ${textPos.y}) rotate(${midDeg - 90})`}>
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={topic.shortName.length > 13 ? '11.8' : '13.2'}
                        fontWeight="800"
                        fontFamily="Fredoka, Nunito, sans-serif"
                        style={{ paintOrder: 'stroke', stroke: 'rgba(15, 23, 42, 0.55)', strokeWidth: '3px' }}
                      >
                        {topic.shortName}
                      </text>
                    </g>
                  </g>
                );
              })}

              <defs>
                <radialGradient id="sliceSheen" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                  <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
                </radialGradient>
              </defs>

              {/* Decorative pegs on outer rim */}
              {TOPICS.map((t, idx) => {
                const pos = polarToCartesian(CENTER, CENTER, RADIUS + 4, idx * SEGMENT_ANGLE);
                return (
                  <circle
                    key={`peg-${t.id}`}
                    cx={pos.x}
                    cy={pos.y}
                    r="4.5"
                    fill="#FEF08A"
                    stroke="#78350F"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>

            {/* Center Hub SPIN Button */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning}
              aria-label="Spin the grammar wheel"
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 rounded-full font-display font-bold text-lg sm:text-xl tracking-wide flex flex-col items-center justify-center border-4 border-white shadow-[0_8px_28px_rgba(0,0,0,0.65)] transition-transform cursor-pointer z-20 ${
                isSpinning
                  ? 'bg-slate-700 text-slate-300 scale-95 cursor-not-allowed'
                  : 'bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 text-indigo-950 hover:scale-105 active:scale-95 animate-pulse-ring'
              }`}
            >
              {isSpinning ? (
                <>
                  <RotateCw className="w-6 h-6 animate-spin mb-0.5" />
                  <span className="text-[11px] uppercase tracking-wider">Spinning</span>
                </>
              ) : (
                <>
                  <Play className="w-6 h-6 fill-indigo-950 mb-0.5" />
                  <span>SPIN</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Action Button below Wheel */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning}
          className="btn-quest btn-quest-gold px-8 py-3.5 text-base sm:text-lg"
        >
          <Sparkles className="w-5 h-5" />
          {isSpinning ? 'Spinning the Wheel...' : selectedTopic ? 'Spin Again!' : 'SPIN THE WHEEL'}
        </button>
      </div>

      {/* Selected Topic Result Reveal */}
      <AnimatePresence mode="wait">
        {selectedTopic && !isSpinning && (
          <motion.div
            key={selectedTopic.id}
            initial={{ opacity: 0, scale: 0.88, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="mt-6 w-full max-w-md glass-card-strong rounded-3xl p-5 border-2 shadow-2xl text-center"
            style={{ borderColor: selectedTopic.color }}
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-yellow-300 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Wheel Selected Topic #{selectedTopic.wheelOrder}
            </div>
            <div className="flex items-center justify-center gap-3 mb-2">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0"
                style={{ backgroundColor: selectedTopic.color }}
              >
                <TopicIcon name={selectedTopic.icon} className="w-6 h-6" />
              </div>
              <h3 className="text-xl sm:text-2xl font-display font-bold text-white text-left leading-tight">
                {selectedTopic.name}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mb-4">{selectedTopic.description}</p>
            {completedTopicIds.has(selectedTopic.id) && (
              <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 mb-3">
                <CheckCircle2 className="w-4 h-4" />
                Already completed — replay to beat your best score or time!
              </div>
            )}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenTopic && onOpenTopic(selectedTopic)}
                className="btn-quest btn-quest-primary px-6 py-3 text-sm w-full"
              >
                Start Learning Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
