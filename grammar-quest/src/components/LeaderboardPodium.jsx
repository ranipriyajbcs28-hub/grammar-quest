import React from 'react';
import { Crown, Medal } from 'lucide-react';
import { getInitials, formatDuration } from '../lib/format';

export default function LeaderboardPodium({ rows = [], mode = 'topic' }) {
  if (!rows || rows.length === 0) return null;

  const first = rows[0] || null;
  const second = rows[1] || null;
  const third = rows[2] || null;

  const slots = [
    { row: second, rank: 2, height: 'min-h-[155px]', ring: 'border-slate-300', badgeBg: 'bg-slate-200 text-slate-900', gradient: 'from-slate-400/25 to-slate-600/15', iconColor: 'text-slate-200', label: 'Silver' },
    { row: first, rank: 1, height: 'min-h-[195px]', ring: 'border-yellow-300', badgeBg: 'bg-yellow-300 text-indigo-950', gradient: 'from-yellow-400/30 to-amber-600/20', iconColor: 'text-yellow-300', label: 'Gold' },
    { row: third, rank: 3, height: 'min-h-[135px]', ring: 'border-amber-600', badgeBg: 'bg-amber-600 text-white', gradient: 'from-amber-700/25 to-orange-900/20', iconColor: 'text-amber-500', label: 'Bronze' },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-5 items-end mb-8 pt-6">
      {slots.map(({ row, rank, height, ring, badgeBg, gradient, iconColor, label }) => {
        if (!row) {
          return (
            <div key={rank} className="glass-card rounded-2xl p-4 text-center border border-dashed border-white/15 opacity-50 min-h-[120px] flex flex-col items-center justify-center">
              <div className="text-xs font-bold text-slate-400">#{rank} Open</div>
              <div className="text-[11px] text-slate-500 mt-1">Claim {label}!</div>
            </div>
          );
        }

        const points = mode === 'overall' ? row.total_points : row.best_score_points;
        const sub =
          mode === 'overall'
            ? `${row.topics_completed} / 11 topics • ${Number(row.average_accuracy || 0).toFixed(0)}%`
            : `${row.best_correct_answers}/${row.total_questions} • ${formatDuration(row.best_time_seconds)}`;

        return (
          <div
            key={row.student_id}
            className={`relative rounded-3xl p-3 sm:p-5 text-center border-2 ${ring} bg-gradient-to-b ${gradient} backdrop-blur-md shadow-xl flex flex-col items-center justify-end ${height}`}
          >
            {rank === 1 && (
              <Crown className="w-8 h-8 text-yellow-300 fill-yellow-300/30 absolute -top-5 drop-shadow" />
            )}
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full font-display font-bold text-xs sm:text-sm flex items-center justify-center mb-2 shadow ${badgeBg}`}>
              #{rank}
            </div>
            <div
              className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-display font-bold text-sm sm:text-lg text-white shadow-lg border-2 border-white/40 mb-2"
              style={{ backgroundColor: row.avatar_color || '#8b5cf6' }}
            >
              {getInitials(row.student_name)}
            </div>
            <div className="font-display font-bold text-xs sm:text-base text-white line-clamp-1 w-full">
              {row.student_name}
            </div>
            <div className="font-display font-bold text-lg sm:text-2xl text-yellow-200 mt-0.5">
              {points} <span className="text-[10px] sm:text-xs text-slate-300">pts</span>
            </div>
            <div className="text-[10px] sm:text-xs text-slate-300 mt-0.5 flex items-center gap-1 justify-center">
              <Medal className={`w-3 h-3 hidden sm:inline ${iconColor}`} />
              <span>{sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
