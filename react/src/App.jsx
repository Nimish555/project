import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import JobAnalysis from "./pages/JobAnalysis";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Roadmap from "./pages/Roadmap";
import Settings from "./pages/Settings";

import AppLayout from "./Component/AppLayout";
import ProtectedRoute from "./Component/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

import { SkillGap, Assessment, Admin } from "./pages/Modules";
import { Coding, Interview } from "./pages/Practice";

import "./App.css";
import "./theme.css";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/job-analysis" element={<JobAnalysis />} />
            <Route path="/assessment" element={<Assessment />} />
            <Route path="/coding" element={<Coding />} />
            <Route path="/theory" element={<Assessment />} />
            <Route path="/skill-gap" element={<SkillGap />} />
            <Route path="/roadmap" element={<Roadmap />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <Admin />
                </ProtectedRoute>
              }
            />

            <Route path="/interview" element={<Interview />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
