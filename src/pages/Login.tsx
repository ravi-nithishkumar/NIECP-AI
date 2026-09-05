import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { BadgeCheck, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) navigate("/dashboard");
    else setError(result.error || "Login failed");
  };

  const fillDemo = (type: "owner" | "officer" | "admin") => {
    const creds = {
      owner: { email: "owner@abcelectronics.in", password: "demo123" },
      officer: { email: "officer@tnlabour.gov.in", password: "officer123" },
      admin: { email: "admin@niecp.ai", password: "admin123" },
    }[type];
    setEmail(creds.email);
    setPassword(creds.password);
  };

  return (
    <div className="min-h-full bg-[var(--background)] flex">
      {/* Left — branding */}
      <div className="hidden lg:flex flex-col justify-between w-96 bg-[var(--primary)] p-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
            <BadgeCheck size={18} className="text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-white">NIECP-AI</div>
            <div className="text-xs text-blue-200">Regulatory Intelligence Platform</div>
          </div>
        </div>
        <div>
          <h2 className="font-display text-3xl font-bold text-white mb-4 leading-snug">
            Your AI Regulatory Co-Pilot for Indian Business
          </h2>
          <p className="text-blue-200 text-sm leading-relaxed">
            Understand. Prepare. Apply. Track. Comply.
          </p>
        </div>
        <p className="text-blue-300 text-xs">
          NIECP-AI does not issue government approvals. All regulatory decisions remain with the relevant authority.
        </p>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <BadgeCheck size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-[var(--foreground)]">NIECP-AI</span>
          </div>

          <h1 className="font-display text-2xl font-bold text-[var(--foreground)] mb-1">Sign In</h1>
          <p className="text-sm text-[var(--muted-foreground)] mb-8">Access your regulatory intelligence dashboard</p>

          {/* Demo credentials */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-xs font-semibold text-blue-700 mb-2">Quick Demo Access</p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Business Owner", type: "owner" as const },
                { label: "Gov. Officer", type: "officer" as const },
                { label: "Admin", type: "admin" as const },
              ].map((d) => (
                <button key={d.type} onClick={() => fillDemo(d.type)}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors">
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">Email Address</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-4 py-3 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full px-4 py-3 pr-10 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle size={14} className="text-red-500 shrink-0" />
                <p className="text-xs text-red-700">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 mt-2 disabled:opacity-60">
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="text-sm text-center text-[var(--muted-foreground)] mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-[var(--primary)] font-medium hover:underline">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
