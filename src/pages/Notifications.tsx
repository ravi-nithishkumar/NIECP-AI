import { useState } from "react";
import { Bell, AlertTriangle, Clock, CheckCircle2, Info, ExternalLink } from "lucide-react";
import { useToast } from "../components/Toast";

interface NotificationItem {
  id: number;
  type: "URGENT" | "WARNING" | "INFO" | "SUCCESS";
  title: string;
  body: string;
  time: string;
  read: boolean;
  actionLabel?: string;
  actionRoute?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 1, type: "URGENT", title: "E-Waste Annual Return is Overdue", body: "Your E-Waste Annual Return was due on 2025-03-31. File immediately to avoid penalties with TNPCB. Penalty under E-Waste (Management) Rules 2022 may apply.", time: "2 hours ago", read: false, actionLabel: "View Compliance", actionRoute: "/compliance" },
  { id: 2, type: "WARNING", title: "Factory License — Query Response Due in 4 Days", body: "A government query has been raised on your Factory License application (TN-LABOUR-2025-FAC-089234). Response deadline: March 15, 2025. Upload the updated factory layout plan.", time: "1 day ago", read: false, actionLabel: "View Application", actionRoute: "/applications" },
  { id: 3, type: "WARNING", title: "Fire Safety NOC Expiring in 18 Days", body: "Your Fire Safety NOC expires on May 15, 2025. Renew via the Tamil Nadu Fire & Rescue Services portal.", time: "2 days ago", read: false, actionLabel: "View Documents", actionRoute: "/documents" },
  { id: 4, type: "INFO", title: "GST Monthly Return Due in 10 Days", body: "GSTR-1 for March 2025 is due on April 11, 2025. File on the GST Portal (gst.gov.in).", time: "3 days ago", read: true },
  { id: 5, type: "INFO", title: "PF Monthly Contribution Due", body: "EPF Electronic Challan-cum-Return (ECR) for March 2025 is due on April 15, 2025. File on epfindia.gov.in.", time: "3 days ago", read: true },
  { id: 6, type: "SUCCESS", title: "Professional Tax Registration Approved", body: "Your Professional Tax Registration (TNCT-2025-PT-003456) has been approved. Certificate available on TN Commercial Tax portal.", time: "1 week ago", read: true },
  { id: 7, type: "INFO", title: "TIDCO Electronics Scheme — New Application Window", body: "The TIDCO Electronics Manufacturing Scheme has opened a new application window for FY 2025–26. Your business may be eligible for a 25% capital subsidy.", time: "1 week ago", read: true, actionLabel: "View Schemes", actionRoute: "/schemes" },
];

const TYPE_CONFIG = {
  URGENT: { icon: AlertTriangle, iconClass: "text-red-600", bgRead: "bg-white", bgUnread: "bg-red-50", borderRead: "border-[var(--border)]", borderUnread: "border-red-200" },
  WARNING: { icon: Clock, iconClass: "text-amber-600", bgRead: "bg-white", bgUnread: "bg-amber-50", borderRead: "border-[var(--border)]", borderUnread: "border-amber-200" },
  INFO: { icon: Info, iconClass: "text-blue-600", bgRead: "bg-white", bgUnread: "bg-blue-50", borderRead: "border-[var(--border)]", borderUnread: "border-blue-200" },
  SUCCESS: { icon: CheckCircle2, iconClass: "text-green-600", bgRead: "bg-white", bgUnread: "bg-green-50", borderRead: "border-[var(--border)]", borderUnread: "border-green-200" },
};

export default function Notifications() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markRead = (id: number) => {
    setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications((ns) => ns.map((n) => ({ ...n, read: true })));
    toast("success", "All notifications marked as read");
  };

  const dismiss = (id: number) => {
    setNotifications((ns) => ns.filter((n) => n.id !== id));
    toast("info", "Notification dismissed");
  };

  const displayed = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Bell size={20} className="text-[var(--primary)]" />
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">Notifications</h1>
        {unreadCount > 0 && (
          <span className="px-2 py-0.5 bg-[var(--primary)] text-white text-xs font-bold rounded-full">{unreadCount}</span>
        )}
        <div className="ml-auto flex items-center gap-3">
          <div className="flex border border-[var(--border)] rounded-lg overflow-hidden text-xs">
            {(["all", "unread"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 font-medium capitalize transition-colors ${filter === f ? "bg-[var(--primary)] text-white" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`}>
                {f}
              </button>
            ))}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead}
              className="text-xs text-[var(--primary)] hover:underline font-medium">
              Mark all read
            </button>
          )}
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="text-center py-16">
          <Bell size={32} className="text-[var(--muted-foreground)] mx-auto mb-3 opacity-40" />
          <p className="text-sm text-[var(--muted-foreground)]">{filter === "unread" ? "No unread notifications." : "No notifications."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((n) => {
            const config = TYPE_CONFIG[n.type];
            const Icon = config.icon;
            return (
              <div key={n.id}
                className={`flex gap-4 p-4 rounded-xl border transition-colors ${n.read ? `${config.borderRead} ${config.bgRead}` : `${config.borderUnread} ${config.bgUnread}`}`}
                onClick={() => !n.read && markRead(n.id)}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${n.read ? "bg-[var(--muted)]" : "bg-white"}`}>
                  <Icon size={16} className={config.iconClass} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className={`text-sm font-semibold leading-tight ${n.read ? "text-[var(--muted-foreground)]" : "text-[var(--foreground)]"}`}>
                      {!n.read && <span className="inline-block w-1.5 h-1.5 bg-[var(--primary)] rounded-full mr-2 mb-0.5" />}
                      {n.title}
                    </p>
                    <span className="text-xs text-[var(--muted-foreground)] shrink-0">{n.time}</span>
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{n.body}</p>
                  <div className="flex items-center gap-3 mt-2">
                    {n.actionLabel && (
                      <a href={n.actionRoute}
                        className="text-xs font-semibold text-[var(--primary)] hover:underline flex items-center gap-1">
                        {n.actionLabel} <ExternalLink size={10} />
                      </a>
                    )}
                    {!n.read && (
                      <button onClick={(e) => { e.stopPropagation(); markRead(n.id); }}
                        className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
                        Mark read
                      </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); dismiss(n.id); }}
                      className="text-xs text-[var(--muted-foreground)] hover:text-red-600 transition-colors ml-auto">
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 p-3 bg-[var(--muted)] rounded-xl">
        <p className="text-xs text-[var(--muted-foreground)]">
          <strong>Demo Mode:</strong> Notifications are generated from your regulatory profile and compliance data. In production, notifications would be delivered via email and in-app push. No external notification service is connected in this demo.
        </p>
      </div>
    </div>
  );
}
