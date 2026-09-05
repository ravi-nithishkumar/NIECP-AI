import { useState, useRef, useEffect } from "react";
import { Bot, Send, Loader2, User, AlertCircle, Sparkles, ArrowRight, FileText, ShieldCheck, Calendar, Landmark } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { CopilotMessage, CopilotSourceType } from "../types";

const SUGGESTED_QUESTIONS = [
  "What should I do next?",
  "What approvals do I need for my electronics unit?",
  "Why do I need a Factory License?",
  "What documents are missing?",
  "Am I ready to apply for the Factory License?",
  "Which compliance is overdue?",
  "Which government schemes match my business?",
  "Explain the E-Waste Authorization requirement.",
];

interface ActionButton {
  label: string;
  icon: React.ElementType;
  route: string;
}

interface EnrichedMessage extends CopilotMessage {
  actions?: ActionButton[];
}

const RESPONSES: Array<{
  keywords: string[];
  content: string;
  sourceType: CopilotSourceType;
  actions?: ActionButton[];
}> = [
  {
    keywords: ["next", "what should", "start", "begin", "do first"],
    sourceType: "USER DATA",
    content: `Based on your current regulatory profile for **ABC Electronics Pvt Ltd**:\n\n**🔴 Immediate Action Required:**\n1. **E-Waste Annual Return** — Overdue. File immediately with TNPCB to avoid penalties.\n2. **Factory License — Query Response** — Government query response due Mar 15, 2025 (4 days). Upload the updated factory layout plan.\n\n**🟡 Fix Before Applying:**\n3. **Consent to Establish (CTE)** — Readiness 74%. 2 mandatory documents missing: ETP/STP Details and Hazardous Waste Management Plan.\n4. **E-Waste Authorization** — Readiness 65%. Missing E-Waste Management Plan and Authorized Recycler Agreement.\n\n**✅ Ready to Apply:**\n5. **Factory License** — 91% ready. Address the Fire Safety NOC and proceed.\n6. **IEC Registration** — 88% ready. Review and apply.\n\n*Recommended next action: Fix the E-Waste Annual Return overdue filing first.*`,
    actions: [
      { label: "Fix E-Waste Return", icon: Calendar, route: "/compliance" },
      { label: "View Factory License Readiness", icon: ShieldCheck, route: "/readiness/app-001" },
      { label: "Upload Missing Documents", icon: FileText, route: "/documents" },
    ],
  },
  {
    keywords: ["factory license", "factory"],
    sourceType: "VERIFIED FACT",
    content: `**Factory License — Regulatory Analysis**\n\n**Why it applies to ABC Electronics Pvt Ltd:**\n✓ Manufacturing activity declared\n✓ Factory premises confirmed\n✓ 80 employees exceed the ≥10 employee threshold\n✓ Tamil Nadu location\n\n**Current Status:** IN PROGRESS\n**Readiness:** 91% — Ready with Review\n**Application ID:** TN-LABOUR-2025-FAC-089234\n**Current Status:** Under Review — Query Raised\n\n**Outstanding Query:** The authority has requested an updated factory layout plan showing emergency exits and fire extinguisher locations. Response due March 15, 2025.\n\n**Authority:** Tamil Nadu Labour Department\n**Legal Basis:** Factories Act, 1948\n**Source:** ✓ Verified Official · TN Labour Department · Last verified 2025-01-15\n\n*AI interpretation — verify requirements directly with Tamil Nadu Labour Department.*`,
    actions: [
      { label: "View Application", icon: FileText, route: "/applications" },
      { label: "Check Readiness", icon: ShieldCheck, route: "/readiness/app-001" },
    ],
  },
  {
    keywords: ["missing", "document", "documents"],
    sourceType: "USER DATA",
    content: `**Missing Documents — ABC Electronics Pvt Ltd**\n\n**🔴 Critical — Missing:**\n• **ETP/STP Details** (for Consent to Establish)\n  Required by TNPCB — effluent treatment plant specifications\n• **Hazardous Waste Management Plan** (for CTE + E-Waste Auth)\n  Required under E-Waste (Management) Rules 2022\n• **E-Waste Management Plan** (for E-Waste Authorization)\n  Detailed plan per E-Waste (Management) Rules 2016\n• **Authorized Recycler Agreement** (for E-Waste Authorization)\n  Agreement with TNPCB-authorized e-waste recycler\n\n**⚠ Needs Verification:**\n• **Fire Safety NOC** (for Factory License) — uploaded but needs re-verification\n\n**Impact:** Fixing these documents will increase your CTE readiness from 74% to approximately 95%, and E-Waste Authorization from 65% to approximately 88%.\n\n*Document requirements from verified TNPCB and TN Labour Department sources.*`,
    actions: [
      { label: "Go to Documents", icon: FileText, route: "/documents" },
      { label: "CTE Readiness", icon: ShieldCheck, route: "/readiness/app-002" },
    ],
  },
  {
    keywords: ["overdue", "compliance", "deadline", "late"],
    sourceType: "USER DATA",
    content: `**Compliance Status — ABC Electronics Pvt Ltd**\n\n**🔴 OVERDUE (Immediate Action Required):**\n• **E-Waste Annual Return** — Due June 30, 2025\n  Authority: Tamil Nadu Pollution Control Board\n  Risk: HIGH · Penalties may apply under E-Waste (Management) Rules 2022\n\n**🟡 DUE SOON:**\n• **GST Monthly Return (GSTR-1)** — Due Apr 11, 2025 (10 days)\n  Authority: GSTN / CBIC · File on gst.gov.in\n• **PF Monthly Contribution (ECR)** — Due Apr 15, 2025 (14 days)\n  Authority: EPFO · File on epfindia.gov.in\n\n**✅ Up to Date:**\n• GST (GSTR-3B), ESI, Professional Tax, Factory License renewal, Corporate filings\n\n**Overall Compliance Score: 78/100**\n\n*Verify all deadlines with the relevant government authority.*`,
    actions: [
      { label: "View Compliance Calendar", icon: Calendar, route: "/compliance" },
    ],
  },
  {
    keywords: ["scheme", "schemes", "support", "subsidy", "grant", "incentive"],
    sourceType: "AI INTERPRETATION",
    content: `**Government Schemes — Potential Matches for ABC Electronics Pvt Ltd**\n\n**1. TIDCO Electronics Manufacturing Scheme — 94% match**\n✓ Electronics Manufacturing · ✓ Tamil Nadu · ✓ ₹5 Cr investment · ✓ Manufacturing\nBenefit: 25% capital subsidy up to ₹5 Crore\nSource: TIDCO Industrial Policy 2021 · ✓ Verified\n\n**2. MSME Credit Guarantee (CGTMSE) — 91% match**\n✓ Udyam registered · ✓ Investment < ₹50 Cr · ✓ Manufacturing\nBenefit: Collateral-free loans up to ₹5 Crore\nSource: CGTMSE Guidelines · ✓ Verified\n\n**3. TNIP 2021 Electronics Incentive — 89% match**\n✓ Tamil Nadu · ✓ Electronics Mfg · ✓ >50 employees\nBenefit: 100% stamp duty waiver + ₹2/unit power concession\nSource: Tamil Nadu Industrial Policy 2021 · ✓ Verified\n\n**4. PLI Scheme for Electronics — 87% match**\n✓ Electronics Manufacturing · ✓ Manufacturing activity\nBenefit: 4–6% incentive on incremental sales\nSource: MeitY PLI Guidelines · ✓ Verified\n\n⚠ Potential matches only. Final eligibility must be confirmed with the relevant government authority. Scheme data is marked DEMO.`,
    actions: [
      { label: "View Government Support", icon: Landmark, route: "/schemes" },
    ],
  },
  {
    keywords: ["ready", "readiness", "apply", "application"],
    sourceType: "USER DATA",
    content: `**Application Readiness Summary**\n\n| Approval | Readiness | Status |\n|---|---|---|\n| Factory License | 91% — Ready with Review | ✅ Apply (query pending) |\n| Consent to Establish | 74% — Attention Required | ⚠ Fix docs first |\n| E-Waste Authorization | 65% — Attention Required | ⚠ Fix docs first |\n| MSME / Udyam | 100% | ✅ Approved |\n| GST Registration | 100% | ✅ Approved |\n| IEC Registration | 88% — Ready with Review | ✅ Ready to apply |\n| Professional Tax | 95% — Ready to Apply | ✅ Submitted |\n| ESI Registration | 96% — Ready to Apply | ✅ Approved |\n\n**Recommended sequence:** Fix E-Waste first → Then CTE → Then Factory License query response → Then IEC.\n\n*NIECP-AI guidance score — not an official government acceptance evaluation.*`,
    actions: [
      { label: "View Roadmap", icon: ShieldCheck, route: "/roadmap" },
      { label: "Check Factory License", icon: ShieldCheck, route: "/readiness/app-001" },
    ],
  },
  {
    keywords: ["ewaste", "e-waste", "ewaste authorization", "hazardous"],
    sourceType: "VERIFIED FACT",
    content: `**E-Waste Authorization — Regulatory Analysis**\n\n**Why it applies to ABC Electronics Pvt Ltd:**\n✓ Electronics manufacturing activity\n✓ Hazardous material usage declared\n✓ E-waste generation declared\n\n**Current Readiness:** 65% — Attention Required\n\n**Missing Documents (Mandatory):**\n• E-Waste Management Plan — per E-Waste (Management) Rules 2016/2022\n• Authorized Recycler Agreement — with TNPCB-certified recycler\n\n**Authority:** Tamil Nadu Pollution Control Board\n**Legal Basis:** E-Waste (Management) Rules, 2022\n**Fee:** ₹5,000 – ₹15,000\n**Processing:** 30–60 working days\n**Renewal:** Annual\n**Source:** ✓ Verified · TNPCB · Last verified 2025-02-10\n\n*AI interpretation — verify with Tamil Nadu Pollution Control Board at tnpcb.gov.in.*`,
    actions: [
      { label: "Check Readiness", icon: ShieldCheck, route: "/readiness/app-003" },
      { label: "Upload Documents", icon: FileText, route: "/documents" },
    ],
  },
];

