import { useState } from "react";
import { Settings as SettingsIcon, Bell, User, Database, Info, Save, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../components/Toast";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [reminders, setReminders] = useState([true, true, true, false, false]);
  const [dirty, setDirty] = useState(false);

  const REMINDER_LABELS = [
    "30 days before deadline",
    "15 days before deadline",
    "7 days before deadline",
    "3 days before deadline",
    "1 day before deadline",
  ];

  const handleSave = () => {
    if (!name.trim()) {
      toast("error", "Name is required", "Please enter your display name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast("error", "Valid email required", "Please enter a valid email address.");
      return;
    }
    toast("success", "Settings saved", "Your preferences have been updated. In production, changes would be persisted to your account.");
    setDirty(false);
    setCurrentPassword("");
  };

  const handlePasswordChange = () => {
    if (!currentPassword.trim()) {
      toast("error", "Password required", "Enter your current password to confirm the change.");
      return;
    }
    toast("info", "Password change unavailable", "Password changes require an authenticated backend. This is a demo environment — no password changes are persisted.");
    setCurrentPassword("");
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <SettingsIcon size={20} className="text-[var(--primary)]" />
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">Settings</h1>
        {dirty && (
          <span className="ml-2 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Unsaved changes</span>
        )}
      </div>

      <div className="space-y-6">
        {/* Account */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <div className="flex items-center gap-2 mb-4">
            <User size={16} className="text-[var(--primary)]" />
            <h3 className="font-display font-semibold text-[var(--foreground)]">Account</h3>
            <span className="text-xs font-mono text-[var(--muted-foreground)] ml-auto">{user?.role?.replace("_", " ")}</span>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Display Name</label>
              <input className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                value={name} onChange={(e) => { setName(e.target.value); setDirty(true); }} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Email</label>
              <input className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                type="email" value={email} onChange={(e) => { setEmail(e.target.value); setDirty(true); }} />
            </div>
          </div>
        </div>

        {/* Password */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <div className="flex items-center gap-2 mb-4">
            <User size={16} className="text-[var(--primary)]" />
            <h3 className="font-display font-semibold text-[var(--foreground)]">Change Password</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Current Password</label>
              <div className="relative">
                <input className="w-full px-3 py-2 pr-10 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  type={showPassword ? "text" : "password"} value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Enter current password" />
                <button type="button" onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          </div>
          <button onClick={handlePasswordChange}
            className="mt-3 px-4 py-2 text-sm font-medium border border-[var(--border)] rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors">
            Change Password
          </button>
          <p className="text-xs text-[var(--muted-foreground)] mt-2">Password changes are not persisted in demo mode.</p>
        </div>

        {/* Notification preferences */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={16} className="text-[var(--primary)]" />
            <h3 className="font-display font-semibold text-[var(--foreground)]">Reminder Preferences</h3>
          </div>
          <div className="space-y-3">
            {REMINDER_LABELS.map((label, i) => (
              <label key={label} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0 cursor-pointer">
                <span className="text-sm text-[var(--foreground)]">{label}</span>
                <input type="checkbox" checked={reminders[i]}
                  onChange={(e) => { setReminders((r) => r.map((v, j) => j === i ? e.target.checked : v)); setDirty(true); }}
                  className="accent-[var(--primary)] w-4 h-4" />
              </label>
            ))}
          </div>
        </div>

        {/* Integration status */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <div className="flex items-center gap-2 mb-4">
            <Database size={16} className="text-[var(--primary)]" />
            <h3 className="font-display font-semibold text-[var(--foreground)]">Integration Status</h3>
          </div>
          <div className="space-y-3">
            {[
              { key: "NSWS_MODE", value: "redirect", label: "NSWS Integration", note: "Government portal redirect mode. Live API requires official authorization." },
              { key: "AI_MODE", value: "rule_based", label: "AI Copilot Mode", note: "Rule-based assistance active. LLM mode requires backend AI API key." },
              { key: "GOV_STATUS_API", value: "unavailable", label: "Government Status API", note: "Manual tracking active. Live sync requires authorized government credentials." },
              { key: "DATABASE", value: "browser_session", label: "Data Persistence", note: "Demo mode — data exists in browser session only. Not persisted to a database." },
            ].map((item) => (
              <div key={item.key} className="p-3 bg-[var(--muted)] rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold text-[var(--foreground)]">{item.label}</p>
                  <p className="text-xs font-mono font-bold text-amber-700 uppercase">{item.value}</p>
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* About */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <div className="flex items-center gap-2 mb-3">
            <Info size={16} className="text-[var(--primary)]" />
            <h3 className="font-display font-semibold text-[var(--foreground)]">About NIECP-AI</h3>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
            NIECP-AI (National Industrial Ease, Compliance & Regulatory Intelligence Platform) is an AI-powered regulatory co-pilot for Indian industrial businesses. MVP Version — Tamil Nadu, Electronics Manufacturing.
          </p>
          <p className="text-xs text-[var(--muted-foreground)] mt-2 leading-relaxed">
            NIECP-AI provides informational and decision-support assistance only. Regulatory requirements may change. Users must verify all requirements with the relevant government authority. NIECP-AI does not issue government approvals or certificates.
          </p>
          <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-xs font-bold text-amber-700 uppercase tracking-wide">Demo Mode — Tamil Nadu MVP</p>
            <p className="text-xs text-amber-700">All data in this session is illustrative. No real business data is stored or transmitted.</p>
          </div>
        </div>

        <button onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
          <Save size={14} /> Save Changes
        </button>
      </div>
    </div>
  );
}
