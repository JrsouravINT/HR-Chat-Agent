import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ROUTES } from "@/config/routes";

import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import ChatPage from "./pages/ChatPage";
import FAQPage from "./pages/FAQPage";
import PoliciesPage from "./pages/PoliciesPage";
import EscalationsPage from "./pages/admin/EscalationsPage";
import AdminFAQPage from "./pages/admin/AdminFAQPage";
import AdminPoliciesPage from "./pages/admin/AdminPoliciesPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard Route */}
          <Route path="/dashboard" element={
            <ProtectedRoute><DashboardPage /></ProtectedRoute>
          } />

          {/* Employee Routes */}
          <Route path={ROUTES.CHAT} element={
            <ProtectedRoute><ChatPage /></ProtectedRoute>
          } />
          <Route path={ROUTES.FAQ} element={
            <ProtectedRoute><FAQPage /></ProtectedRoute>
          } />
          <Route path={ROUTES.POLICIES} element={
            <ProtectedRoute><PoliciesPage /></ProtectedRoute>
          } />

          {/* Admin Routes (Accessible but internally gated) */}
          <Route path={ROUTES.ADMIN.ESCALATIONS} element={
            <ProtectedRoute><EscalationsPage /></ProtectedRoute>
          } />
          <Route path={ROUTES.ADMIN.FAQ} element={
            <ProtectedRoute><AdminFAQPage /></ProtectedRoute>
          } />
          <Route path={ROUTES.ADMIN.POLICIES} element={
            <ProtectedRoute><AdminPoliciesPage /></ProtectedRoute>
          } />
          <Route path={ROUTES.ADMIN.ANALYTICS} element={
            <ProtectedRoute><AnalyticsPage /></ProtectedRoute>
          } />



          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
