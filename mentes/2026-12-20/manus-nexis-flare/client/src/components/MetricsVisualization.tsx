import React, { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricPoint {
  timestamp: Date;
  value: number;
}

interface MetricConfig {
  name: string;
  unit: string;
  current: number;
  target: number;
  history: MetricPoint[];
  status: "healthy" | "warning" | "critical";
  trend: "up" | "down" | "stable";
  trendPercent: number;
}

/**
 * Animated Metric Card - Shows single metric with trend
 */
export function AnimatedMetricCard({
  name,
  value,
  unit,
  target,
  status,
  trend,
  trendPercent,
  className,
}: {
  name: string;
  value: number;
  unit: string;
  target: number;
  status: "healthy" | "warning" | "critical";
  trend: "up" | "down" | "stable";
  trendPercent: number;
  className?: string;
}) {
  const statusColors = {
    healthy: "text-green-400 bg-green-500/10",
    warning: "text-yellow-400 bg-yellow-500/10",
    critical: "text-red-400 bg-red-500/10",
  };

  const trendColors = {
    up: "text-red-400",
    down: "text-green-400",
    stable: "text-gray-400",
  };

  const progressPercent = (value / target) * 100;

  return (
    <div
      className={cn(
        "p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors",
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-300">{name}</h3>
          <p className="text-xs text-gray-500 mt-1">Target: {target}{unit}</p>
        </div>
        <div className={cn("px-2 py-1 rounded text-xs font-mono", statusColors[status])}>
          {status.toUpperCase()}
        </div>
      </div>

      <div className="space-y-3">
        {/* Current Value */}
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white">{value}</span>
          <span className="text-sm text-gray-400">{unit}</span>
          <div className={cn("flex items-center gap-1 ml-auto", trendColors[trend])}>
            {trend === "up" && <TrendingUp className="w-4 h-4" />}
            {trend === "down" && <TrendingDown className="w-4 h-4" />}
            {trend === "stable" && <Activity className="w-4 h-4" />}
            <span className="text-xs font-mono">{trendPercent}%</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
          <div
            className={cn(
              "h-full transition-all duration-500 ease-out",
              status === "healthy"
                ? "bg-green-500"
                : status === "warning"
                  ? "bg-yellow-500"
                  : "bg-red-500"
            )}
            style={{ width: `${Math.min(progressPercent, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Animated Mini Chart - Shows metric history as animated bars
 */
export function AnimatedMiniChart({
  data,
  name,
  maxValue,
  className,
}: {
  data: MetricPoint[];
  name: string;
  maxValue: number;
  className?: string;
}) {
  const displayData = data.slice(-12); // Last 12 points

  return (
    <div className={cn("p-4 rounded-lg border border-gray-700", className)}>
      <h3 className="text-sm font-semibold text-gray-300 mb-3">{name}</h3>
      <div className="flex items-end gap-1 h-20">
        {displayData.map((point, idx) => {
          const height = (point.value / maxValue) * 100;
          return (
            <div
              key={idx}
              className="flex-1 bg-blue-500/30 rounded-t hover:bg-blue-500/50 transition-all duration-300 group relative"
              style={{
                height: `${Math.max(height, 5)}%`,
                animation: `slideUp 0.5s ease-out ${idx * 0.05}s both`,
              }}
            >
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {point.value}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span>{displayData[0]?.timestamp.toLocaleTimeString() || "-"}</span>
        <span>{displayData[displayData.length - 1]?.timestamp.toLocaleTimeString() || "-"}</span>
      </div>
    </div>
  );
}

/**
 * System Health Gauge - Circular progress indicator
 */
export function SystemHealthGauge({
  health,
  label,
  className,
}: {
  health: number; // 0-100
  label: string;
  className?: string;
}) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (health / 100) * circumference;

  const healthColor =
    health >= 80 ? "#10b981" : health >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative w-32 h-32">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#374151"
            strokeWidth="2"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={healthColor}
            strokeWidth="2"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{health}%</span>
          <span className="text-xs text-gray-400">Health</span>
        </div>
      </div>
      <p className="text-sm text-gray-300 mt-3">{label}</p>
    </div>
  );
}

/**
 * Real-time Status Heatmap - Shows system status over time
 */
export function StatusHeatmap({
  data,
  className,
}: {
  data: Array<{ timestamp: Date; status: "healthy" | "warning" | "critical" }>;
  className?: string;
}) {
  const statusColors = {
    healthy: "bg-green-500",
    warning: "bg-yellow-500",
    critical: "bg-red-500",
  };

  const displayData = data.slice(-24); // Last 24 hours

  return (
    <div className={cn("p-4 rounded-lg border border-gray-700", className)}>
      <h3 className="text-sm font-semibold text-gray-300 mb-3">Status History</h3>
      <div className="grid grid-cols-12 gap-1">
        {displayData.map((item, idx) => (
          <div
            key={idx}
            className={cn(
              "h-6 rounded transition-all duration-300 hover:scale-110 cursor-pointer group relative",
              statusColors[item.status]
            )}
            title={item.timestamp.toLocaleTimeString()}
          >
            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {item.timestamp.toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Animated Counter - Counts up to target value
 */
export function AnimatedCounter({
  value,
  label,
  unit = "",
  duration = 1000,
  className,
}: {
  value: number;
  label: string;
  unit?: string;
  duration?: number;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationId: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      setDisplayValue(Math.floor(value * progress));

      if (progress < 1) {
        animationId = requestAnimationFrame(animate);
      }
    };

    animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, [value, duration]);

  return (
    <div className={cn("text-center", className)}>
      <div className="text-3xl font-bold text-white">
        {displayValue}
        <span className="text-lg text-gray-400 ml-1">{unit}</span>
      </div>
      <p className="text-sm text-gray-400 mt-2">{label}</p>
    </div>
  );
}
