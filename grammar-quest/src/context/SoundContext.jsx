import React, { createContext, useContext, useState } from 'react';
import { sound } from '../lib/sound';

const SoundContext = createContext(null);

export function SoundProvider({ children }) {
  const [muted, setMuted] = useState(sound.isMuted());

  const toggleMute = () => {
    const next = sound.toggleMute();
    setMuted(next);
    if (!next) sound.playClick();
  };

  return (
    <SoundContext.Provider value={{ muted, toggleMute, sound }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used inside SoundProvider');
  return ctx;
}
