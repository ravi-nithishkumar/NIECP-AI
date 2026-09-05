import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import OfficerDashboard from "./pages/OfficerDashboard";
import ApplicationReadiness from "./pages/ApplicationReadiness";
import RegulatoryRoadmap from "./pages/RegulatoryRoadmap";
import Approvals from "./pages/Approvals";
import ApprovalDetail from "./pages/ApprovalDetail";
import Compliance from "./pages/Compliance";
import Applications from "./pages/Applications";
import GovernmentSupport from "./pages/GovernmentSupport";
import Documents from "./pages/Documents";
import Copilot from "./pages/Copilot";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import BusinessProfile from "./pages/BusinessProfile";
import AppLayout from "./layouts/AppLayout";
import ValidationDashboard from "./pages/ValidationDashboard";
import IntegrationsDashboard from "./pages/IntegrationsDashboard";
import { ToastProvider } from "./components/Toast";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, hasCompletedOnboarding } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!hasCompletedOnboarding) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

function RoleDashboard() {
  const { user } = useAuth();
  if (user?.role === "ADMIN") return <AdminDashboard />;
  if (user?.role === "GOVERNMENT_OFFICER") return <OfficerDashboard />;
  return <Dashboard />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />

      <Route element={<OnboardingGuard><AppLayout /></OnboardingGuard>}>
        <Route path="/dashboard" element={<RoleDashboard />} />
        <Route path="/business" element={<BusinessProfile />} />
        <Route path="/roadmap" element={<RegulatoryRoadmap />} />
        <Route path="/approvals" element={<Approvals />} />
        <Route path="/approvals/:id" element={<ApprovalDetail />} />
        <Route path="/readiness/:id" element={<ApplicationReadiness />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/schemes" element={<GovernmentSupport />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/copilot" element={<Copilot />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/admin/validation" element={<ValidationDashboard />} />
        <Route path="/admin/integrations" element={<IntegrationsDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
