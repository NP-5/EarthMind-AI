import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { getStoredLanguage } from "@/lib/i18n";
import { useState } from "react";

import LanguageSelect from "./pages/LanguageSelect";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import QuestsPage from "./pages/QuestsPage";
import CameraPage from "./pages/CameraPage";
import ChatPage from "./pages/ChatPage";
import NewsPage from "./pages/NewsPage";
import ProfilePage from "./pages/ProfilePage";
import BottomNav from "./components/BottomNav";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  const { session, loading } = useAuth();
  const [langSelected, setLangSelected] = useState(() => !!getStoredLanguage());

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Language selection first (only if never selected)
  if (!getStoredLanguage() && !langSelected) {
    return <LanguageSelect onComplete={() => setLangSelected(true)} />;
  }

  // Not logged in
  if (!session) {
    return (
      <Routes>
        <Route path="/language" element={<LanguageSelect onComplete={() => setLangSelected(true)} />} />
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  // Logged in
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/quests" element={<QuestsPage />} />
        <Route path="/camera" element={<CameraPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/language" element={<LanguageSelect onComplete={() => window.history.back()} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <BottomNav />
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="max-w-md mx-auto min-h-screen bg-background relative">
              <AppRoutes />
            </div>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
