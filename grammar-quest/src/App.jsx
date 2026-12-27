import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SoundProvider } from './context/SoundContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import TopicsPage from './pages/TopicsPage';
import LearnDashboard from './pages/topic/LearnDashboard';
import PracticeDashboard from './pages/topic/PracticeDashboard';
import QuizDashboard from './pages/topic/QuizDashboard';
import TopicLeaderboardPage from './pages/TopicLeaderboardPage';
import OverallLeaderboardPage from './pages/OverallLeaderboardPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <SoundProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Protected Student routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/topics"
              element={
                <ProtectedRoute>
                  <TopicsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/topic/:slug/learn"
              element={
                <ProtectedRoute>
                  <LearnDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/topic/:slug/practice"
              element={
                <ProtectedRoute>
                  <PracticeDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/topic/:slug/quiz"
              element={
                <ProtectedRoute>
                  <QuizDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leaderboard/topic/:slug"
              element={
                <ProtectedRoute>
                  <TopicLeaderboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leaderboard/overall"
              element={
                <ProtectedRoute>
                  <OverallLeaderboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/progress"
              element={
                <ProtectedRoute>
                  <ProgressPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Strictly protected Admin route */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              }
            />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </SoundProvider>
  );
}
