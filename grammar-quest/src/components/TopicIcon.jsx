import React from 'react';
import {
  BookOpen,
  ArrowLeftRight,
  Copy,
  Type,
  Puzzle,
  Clock,
  Link2,
  Sparkles,
  GitBranch,
  MessageSquareQuote,
  RefreshCw,
} from 'lucide-react';

const ICONS = {
  BookOpen,
  ArrowLeftRight,
  Copy,
  Type,
  Puzzle,
  Clock,
  Link2,
  Sparkles,
  GitBranch,
  MessageSquareQuote,
  RefreshCw,
};

export default function TopicIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICONS[name] || BookOpen;
  return <Icon className={className} />;
}
