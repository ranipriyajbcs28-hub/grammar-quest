export function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

export function formatDateShort(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return String(iso);
  }
}

export function getPerformanceMessage(accuracy) {
  const acc = Number(accuracy) || 0;
  if (acc >= 93) return { title: 'Grandmaster Champion! 🏆', subtitle: 'Outstanding mastery! You are SSLC Public Exam ready!', tone: 'text-yellow-300' };
  if (acc >= 80) return { title: 'Grammar Superstar! 🌟', subtitle: 'Brilliant score! Just a tiny polish to reach perfection.', tone: 'text-emerald-300' };
  if (acc >= 60) return { title: 'Great Effort, Explorer! 🚀', subtitle: 'Solid understanding! Review explanations to climb into the Top 3.', tone: 'text-sky-300' };
  return { title: 'Keep Spinning & Learning! 💪', subtitle: 'Revisit Learn & Practice to unlock a higher score on your next attempt!', tone: 'text-pink-300' };
}

export function getInitials(name) {
  if (!name) return 'S';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function calculateOverallPercentage(points, topicsCompleted) {
  if (!topicsCompleted || topicsCompleted <= 0) return 0;
  const maxPossible = topicsCompleted * 150;
  return Math.min(100, Math.round((points / maxPossible) * 100));
}
