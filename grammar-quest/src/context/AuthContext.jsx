import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadUserDetails = useCallback(async (authUser) => {
    if (!supabase || !authUser) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    // Load student profile
    const { data: studentRow } = await supabase
      .from('students')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (studentRow) {
      setProfile(studentRow);
    } else {
      // Ensure profile row exists if trigger ran late
      const fallbackProfile = {
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Student',
        email: (authUser.email || '').toLowerCase(),
        student_class: authUser.user_metadata?.student_class || '10th Standard',
        school_name: authUser.user_metadata?.school_name || '',
      };
      const { data: created } = await supabase
        .from('students')
        .upsert(fallbackProfile, { onConflict: 'id' })
        .select()
        .maybeSingle();
      setProfile(created || fallbackProfile);
    }

    // Check database role in admin_users (RLS protected; backend APIs also strictly re-verify!)
    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('id, role, is_active')
      .eq('email', (authUser.email || '').toLowerCase())
      .eq('is_active', true)
      .maybeSingle();

    setIsAdmin(Boolean(adminRow && adminRow.role === 'admin'));
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentSession = data?.session || null;
      setSession(currentSession);
      setUser(currentSession?.user || null);
      if (currentSession?.user) {
        await loadUserDetails(currentSession.user);
      }
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user || null);
      if (newSession?.user) {
        await loadUserDetails(newSession.user);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadUserDetails]);

  const signUp = async ({ fullName, email, password, studentClass = '10th Standard', schoolName = '' }) => {
    if (!supabase) throw new Error('Supabase is not configured yet.');
    const normalizedEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          student_class: studentClass,
          school_name: schoolName.trim(),
        },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });

    if (error) throw error;

    // Detect duplicate email signups when email confirmation is enabled (Supabase returns empty identities)
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('This email address is already registered. Please log in instead.');
    }

    return data;
  };

  const signIn = async ({ email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured yet.');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  };

  const resetPassword = async (email) => {
    if (!supabase) throw new Error('Supabase is not configured yet.');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  };

  const updateProfile = async (updates) => {
    if (!supabase || !user) throw new Error('Not authenticated.');
    const { data, error } = await supabase
      .from('students')
      .update({
        full_name: updates.full_name?.trim(),
        school_name: updates.school_name?.trim() ?? '',
        student_class: updates.student_class || '10th Standard',
        avatar_color: updates.avatar_color || profile?.avatar_color || '#8b5cf6',
      })
      .eq('id', user.id)
      .select()
      .single();
    if (error) throw error;
    setProfile(data);
    return data;
  };

  const refreshProfile = async () => {
    if (user) await loadUserDetails(user);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isAdmin,
        loading,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
