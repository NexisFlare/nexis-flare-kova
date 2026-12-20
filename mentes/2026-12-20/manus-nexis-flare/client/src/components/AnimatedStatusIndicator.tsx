import React from "react";
import { cn } from "@/lib/utils";

export type StatusLevel = "healthy" | "warning" | "critical" | "offline" | "processing";

interface AnimatedStatusIndicatorProps {
  status: StatusLevel;
  label?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  showLabel?: boolean;
  className?: string;
}

/**
 * Animated Status Indicator Component
 * Displays system status with visual animations
 * - Healthy: Green, slow pulse
 * - Warning: Yellow, medium pulse
 * - Critical: Red, fast blink
 * - Offline: Gray, no animation
 * - Processing: Blue, rotation
 */
export default function AnimatedStatusIndicator({
  status,
  label,
  size = "md",
  animated = true,
  showLabel = true,
  className,
}: AnimatedStatusIndicatorProps) {
  // Size classes
  const sizeClasses = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4",
  };

  // Status color classes
  const statusColorClasses = {
    healthy: "bg-green-500",
    warning: "bg-yellow-500",
    critical: "bg-red-500",
    offline: "bg-gray-500",
    processing: "bg-blue-500",
  };

  // Animation classes
  const animationClasses = {
    healthy: "animate-pulse",
    warning: "animate-pulse",
    critical: "animate-blink",
    offline: "",
    processing: "animate-spin",
  };

  // Status labels
  const statusLabels = {
    healthy: "Healthy",
    warning: "Warning",
    critical: "Critical",
    offline: "Offline",
    processing: "Processing",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        {/* Outer glow ring for critical/warning */}
        {(status === "critical" || status === "warning") && (
          <div
            className={cn(
              "absolute inset-0 rounded-full",
              status === "critical"
                ? "bg-red-500/20 animate-pulse"
                : "bg-yellow-500/20 animate-pulse"
            )}
            style={{
              width: size === "sm" ? "12px" : size === "md" ? "16px" : "20px",
              height: size === "sm" ? "12px" : size === "md" ? "16px" : "20px",
            }}
          />
        )}

        {/* Main indicator dot */}
        <div
          className={cn(
            sizeClasses[size],
            statusColorClasses[status],
            animated && animationClasses[status],
            "rounded-full"
          )}
        />
      </div>

      {showLabel && (
        <span className="text-xs font-medium text-gray-400">
          {label || statusLabels[status]}
        </span>
      )}
    </div>
  );
}

/**
 * Animated Status Badge - Larger status display
 */
export function AnimatedStatusBadge({
  status,
  label,
  className,
}: {
  status: StatusLevel;
  label?: string;
  className?: string;
}) {
  const statusColors = {
    healthy: "bg-green-500/20 text-green-400 border-green-500/50",
    warning: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
    critical: "bg-red-500/20 text-red-400 border-red-500/50",
    offline: "bg-gray-500/20 text-gray-400 border-gray-500/50",
    processing: "bg-blue-500/20 text-blue-400 border-blue-500/50",
  };

  const statusLabels = {
    healthy: "✓ Healthy",
    warning: "⚠ Warning",
    critical: "✗ Critical",
    offline: "⊘ Offline",
    processing: "⟳ Processing",
  };

  return (
    <div
      className={cn(
        "px-3 py-1 rounded-full border text-xs font-mono",
        statusColors[status],
        className
      )}
    >
      {label || statusLabels[status]}
    </div>
  );
}

/**
 * Multi-Status Display - Shows multiple system statuses
 */
export function MultiStatusDisplay({
  statuses,
  className,
}: {
  statuses: Array<{ name: string; status: StatusLevel }>;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {statuses.map((item) => (
        <div key={item.name} className="flex items-center justify-between">
          <span className="text-xs text-gray-400">{item.name}</span>
          <AnimatedStatusIndicator
            status={item.status}
            showLabel={false}
            size="sm"
          />
        </div>
      ))}
    </div>
  );
}