const DEFAULT_RESPONSE = {
  content: `Based on your profile for **ABC Electronics Pvt Ltd** (Tamil Nadu · Electronics Manufacturing · ₹5 Crore · 80 employees):\n\n**Current regulatory summary:**\n• 8 potential approvals identified\n• Compliance Health: 78/100\n• 1 overdue compliance item\n• 4 missing documents across applications\n\nCould you be more specific about what you need help with? For example:\n→ "What should I do next?"\n→ "What documents are missing?"\n→ "Am I ready to apply for the Factory License?"\n\n*AI assistant — regulatory answers are grounded in your business profile and verified regulatory rules.*`,
  sourceType: "AI INTERPRETATION" as CopilotSourceType,
  actions: undefined,
};

function findResponse(question: string) {
  const q = question.toLowerCase();
  for (const item of RESPONSES) {
    if (item.keywords.some((k) => q.includes(k))) return item;
  }
  return DEFAULT_RESPONSE;
}

const SOURCE_CONFIG: Record<string, { label: string; className: string }> = {
  "VERIFIED FACT": { label: "✓ Verified Fact", className: "text-green-700 bg-green-50 border-green-200" },
  "AI INTERPRETATION": { label: "✦ AI Interpretation", className: "text-purple-700 bg-purple-50 border-purple-200" },
  "USER DATA": { label: "◈ Your Business Data", className: "text-blue-700 bg-blue-50 border-blue-200" },
};

