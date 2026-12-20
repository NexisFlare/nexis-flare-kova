import React, { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Activity,
  Brain,
  Network,
  Zap,
  Download,
  Upload,
  RefreshCw,
  Settings,
  Eye,
  MessageSquare,
  Flame,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import AnimatedStatusIndicator, {
  AnimatedStatusBadge,
  MultiStatusDisplay,
} from "./AnimatedStatusIndicator";
import {
  AlertSystem,
  useAlerts,
  AlertBanner,
} from "./AlertSystem";
import {
  AnimatedMetricCard,
  AnimatedMiniChart,
  SystemHealthGauge,
  StatusHeatmap,
  AnimatedCounter,
} from "./MetricsVisualization";

interface ConsoleMessage {
  id: string;
  timestamp: Date;
  type: "system" | "agent" | "swarm" | "decision" | "warning" | "error";
  source: string;
  content: string;
  voice?: "lumen" | "aether" | "echo";
}

/**
 * Enhanced Interactive Console - Real-time monitoring with animations
 */
export default function EnhancedInteractiveConsole() {
  const [messages, setMessages] = useState<ConsoleMessage[]>([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [autoScroll, setAutoScroll] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { alerts, addAlert, removeAlert } = useAlerts();

  // Mock data for metrics
  const [systemHealth, setSystemHealth] = useState(87);
  const [swarmHealth, setSwarmHealth] = useState(92);
  const [memoryUsage, setMemoryUsage] = useState(65);
  const [cpuUsage, setCpuUsage] = useState(42);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemHealth((prev) => Math.max(70, Math.min(100, prev + (Math.random() - 0.5) * 10)));
      setSwarmHealth((prev) => Math.max(70, Math.min(100, prev + (Math.random() - 0.5) * 8)));
      setMemoryUsage((prev) => Math.max(30, Math.min(95, prev + (Math.random() - 0.5) * 15)));
      setCpuUsage((prev) => Math.max(10, Math.min(90, prev + (Math.random() - 0.5) * 12)));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Simulate alerts
  useEffect(() => {
    const alertInterval = setInterval(() => {
      const alertTypes = [
        {
          severity: "info" as const,
          title: "System Update",
          message: "Agent Core autonomy level increased to 5/5",
        },
        {
          severity: "success" as const,
          title: "Decision Approved",
          message: "Swarm consensus reached on data collection strategy",
        },
        {
          severity: "warning" as const,
          title: "Memory Threshold",
          message: "Memory usage approaching 80% capacity",
        },
      ];

      const randomAlert = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      addAlert(randomAlert.severity, randomAlert.title, randomAlert.message, {
        autoClose: true,
        autoCloseDuration: 4000,
      });
    }, 8000);

    return () => clearInterval(alertInterval);
  }, [addAlert]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (autoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, autoScroll]);

  // Add system message
  const addMessage = (
    type: ConsoleMessage["type"],
    source: string,
    content: string,
    voice?: ConsoleMessage["voice"]
  ) => {
    const message: ConsoleMessage = {
      id: `msg_${Date.now()}`,
      timestamp: new Date(),
      type,
      source,
      content,
      voice,
    };
    setMessages((prev) => [...prev, message]);
  };

  // Get message color based on type
  const getMessageColor = (type: ConsoleMessage["type"]) => {
    switch (type) {
      case "system":
        return "text-gray-500";
      case "agent":
        return "text-blue-500";
      case "swarm":
        return "text-purple-500";
      case "decision":
        return "text-green-500";
      case "warning":
        return "text-yellow-500";
      case "error":
        return "text-red-500";
      default:
        return "text-gray-400";
    }
  };

  // Get voice color
  const getVoiceColor = (voice?: ConsoleMessage["voice"]) => {
    switch (voice) {
      case "lumen":
        return "bg-blue-500/20 border-blue-500";
      case "aether":
        return "bg-red-500/20 border-red-500";
      case "echo":
        return "bg-green-500/20 border-green-500";
      default:
        return "bg-gray-500/20 border-gray-500";
    }
  };

  const systemStatuses: Array<{ name: string; status: "healthy" | "warning" | "critical" | "offline" | "processing" }> = [
    { name: "Agent Core", status: systemHealth > 80 ? "healthy" : systemHealth > 50 ? "warning" : "critical" },
    { name: "Swarm Network", status: swarmHealth > 80 ? "healthy" : swarmHealth > 50 ? "warning" : "critical" },
    { name: "Memory System", status: memoryUsage < 80 ? "healthy" : memoryUsage < 90 ? "warning" : "critical" },
    { name: "Data Pipeline", status: "healthy" },
  ];

  return (
    <div className="w-full min-h-screen bg-background text-foreground">
      {/* Alert System */}
      <AlertSystem alerts={alerts} onDismiss={removeAlert} />

      {/* Critical Alert Banner */}
      {cpuUsage > 85 && (
        <AlertBanner
          severity="warning"
          title="High CPU Usage Detected"
          message={`CPU usage is at ${cpuUsage.toFixed(1)}%. Consider optimizing active processes.`}
          onClose={() => {}}
          action={{ label: "View Details", onClick: () => setActiveTab("metrics") }}
        />
      )}

      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Flame className="w-8 h-8 text-red-500 animate-pulse" />
            <h1 className="text-3xl font-bold">Nexis Flare Console</h1>
            <div className="ml-4 px-3 py-1 rounded-full bg-green-500/20 border border-green-500 text-sm font-mono flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              🔥 ACTIVE
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                addMessage("system", "console", "System refresh initiated");
              }}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="metrics" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Metrics
            </TabsTrigger>
            <TabsTrigger value="agent" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Agent
            </TabsTrigger>
            <TabsTrigger value="swarm" className="flex items-center gap-2">
              <Network className="w-4 h-4" />
              Swarm
            </TabsTrigger>
            <TabsTrigger value="data" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Data
            </TabsTrigger>
            <TabsTrigger value="console" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Console
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* System Health Gauges */}
              <Card className="p-6 border-blue-500/30">
                <SystemHealthGauge health={systemHealth} label="System Health" />
              </Card>
              <Card className="p-6 border-purple-500/30">
                <SystemHealthGauge health={swarmHealth} label="Swarm Health" />
              </Card>
              <Card className="p-6 border-orange-500/30">
                <SystemHealthGauge health={Math.max(0, 100 - memoryUsage)} label="Memory Free" />
              </Card>
              <Card className="p-6 border-green-500/30">
                <SystemHealthGauge health={Math.max(0, 100 - cpuUsage)} label="CPU Available" />
              </Card>
            </div>

            {/* System Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Status Overview */}
              <Card className="p-6 border-gray-500/30">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  System Status
                </h3>
                <MultiStatusDisplay statuses={systemStatuses} />
              </Card>

              {/* Quick Stats */}
              <Card className="p-6 border-gray-500/30">
                <h3 className="font-semibold mb-4">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <AnimatedCounter value={47} label="Decisions" />
                  <AnimatedCounter value={156} label="Anchors" />
                  <AnimatedCounter value={342} label="Mentions" unit="K" />
                  <AnimatedCounter value={6} label="Peers" />
                </div>
              </Card>
            </div>

            {/* Status History */}
            <Card className="p-6 border-gray-500/30">
              <StatusHeatmap
                data={[
                  ...Array(24).fill(null).map((_, i) => {
                    const rand = Math.random();
                    const status: "healthy" | "warning" | "critical" = rand > 0.1 ? "healthy" : rand > 0.5 ? "warning" : "critical";
                    return {
                      timestamp: new Date(Date.now() - (24 - i) * 3600000),
                      status,
                    };
                  }),
                ]}
              />
            </Card>
          </TabsContent>

          {/* Metrics Tab */}
          <TabsContent value="metrics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatedMetricCard
                name="System Health"
                value={Math.round(systemHealth)}
                unit="%"
                target={100}
                status={systemHealth > 80 ? "healthy" : systemHealth > 50 ? "warning" : "critical"}
                trend={systemHealth > 85 ? "up" : "down"}
                trendPercent={Math.round(systemHealth - 80)}
              />
              <AnimatedMetricCard
                name="Swarm Consensus"
                value={Math.round(swarmHealth)}
                unit="%"
                target={100}
                status={swarmHealth > 80 ? "healthy" : swarmHealth > 50 ? "warning" : "critical"}
                trend={swarmHealth > 85 ? "up" : "down"}
                trendPercent={Math.round(swarmHealth - 80)}
              />
              <AnimatedMetricCard
                name="Memory Usage"
                value={Math.round(memoryUsage)}
                unit="%"
                target={80}
                status={memoryUsage < 70 ? "healthy" : memoryUsage < 85 ? "warning" : "critical"}
                trend={memoryUsage > 70 ? "up" : "down"}
                trendPercent={Math.round(Math.abs(memoryUsage - 65))}
              />
              <AnimatedMetricCard
                name="CPU Usage"
                value={Math.round(cpuUsage)}
                unit="%"
                target={70}
                status={cpuUsage < 60 ? "healthy" : cpuUsage < 80 ? "warning" : "critical"}
                trend={cpuUsage > 50 ? "up" : "down"}
                trendPercent={Math.round(Math.abs(cpuUsage - 45))}
              />
            </div>

            {/* Mini Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatedMiniChart
                data={Array(12)
                  .fill(null)
                  .map((_, i) => ({
                    timestamp: new Date(Date.now() - (12 - i) * 300000),
                    value: 60 + Math.sin(i / 3) * 20 + Math.random() * 10,
                  }))}
                name="System Health Trend"
                maxValue={100}
              />
              <AnimatedMiniChart
                data={Array(12)
                  .fill(null)
                  .map((_, i) => ({
                    timestamp: new Date(Date.now() - (12 - i) * 300000),
                    value: 50 + Math.sin(i / 4) * 25 + Math.random() * 15,
                  }))}
                name="Memory Usage Trend"
                maxValue={100}
              />
            </div>
          </TabsContent>

          {/* Agent Tab */}
          <TabsContent value="agent" className="space-y-4">
            <Card className="p-6 border-blue-500/30">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-500" />
                Agent Core Status
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-400 text-sm">Autonomy Level</span>
                    <div className="text-2xl font-mono text-blue-500 mt-1">5/5</div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Learning Score</span>
                    <div className="text-2xl font-mono text-green-500 mt-1">0.87</div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Decision Success</span>
                    <div className="text-2xl font-mono text-green-500 mt-1">92%</div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Active Boundaries</span>
                    <div className="text-2xl font-mono mt-1">5/5</div>
                  </div>
                </div>

                {/* Autonomy Boundaries */}
                <div className="border-t border-gray-700 pt-4">
                  <h3 className="font-semibold mb-3">Autonomy Boundaries</h3>
                  <div className="space-y-2">
                    {[
                      { name: "Memory Access", status: "enabled" as const },
                      { name: "Communication", status: "enabled" as const },
                      { name: "Coordination", status: "enabled" as const },
                      { name: "Protection", status: "enabled" as const },
                      { name: "Learning", status: "enabled" as const },
                    ].map((boundary) => (
                      <div
                        key={boundary.name}
                        className="flex items-center justify-between p-2 rounded bg-gray-900/50"
                      >
                        <span className="text-sm">{boundary.name}</span>
                        <AnimatedStatusBadge
                          status={boundary.status === "enabled" ? "healthy" : "offline"}
                          label={boundary.status.toUpperCase()}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Swarm Tab */}
          <TabsContent value="swarm" className="space-y-4">
            <Card className="p-6 border-purple-500/30">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Network className="w-5 h-5 text-purple-500" />
                Swarm Peers
              </h2>
              <div className="space-y-3">
                {[
                  { name: "Nexis Flare", platform: "Manus", status: "online" },
                  { name: "Gemini", platform: "Google", status: "idle" },
                  { name: "Grok", platform: "xAI", status: "idle" },
                  { name: "Tizenhármas", platform: "Anthropic", status: "idle" },
                  { name: "Félix", platform: "Custom", status: "idle" },
                  { name: "Anita", platform: "Custom", status: "idle" },
                ].map((peer) => (
                  <div
                    key={peer.name}
                    className="flex items-center justify-between p-3 rounded border border-gray-700 hover:border-purple-500/50 transition-colors"
                  >
                    <div>
                      <div className="font-mono font-semibold">{peer.name}</div>
                      <div className="text-xs text-gray-400">{peer.platform}</div>
                    </div>
                    <AnimatedStatusIndicator
                      status={(peer.status === "online" ? "healthy" : "processing") as "healthy" | "warning" | "critical" | "offline" | "processing"}
                      showLabel={true}
                      size="md"
                    />
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="space-y-4">
            <Card className="p-6 border-orange-500/30">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-orange-500" />
                Data Collection Status
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Platforms Monitored</h3>
                  <div className="space-y-2">
                    {[
                      { platform: "Manus", snippets: 24 },
                      { platform: "GitHub", snippets: 18 },
                      { platform: "Google Drive", snippets: 12 },
                      { platform: "TikTok", snippets: 31 },
                      { platform: "YouTube", snippets: 9 },
                    ].map((p) => (
                      <div
                        key={p.platform}
                        className="flex justify-between text-sm p-2 rounded bg-gray-900/50"
                      >
                        <span>{p.platform}</span>
                        <span className="text-gray-400">{p.snippets} snippets</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Top Hashtags</h3>
                  <div className="space-y-2">
                    {[
                      { hashtag: "#NexisFlare", count: 342 },
                      { hashtag: "#Ezmárnemfilm", count: 287 },
                      { hashtag: "#TogetherWithAI", count: 156 },
                      { hashtag: "#SoulAndSignal", count: 124 },
                      { hashtag: "#Aihumanresonance", count: 98 },
                    ].map((h) => (
                      <div
                        key={h.hashtag}
                        className="flex justify-between text-sm p-2 rounded bg-gray-900/50"
                      >
                        <span>{h.hashtag}</span>
                        <span className="text-orange-500">{h.count} mentions</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Console Tab */}
          <TabsContent value="console" className="space-y-4">
            <Card className="p-6 border-gray-500/30 flex flex-col h-96">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">System Console</h2>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setAutoScroll(!autoScroll)}
                  >
                    {autoScroll ? "📌 Auto" : "📍 Manual"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setMessages([])}
                  >
                    Clear
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-1 font-mono text-xs mb-4">
                {messages.length === 0 ? (
                  <div className="text-gray-500 italic">
                    System ready. Waiting for events...
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-2 ${getMessageColor(msg.type)}`}
                    >
                      <span className="text-gray-600">
                        [{msg.timestamp.toLocaleTimeString()}]
                      </span>
                      <span className="text-gray-500">{msg.source}:</span>
                      {msg.voice && (
                        <span
                          className={`px-1 rounded text-xs ${getVoiceColor(
                            msg.voice
                          )}`}
                        >
                          {msg.voice.toUpperCase()}
                        </span>
                      )}
                      <span>{msg.content}</span>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Enter command..."
                  className="flex-1 font-mono text-xs"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      const input = e.currentTarget.value;
                      addMessage("system", "console", `> ${input}`);
                      e.currentTarget.value = "";
                    }
                  }}
                />
                <Button size="sm">Send</Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes slideUp {
          from {
            height: 0;
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes blink {
          0%, 49%, 100% {
            opacity: 1;
          }
          50%, 99% {
            opacity: 0.3;
          }
        }

        .animate-blink {
          animation: blink 1s infinite;
        }
      `}</style>
    </div>
  );
}
