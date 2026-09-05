import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate, Outlet } from "react-router-dom";
import {
  LayoutDashboard, Building2, Map, ShieldCheck, Calendar, FileText,
  Landmark, FolderOpen, Bot, Bell, Settings, LogOut, ChevronLeft,
  ChevronRight, Menu, X, BadgeCheck, Search, ClipboardCheck, Users,
  Database, Globe, AlertTriangle, Activity
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { DEMO_APPROVALS, DEMO_COMPLIANCE, DEMO_DOCUMENTS } from "../data/demo";

interface NavItem {
  icon: React.ElementType;
  label: string;
  to: string;
  badge?: number;
}

const BUSINESS_NAV: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
  { icon: Building2, label: "My Business", to: "/business" },
  { icon: Map, label: "Regulatory Roadmap", to: "/roadmap" },
  { icon: ShieldCheck, label: "Approvals", to: "/approvals" },
  { icon: ClipboardCheck, label: "Application Readiness", to: "/readiness/app-001" },
  { icon: FileText, label: "Applications", to: "/applications" },
  { icon: FolderOpen, label: "Documents", to: "/documents" },
  { icon: Calendar, label: "Compliance", to: "/compliance" },
  { icon: Landmark, label: "Government Support", to: "/schemes" },
  { icon: Bot, label: "NIECP Copilot", to: "/copilot" },
  { icon: Bell, label: "Notifications", to: "/notifications", badge: 3 },
  { icon: Settings, label: "Settings", to: "/settings" },
];

const OFFICER_NAV: NavItem[] = [
  { icon: LayoutDashboard, label: "Officer Dashboard", to: "/dashboard" },
  { icon: FileText, label: "Applications", to: "/applications" },
  { icon: Bell, label: "Notifications", to: "/notifications" },
  { icon: Settings, label: "Settings", to: "/settings" },
];

const ADMIN_NAV: NavItem[] = [
  { icon: LayoutDashboard, label: "Admin Dashboard", to: "/dashboard" },
  { icon: Activity, label: "Engineering Validation", to: "/admin/validation" },
  { icon: Globe, label: "Integrations · NSWS", to: "/admin/integrations" },
  { icon: ShieldCheck, label: "Approvals", to: "/approvals" },
  { icon: Calendar, label: "Compliance Rules", to: "/compliance" },
  { icon: Landmark, label: "Gov. Schemes", to: "/schemes" },
  { icon: Globe, label: "Gov. Portals", to: "/schemes" },
  { icon: FileText, label: "Applications", to: "/applications" },
  { icon: FolderOpen, label: "Documents", to: "/documents" },
  { icon: Users, label: "Users", to: "/settings" },
  { icon: Database, label: "Audit Logs", to: "/settings" },
  { icon: Settings, label: "Settings", to: "/settings" },
];

const SEARCH_INDEX = [
  ...DEMO_APPROVALS.map((a) => ({ type: "approval", label: a.name, sub: a.department, path: `/approvals/${a.id}` })),
  ...DEMO_COMPLIANCE.map((c) => ({ type: "compliance", label: c.name, sub: c.category, path: "/compliance" })),
  ...DEMO_DOCUMENTS.map((d) => ({ type: "document", label: d.name, sub: d.type, path: "/documents" })),
  { type: "page", label: "Regulatory Roadmap", sub: "My personalized approval roadmap", path: "/roadmap" },
  { type: "page", label: "Application Readiness", sub: "Check readiness before applying", path: "/readiness/app-001" },
  { type: "page", label: "NIECP Copilot", sub: "AI regulatory assistant", path: "/copilot" },
  { type: "page", label: "Government Support", sub: "Scheme finder", path: "/schemes" },
  { type: "page", label: "Compliance Calendar", sub: "Upcoming deadlines", path: "/compliance" },
];

const TYPE_ICON: Record<string, string> = {
  approval: "🛡️", compliance: "📋", document: "📄", page: "🔗",
};

