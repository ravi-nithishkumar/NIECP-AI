import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { BadgeCheck, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    const result = await register(form.name, form.email, form.password);
    setLoading(false);
    if (result.success) navigate("/onboarding");
    else setError(result.error || "Registration failed");
  };

  return (
    <div className="min-h-full bg-[var(--background)] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[var(--border)] p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
            <BadgeCheck size={16} className="text-white" />
          </div>
          <span className="font-display font-bold text-[var(--foreground)]">NIECP-AI</span>
        </div>

        <h1 className="font-display text-2xl font-bold text-[var(--foreground)] mb-1">Create Account</h1>
        <p className="text-sm text-[var(--muted-foreground)] mb-6">Start your regulatory intelligence journey</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">Full Name</label>
            <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} required
              className="w-full px-4 py-3 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
              placeholder="Your full name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">Email Address</label>
            <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required
              className="w-full px-4 py-3 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
              placeholder="your@email.com" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">Password</label>
              <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required
                className="w-full px-4 py-3 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                placeholder="Min. 6 characters" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">Confirm Password</label>
              <input type="password" value={form.confirm} onChange={(e) => update("confirm", e.target.value)} required
                className="w-full px-4 py-3 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                placeholder="Repeat password" />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle size={14} className="text-red-500 shrink-0" />
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

          <p className="text-xs text-[var(--muted-foreground)]">
            By creating an account you agree that NIECP-AI provides informational assistance only. All regulatory decisions remain with the relevant government authority.
          </p>

          <button type="submit" disabled={loading}
            className="w-full py-3 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-60">
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Creating Account..." : "Create Account & Continue"}
          </button>
        </form>

        <p className="text-sm text-center text-[var(--muted-foreground)] mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-[var(--primary)] font-medium hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
