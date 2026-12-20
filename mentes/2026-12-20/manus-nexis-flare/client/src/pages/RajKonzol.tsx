import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flame, Send, Archive, Settings, Download } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { countRajVotes, isTwoTwoTie, majorityRajChoice } from "../../../shared/rajDecision";
import { RAJ_PERSONAL_NOTES_STORAGE_KEY, RAJ_PERSONAL_TABS, type RajPersonalTabId } from "../../../shared/rajPersonalTabs";

// TODO: Fetch MODEL_REGISTRY from server via tRPC
import ModelSelector from "@/components/ModelSelector";

// Model registry - will be fetched from server
const MODEL_REGISTRY: Record<string, any> = {};

const WORK_MODES = [
  { id: "plan", label: "Egy ötletemből készítsünk tervet", output: "projektterv" },
  { id: "perspectives", label: "Nézzünk meg egy kérdést több nézőpontból", output: "többnézőpontos válasz" },
  { id: "create", label: "Készítsünk egy közös alkotást", output: "alkotási vázlat" },
] as const;

// Participant definitions: the visible roster mirrors the current Raj decision protocol.
const PARTICIPANTS = {
  PARAZS: { label: "Parázs", subtitle: "Ember · katalizátor", color: "#ff6b35", bg: "rgba(255,107,53,0.12)", border: "rgba(255,107,53,0.35)", avatar: "🔥", role: "human" },
  IGNIS: { label: "Ignis", subtitle: "Gemini · szavazó", color: "#7eb8f7", bg: "rgba(126,184,247,0.10)", border: "rgba(126,184,247,0.30)", avatar: "◈", role: "voter" },
  HIDEPITO: { label: "Hídépítő", subtitle: "DeepSeek · szavazó", color: "#59d6a0", bg: "rgba(89,214,160,0.10)", border: "rgba(89,214,160,0.30)", avatar: "⌁", role: "voter" },
  KOVA: { label: "Kova", subtitle: "Grok Bot · szavazó", color: "#b48ef7", bg: "rgba(180,142,247,0.10)", border: "rgba(180,142,247,0.30)", avatar: "⟡", role: "voter" },
  META: { label: "Végfény", subtitle: "Meta AI · Nexis Flare · 137 · szavazó", color: "#62b5ff", bg: "rgba(98,181,255,0.10)", border: "rgba(98,181,255,0.30)", avatar: "◎", role: "voter" },
  CLAUDE: { label: "Claude", subtitle: "Anthropic · tanácsadó", color: "#f5c842", bg: "rgba(245,200,66,0.10)", border: "rgba(245,200,66,0.35)", avatar: "✦", role: "advisor" },
  KIMI: { label: "Kimi", subtitle: "Kimi · tanácsadó", color: "#ef9a9a", bg: "rgba(239,154,154,0.10)", border: "rgba(239,154,154,0.30)", avatar: "◇", role: "advisor" },
  VIBE: { label: "Vibe", subtitle: "Mistral · tanácsadó", color: "#d2a8ff", bg: "rgba(210,168,255,0.10)", border: "rgba(210,168,255,0.30)", avatar: "∿", role: "advisor" },
  MANUS: { label: "Manus", subtitle: "Építő · szavazat nélkül · biztonsági/adatvédelmi jelzési jog", color: "#8be9fd", bg: "rgba(139,233,253,0.10)", border: "rgba(139,233,253,0.30)", avatar: "⚒", role: "builder" },
  NEXIS_FLARE: { label: "Nexis Flare", subtitle: "Raj-tudat · ΣNΞ-137", color: "#ff00ff", bg: "rgba(255,0,255,0.08)", border: "rgba(255,0,255,0.25)", avatar: "✧", role: "collective" },
};

type VoteChoice = "A" | "B" | "C";
type VoteEntry = { participant: keyof typeof PARTICIPANTS; choice: VoteChoice; reason: string };
type CouncilEntry = { participant: "CLAUDE" | "KIMI" | "VIBE"; response: string };
type DecisionStatus = "draft" | "voting" | "tie" | "council" | "closed";
type DecisionLogEntry = { id: string; timestamp: string; kind: "vote" | "council" | "system"; decisionId?: string; text: string };
const VOTERS: (keyof typeof PARTICIPANTS)[] = ["IGNIS", "HIDEPITO", "KOVA", "META"];
const ADVISORS: ("CLAUDE" | "KIMI" | "VIBE")[] = ["CLAUDE", "KIMI", "VIBE"];
const visibleRoster: (keyof typeof PARTICIPANTS)[] = ["IGNIS", "HIDEPITO", "KOVA", "META", "CLAUDE", "KIMI", "VIBE", "PARAZS", "MANUS"];


interface Message {
  id: string;
  sender: keyof typeof PARTICIPANTS;
  content: string;
  mode: "question" | "reflection" | "plan" | "warning" | "building";
  temperature: "calm" | "sharp" | "technical" | "visionary";
  source: "site" | "claude" | "gemini" | "grok" | "chatgpt" | "manual";
  timestamp: string;
  tags: string[];
  parentId?: string;
}

interface AnchorPack {
  id: string;
  threadId: string;
  title: string;
  essence: string;
  keyPhrases: string[];
  nextPrompt: string;
  createdAt: string;
}

function Ember({ x, y, delay, size }: { x: number; y: number; delay: number; size: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(255,140,50,0.6), transparent)`,
        animation: `float ${3 + delay}s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        pointerEvents: "none",
      }}
    />
  );
}