function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  const results = query.length >= 2
    ? SEARCH_INDEX.filter((item) =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.sub.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--background)] border border-[var(--border)] rounded-lg w-56 cursor-text"
        onClick={() => setOpen(true)}>
        <Search size={13} className="text-[var(--muted-foreground)] shrink-0" />
        <input
          className="bg-transparent text-xs outline-none flex-1 text-[var(--foreground)] placeholder-[var(--muted-foreground)]"
          placeholder="Search approvals, compliance…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
        {query && (
          <button onClick={() => { setQuery(""); setOpen(false); }} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
            <X size={12} />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 left-0 w-72 bg-white border border-[var(--border)] rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="px-3 py-2 border-b border-[var(--border)] bg-[var(--background)]">
            <p className="text-xs text-[var(--muted-foreground)]">{results.length} result{results.length !== 1 ? "s" : ""}</p>
          </div>
          {results.map((r, i) => (
            <button key={i} onClick={() => { navigate(r.path); setOpen(false); setQuery(""); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-[var(--background)] text-left border-b border-[var(--border)] last:border-0 transition-colors">
              <span className="text-base">{TYPE_ICON[r.type] || "🔗"}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[var(--foreground)] truncate">{r.label}</p>
                <p className="text-xs text-[var(--muted-foreground)] truncate">{r.sub}</p>
              </div>
              <span className="text-xs font-mono text-[var(--muted-foreground)] capitalize shrink-0">{r.type}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function EnvGuardBanner() {
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
  const isLocalhost = !apiUrl || apiUrl.includes("localhost") || apiUrl.includes("127.0.0.1");
  // Only show the banner in contexts where a backend is expected (not in pure demo/Figma Make preview)
  const isDemo = !apiUrl;
  if (isDemo) return null; // Demo mode — no banner needed, DEMO MODE badge in header covers it
  if (!isLocalhost) return null; // Production URL is configured — no warning
  return (
    <div className="shrink-0 flex items-center gap-2 px-4 py-2 bg-amber-50 border-b border-amber-200">
      <AlertTriangle size={12} className="text-amber-600 shrink-0" />
      <p className="text-xs text-amber-700 leading-tight">
        <strong>Environment warning:</strong> VITE_API_URL points to localhost ({apiUrl}). Set it to the production backend URL before deploying. No silent localhost fallback is permitted in production.
      </p>
    </div>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user?.role === "GOVERNMENT_OFFICER" ? OFFICER_NAV
    : user?.role === "ADMIN" ? ADMIN_NAV
    : BUSINESS_NAV;

  const handleLogout = () => { logout(); navigate("/"); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-[var(--border)] ${collapsed ? "justify-center" : ""}`}>
        <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center shrink-0">
          <BadgeCheck size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-display font-bold text-sm text-[var(--foreground)]">NIECP-AI</div>
            <div className="text-[10px] text-[var(--muted-foreground)] leading-none">Regulatory Intelligence</div>
          </div>
        )}
      </div>

      {/* Role banners */}
      {!collapsed && user?.role === "GOVERNMENT_OFFICER" && (
        <div className="mx-3 mt-3 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-xs font-bold text-orange-700">DEMO / INTERNAL PROTOTYPE</p>
        </div>
      )}
      {!collapsed && user?.role === "ADMIN" && (
        <div className="mx-3 mt-3 px-3 py-1.5 bg-purple-50 border border-purple-200 rounded-lg">
          <p className="text-xs font-bold text-purple-700">ADMIN ACCESS</p>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => (
          <NavLink key={`${item.to}-${item.label}`} to={item.to} onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                isActive ? "bg-[var(--secondary)] text-[var(--primary)]" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              } ${collapsed ? "justify-center" : ""}`
            }
          >
            <item.icon size={17} className="shrink-0" />
            {!collapsed && <span className="flex-1 text-sm">{item.label}</span>}
            {!collapsed && item.badge && (
              <span className="w-5 h-5 rounded-full bg-[var(--primary)] text-white text-xs flex items-center justify-center font-mono">{item.badge}</span>
            )}
            {collapsed && item.badge && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[var(--primary)]" />}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="border-t border-[var(--border)] p-2 shrink-0">
        {!collapsed && (
          <div className="px-3 py-2 mb-1">
            <p className="text-xs font-semibold text-[var(--foreground)] truncate">{user?.name}</p>
            <p className="text-xs text-[var(--muted-foreground)] truncate">{user?.email}</p>
            <span className="text-[10px] font-mono font-bold text-[var(--primary)]">{user?.role?.replace("_", " ")}</span>
          </div>
        )}
        <button onClick={handleLogout}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[var(--muted-foreground)] hover:bg-red-50 hover:text-red-600 transition-colors ${collapsed ? "justify-center" : ""}`}>
          <LogOut size={15} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-full bg-[var(--background)] relative">
      {/* Desktop sidebar */}
      <aside className={`hidden md:flex flex-col border-r border-[var(--border)] bg-white transition-all duration-200 shrink-0 ${collapsed ? "w-14" : "w-60"}`}>
        <SidebarContent />
      </aside>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="hidden md:flex absolute top-16 w-5 h-5 bg-white border border-[var(--border)] rounded-full items-center justify-center shadow-sm hover:shadow-md transition-shadow z-10"
        style={{ left: collapsed ? 46 : 228 }}
      >
        {collapsed ? <ChevronRight size={10} /> : <ChevronLeft size={10} />}
      </button>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 w-68 bg-white border-r border-[var(--border)] flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-13 bg-white border-b border-[var(--border)] flex items-center px-4 gap-4 shrink-0">
          <button className="md:hidden p-1" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="hidden sm:block flex-1">
            <GlobalSearch />
          </div>
          <div className="flex-1 sm:flex-none" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded">
              DEMO MODE · Tamil Nadu MVP
            </span>
          </div>
        </header>

        {/* Environment guard — visible when VITE_API_URL is missing or localhost */}
        {EnvGuardBanner()}

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