function MessageBubble({ msg, navigate }: { msg: EnrichedMessage; navigate: ReturnType<typeof useNavigate> }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${isUser ? "bg-[var(--primary)]" : "bg-[var(--secondary)] border border-[var(--border)]"}`}>
        {isUser ? <User size={14} className="text-white" /> : <Bot size={14} className="text-[var(--primary)]" />}
      </div>
      <div className={`max-w-[80%] flex flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}>
        {msg.sourceType && !isUser && SOURCE_CONFIG[msg.sourceType] && (
          <span className={`text-xs font-medium px-2 py-0.5 border rounded-full self-start ${SOURCE_CONFIG[msg.sourceType].className}`}>
            {SOURCE_CONFIG[msg.sourceType].label}
          </span>
        )}
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser ? "bg-[var(--primary)] text-white rounded-tr-sm" : "bg-white border border-[var(--border)] text-[var(--foreground)] rounded-tl-sm"}`}>
          {msg.content.split("\n").map((line, i) => {
            if (line.startsWith("**") && line.endsWith("**")) return <p key={i} className="font-bold mb-1">{line.replace(/\*\*/g, "")}</p>;
            if (line.startsWith("|")) return <p key={i} className="text-xs font-mono text-[var(--muted-foreground)]">{line}</p>;
            const parts = line.split(/\*\*(.*?)\*\*/g);
            if (parts.length > 1) return <p key={i} className="mb-0.5">{parts.map((p, j) => j % 2 ? <strong key={j}>{p}</strong> : p)}</p>;
            if (line.startsWith("→") || line.startsWith("•") || line.startsWith("✓") || line.startsWith("✕") || line.startsWith("⚠") || line.startsWith("🔴") || line.startsWith("🟡") || line.startsWith("✅")) return <p key={i} className="mb-0.5">{line}</p>;
            if (line.startsWith("*") && line.endsWith("*")) return <p key={i} className="text-xs opacity-60 italic mt-2">{line.replace(/\*/g, "")}</p>;
            if (line === "") return <div key={i} className="h-1" />;
            return <p key={i} className="mb-0.5">{line}</p>;
          })}
        </div>
        {msg.actions && msg.actions.length > 0 && !isUser && (
          <div className="flex flex-wrap gap-2 mt-1">
            {msg.actions.map((action) => (
              <button key={action.label} onClick={() => navigate(action.route)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity">
                <action.icon size={11} />
                {action.label}
                <ArrowRight size={10} />
              </button>
            ))}
          </div>
        )}
        <span className="text-xs text-[var(--muted-foreground)] px-1">
          {new Date(msg.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}

export default function Copilot() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<EnrichedMessage[]>([
    {
      id: "init",
      role: "assistant",
      content: `Hello! I'm NIECP Copilot — your AI regulatory assistant for **ABC Electronics Pvt Ltd**.\n\nI have access to your business profile, regulatory roadmap, compliance status, documents, and application data. Ask me anything about your regulatory journey.\n\nTry: *"What should I do next?"* for a personalized action plan.`,
      timestamp: new Date().toISOString(),
      sourceType: "AI INTERPRETATION",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: EnrichedMessage = { id: `u-${Date.now()}`, role: "user", content: text, timestamp: new Date().toISOString() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));
    const response = findResponse(text);
    const assistantMsg: EnrichedMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      content: response.content,
      timestamp: new Date().toISOString(),
      sourceType: response.sourceType,
      actions: response.actions,
    };
    setMessages((m) => [...m, assistantMsg]);
    setLoading(false);
  };

  const showSuggestions = messages.length <= 1;

  return (
    <div className="flex flex-col h-full" style={{ maxHeight: "calc(100vh - 52px)" }}>
      {/* Header */}
      <div className="bg-white border-b border-[var(--border)] px-5 py-3 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[var(--secondary)] border border-[var(--border)] flex items-center justify-center">
              <Bot size={17} className="text-[var(--primary)]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-semibold text-[var(--foreground)] text-sm">NIECP Copilot</h1>
                <span className="flex items-center gap-1 text-xs px-1.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full">
                  <Sparkles size={9} /> AI
                </span>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">Context: Business Profile + Regulatory Rules + Documents</p>
            </div>
          </div>
          <span className="text-xs font-mono text-[var(--muted-foreground)] hidden sm:block">Rule Engine + AI · DEMO</span>
        </div>
      </div>

      {/* Safety banner */}
      <div className="bg-amber-50 border-b border-amber-100 px-5 py-1.5 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <AlertCircle size={11} className="text-amber-600 shrink-0" />
          <p className="text-xs text-amber-700">
            Responses are labeled by source type. AI-generated interpretations must be verified against official government sources. NIECP Copilot does not provide legal advice.
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} navigate={navigate} />
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[var(--secondary)] border border-[var(--border)] flex items-center justify-center shrink-0 mt-1">
                <Bot size={14} className="text-[var(--primary)]" />
              </div>
              <div className="bg-white border border-[var(--border)] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                <Loader2 size={13} className="text-[var(--primary)] animate-spin" />
                <span className="text-sm text-[var(--muted-foreground)]">Analysing your regulatory context…</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Suggested questions */}
      {showSuggestions && (
        <div className="px-5 pb-3 shrink-0 border-t border-[var(--border)] bg-white">
          <div className="max-w-3xl mx-auto pt-3">
            <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">Quick Questions</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.slice(0, 5).map((q) => (
                <button key={q} onClick={() => sendMessage(q)}
                  className="text-xs px-3 py-1.5 bg-[var(--background)] border border-[var(--border)] rounded-full text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-[var(--border)] px-5 py-3 shrink-0">
        <div className="max-w-3xl mx-auto flex gap-3">
          <input
            className="flex-1 px-4 py-2.5 border border-[var(--border)] rounded-xl text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
            placeholder="Ask about approvals, readiness, compliance, schemes, or your application…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
            disabled={loading}
          />
          <button onClick={() => sendMessage(input)} disabled={!input.trim() || loading}
            className="w-10 h-10 bg-[var(--primary)] text-white rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-50 shrink-0">
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