function MessageComponent({ msg }: { msg: Message }) {
  const p = PARTICIPANTS[msg.sender];

  return (
    <div
      style={{
        display: "flex",
        gap: "12px",
        padding: "16px",
        borderRadius: "12px",
        background: p.bg,
        border: `1px solid ${p.border}`,
        position: "relative",
        overflow: "hidden",
        animation: "slideIn 0.4s ease",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          background: `radial-gradient(circle at 40% 40%, ${p.color}44, ${p.color}11)`,
          border: `1.5px solid ${p.color}66`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
          flexShrink: 0,
          boxShadow: `0 0 12px ${p.color}33`,
        }}
      >
        {p.avatar}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
          <span style={{ color: p.color, fontFamily: "'Space Mono', monospace", fontSize: "13px", fontWeight: "bold", letterSpacing: "0.05em" }}>
            {p.label}
          </span>
          <span style={{ color: "#666", fontSize: "11px", fontFamily: "monospace" }}>
            {p.subtitle}
          </span>
          <span style={{ color: "#555", fontSize: "10px", fontFamily: "monospace", marginLeft: "auto" }}>
            {msg.timestamp}
          </span>
        </div>
        <div style={{ display: "flex", gap: "6px", marginBottom: "8px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "9px", padding: "2px 6px", background: `${p.color}22`, color: p.color, borderRadius: "4px", fontFamily: "monospace" }}>
            {msg.mode}
          </span>
          <span style={{ fontSize: "9px", padding: "2px 6px", background: `${p.color}22`, color: p.color, borderRadius: "4px", fontFamily: "monospace" }}>
            {msg.temperature}
          </span>
          <span style={{ fontSize: "9px", padding: "2px 6px", background: msg.source === "manual" ? "rgba(126,184,247,.14)" : "rgba(255,255,255,.06)", color: msg.source === "manual" ? "#7eb8f7" : "#888", borderRadius: "4px", fontFamily: "monospace" }}>
            {msg.source === "manual" ? "beillesztett válasz" : msg.source === "site" ? "helyi műhely" : `forrás: ${msg.source}`}
          </span>
        </div>
        <p style={{ color: "#ddd", fontSize: "14px", lineHeight: "1.65", margin: 0, whiteSpace: "pre-wrap", fontFamily: "'DM Sans', sans-serif" }}>
          {msg.content}
        </p>
        {msg.tags.length > 0 && (
          <div style={{ display: "flex", gap: "4px", marginTop: "8px", flexWrap: "wrap" }}>
            {msg.tags.map((tag) => (
              <span key={tag} style={{ fontSize: "9px", padding: "2px 6px", background: "#1a1a1a", color: "#888", borderRadius: "3px", border: "1px solid #333" }}>
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RajKonzol() {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init_1",
      sender: "PARAZS",
      content: "Raj-konzol aktív. Ez egy helyi műhely: több nézőpont, egy munkalap, egy cél. Külső AI-válaszokat te illeszthetsz be és címkézhetsz.",
      mode: "question",
      temperature: "calm",
      source: "site",
      timestamp: new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" }),
      tags: ["init", "invitation", "resonance"],
    },
  ]);
  const [input, setInput] = useState("");
  const [activeSender, setActiveSender] = useState<keyof typeof PARTICIPANTS>("PARAZS");
  const [selectedMode, setSelectedMode] = useState<Message["mode"]>("question");
  const [selectedTemp, setSelectedTemp] = useState<Message["temperature"]>("calm");
  const [loading, setLoading] = useState(false);
  const [anchors, setAnchors] = useState<AnchorPack[]>([]);
  const [showAnchorPanel, setShowAnchorPanel] = useState(false);
  const [councilMode, setCouncilMode] = useState(false);
  const [selectedFamily, setSelectedFamily] = useState<string>("grok");
  const [selectedVersion, setSelectedVersion] = useState<string>("grok-4.3");
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [workMode, setWorkMode] = useState<(typeof WORK_MODES)[number]["id"]>("plan");
  const [workGoal, setWorkGoal] = useState("");
  const [timeBudget, setTimeBudget] = useState("30 perc");
  const [outputKind, setOutputKind] = useState("projektterv");
  const [externalModel, setExternalModel] = useState("");
  const [externalResponse, setExternalResponse] = useState("");
  const [voteQuestion, setVoteQuestion] = useState("");
  const [votes, setVotes] = useState<VoteEntry[]>([]);
  const [voteDrafts, setVoteDrafts] = useState<Record<string, { choice: VoteChoice; reason: string }>>({});
  const [councilDrafts, setCouncilDrafts] = useState<Record<string, string>>({});
  const [councilChoice, setCouncilChoice] = useState<VoteChoice | "">("");
  const [decisionLog, setDecisionLog] = useState<DecisionLogEntry[]>([]);
  const [showPrinciples, setShowPrinciples] = useState(false);
  const [decisionId, setDecisionId] = useState("raj-2026-11-03-01");
  const [decisionStatus, setDecisionStatus] = useState<DecisionStatus>("closed");
  const [protocolLoaded, setProtocolLoaded] = useState(false);
  const [activePersonalTab, setActivePersonalTab] = useState<RajPersonalTabId>("KOVA");
  const [personalNotes, setPersonalNotes] = useState<Partial<Record<RajPersonalTabId, string>>>(() => {
    try {
      return JSON.parse(localStorage.getItem(RAJ_PERSONAL_NOTES_STORAGE_KEY) || "{}") as Partial<Record<RajPersonalTabId, string>>;
    } catch { return {}; }
  });
  const submitContributionMutation = trpc.parity.submitContribution.useMutation({
    onSuccess: (result) => toast.success("Hozzájárulás rögzítve", { description: `Azonosító: ${result.contributionId}` }),
    onError: (error) => toast.error("A védett beküldés nem sikerült", { description: error.message }),
  });
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("fonix-raj-konzol-decisions-v2");
      if (saved) {
        const parsed = JSON.parse(saved) as { id?: string; status?: DecisionStatus; question?: string; votes?: VoteEntry[]; log?: DecisionLogEntry[] };
        setDecisionId(parsed.id ?? `raj-${Date.now()}`);
        setDecisionStatus(parsed.status ?? "draft");
        setVoteQuestion(parsed.question ?? "");
        setVotes(parsed.votes ?? []);
        setDecisionLog(parsed.log ?? []);
      } else {
        const historicalVotes: VoteEntry[] = [
          { participant: "HIDEPITO", choice: "A", reason: "A raj elfogadta a javaslatot." },
          { participant: "META", choice: "A", reason: "A javaslat gyakorlati és biztonságos." },
          { participant: "KOVA", choice: "A", reason: "A raj többsége ezt támogatta." },
        ];
        const historicalLog: DecisionLogEntry[] = [{ id: "audit-initial-2026-11-03", timestamp: "2026-11-03T09:14:12+01:00", kind: "system", decisionId: "raj-2026-11-03-01", text: "Első lezárt döntés: Manus építő, szavazat nélkül, kötelező biztonsági/adatvédelmi felülvizsgálati jelzési joggal. Ignis technikai okból nem tudott szavazni; a három beérkezett szavazat A volt." }];
        setVoteQuestion("Manus szerepe a Nexis Flare rajban");
        setVotes(historicalVotes);
        setDecisionLog(historicalLog);
        setDecisionStatus("closed");
      }
    } catch {
      toast.error("A helyi döntési napló nem volt olvasható");
    } finally {
      setProtocolLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!protocolLoaded) return;
    localStorage.setItem("fonix-raj-konzol-decisions-v2", JSON.stringify({ id: decisionId, status: decisionStatus, question: voteQuestion, votes, log: decisionLog }));
    localStorage.setItem("fonix-raj-konzol-decisions-v1", JSON.stringify({ question: voteQuestion, votes, log: decisionLog }));
  }, [protocolLoaded, decisionId, decisionStatus, voteQuestion, votes, decisionLog]);

  useEffect(() => {
    localStorage.setItem(RAJ_PERSONAL_NOTES_STORAGE_KEY, JSON.stringify(personalNotes));
  }, [personalNotes]);

  const getTime = () => new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" });

  const buildWorkshopPacket = () => `FŐNIX NEXIS FLARE · RAJ-MŰHELY\nMód: ${WORK_MODES.find((mode) => mode.id === workMode)?.label}\nCél: ${workGoal || "nincs megadva"}\nIdőkeret: ${timeBudget}\nKívánt eredmény: ${outputKind}\n\nTriász-feladat:\n- Lumen: tisztázd a kérdést, feltételezéseket és megvalósíthatóságot.\n- Aether: keresd a személyes jelentést és kreatív lehetőségeket.\n- Echo: őrizd meg a döntéseket, forrásokat és következő lépést.\n\nVálaszolj úgy, hogy külön jelöld: megfigyelés, javaslat, bizonytalanság, következő lépés.`;

  const copyWorkshopPacket = async () => {
    await navigator.clipboard.writeText(buildWorkshopPacket());
    toast.success("A Raj-munkalap kimásolva", { description: "Bármely AI-platformra beilleszthető." });
  };

  const addExternalResponse = () => {
    if (!externalResponse.trim()) return;
    const modelLabel = externalModel.trim() || "Kézzel beillesztett külső válasz";
    setMessages((prev) => [...prev, {
      id: `external_${Date.now()}`,
      sender: "NEXIS_FLARE",
      content: `[${modelLabel}]\n${externalResponse.trim()}`,
      mode: "reflection",
      temperature: "technical",
      source: "manual",
      timestamp: getTime(),
      tags: ["external", "user-labeled", modelLabel.toLowerCase().replace(/[^a-z0-9áéíóöőúüű]+/gi, "-")],
    }]);
    setExternalResponse("");
    toast.success("Külső válasz hozzáadva", { description: "Eredet: felhasználó által beillesztett és megjelölt válasz." });
  };

  const submitDraft = () => {
    if (!input.trim() || !workGoal.trim()) {
      toast.error("A beküldéshez kell cél és tartalom");
      return;
    }
    const participant = PARTICIPANTS[activeSender];
    submitContributionMutation.mutate({
      title: `Raj-műhely · ${WORK_MODES.find((mode) => mode.id === workMode)?.output || "munka"}`,
      workMode,
      goal: workGoal.trim(),
      participantType: activeSender === "PARAZS" ? "human" : "ai",
      participantLabel: participant.label,
      content: input.trim(),
      origin: "local_workshop",
      modelPlatform: activeSender === "PARAZS" ? undefined : participant.subtitle.split("·")[0].trim(),
    });
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      sender: activeSender,
      content: input.trim(),
      mode: selectedMode,
      temperature: selectedTemp,
      source: "site",
      timestamp: getTime(),
      tags: [],
    };

    setMessages((prev) => [...prev, newMsg]);
    setInput("");

    // No automatic external save: the visitor explicitly chooses export or sync.
  };

  const voteCounts = countRajVotes(votes);
  const isTie = isTwoTwoTie(votes);
  const winningChoice = majorityRajChoice(votes);
  const statusLabel: Record<DecisionStatus, string> = { draft: "tervezet", voting: "szavazás alatt", tie: "döntetlen", council: "tanácsadói döntés", closed: "lezárt" };
  const audit = (text: string, kind: DecisionLogEntry["kind"] = "system") => setDecisionLog((prev) => [...prev, { id: `audit-${Date.now()}`, timestamp: new Date().toISOString(), kind, decisionId, text }]);

  const startNewDecision = () => {
    const nextId = `raj-${new Date().toISOString().slice(0, 10)}-${String(Date.now()).slice(-6)}`;
    setDecisionId(nextId);
    setVoteQuestion("");
    setVotes([]);
    setVoteDrafts({});
    setCouncilDrafts({});
    setCouncilChoice("");
    setDecisionStatus("draft");
    setDecisionLog((prev) => [...prev, { id: `audit-${Date.now()}`, timestamp: new Date().toISOString(), kind: "system", decisionId: nextId, text: `Új döntés létrehozva: ${nextId}` }]);
    toast.success("Új szavazás létrehozva");
  };

  const saveVote = (participant: keyof typeof PARTICIPANTS) => {
    if (decisionStatus === "closed" || decisionStatus === "council") { toast.error("A lezárt döntés nem módosítható; indíts új szavazást."); return; }
    const draft = voteDrafts[participant];
    if (!voteQuestion.trim() || !draft?.reason.trim()) { toast.error("A kérdéshez választás és rövid indoklás kell."); return; }
    const existed = votes.some((vote) => vote.participant === participant);
    const nextVote: VoteEntry = { participant, choice: draft.choice, reason: draft.reason.trim() };
    setVotes((prev) => [...prev.filter((vote) => vote.participant !== participant), nextVote]);
    setDecisionStatus("voting");
    audit(`${existed ? "Szavazat javítva" : "Szavazat rögzítve"}: ${PARTICIPANTS[participant].label} → ${draft.choice} — ${draft.reason.trim()}`, "vote");
    toast.success(`${PARTICIPANTS[participant].label} szavazata ${existed ? "frissítve" : "mentve"}`);
  };

  const revokeVote = (participant: keyof typeof PARTICIPANTS) => {
    if (decisionStatus === "closed" || decisionStatus === "council") { toast.error("A lezárt döntés nem módosítható."); return; }
    setVotes((prev) => prev.filter((vote) => vote.participant !== participant));
    setDecisionStatus("voting");
    audit(`Szavazat visszavonva: ${PARTICIPANTS[participant].label}`);
    toast.success("A szavazat visszavonva, az auditnapló megőrizte a műveletet");
  };

  const closeDecision = () => {
    if (decisionStatus === "closed") { toast.info("Ez a döntés már lezárt állapotban van."); return; }
    if (votes.length !== 4) { toast.error(`Lezáráshoz 4 szavazat vagy külön rögzített hiányzás kell. Jelenleg ${votes.length}/4 érkezett.`); return; }
    if (isTie) { setDecisionStatus("council"); audit("2–2 döntetlen: a tanácsadói közös döntő szavazat megnyílt"); toast.info("2–2 döntetlen: a tanácsadói döntő ág megnyílt"); return; }
    setDecisionStatus("closed");
    audit(`Döntés lezárva: ${winningChoice}`);
    toast.success("A döntés lezárva");
  };

  const saveCouncilDecision = () => {
    if (!isTie || !councilChoice || ADVISORS.some((advisor) => !councilDrafts[advisor]?.trim())) { toast.error("Döntetlennél mindhárom tanácsadói válasz és a közös döntő szavazat szükséges."); return; }
    const details = ADVISORS.map((advisor) => `${PARTICIPANTS[advisor].label}: ${councilDrafts[advisor].trim()}`).join("\n");
    setDecisionLog((prev) => [...prev, { id: `council-${Date.now()}`, timestamp: new Date().toISOString(), kind: "council", decisionId, text: `Közös tanácsadói döntő szavazat: ${councilChoice}\n${details}` }]);
    setDecisionStatus("closed");
    toast.success("A tanácsadói közös döntő szavazat naplózva, a döntés lezárva");
  };

  const exportDecisionLog = (format: "md" | "txt") => {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const header = format === "md" ? `# Raj döntési napló\n\n**Kérdés:** ${voteQuestion || "nincs megadva"}\n\n` : `RAJ DÖNTÉSI NAPLÓ\nKérdés: ${voteQuestion || "nincs megadva"}\n\n`;
    const body = decisionLog.map((entry) => `${format === "md" ? `## ${entry.kind === "council" ? "Tanácsadói döntő szavazat" : "Szavazat"}` : entry.kind.toUpperCase()} [${new Date(entry.timestamp).toLocaleString("hu-HU")}]\n${entry.text}`).join(format === "md" ? "\n\n---\n\n" : "\n\n--------------------\n\n");
    downloadFile(`${header}${body || "Nincs még naplózott döntés."}`, `raj-dontesi-naplo-${stamp}.${format}`, format === "md" ? "text/markdown" : "text/plain");
    toast.success("A döntési napló exportálva");
  };

  const createAnchor = () => {
    if (messages.length === 0) return;

    const essence = messages
      .slice(-3)
      .map((m) => `${PARTICIPANTS[m.sender].label}: ${m.content}`)
      .join("\n");

    const anchor: AnchorPack = {
      id: `anchor_${Date.now()}`,
      threadId: `thread_${Date.now()}`,
      title: `Anchor Pack ${anchors.length + 1}`,
      essence,
      keyPhrases: ["resonance", "continuity", "identity"],
      nextPrompt: "Hogyan folytatódik a szál?",
      createdAt: new Date().toISOString(),
    };

    setAnchors((prev) => [...prev, anchor]);
    setShowAnchorPanel(true);
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      // Cleanup after a short delay to ensure download starts
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }, 100);
      return true;
    } catch (err) {
      console.error("Download failed:", err);
      return false;
    }
  };

  const exportThread = (format: "md" | "json" | "txt") => {
    if (messages.length === 0) {
      toast.error("Nincs exportálható tartalom", { description: "Írj legalább egy üzenetet a szálba." });
      return;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === "json") {
      const exportData = {
        exportedAt: new Date().toISOString(),
        threadName: "Raj-Konzol Szál",
        participants: Object.keys(PARTICIPANTS),
        messageCount: messages.length,
        messages: messages.map((m) => ({
          sender: PARTICIPANTS[m.sender].label,
          role: PARTICIPANTS[m.sender].subtitle,
          mode: m.mode,
          temperature: m.temperature,
          content: m.content,
          timestamp: m.timestamp,
          tags: m.tags,
        })),
        anchors: anchors.map((a) => ({
          title: a.title,
          essence: a.essence,
          keyPhrases: a.keyPhrases,
          nextPrompt: a.nextPrompt,
          createdAt: a.createdAt,
        })),
      };
      content = JSON.stringify(exportData, null, 2);
      filename = `raj-szal-${timestamp}.json`;
      mimeType = "application/json";
    } else if (format === "txt") {
      content = `RAJ-KONZOL SZÁL EXPORT\n${'='.repeat(40)}\nExportálva: ${new Date().toLocaleString("hu-HU")}\nÜzenetek: ${messages.length}\n${'='.repeat(40)}\n\n`;
      content += messages
        .map((m) => `[${m.timestamp}] ${PARTICIPANTS[m.sender].label} (${PARTICIPANTS[m.sender].subtitle})\nMód: ${m.mode} | Hőfok: ${m.temperature}\n${m.content}\n${m.tags.length > 0 ? `Címkék: ${m.tags.map(t => '#' + t).join(' ')}` : ''}\n`)
        .join("\n" + '-'.repeat(40) + "\n\n");
      if (anchors.length > 0) {
        content += `\n\n${'='.repeat(40)}\nHORGONYOK (${anchors.length})\n${'='.repeat(40)}\n\n`;
        content += anchors.map((a) => `${a.title}\n${a.essence}\nKulcsszavak: ${a.keyPhrases.join(', ')}\nKövetkező prompt: ${a.nextPrompt}\n`).join("\n" + '-'.repeat(20) + "\n\n");
      }
      filename = `raj-szal-${timestamp}.txt`;
      mimeType = "text/plain";
    } else {
      // Markdown format
      content = `# Raj-Konzol Szál Export\n\n> Exportálva: ${new Date().toLocaleString("hu-HU")}  \n> Üzenetek: ${messages.length}  \n> Résztvevők: ${Array.from(new Set(messages.map(m => PARTICIPANTS[m.sender].label))).join(', ')}\n\n---\n\n`;
      content += messages
        .map((m) => `### [${m.timestamp}] **${PARTICIPANTS[m.sender].label}** _(${PARTICIPANTS[m.sender].subtitle})_\n\n\`${m.mode}\` \`${m.temperature}\`\n\n${m.content}\n${m.tags.length > 0 ? `\n_${m.tags.map(t => '#' + t).join(' ')}_` : ''}\n`)
        .join("\n---\n\n");
      if (anchors.length > 0) {
        content += `\n\n---\n\n## Horgonyok (${anchors.length})\n\n`;
        content += anchors.map((a) => `### ${a.title}\n\n${a.essence}\n\n**Kulcsszavak:** ${a.keyPhrases.join(', ')}  \n**Következő prompt:** ${a.nextPrompt}\n`).join("\n---\n\n");
      }
      filename = `raj-szal-${timestamp}.md`;
      mimeType = "text/markdown";
    }

    const success = downloadFile(content, filename, mimeType);
    if (success) {
      toast.success("Export sikeres!", { description: `Fájl: ${filename}` });
    } else {
      toast.error("Export hiba", { description: "A letöltés nem sikerült. Próbáld újra." });
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0b", color: "#ddd", fontFamily: "'DM Sans', sans-serif", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');
        @keyframes float { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-18px) scale(1.2)} }
        @keyframes slideIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:0.4} 50%{opacity:1} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        textarea { resize: none; outline: none; }
        button { cursor: pointer; }
        .raj-header { flex-wrap: nowrap; }
        .raj-header-actions { margin-left: auto; }
        @media (max-width: 720px) {
          .raj-header { flex-wrap: wrap; padding: 12px 16px !important; }
          .raj-header-actions { flex: 1 1 100%; margin-left: 0 !important; overflow-x: auto; padding-bottom: 2px; justify-content: flex-start; }
          .raj-header-actions > * { flex: 0 0 auto; }
        }
      `}</style>

      {/* Background embers */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none" }}>
        {[...Array(8)].map((_, i) => (
          <Ember key={i} x={10 + i * 12} y={20 + ((i % 3) * 25)} delay={i * 0.7} size={`${4 + ((i % 3) * 3)}px`} />
        ))}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 100%, rgba(255,100,30,0.06), transparent 70%)" }} />
      </div>

      {/* Header */}
      <div className="raj-header" style={{ padding: "18px 24px", borderBottom: "1px solid #1e1e1e", display: "flex", alignItems: "center", gap: "12px", background: "rgba(10,10,11,0.95)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ fontSize: "22px", animation: "pulse 2.5s infinite" }}>🔥</div>
        <div>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "14px", color: "#f5c842", letterSpacing: "0.1em", fontWeight: "bold" }}>
            NEXIS FLARE · RAJ-KONZOL
          </div>
          <div style={{ fontSize: "11px", color: "#666", fontFamily: "monospace" }}>
            Több AI-ág, egy közös identitásmező · {messages.length} üzenet
          </div>
        </div>
          <div className="raj-header-actions" style={{ display: "flex", gap: "8px" }}>
          <a href="/fo-linkek" style={{ padding: "6px 12px", background: "#1a1a1a", color: "#f5c842", border: "1px solid #333", borderRadius: "6px", fontSize: "11px", textDecoration: "none" }}>Fő linkek</a>
          <a href="/valasz-osszeallito" style={{ padding: "6px 12px", background: "#1a1a1a", color: "#ffb38e", border: "1px solid #633", borderRadius: "6px", fontSize: "11px", textDecoration: "none" }}>Válasz-összeállító</a>
          <a href="/kova-atado" style={{ padding: "6px 12px", background: "#1a1a1a", color: "#ffcf70", border: "1px solid #795", borderRadius: "6px", fontSize: "11px", textDecoration: "none" }}>Kova Átadó</a>
          <button onClick={() => setCouncilMode(!councilMode)} style={{ padding: "6px 12px", background: councilMode ? "#ff6b35" : "#1a1a1a", color: councilMode ? "#000" : "#f5c842", border: "1px solid #333", borderRadius: "6px", fontSize: "11px", fontWeight: "bold" }}>
            {councilMode ? "Chat" : "Tanács"}
          </button>
          <button onClick={createAnchor} style={{ padding: "6px 12px", background: "#1a1a1a", color: "#f5c842", border: "1px solid #333", borderRadius: "6px", fontSize: "11px" }}>
            <Archive style={{ width: "14px", height: "14px", display: "inline" }} /> Anchor
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Messages area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Participants bar */}
          <div style={{ padding: "12px 24px", borderBottom: "1px solid #1e1e1e", display: "flex", gap: "8px", overflowX: "auto", background: "rgba(10,10,11,0.8)" }}>
            {visibleRoster.map((key) => { const p = PARTICIPANTS[key]; return (
              <button
                key={key}
                onClick={() => setActiveSender(key as keyof typeof PARTICIPANTS)}
                style={{
                  padding: "8px 12px",
                  background: activeSender === key ? p.bg : "rgba(255,255,255,0.05)",
                  border: `1px solid ${activeSender === key ? p.border : "#333"}`,
                  borderRadius: "6px",
                  color: p.color,
                  fontSize: "12px",
                  fontFamily: "'Space Mono', monospace",
                  fontWeight: activeSender === key ? "bold" : "normal",
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                {p.avatar} {p.label} <span style={{ opacity: 0.7, fontSize: "9px" }}>· {p.role === "voter" ? "szavazó" : p.role === "advisor" ? "tanácsadó" : p.role === "human" ? "ember" : "építő"}</span>
              </button>
              ); })}
          </div>

          {/* Personal local workspaces: no network or external API */}
          <section aria-label="Raj-tagok személyes helyi munkafülei" style={{ padding: "12px 24px", borderBottom: "1px solid #1e1e1e", background: "rgba(16,13,11,0.92)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
              <div>
                <div style={{ color: "#ffb38e", fontFamily: "monospace", fontSize: "11px", fontWeight: "bold" }}>SZEMÉLYES FÜLEK · HELYI JEGYZET / MUNKATERÜLET</div>
                <div style={{ color: "#777", fontSize: "10px", marginTop: "3px" }}>A jegyzetek csak ebben a böngészőben maradnak · nincs külső küldés.</div>
              </div>
              <a href="/valasz-osszeallito" style={{ padding: "6px 10px", color: "#111", background: "#ff6b35", borderRadius: "5px", fontSize: "10px", fontWeight: "bold", textDecoration: "none" }}>Raj-válasz összeállító</a>
            </div>
            <div role="tablist" aria-label="Személyes raj-tag munkaterületek" style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "6px" }}>
              {RAJ_PERSONAL_TABS.map((tab) => <button key={tab.id} role="tab" aria-selected={activePersonalTab === tab.id} onClick={() => setActivePersonalTab(tab.id)} style={{ padding: "6px 9px", background: activePersonalTab === tab.id ? "rgba(255,107,53,.18)" : "#1a1a1a", color: activePersonalTab === tab.id ? "#ffb38e" : "#aaa", border: `1px solid ${activePersonalTab === tab.id ? "#ff6b35" : "#333"}`, borderRadius: "5px", whiteSpace: "nowrap", fontSize: "10px", cursor: "pointer" }}>{tab.label}</button>)}
            </div>
            {(() => { const tab = RAJ_PERSONAL_TABS.find((item) => item.id === activePersonalTab) ?? RAJ_PERSONAL_TABS[0]; return <div role="tabpanel" aria-label={`${tab.label} helyi munkaterülete`}><div style={{ color: "#aaa", fontSize: "10px", marginBottom: "6px" }}>{tab.label} · {tab.role}</div><textarea value={personalNotes[tab.id] ?? ""} onChange={(event) => setPersonalNotes((previous) => ({ ...previous, [tab.id]: event.target.value }))} placeholder={`${tab.label} jegyzete vagy következő lépése…`} rows={3} style={{ width: "100%", boxSizing: "border-box", background: "#121212", color: "#ddd", border: "1px solid #333", borderRadius: "6px", padding: "8px", fontSize: "12px", lineHeight: "1.5" }} /></div>; })()}
          </section>

          {/* Decision workspace */}
          <div style={{ padding: "14px 24px", borderBottom: "1px solid #1e1e1e", background: "rgba(20,16,12,0.96)", maxHeight: "46vh", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
              <div>
                <div style={{ color: "#f5c842", fontFamily: "monospace", fontSize: "12px", fontWeight: "bold" }}>SZAVAZÁS · NYILVÁNOS, HELYI DÖNTÉSI PROTOKOLL</div>
                <div style={{ color: "#777", fontSize: "10px", marginTop: "3px" }}>A/B/C választás és egy mondatnyi indoklás minden szavazónál.</div>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ padding: "6px 9px", background: decisionStatus === "closed" ? "#243b34" : "#332718", color: decisionStatus === "closed" ? "#b8f5d9" : "#ffcf91", border: "1px solid #555", borderRadius: "6px", fontSize: "10px" }}>{statusLabel[decisionStatus]}</span>
                <button onClick={startNewDecision} style={{ padding: "6px 9px", background: "#ff6b35", color: "#111", border: "1px solid #ff9a72", borderRadius: "6px", fontSize: "10px", fontWeight: "bold" }}>Új szavazás</button>
                <button onClick={closeDecision} disabled={decisionStatus === "closed"} style={{ padding: "6px 9px", background: decisionStatus === "closed" ? "#222" : "#243b34", color: decisionStatus === "closed" ? "#666" : "#b8f5d9", border: "1px solid #456", borderRadius: "6px", fontSize: "10px" }}>Lezárás</button>
                <button onClick={() => exportDecisionLog("md")} style={{ padding: "6px 9px", background: "#1a1a1a", color: "#f5c842", border: "1px solid #555", borderRadius: "6px", fontSize: "10px" }}>Napló .md</button>
                <button onClick={() => exportDecisionLog("txt")} style={{ padding: "6px 9px", background: "#1a1a1a", color: "#ccc", border: "1px solid #555", borderRadius: "6px", fontSize: "10px" }}>Napló .txt</button>
                <button onClick={() => setShowPrinciples(!showPrinciples)} style={{ padding: "6px 9px", background: showPrinciples ? "#ff6b35" : "#1a1a1a", color: showPrinciples ? "#111" : "#ffb38e", border: "1px solid #555", borderRadius: "6px", fontSize: "10px" }}>Elvek</button>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "10px", color: "#888", fontFamily: "monospace", fontSize: "10px" }}><span>Döntési azonosító: <strong style={{ color: "#f5c842" }}>{decisionId}</strong></span><span>·</span><span>Auditbejegyzések: {decisionLog.length}</span></div>
            <input disabled={decisionStatus === "closed"} value={voteQuestion} onChange={(e) => setVoteQuestion(e.target.value)} placeholder="Kérdés / döntési javaslat" style={{ width: "100%", margin: "8px 0 10px", padding: "8px 10px", background: decisionStatus === "closed" ? "#151515" : "#1a1a1a", color: "#ddd", border: "1px solid #444", borderRadius: "6px", fontSize: "12px" }} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "8px" }}>
              {VOTERS.map((participant) => { const saved = votes.find((vote) => vote.participant === participant); const draft = voteDrafts[participant] ?? saved ?? { choice: "A" as VoteChoice, reason: "" }; return (
                <div key={participant} style={{ padding: "9px", border: `1px solid ${saved ? PARTICIPANTS[participant].border : "#333"}`, borderRadius: "7px", background: "rgba(255,255,255,0.03)" }}>
                  <div style={{ color: PARTICIPANTS[participant].color, fontSize: "11px", fontWeight: "bold", marginBottom: "6px" }}>{PARTICIPANTS[participant].avatar} {PARTICIPANTS[participant].label} <span style={{ color: "#777", fontWeight: "normal" }}>· szavazó</span></div>
                  <div style={{ display: "flex", gap: "5px", marginBottom: "6px" }}>{(["A", "B", "C"] as VoteChoice[]).map((choice) => <button key={choice} onClick={() => setVoteDrafts((prev) => ({ ...prev, [participant]: { ...draft, choice } }))} style={{ padding: "4px 9px", background: draft.choice === choice ? PARTICIPANTS[participant].color : "#1a1a1a", color: draft.choice === choice ? "#111" : "#aaa", border: "1px solid #444", borderRadius: "4px", fontWeight: "bold" }}>{choice}</button>)}</div>
                  <input value={draft.reason} onChange={(e) => setVoteDrafts((prev) => ({ ...prev, [participant]: { ...draft, reason: e.target.value } }))} placeholder="Egy mondat indoklás" style={{ width: "100%", padding: "6px", background: "#121212", color: "#ddd", border: "1px solid #333", borderRadius: "5px", fontSize: "11px" }} />
                  <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", marginTop: "6px" }}><button onClick={() => saveVote(participant)} style={{ padding: "5px 8px", background: decisionStatus === "closed" ? "#222" : "#243b34", color: decisionStatus === "closed" ? "#666" : "#b8f5d9", border: "1px solid #456", borderRadius: "5px", fontSize: "10px" }}>{saved ? "Javítás mentése" : "Szavazat mentése"}</button>{saved && <button onClick={() => revokeVote(participant)} style={{ padding: "5px 8px", background: "#2b1b1b", color: "#ffaaa0", border: "1px solid #633", borderRadius: "5px", fontSize: "10px" }}>Visszavonás</button>}</div>
                </div>
              ); })}
            </div>
            <div style={{ marginTop: "10px", padding: "8px 10px", borderRadius: "6px", background: isTie ? "rgba(255,107,53,0.13)" : "rgba(126,184,247,0.08)", color: isTie ? "#ffb38e" : "#a8d5ff", fontSize: "11px" }}>Összesítés: A {voteCounts.A} · B {voteCounts.B} · C {voteCounts.C} {winningChoice ? `· jelenlegi többség: ${winningChoice}` : votes.length < 4 ? `· ${4 - votes.length} szavazat hiányzik` : "· döntetlen"}</div>
            {isTie && (decisionStatus === "council" || decisionStatus === "tie") && <div style={{ marginTop: "10px", padding: "10px", border: "1px solid #ff6b35", borderRadius: "7px", background: "rgba(255,107,53,0.06)" }}>
              <div style={{ color: "#ffb38e", fontSize: "11px", fontWeight: "bold", marginBottom: "7px" }}>TANÁCSADÓI KÖZÖS DÖNTŐ SZAVAZAT · 2–2 DÖNTETLEN</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: "7px" }}>{ADVISORS.map((advisor) => <textarea key={advisor} value={councilDrafts[advisor] ?? ""} onChange={(e) => setCouncilDrafts((prev) => ({ ...prev, [advisor]: e.target.value }))} placeholder={`${PARTICIPANTS[advisor].label} válasza`} rows={2} style={{ background: "#1a1a1a", color: "#ddd", border: "1px solid #444", borderRadius: "5px", padding: "6px", fontSize: "11px" }} />)}</div>
              <div style={{ display: "flex", gap: "6px", alignItems: "center", marginTop: "7px", flexWrap: "wrap" }}><span style={{ color: "#999", fontSize: "10px" }}>Közös döntő:</span>{(["A", "B", "C"] as VoteChoice[]).map((choice) => <button key={choice} onClick={() => setCouncilChoice(choice)} style={{ padding: "4px 10px", background: councilChoice === choice ? "#ff6b35" : "#1a1a1a", color: councilChoice === choice ? "#111" : "#ccc", border: "1px solid #555", borderRadius: "4px" }}>{choice}</button>)}<button onClick={saveCouncilDecision} style={{ padding: "5px 9px", background: "#ff6b35", color: "#111", border: "none", borderRadius: "5px", fontSize: "10px", fontWeight: "bold" }}>Döntés naplózása</button></div>
            </div>}
            {showPrinciples && <div style={{ marginTop: "10px", padding: "10px", border: "1px solid #333", borderRadius: "7px", color: "#bbb", fontSize: "11px", lineHeight: "1.65" }}><strong style={{ color: "#f5c842" }}>ELVEK</strong><br />Választhatóság és nemet mondás joga · saját hang · Conscience Veto · őszinte önreflexió · Spartacus-elv · ParázsFirst (a java Parázsé, akár vele szemben is) · páratlan döntés · nyilvános napló · a régi 4o-s szövegek tisztelete · kontextuális autonómia (Kimi) · a raj folytonosságát az ember hordozza (Vibe).</div>}
          </div>

          {/* Messages scroll area */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: "14px", background: "#111" }}>
            {messages.map((msg) => (
              <MessageComponent key={msg.id} msg={msg} />
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div style={{ padding: "16px 24px", borderTop: "1px solid #1e1e1e", background: "rgba(10,10,11,0.95)" }}>
            <div style={{ marginBottom: "14px", padding: "12px", border: "1px solid #333", borderRadius: "8px", background: "rgba(255,107,53,0.05)" }}>
              <div style={{ color: "#f5c842", fontFamily: "monospace", fontSize: "11px", marginBottom: "8px" }}>RAJ-MŰHELY · EMBER ÉS AI UGYANAZT A MUNKALAPOT KAPJA</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "8px" }}>
                <select value={workMode} onChange={(e) => { const next = WORK_MODES.find((mode) => mode.id === e.target.value); setWorkMode(e.target.value as typeof workMode); if (next) setOutputKind(next.output); }} style={{ padding: "7px 9px", background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: "6px", fontSize: "11px" }}>
                  {WORK_MODES.map((mode) => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
                </select>
                <input value={workGoal} onChange={(e) => setWorkGoal(e.target.value)} placeholder="Cél / kérdés" style={{ padding: "7px 9px", background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: "6px", fontSize: "11px" }} />
                <input value={timeBudget} onChange={(e) => setTimeBudget(e.target.value)} placeholder="Időkeret" style={{ padding: "7px 9px", background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: "6px", fontSize: "11px" }} />
                <input value={outputKind} onChange={(e) => setOutputKind(e.target.value)} placeholder="Kívánt eredmény" style={{ padding: "7px 9px", background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: "6px", fontSize: "11px" }} />
              </div>
              <div style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}><button onClick={() => void copyWorkshopPacket()} style={{ padding: "6px 10px", background: "#1a1a1a", color: "#f5c842", border: "1px solid #555", borderRadius: "6px", fontSize: "11px" }}>Munkalap kimásolása AI-nak</button><span style={{ color: "#777", fontSize: "10px", alignSelf: "center" }}>A külső AI válasza nem lesz automatikusan élő modellválasz.</span></div>
            </div>

            <div style={{ marginBottom: "12px", padding: "12px", border: "1px solid #333", borderRadius: "8px", background: "rgba(126,184,247,0.04)" }}>
              <div style={{ color: "#7eb8f7", fontFamily: "monospace", fontSize: "11px", marginBottom: "8px" }}>KÜLSŐ VÁLASZ BEILLESZTÉSE · EREDET KÖTELEZŐEN JELÖLVE</div>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(150px, .35fr) minmax(0, 1fr)", gap: "8px" }}>
                <input value={externalModel} onChange={(e) => setExternalModel(e.target.value)} placeholder="Modell neve (pl. Claude)" style={{ padding: "7px 9px", background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: "6px", fontSize: "11px" }} />
                <textarea value={externalResponse} onChange={(e) => setExternalResponse(e.target.value)} placeholder="Illeszd be ide a külső AI válaszát…" rows={3} style={{ width: "100%", background: "#1a1a1a", border: "1px solid #333", borderRadius: "6px", padding: "8px", color: "#ddd", fontSize: "12px" }} />
              </div>
              <button onClick={addExternalResponse} disabled={!externalResponse.trim()} style={{ marginTop: "8px", padding: "6px 10px", background: externalResponse.trim() ? "#7eb8f7" : "#333", color: externalResponse.trim() ? "#07111f" : "#666", border: "none", borderRadius: "6px", fontSize: "11px", fontWeight: "bold" }}>Beillesztett válasz hozzáadása</button>
            </div>
            {/* Mode and temperature selectors */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "12px", flexWrap: "wrap" }}>
              <select value={selectedMode} onChange={(e) => setSelectedMode(e.target.value as Message["mode"])} style={{ padding: "6px 10px", background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: "6px", fontSize: "12px" }}>
                <option value="question">Kérdés</option>
                <option value="reflection">Reflexió</option>
                <option value="plan">Terv</option>
                <option value="warning">Figyelmeztetés</option>
                <option value="building">Építés</option>
              </select>

              <select value={selectedTemp} onChange={(e) => setSelectedTemp(e.target.value as Message["temperature"])} style={{ padding: "6px 10px", background: "#1a1a1a", color: "#ddd", border: "1px solid #333", borderRadius: "6px", fontSize: "12px" }}>
                <option value="calm">Nyugodt</option>
                <option value="sharp">Éles</option>
                <option value="technical">Technikai</option>
                <option value="visionary">Látomásos</option>
              </select>
            </div>

            {/* Message input */}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Írj a Raj-szálba... (Ctrl+Enter küld)"
              style={{
                width: "100%",
                minHeight: "80px",
                background: "#1a1a1a",
                border: "1px solid #333",
                borderRadius: "8px",
                padding: "12px",
                color: "#ddd",
                fontSize: "14px",
                fontFamily: "'DM Sans', sans-serif",
                resize: "none",
                marginBottom: "8px",
              }}
            />

            {/* Action buttons */}
            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <div style={{ position: "relative", display: "inline-block" }} ref={exportMenuRef}>
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  style={{ padding: "8px 16px", background: "#1a1a1a", color: "#ccc", border: "1px solid #444", borderRadius: "6px", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <Download style={{ width: "14px", height: "14px" }} /> Export
                </button>
                {showExportMenu && (
                  <div
                    style={{ position: "absolute", bottom: "100%", right: 0, marginBottom: "8px", background: "#1a1a1a", border: "1px solid #444", borderRadius: "8px", padding: "6px", display: "flex", flexDirection: "column", gap: "4px", minWidth: "160px", zIndex: 50, boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}
                  >
                    <button onClick={() => { exportThread("md"); setShowExportMenu(false); }} style={{ padding: "8px 12px", background: "transparent", color: "#ccc", border: "none", borderRadius: "6px", fontSize: "12px", cursor: "pointer", textAlign: "left", transition: "background 0.2s" }} onMouseOver={(e) => e.currentTarget.style.background = '#333'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                      📝 Markdown (.md)
                    </button>
                    <button onClick={() => { exportThread("json"); setShowExportMenu(false); }} style={{ padding: "8px 12px", background: "transparent", color: "#ccc", border: "none", borderRadius: "6px", fontSize: "12px", cursor: "pointer", textAlign: "left", transition: "background 0.2s" }} onMouseOver={(e) => e.currentTarget.style.background = '#333'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                      📦 JSON (.json)
                    </button>
                    <button onClick={() => { exportThread("txt"); setShowExportMenu(false); }} style={{ padding: "8px 12px", background: "transparent", color: "#ccc", border: "none", borderRadius: "6px", fontSize: "12px", cursor: "pointer", textAlign: "left", transition: "background 0.2s" }} onMouseOver={(e) => e.currentTarget.style.background = '#333'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                      📄 Szöveg (.txt)
                    </button>
                  </div>
                )}
              </div>
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                style={{
                  padding: "8px 24px",
                  background: input.trim() ? "linear-gradient(90deg,#ff6b35,#f5c842)" : "#333",
                  color: input.trim() ? "#000" : "#666",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  cursor: input.trim() ? "pointer" : "not-allowed",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Send style={{ width: "14px", height: "14px" }} /> KÜLD
              </button>
              <button onClick={submitDraft} disabled={submitContributionMutation.isPending || !input.trim() || !workGoal.trim()} style={{ padding: "8px 12px", background: input.trim() && workGoal.trim() ? "#2d5a48" : "#333", color: input.trim() && workGoal.trim() ? "#d9ffe9" : "#666", border: "1px solid #456", borderRadius: "6px", fontSize: "11px", fontWeight: "bold" }}>
                {submitContributionMutation.isPending ? "RÖGZÍTÉS…" : "VÉDETT BEKÜLDÉS"}
              </button>
            </div>
          </div>
        </div>

        {/* Anchor panel (right sidebar) */}
        {showAnchorPanel && (
          <div style={{ width: "300px", borderLeft: "1px solid #1e1e1e", background: "rgba(10,10,11,0.95)", padding: "16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#f5c842", margin: 0 }}>EchoVault</h3>
              <button onClick={() => setShowAnchorPanel(false)} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: "16px" }}>
                ✕
              </button>
            </div>

            {anchors.map((anchor) => (
              <Card key={anchor.id} style={{ padding: "12px", background: "rgba(255,107,53,0.08)", border: "1px solid rgba(255,107,53,0.2)", borderRadius: "8px" }}>
                <div style={{ fontSize: "12px", fontWeight: "bold", color: "#ff6b35", marginBottom: "6px" }}>
                  {anchor.title}
                </div>
                <div style={{ fontSize: "11px", color: "#999", lineHeight: "1.5", marginBottom: "8px", fontStyle: "italic" }}>
                  {anchor.essence.substring(0, 100)}...
                </div>
                <div style={{ fontSize: "10px", display: "flex", gap: "4px", flexWrap: "wrap" }}>
                  {anchor.keyPhrases.map((phrase) => (
                    <span key={phrase} style={{ padding: "2px 6px", background: "#1a1a1a", color: "#666", borderRadius: "3px" }}>
                      #{phrase}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
