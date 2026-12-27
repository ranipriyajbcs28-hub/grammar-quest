import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Trophy,
  Award,
  TrendingUp,
  User,
  Shield,
  LogOut,
  Volume2,
  VolumeX,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { getInitials } from '../lib/format';

export default function Navbar() {
  const { profile, isAdmin, signOut } = useAuth();
  const { muted, toggleMute, sound } = useSound();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Home', icon: Home },
    { to: '/topics', label: 'All Topics', icon: BookOpen },
    { to: '/leaderboard/topic/synonym', label: 'Topic Ranks', icon: Trophy },
    { to: '/leaderboard/overall', label: 'Overall', icon: Award },
    { to: '/progress', label: 'My Progress', icon: TrendingUp },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin', icon: Shield });
  }

  const handleLogout = async () => {
    sound.playClick();
    await signOut();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0d0926]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to="/dashboard"
          onClick={() => sound.playClick()}
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 flex items-center justify-center shadow-lg shadow-fuchsia-500/30 group-hover:scale-105 transition">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-lg tracking-wide bg-gradient-to-r from-yellow-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent">
              GRAMMAR QUEST
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hidden sm:block">
              Spin, Learn &amp; Win!
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => sound.playClick()}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600/80 to-fuchsia-600/80 text-white shadow-md shadow-violet-900/40'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            aria-label={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className="w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-200 transition cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
          </button>

          <Link
            to="/profile"
            onClick={() => sound.playClick()}
            className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 transition"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-xs text-white"
              style={{ background: profile?.avatar_color || '#8b5cf6' }}
            >
              {getInitials(profile?.full_name)}
            </div>
            <span className="text-xs font-bold text-slate-200 max-w-[110px] truncate">
              {profile?.full_name || 'Student'}
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/25 text-rose-200 text-xs font-bold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="lg:hidden w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white cursor-pointer"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden border-t border-white/10 bg-[#0f0b2e]/95 px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => {
                  sound.playClick();
                  setOpen(false);
                }}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                      : 'text-slate-200 hover:bg-white/10'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
