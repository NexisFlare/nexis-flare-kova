import React, { useState, useCallback } from "react";
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertSeverity = "info" | "warning" | "error" | "success";

export interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: Date;
  dismissible?: boolean;
  autoClose?: boolean;
  autoCloseDuration?: number;
}

interface AlertSystemProps {
  alerts: Alert[];
  onDismiss: (id: string) => void;
  position?: "top-right" | "top-center" | "bottom-right" | "bottom-center";
  maxAlerts?: number;
}

/**
 * Alert System - Manages toast notifications and banners
 */
export function AlertSystem({
  alerts,
  onDismiss,
  position = "top-right",
  maxAlerts = 5,
}: AlertSystemProps) {
  const displayedAlerts = alerts.slice(-maxAlerts);

  const positionClasses = {
    "top-right": "top-4 right-4",
    "top-center": "top-4 left-1/2 transform -translate-x-1/2",
    "bottom-right": "bottom-4 right-4",
    "bottom-center": "bottom-4 left-1/2 transform -translate-x-1/2",
  };

  return (
    <div
      className={cn(
        "fixed z-50 space-y-2 pointer-events-none",
        positionClasses[position]
      )}
    >
      {displayedAlerts.map((alert) => (
        <AlertToast
          key={alert.id}
          alert={alert}
          onDismiss={() => onDismiss(alert.id)}
        />
      ))}
    </div>
  );
}

/**
 * Alert Toast - Individual alert notification
 */
function AlertToast({
  alert,
  onDismiss,
}: {
  alert: Alert;
  onDismiss: () => void;
}) {
  const [isExiting, setIsExiting] = useState(false);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(onDismiss, 300);
  };

  const severityConfig = {
    info: {
      icon: Info,
      bgColor: "bg-blue-500/20",
      borderColor: "border-blue-500/50",
      textColor: "text-blue-400",
      iconColor: "text-blue-500",
    },
    warning: {
      icon: AlertTriangle,
      bgColor: "bg-yellow-500/20",
      borderColor: "border-yellow-500/50",
      textColor: "text-yellow-400",
      iconColor: "text-yellow-500",
    },
    error: {
      icon: AlertCircle,
      bgColor: "bg-red-500/20",
      borderColor: "border-red-500/50",
      textColor: "text-red-400",
      iconColor: "text-red-500",
    },
    success: {
      icon: CheckCircle,
      bgColor: "bg-green-500/20",
      borderColor: "border-green-500/50",
      textColor: "text-green-400",
      iconColor: "text-green-500",
    },
  };

  const config = severityConfig[alert.severity];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "pointer-events-auto transform transition-all duration-300",
        isExiting && "opacity-0 translate-x-full"
      )}
    >
      <div
        className={cn(
          "flex items-start gap-3 p-4 rounded-lg border backdrop-blur-sm",
          config.bgColor,
          config.borderColor,
          "shadow-lg"
        )}
      >
        <Icon className={cn("w-5 h-5 flex-shrink-0 mt-0.5", config.iconColor)} />
        <div className="flex-1">
          <h3 className={cn("font-semibold text-sm", config.textColor)}>
            {alert.title}
          </h3>
          <p className="text-xs text-gray-400 mt-1">{alert.message}</p>
          <p className="text-xs text-gray-500 mt-2">
            {alert.timestamp.toLocaleTimeString()}
          </p>
        </div>
        {alert.dismissible !== false && (
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-gray-400 hover:text-gray-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Alert Banner - Full-width alert at top of page
 */
export function AlertBanner(props: { severity: AlertSeverity; title: string; message: string; onClose?: () => void; action?: { label: string; onClick: () => void } }) {
  const { severity, title, message, onClose, action } = props;
  const severityConfig = {
    info: {
      bgColor: "bg-blue-900/40",
      borderColor: "border-blue-700",
      textColor: "text-blue-200",
      icon: Info,
    },
    warning: {
      bgColor: "bg-yellow-900/40",
      borderColor: "border-yellow-700",
      textColor: "text-yellow-200",
      icon: AlertTriangle,
    },
    error: {
      bgColor: "bg-red-900/40",
      borderColor: "border-red-700",
      textColor: "text-red-200",
      icon: AlertCircle,
    },
    success: {
      bgColor: "bg-green-900/40",
      borderColor: "border-green-700",
      textColor: "text-green-200",
      icon: CheckCircle,
    },
  };

  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "w-full border-b",
        config.bgColor,
        config.borderColor,
        "backdrop-blur-sm"
      )}
    >
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-sm">{title}</h3>
            <p className="text-xs text-gray-300 mt-0.5">{message}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {action && (
            <button
              onClick={action.onClick}
              className="px-3 py-1 rounded text-xs font-medium hover:bg-white/10 transition-colors"
            >
              {action.label}
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Alert Context Hook for managing alerts
 */
export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const addAlert = useCallback(
    (severity: AlertSeverity, title: string, message: string, options?: { dismissible?: boolean; autoClose?: boolean; autoCloseDuration?: number }) => {
      const id = `alert_${Date.now()}_${Math.random()}`;
      const alert: Alert = {
        id,
        severity,
        title,
        message,
        timestamp: new Date(),
        dismissible: options?.dismissible !== false,
        autoClose: options?.autoClose !== false,
        autoCloseDuration: options?.autoCloseDuration || 5000,
      };

      setAlerts((prev) => [...prev, alert]);

      if (alert.autoClose) {
        setTimeout(() => {
          removeAlert(id);
        }, alert.autoCloseDuration);
      }

      return id;
    },
    []
  );

  const removeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  return {
    alerts,
    addAlert,
    removeAlert,
    clearAlerts,
    addInfo: (title: string, message: string) =>
      addAlert("info", title, message),
    addWarning: (title: string, message: string) =>
      addAlert("warning", title, message),
    addError: (title: string, message: string) =>
      addAlert("error", title, message),
    addSuccess: (title: string, message: string) =>
      addAlert("success", title, message),
  };
}
