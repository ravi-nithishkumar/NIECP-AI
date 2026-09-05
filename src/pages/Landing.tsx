import { useNavigate } from "react-router-dom";
import { BadgeCheck, ArrowRight, ShieldCheck, Map, Bot, Landmark, BarChart3, FileCheck, AlertCircle } from "lucide-react";

const FEATURES = [
  { icon: Map, title: "Regulatory Roadmap", desc: "AI-powered discovery of approvals applicable to your specific business profile, industry, and location." },
  { icon: FileCheck, title: "Application Readiness", desc: "Know exactly how ready you are before going to any government portal. Fix gaps first." },
  { icon: ShieldCheck, title: "Verified Government Portals", desc: "Every portal link is verified. Clear redirect confirmation before leaving NIECP-AI." },
  { icon: BarChart3, title: "Compliance Calendar", desc: "Track all compliance deadlines, renewals, and filings in one place with proactive reminders." },
  { icon: Landmark, title: "Government Scheme Finder", desc: "Discover capital subsidies, PLI benefits, and state incentives matched to your business profile." },
  { icon: Bot, title: "NIECP Copilot", desc: "Ask regulatory questions in plain language. Grounded answers with verified official sources." },
];

const STEPS = [
  { num: "01", label: "Create Business Profile", desc: "Describe your business, industry, location, and scale." },
  { num: "02", label: "Generate Regulatory Roadmap", desc: "AI + rule engine identifies applicable approvals and requirements." },
  { num: "03", label: "Check Readiness", desc: "Upload documents. Score your application readiness before applying." },
  { num: "04", label: "Get Approval", desc: "Confirmed redirect to verified official government portal." },
  { num: "05", label: "Track & Comply", desc: "Record your application, track status, manage compliance calendar." },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-full bg-white">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <BadgeCheck size={16} className="text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-[var(--foreground)]">NIECP-AI</span>
              <span className="hidden sm:inline text-xs text-[var(--muted-foreground)] ml-2">National Industrial Ease & Compliance Platform</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/login")} className="text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
              Sign In
            </button>
            <button onClick={() => navigate("/register")} className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EEF2FF] to-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(27,79,216,0.08),transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-[var(--border)] rounded-full text-xs font-medium text-[var(--muted-foreground)] mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            MVP — Tamil Nadu · Electronics Manufacturing
          </div>
          <h1 className="font-display text-5xl sm:text-6xl font-bold text-[var(--foreground)] leading-tight mb-6">
            Understand. Prepare.<br />
            Apply. Track. Comply.
          </h1>
          <p className="text-xl text-[var(--muted-foreground)] max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered regulatory intelligence that helps industrial businesses understand approvals, prepare applications, manage compliance, and connect with verified official government portals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={() => navigate("/register")}
              className="px-8 py-4 bg-[var(--primary)] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-base shadow-lg shadow-blue-200"
            >
              Create Business Profile
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 border-2 border-[var(--border)] text-[var(--foreground)] font-semibold rounded-xl hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors text-base"
            >
              See How It Works
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-[var(--muted-foreground)]">
            <AlertCircle size={14} className="text-amber-500" />
            <span>NIECP-AI does not issue government approvals. Final decisions remain with the relevant government authority.</span>
          </div>
        </div>
      </section>

      {/* Value Flow */}
      <section className="py-20 bg-[var(--background)]">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-display text-3xl font-bold text-center text-[var(--foreground)] mb-4">How It Works</h2>
          <p className="text-center text-[var(--muted-foreground)] mb-12">A complete regulatory operating system for Indian industrial businesses</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {STEPS.map((step, i) => (
              <div key={step.num} className="relative">
                <div className="bg-white rounded-xl border border-[var(--border)] p-5 h-full">
                  <div className="font-mono text-xs font-bold text-[var(--primary)] mb-2">{step.num}</div>
                  <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-2">{step.label}</h3>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{step.desc}</p>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-2 -translate-y-1/2 z-10">
                    <ArrowRight size={16} className="text-[var(--primary)]" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-display text-3xl font-bold text-center text-[var(--foreground)] mb-4">Intelligence Layer Around Government Services</h2>
          <p className="text-center text-[var(--muted-foreground)] mb-12 max-w-2xl mx-auto">Not another NSWS clone. The AI-powered intelligence, readiness, and compliance layer that government portals don't provide.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="p-6 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:shadow-md transition-all group">
                <div className="w-10 h-10 rounded-lg bg-[var(--secondary)] flex items-center justify-center mb-4 group-hover:bg-[var(--primary)] transition-colors">
                  <f.icon size={18} className="text-[var(--primary)] group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-display font-semibold text-[var(--foreground)] mb-2">{f.title}</h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo CTA */}
      <section className="py-20 bg-[var(--primary)]">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-display text-3xl font-bold text-white mb-4">Try the Demo</h2>
          <p className="text-blue-200 mb-8">
            Experience the full workflow with ABC Electronics Pvt Ltd — Tamil Nadu Electronics Manufacturing.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => { navigate("/login"); }}
              className="px-8 py-4 bg-white text-[var(--primary)] font-semibold rounded-xl hover:bg-blue-50 transition-colors"
            >
              Demo: Business Owner Login
            </button>
            <button
              onClick={() => navigate("/register")}
              className="px-8 py-4 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
            >
              Create New Account
            </button>
          </div>
          <p className="text-blue-300 text-sm mt-6">
            Demo credentials: owner@abcelectronics.in / demo123
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--foreground)] py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <BadgeCheck size={14} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-sm">NIECP-AI</span>
          </div>
          <p className="text-xs text-gray-400 text-center">
            NIECP-AI provides informational and decision-support assistance only. Regulatory requirements may change.
            Users must confirm requirements with the relevant government authority.
          </p>
          <p className="text-xs text-gray-500">MVP · Tamil Nadu · Electronics</p>
        </div>
      </footer>
    </div>
  );
}
