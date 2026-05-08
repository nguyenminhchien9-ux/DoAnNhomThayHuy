import React, { useState } from "react";
import { mockAlerts } from "@/data/mockData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, AlertTriangle, Info, AlertCircle } from "lucide-react";

// ===== TYPE LOCAL (match UI) =====
type AlertItem = {
  id: number;
  title: string;
  message: string;
  severity: "info" | "warning" | "critical";
  createdAt: string;
  isRead: boolean;
};

// ===== CONFIG =====
const severityConfig = {
  info: {
    icon: Info,
    color: "bg-blue-500/10 text-blue-500",
    badge: "bg-blue-500/10 text-blue-500",
  },
  warning: {
    icon: AlertTriangle,
    color: "bg-yellow-500/10 text-yellow-500",
    badge: "bg-yellow-500/10 text-yellow-500",
  },
  critical: {
    icon: AlertCircle,
    color: "bg-red-500/10 text-red-500",
    badge: "bg-red-500/10 text-red-500",
  },
};

const severityLabels = {
  info: "Thông tin",
  warning: "Cảnh báo",
  critical: "Nghiêm trọng",
};

const Alerts: React.FC = () => {
  // 🔥 map mockData → đúng format UI
  const initialAlerts: AlertItem[] = mockAlerts.map((a: any) => ({
    id: a.id,
    title: a.title,
    message: a.message,
    severity:
      a.type === "error"
        ? "critical"
        : a.type === "warning"
        ? "warning"
        : "info",
    createdAt: a.date,
    isRead: false,
  }));

  const [alerts, setAlerts] = useState<AlertItem[]>(initialAlerts);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

  const filtered = alerts.filter((a) => {
    if (filter === "unread") return !a.isRead;
    if (filter === "read") return a.isRead;
    return true;
  });

  const markRead = (id: number) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isRead: true } : a))
    );
  };

  const markAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Cảnh báo & Thông báo</h1>
        <Button variant="outline" size="sm" onClick={markAllRead}>
          <Check className="h-4 w-4 mr-2" />
          Đánh dấu tất cả đã đọc
        </Button>
      </div>

      {/* FILTER */}
      <div className="flex gap-2">
        {(["all", "unread", "read"] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f === "all"
              ? "Tất cả"
              : f === "unread"
              ? `Chưa đọc (${alerts.filter((a) => !a.isRead).length})`
              : "Đã đọc"}
          </Button>
        ))}
      </div>

      {/* LIST */}
      <div className="space-y-3">
        {filtered.map((alert) => {
          const config = severityConfig[alert.severity];
          const Icon = config.icon;

          return (
            <div
              key={alert.id}
              className={`flex gap-4 p-4 border rounded-lg ${
                !alert.isRead ? "border-l-4 border-blue-500" : ""
              }`}
            >
              <div
                className={`h-10 w-10 flex items-center justify-center rounded ${config.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <div className="flex-1">
                <div className="flex justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{alert.title}</h3>
                      <Badge className={config.badge}>
                        {severityLabels[alert.severity]}
                      </Badge>
                      {!alert.isRead && (
                        <span className="h-2 w-2 bg-blue-500 rounded-full" />
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground">
                      {alert.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {alert.createdAt}
                    </p>
                  </div>

                  {!alert.isRead && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markRead(alert.id)}
                    >
                      Đánh dấu đã đọc
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            Không có cảnh báo
          </div>
        )}
      </div>
    </div>
  );
};

export default Alerts;