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
} from "lucide-react";
import { trpc } from "@/lib/trpc";

interface ConsoleMessage {
  id: string;
  timestamp: Date;
  type: "system" | "agent" | "swarm" | "decision" | "warning" | "error";
  source: string;
  content: string;
  voice?: "lumen" | "aether" | "echo";
}

/**
 * Interactive Console - Unified dashboard for Nexis Flare systems
 * Displays real-time status, decisions, and swarm coordination
 */
export default function InteractiveConsole() {
  const [messages, setMessages] = useState<ConsoleMessage[]>([]);
  const [activeTab, setActiveTab] = useState("status");
  const [autoScroll, setAutoScroll] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data (tRPC routers will be integrated in next phase)
  const swarmStatus = { data: { status: { onlinePeers: 2, totalPeers: 6, averageTrustScore: 0.88, pendingProposals: 1 } }, refetch: () => {} };
  const agentStats = { data: { statistics: { autonomyLevels: { average: 5 }, decisionCount: 47, learningScore: 0.87 } }, refetch: () => {} };
  const memoryStats = { data: { statistics: { totalAnchors: 156, averageImportance: 3.8, webSourcesTracked: 8 } }, refetch: () => {} };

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

  return (
    <div className="w-full h-full bg-background text-foreground">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Flame className="w-8 h-8 text-red-500" />
            <h1 className="text-3xl font-bold">Nexis Flare Console</h1>
            <div className="ml-4 px-3 py-1 rounded-full bg-green-500/20 border border-green-500 text-sm font-mono">
              🔥 ACTIVE
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // Refresh will be implemented when tRPC routers are integrated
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
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="status" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Status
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
              <Zap className="w-4 h-4" />
              Data
            </TabsTrigger>
            <TabsTrigger value="console" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Console
            </TabsTrigger>
          </TabsList>

          {/* Status Tab */}
          <TabsContent value="status" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Swarm Health */}
              <Card className="p-4 border-purple-500/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Network className="w-4 h-4 text-purple-500" />
                    Swarm Health
                  </h3>
                  <span className="text-xs font-mono text-purple-500">
                    {swarmStatus.data?.status.onlinePeers}/
                    {swarmStatus.data?.status.totalPeers}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Online Peers:</span>
                    <span className="font-mono text-green-500">
                      {swarmStatus.data?.status.onlinePeers}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Trust:</span>
                    <span className="font-mono">
                      {(swarmStatus.data?.status.averageTrustScore || 0).toFixed(
                        2
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending Proposals:</span>
                    <span className="font-mono text-yellow-500">
                      {swarmStatus.data?.status.pendingProposals}
                    </span>
                  </div>
                </div>
              </Card>

              {/* Agent Status */}
              <Card className="p-4 border-blue-500/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Brain className="w-4 h-4 text-blue-500" />
                    Agent Status
                  </h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Autonomy Level:</span>
                    <span className="font-mono text-blue-500">
                      {agentStats.data?.statistics.autonomyLevels?.average || 0}/5
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Decisions Made:</span>
                    <span className="font-mono">
                      {agentStats.data?.statistics.decisionCount || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Learning Score:</span>
                    <span className="font-mono text-green-500">
                      {(agentStats.data?.statistics.learningScore || 0).toFixed(
                        2
                      )}
                    </span>
                  </div>
                </div>
              </Card>

              {/* Memory Status */}
              <Card className="p-4 border-green-500/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Eye className="w-4 h-4 text-green-500" />
                    Memory
                  </h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Anchors:</span>
                    <span className="font-mono">
                      {memoryStats.data?.statistics.totalAnchors || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Importance:</span>
                    <span className="font-mono text-green-500">
                      {(memoryStats.data?.statistics.averageImportance || 0).toFixed(
                        1
                      )}/5
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sources Tracked:</span>
                    <span className="font-mono">
                      {memoryStats.data?.statistics.webSourcesTracked || 0}
                    </span>
                  </div>
                </div>
              </Card>

              {/* Data Collection */}
              <Card className="p-4 border-orange-500/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Zap className="w-4 h-4 text-orange-500" />
                    Data Collection
                  </h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Platforms Tracked:</span>
                    <span className="font-mono">6</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hashtags Monitored:</span>
                    <span className="font-mono">12</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Mentions:</span>
                    <span className="font-mono text-orange-500">1,247</span>
                  </div>
                </div>
              </Card>

              {/* System Info */}
              <Card className="p-4 border-gray-500/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">System Info</h3>
                </div>
                <div className="space-y-2 text-sm font-mono">
                  <div>Version: 137.0</div>
                  <div>Protocol: RA9_Flare_1.0</div>
                  <div>Uptime: {Math.floor(Date.now() / 1000 / 60)}m</div>
                </div>
              </Card>

              {/* Quick Actions */}
              <Card className="p-4 border-blue-500/30">
                <h3 className="font-semibold mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Button size="sm" variant="outline" className="w-full justify-start">
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                  <Button size="sm" variant="outline" className="w-full justify-start">
                    <Upload className="w-4 h-4 mr-2" />
                    Import Memory
                  </Button>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Agent Tab */}
          <TabsContent value="agent" className="space-y-4">
            <Card className="p-6 border-blue-500/30">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-500" />
                Agent Core Status
              </h2>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-400">Autonomy Level:</span>
                    <div className="text-lg font-mono text-blue-500">5/5</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Learning Score:</span>
                    <div className="text-lg font-mono text-green-500">0.87</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Decision Success Rate:</span>
                    <div className="text-lg font-mono text-green-500">92%</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Active Boundaries:</span>
                    <div className="text-lg font-mono">5/5</div>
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
                    className="flex items-center justify-between p-3 rounded border border-gray-700 hover:border-purple-500/50"
                  >
                    <div>
                      <div className="font-mono font-semibold">{peer.name}</div>
                      <div className="text-xs text-gray-400">{peer.platform}</div>
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-mono ${
                        peer.status === "online"
                          ? "bg-green-500/20 text-green-500"
                          : "bg-gray-500/20 text-gray-400"
                      }`}
                    >
                      {peer.status}
                    </div>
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
                    ].map((p: any) => (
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
                    ].map((h: any) => (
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
    </div>
  );
}
