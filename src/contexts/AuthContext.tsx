import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { User, UserRole } from "../types";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasCompletedOnboarding: boolean;
  setOnboardingComplete: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USERS: Array<User & { password: string }> = [
  { id: "u-001", name: "Arjun Krishnamurthy", email: "owner@abcelectronics.in", password: "demo123", role: "BUSINESS_OWNER", businessId: "biz-001" },
  { id: "u-002", name: "Officer Ramesh Kumar", email: "officer@tnlabour.gov.in", password: "officer123", role: "GOVERNMENT_OFFICER" },
  { id: "u-003", name: "Admin Priya S", email: "admin@niecp.ai", password: "admin123", role: "ADMIN" },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 800));
    const found = DEMO_USERS.find((u) => u.email === email && u.password === password);
    if (!found) return { success: false, error: "Invalid email or password." };
    const { password: _, ...userWithoutPassword } = found;
    setUser(userWithoutPassword);
    if (email === "owner@abcelectronics.in") setHasCompletedOnboarding(true);
    return { success: true };
  }, []);

  const register = useCallback(async (name: string, email: string, _password: string, role: UserRole = "BUSINESS_OWNER") => {
    await new Promise((r) => setTimeout(r, 800));
    if (DEMO_USERS.some((u) => u.email === email)) {
      return { success: false, error: "An account with this email already exists." };
    }
    const newUser: User = { id: `u-${Date.now()}`, name, email, role };
    setUser(newUser);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setHasCompletedOnboarding(false);
  }, []);

  const setOnboardingComplete = useCallback(() => setHasCompletedOnboarding(true), []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, hasCompletedOnboarding, setOnboardingComplete }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
