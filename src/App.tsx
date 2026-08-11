import React, { useState, useEffect } from "react";
import { 
  User, 
  Calendar, 
  DollarSign, 
  Flame, 
  Gamepad2, 
  AlertTriangle, 
  Send, 
  Copy, 
  Check, 
  Sparkles, 
  RefreshCw, 
  BookOpen, 
  HeartHandshake, 
  Lightbulb, 
  Layers, 
  History,
  FileText,
  UserCheck,
  Zap,
  HelpCircle,
  ThumbsUp,
  X,
  MessageSquare,
  ShieldAlert,
  Fingerprint
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types for AI output
interface ReplyTemplate {
  title: string;
  content: string;
}

interface AIResponse {
  playerContext: string;
  suggestedStrategy: string;
  replies: ReplyTemplate[];
}

interface HistoryItem {
  id: string;
  timestamp: string;
  input: {
    memberAccount?: string;
    vipLevel: string;
    topUpDays: number;
    topUpAmount: string;
    eventPreferences: string;
    gamePreferences: string;
    complaint: string;
    additionalNotes?: string;
    toneStyle: string;
    compensationRecommend: string;
  };
  output: AIResponse;
}

// Preset Player Scenarios for quick testing (featuring Member Account CRM Identification)
const PRESET_SCENARIOS = [
  {
    name: "👑 頂級大戶機台斷線 (D類關懷)",
    desc: "高VIP、天天上分、遭遇斷線點數遺失抱怨",
    memberAccount: "",
    vipLevel: "VIP12",
    topUpDays: 7,
    topUpAmount: "150000",
    eventPreferences: "Depro 15000 Get 1000, Daily Check-in Rewards",
    gamePreferences: "SLOT, LIVE",
    complaint: "我剛玩老虎機進入免費旋轉模式，突然斷線！重新登入後免費旋轉次數直接不見了，點數也沒加上，你們系統是不是有問題？這是我這週儲值了十幾萬泰銖的帳號，再不處理我就不玩了，立刻給我查清楚退點！",
    additionalNotes: "過往對話紀錄：上週曾諮詢專屬提款管道，對遊戲斷線極度敏感。近一週連續 7 天儲值，近期累積淨輸約 45,000 泰銖。",
    toneStyle: "Sincere Apology",
    compensationRecommend: "Evaluate Situation"
  },
  {
    name: "⚠️ 習慣性索討彩金 (B類/高風險 Bonus依賴)",
    desc: "中高VIP、頻繁抱怨索討彩金、領後存款持續下降",
    memberAccount: "",
    vipLevel: "VIP10",
    topUpDays: 4,
    topUpAmount: "35000",
    eventPreferences: "Depro 1200 Get 100",
    gamePreferences: "SLOT",
    complaint: "我今天是怎樣？手氣差到爆，儲值幾萬塊一下子就輸光光！別家平台輸幾萬都會送彩金，你們系統到底有沒有誠意？不送點補償我立刻提款去別家玩！",
    additionalNotes: "系統警示：該玩家已形成『抱怨 -> 討贈點 -> 領完快速流失』模式，請遵循 CRM 控本規則拒絕無效補償。",
    toneStyle: "Professional & Objective",
    compensationRecommend: "No"
  },
  {
    name: "💎 VIP16 特權返水大鯨魚 (高額返水權益)",
    desc: "頂級升級會員、大額虧損要求彩金禮包",
    memberAccount: "",
    vipLevel: "VIP16",
    topUpDays: 7,
    topUpAmount: "500000",
    eventPreferences: "CASINA Rewards",
    gamePreferences: "LIVE",
    complaint: "我這週在真人百家樂輸了快二十萬泰銖，你們身為高階VIP專員，是不是該給我一點特別的回饋或禮包？",
    additionalNotes: "CRM 提醒：VIP16 享有獨家每日即時高返水，不參加一般存送與紅利活動。需告知專屬返水優勢與高規格專業對接。",
    toneStyle: "Reassurance & Care",
    compensationRecommend: "No"
  },
  {
    name: "🐑 低階羊毛黨 (E類 Bonus Hunter)",
    desc: "低VIP、高頻率輸錢威脅退會索免費點數",
    memberAccount: "",
    vipLevel: "VIP3",
    topUpDays: 1,
    topUpAmount: "1200",
    eventPreferences: "Daily Check-in Rewards",
    gamePreferences: "SLOT, FISHER",
    complaint: "我今天輸了 1,000 泰銖，你們都不送個 500 泰銖回饋金嗎？不送我就去社團PO文說你們平台坑人，順便註銷帳號！",
    additionalNotes: "CRM 定位：低 LTV / 高風險 Bonus Hunter。嚴禁給予免費點數，避免養壞習慣，親切但堅定引導常態簽到任務。",
    toneStyle: "Professional & Objective",
    compensationRecommend: "No"
  },
  {
    name: "⏳ 金流通道維護遲到帳 (C類 服務金流)",
    desc: "低VIP、首次遇到的金流管道轉帳入帳延遲焦慮",
    memberAccount: "",
    vipLevel: "VIP1",
    topUpDays: 1,
    topUpAmount: "1500",
    eventPreferences: "Daily Check-in Rewards",
    gamePreferences: "CARD, LOTTERY",
    complaint: "我今天下午5點儲值了 1,500 泰銖，現在都已經晚上7點半了，點數還是沒到帳。以前一秒鐘就到帳，這次等超久。收據我還留著，我是不是被騙了？可以幫我查一下款項到底到哪裡去了嗎？",
    additionalNotes: "歷史紀錄：過往存款均使用 PromptPay 即時到帳。本次改用銀行轉帳，金流通道維護中，單號已提交財務人工查帳中。",
    toneStyle: "Reassurance & Care",
    compensationRecommend: "No"
  }
];

const VIP_LEVELS = [
  "VIP1",
  "VIP2",
  "VIP3",
  "VIP4",
  "VIP5",
  "VIP6",
  "VIP7",
  "VIP8",
  "VIP9",
  "VIP10",
  "VIP11",
  "VIP12",
  "VIP13",
  "VIP16"
];

const PRESETS_EVENTS = [
  "Depro 600 Get 100",
  "Depro 1200 Get 100",
  "Depro 15000 Get 1000",
  "Daily Check-in Rewards",
  "CASINA Rewards",
  "Birthday Bonus",
  "Limited-time red envelope",
  "Refer friend Rewards",
  "USDT Bonus"
];

const PRESETS_GAMES = [
  "SLOT",
  "FISHER",
  "LIVE",
  "SPORT",
  "LOTTERY",
  "BINGO",
  "OTHER GAME",
  "CARD",
  "COCKFIGHTING"
];

const PRESETS_TONES = [
  "Sincere Apology",
  "Professional & Objective",
  "Warm & Friendly",
  "Reassurance & Care",
  "不確定 (Auto)"
];

export default function App() {
  // Input states
  const [memberAccount, setMemberAccount] = useState("");
  const [vipLevel, setVipLevel] = useState("VIP1");
  const [topUpDays, setTopUpDays] = useState(3);
  const [topUpAmount, setTopUpAmount] = useState("");
  const [eventPreferences, setEventPreferences] = useState("");
  const [gamePreferences, setGamePreferences] = useState("");
  const [complaint, setComplaint] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [toneStyle, setToneStyle] = useState("Sincere Apology");
  const [compensationRecommend, setCompensationRecommend] = useState("Evaluate Situation");

  // Placeholder customized text replacements
  const [agentName, setAgentName] = useState("小美");
  const [playerName, setPlayerName] = useState("親愛的冒險者");

  // Output states
  const [isLoading, setIsLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Tab control for generated replies
  const [activeReplyTab, setActiveReplyTab] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // States for AI dynamic optimization/polish
  const [optimizeInstruction, setOptimizeInstruction] = useState("");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedReplies, setOptimizedReplies] = useState<Record<number, string>>({});
  const [replyViewModes, setReplyViewModes] = useState<Record<number, "original" | "optimized">>({});
  const [optimizationError, setOptimizationError] = useState<string | null>(null);

  // History state
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("cs_helper_history");
      if (saved) {
        setHistoryList(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  // Save history helper
  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistoryList(newHistory);
    try {
      localStorage.setItem("cs_helper_history", JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to save history", e);
    }
  };

  // Preset Scenario loader
  const handleApplyPreset = (preset: typeof PRESET_SCENARIOS[0]) => {
    setMemberAccount(preset.memberAccount || "");
    setVipLevel(preset.vipLevel);
    setTopUpDays(preset.topUpDays);
    setTopUpAmount(preset.topUpAmount);
    setEventPreferences(preset.eventPreferences);
    setGamePreferences(preset.gamePreferences);
    setComplaint(preset.complaint);
    setAdditionalNotes(preset.additionalNotes || "");
    setToneStyle(preset.toneStyle);
    setCompensationRecommend(preset.compensationRecommend || "Evaluate Situation");
    setError(null);
  };

  // Event & Game toggle pills helpers
  const handleToggleEventTag = (tag: string) => {
    const currentTags = eventPreferences ? eventPreferences.split(", ") : [];
    const trimmedTags = currentTags.map(t => t.trim());
    if (trimmedTags.includes(tag)) {
      const updated = trimmedTags.filter(t => t !== tag).join(", ");
      setEventPreferences(updated);
    } else {
      const updated = [...trimmedTags, tag].filter(Boolean).join(", ");
      setEventPreferences(updated);
    }
  };

  const handleToggleGameTag = (tag: string) => {
    const currentTags = gamePreferences ? gamePreferences.split(", ") : [];
    const trimmedTags = currentTags.map(t => t.trim());
    if (trimmedTags.includes(tag)) {
      const updated = trimmedTags.filter(t => t !== tag).join(", ");
      setGamePreferences(updated);
    } else {
      const updated = [...trimmedTags, tag].filter(Boolean).join(", ");
      setGamePreferences(updated);
    }
  };

  // Call API to generate reply
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint.trim()) {
      setError("請先輸入『目前客人反應的問題/抱怨』。");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAiResult(null);
    setOptimizedReplies({});
    setReplyViewModes({});
    setOptimizationError(null);
    setOptimizeInstruction("");

    try {
      const response = await fetch("/api/generate-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberAccount,
          vipLevel,
          topUpDays,
          topUpAmount: topUpAmount ? `${topUpAmount} 泰銖` : "0 泰銖",
          eventPreferences,
          gamePreferences,
          complaint,
          additionalNotes,
          toneStyle,
          compensationRecommend
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `連線失敗 (狀態碼 ${response.status})`);
      }

      const data: AIResponse = await response.json();
      setAiResult(data);
      setActiveReplyTab(0);

      // Add to session history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        input: {
          memberAccount,
          vipLevel,
          topUpDays,
          topUpAmount,
          eventPreferences,
          gamePreferences,
          complaint,
          additionalNotes,
          toneStyle,
          compensationRecommend
        },
        output: data
      };
      
      const updatedHistory = [newItem, ...historyList].slice(0, 20); // Keep last 20
      saveHistory(updatedHistory);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "無法與後端生成系統連線，請確認系統運作正常。");
    } finally {
      setIsLoading(false);
    }
  };

  // Call API to optimize/polish generated reply
  const handleOptimize = async (customInstruction?: string) => {
    if (!aiResult) return;
    const targetInstruction = customInstruction || optimizeInstruction;
    if (!targetInstruction.trim()) {
      setOptimizationError("請輸入或選擇優化指令。");
      return;
    }

    setIsOptimizing(true);
    setOptimizationError(null);

    const originalText = aiResult.replies[activeReplyTab].content;

    try {
      const response = await fetch("/api/optimize-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalContent: originalText,
          instruction: targetInstruction,
          vipLevel,
          toneStyle
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `優化失敗 (狀態碼 ${response.status})`);
      }

      const data = await response.json();
      if (data.optimizedContent) {
        setOptimizedReplies(prev => ({
          ...prev,
          [activeReplyTab]: data.optimizedContent
        }));
        setReplyViewModes(prev => ({
          ...prev,
          [activeReplyTab]: "optimized"
        }));
        setOptimizeInstruction(""); // clear custom input on success
      }
    } catch (err: any) {
      console.error(err);
      setOptimizationError(err.message || "優化連線失敗，請確認系統運作正常。");
    } finally {
      setIsOptimizing(false);
    }
  };

  // Placeholder replacements in generated texts
  const getReplacedContent = (content: string) => {
    if (!content) return "";
    return content
      .replace(/\[客服姓名\]/g, agentName)
      .replace(/\[客服人員姓名\]/g, agentName)
      .replace(/\[玩家稱呼\]/g, playerName)
      .replace(/\[玩家名稱\]/g, playerName)
      .replace(/\[玩家姓名\]/g, playerName)
      .replace(/\[玩家帳號\]/g, playerName);
  };

  // Copy to clipboard helper
  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  // Clear history
  const handleClearHistory = () => {
    saveHistory([]);
  };

  // Load past history item
  const handleLoadHistoryItem = (item: HistoryItem) => {
    setMemberAccount(item.input.memberAccount || "");
    setVipLevel(item.input.vipLevel);
    setTopUpDays(item.input.topUpDays);
    setTopUpAmount(item.input.topUpAmount);
    setEventPreferences(item.input.eventPreferences);
    setGamePreferences(item.input.gamePreferences);
    setComplaint(item.input.complaint);
    setAdditionalNotes(item.input.additionalNotes || "");
    setToneStyle(item.input.toneStyle);
    setCompensationRecommend(item.input.compensationRecommend || "Evaluate Situation");
    setAiResult(item.output);
    setActiveReplyTab(0);
    setError(null);
    setOptimizedReplies({});
    setReplyViewModes({});
    setOptimizationError(null);
    setOptimizeInstruction("");
  };

  return (
    <div className="min-h-screen bg-[#05060a] text-slate-300 font-sans selection:bg-cyan-500 selection:text-white relative" id="main-container">
      {/* Immersive radial blue glow in the background */}
      <div className="absolute top-0 left-1/4 right-1/4 h-[500px] bg-blue-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/5 blur-[100px] pointer-events-none" />

      {/* Top Navigation Bar */}
      <nav className="h-16 border-b border-white/10 flex items-center justify-between px-6 sm:px-8 bg-black/20 sticky top-0 z-30 backdrop-blur-md" id="header">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <MessageSquare className="h-4.5 w-4.5 text-white stroke-[2.5]" />
          </div>
          <span className="text-sm sm:text-base font-bold tracking-tight text-white flex items-center gap-2">
            AI RESPONDER <span className="text-cyan-400 font-mono text-xs opacity-80 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/20">v3.0</span>
            <span className="hidden md:inline text-slate-500 font-normal text-xs">|</span>
            <span className="hidden md:inline text-xs text-slate-400 font-normal">智能客服情境推論與客製化回答系統</span>
          </span>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold">System Status</span>
            <span className="text-[10px] text-green-400 flex items-center gap-1.5 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> NEURAL ENGINE ONLINE
            </span>
          </div>
          <div className="h-8 w-8 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white text-xs font-bold font-mono">
            CS
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 relative z-10" id="main-content">
        
        {/* Test Scenarios Selector - Quick Action Cards */}
        <div className="mb-8" id="scenarios-presets">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Calibration Presets / 快速載入模擬情境
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PRESET_SCENARIOS.map((scenario, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.01, translateY: -1 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleApplyPreset(scenario)}
                className="text-left bg-black/40 hover:bg-white/[0.03] border border-white/5 hover:border-cyan-500/30 p-4 rounded-xl transition-all shadow-md group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-bl from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-semibold text-cyan-300 text-sm">{scenario.name}</span>
                  <span className="text-[9px] bg-cyan-950/60 text-cyan-400 px-2 py-0.5 rounded font-mono border border-cyan-500/20">
                    {scenario.toneStyle}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-1 mb-2">
                  {scenario.desc}
                </p>
                <div className="text-[11px] text-slate-400 bg-black/30 p-2.5 rounded-lg border border-white/5 font-sans line-clamp-2 italic group-hover:text-cyan-100 transition-colors">
                  「{scenario.complaint}」
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Dashboard Grid Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="dashboard-layout">
          
          {/* Left Column: Form Inputs (5 cols) */}
          <section className="lg:col-span-5 flex flex-col gap-6" id="input-section">
            <div className="bg-black/30 border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col gap-5">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 to-blue-500" />
              
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  <h2 className="font-bold text-sm uppercase tracking-wider text-white">
                    PLAYER PROFILING / 玩家指標配置
                  </h2>
                </div>
                <button 
                  onClick={() => {
                    setMemberAccount("");
                    setVipLevel("VIP1");
                    setTopUpDays(3);
                    setTopUpAmount("");
                    setEventPreferences("");
                    setGamePreferences("");
                    setComplaint("");
                    setAdditionalNotes("");
                    setToneStyle("Sincere Apology");
                    setCompensationRecommend("Evaluate Situation");
                    setError(null);
                  }}
                  className="text-[11px] text-slate-500 hover:text-cyan-400 flex items-center gap-1 transition-colors cursor-pointer"
                  title="重設所有輸入"
                >
                  <RefreshCw className="h-3 w-3" />
                  RESET
                </button>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                
                {/* Member Account / 會員帳號 (Placed above VIP Level for 3-month frequency identification) */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                      <Fingerprint className="h-3.5 w-3.5 text-cyan-500" />
                      Member Account / 會員帳號 (識別三個月頻率)
                    </label>
                    <span className="text-[9px] text-cyan-400 font-mono bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/20">
                      MEMBER ID
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="請輸入會員帳號 (例如：TH_VIP8899)"
                      value={memberAccount}
                      onChange={(e) => setMemberAccount(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-md pl-8 pr-3 py-2 text-sm text-cyan-100 font-mono focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                    />
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-cyan-500/70">
                      <UserCheck className="h-4 w-4" />
                    </div>
                  </div>

                </div>

                {/* VIP Level Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-cyan-500" />
                    VIP Level / 會員等級
                  </label>
                  <div className="relative">
                    <select
                      value={vipLevel}
                      onChange={(e) => setVipLevel(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2.5 text-sm text-cyan-100 focus:outline-none focus:border-cyan-500/50 appearance-none cursor-pointer focus:ring-1 focus:ring-cyan-500/30"
                    >
                      {VIP_LEVELS.map((level) => (
                        <option key={level} value={level} className="bg-slate-950 text-slate-300">{level}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500 text-xs">
                      ▼
                    </div>
                  </div>
                </div>

                {/* Top-up days boxes */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-cyan-500" />
                      7D Activity Days / 近一週上分天數
                    </span>
                    <span className="text-cyan-400 font-mono text-xs bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/20">
                      {topUpDays} DAY
                    </span>
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((day) => {
                      const isActive = topUpDays === day;
                      return (
                        <button
                          type="button"
                          key={day}
                          onClick={() => setTopUpDays(day)}
                          className={`py-2 px-1 rounded-lg border text-center transition-all cursor-pointer font-mono font-bold flex flex-col items-center justify-center ${
                            isActive
                              ? "bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                              : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
                          }`}
                        >
                          <span className="text-[11px] leading-tight">{day}</span>
                          <span className="text-[7px] text-slate-500 font-sans tracking-tight uppercase">DAY</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Top-up amount */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                    <DollarSign className="h-3.5 w-3.5 text-cyan-500" />
                    7D Deposit Amount / 近一週上分總金額 (THB / ฿)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="例如：15000"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-md pl-7 pr-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-slate-500 text-sm">฿</span>
                    </div>
                  </div>
                  {/* Quick amount shortcuts */}
                  <div className="flex flex-wrap gap-1">
                    {["500", "1000", "2000", "10000", "50000"].map((amt) => (
                      <button
                        type="button"
                        key={amt}
                        onClick={() => setTopUpAmount(amt)}
                        className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-400 hover:text-cyan-200 px-2 py-0.5 rounded border border-white/5 cursor-pointer font-mono transition-colors"
                      >
                        +{Number(amt).toLocaleString()}฿
                      </button>
                    ))}
                  </div>
                </div>

                {/* Event Preferences */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5 text-cyan-500" />
                    Event Preferences / 活動參與喜好
                  </label>
                  <input
                    type="text"
                    placeholder="可自由輸入或點選下方快捷標籤"
                    value={eventPreferences}
                    onChange={(e) => setEventPreferences(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  {/* Shortcuts */}
                  <div className="flex flex-wrap gap-1">
                    {PRESETS_EVENTS.map((tag) => {
                      const isSelected = eventPreferences.includes(tag);
                      return (
                        <button
                          type="button"
                          key={tag}
                          onClick={() => handleToggleEventTag(tag)}
                          className={`text-[9px] px-2 py-0.5 rounded border transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/40" 
                              : "bg-white/5 text-slate-500 border-white/5 hover:border-white/15 hover:text-slate-300"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Game Preferences */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                    <Gamepad2 className="h-3.5 w-3.5 text-cyan-500" />
                    Game Preferences / 喜歡的遊戲類型
                  </label>
                  <input
                    type="text"
                    placeholder="可自由輸入或點選下方快捷標籤"
                    value={gamePreferences}
                    onChange={(e) => setGamePreferences(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  {/* Shortcuts */}
                  <div className="flex flex-wrap gap-1">
                    {PRESETS_GAMES.map((tag) => {
                      const isSelected = gamePreferences.includes(tag);
                      return (
                        <button
                          type="button"
                          key={tag}
                          onClick={() => handleToggleGameTag(tag)}
                          className={`text-[9px] px-2 py-0.5 rounded border transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-purple-500/10 text-purple-400 border-purple-500/40" 
                              : "bg-white/5 text-slate-500 border-white/5 hover:border-white/15 hover:text-slate-300"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Response Tone/Style */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-cyan-500" />
                    Response Tone / 回覆語氣主風格
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-1.5">
                    {PRESETS_TONES.map((t) => {
                      const isSelected = toneStyle === t;
                      return (
                        <button
                          type="button"
                          key={t}
                          onClick={() => setToneStyle(t)}
                          className={`text-[11px] py-2 px-1 rounded border text-center transition-all cursor-pointer font-medium ${
                            isSelected 
                              ? "bg-cyan-500/20 border-cyan-500 text-cyan-200 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                              : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compensation Suggestion */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                    <HeartHandshake className="h-3.5 w-3.5 text-cyan-500" />
                    Compensation Suggestion / 補償建議
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {["Yes", "No", "Evaluate Situation"].map((opt) => {
                      const isSelected = compensationRecommend === opt;
                      return (
                        <button
                          type="button"
                          key={opt}
                          onClick={() => setCompensationRecommend(opt)}
                          className={`text-[11px] py-2 rounded border text-center transition-all cursor-pointer font-medium ${
                            isSelected 
                              ? "bg-cyan-500/20 border-cyan-500 text-cyan-200 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                              : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Current customer issue/complaint */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                      Customer Complaint / 客人反應與抱怨 <span className="text-cyan-400">*</span>
                    </label>
                    <span className="text-[9px] text-slate-600 font-mono">REQUIRED</span>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="請描述或貼上目前的對話紀錄或抱怨內容..."
                    value={complaint}
                    onChange={(e) => setComplaint(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-md p-3 text-sm text-slate-300 focus:outline-none focus:border-cyan-500/50 resize-none font-sans focus:ring-1 focus:ring-cyan-500/30"
                  />
                </div>

                {/* Additional Context & Notes / 其它補充 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-cyan-500" />
                      Additional Context / 其它補充 (過往狀態、客服對話紀錄、近期動態)
                    </label>
                    <span className="text-[9px] text-slate-600 font-mono">OPTIONAL</span>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="可補充該會員的過往狀態、對話紀錄或近期動態事件參考（如：過去申訴紀錄、溝通脾氣習慣、最近勝負紀錄、活動參加史等），讓 AI 能進行更全面的 CRM 診斷..."
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-md p-3 text-sm text-slate-300 focus:outline-none focus:border-cyan-500/50 resize-none font-sans focus:ring-1 focus:ring-cyan-500/30"
                  />
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-lg p-3.5 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold uppercase tracking-wider text-[10px]">Processing Error</p>
                      <p className="text-red-400/90 font-mono text-[11px]">{error}</p>
                    </div>
                  </div>
                )}

                {/* Generate Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3.5 rounded-md font-bold text-xs uppercase tracking-[0.2em] shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isLoading 
                      ? "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed" 
                      : "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border-cyan-500/20 shadow-cyan-950/40 hover:shadow-cyan-900/50 active:scale-95"
                  }`}
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                      <span>PROCESSING NEURAL INPUTS...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5 text-white" />
                      <span>GENERATE INTELLIGENCE / 推論客服方案</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* History List Widget */}
            <div className="bg-black/20 border border-white/5 rounded-2xl p-5" id="history-panel">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                  <History className="h-4 w-4 text-slate-500" />
                  <span>Calibration Log / 歷史紀錄 ({historyList.length})</span>
                </div>
                {historyList.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    className="text-[10px] text-slate-600 hover:text-cyan-400 transition-colors"
                  >
                    CLEAR ALL
                  </button>
                )}
              </div>
              
              {historyList.length === 0 ? (
                <div className="text-center py-6 text-slate-600 text-xs">
                  暫無歷史紀錄，生成後將自動儲存在此。
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {historyList.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleLoadHistoryItem(item)}
                      className="w-full text-left bg-black/40 hover:bg-white/[0.02] border border-white/5 hover:border-white/10 p-2.5 rounded-lg transition-all text-xs flex items-center justify-between gap-2 group cursor-pointer"
                    >
                      <div className="truncate flex-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="font-semibold text-cyan-400 font-mono text-[10px]">{item.input.vipLevel}</span>
                          <span className="text-[8px] bg-white/5 text-slate-400 px-1.5 py-0.5 rounded uppercase">
                            {item.input.toneStyle}
                          </span>
                        </div>
                        <p className="text-slate-500 truncate font-mono text-[11px]">
                          「{item.input.complaint}」
                        </p>
                      </div>
                      <span className="text-[10px] text-slate-600 font-mono shrink-0 group-hover:text-cyan-400 transition-colors">
                        {item.timestamp}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Right Column: AI Analysis & Response Suggestions (7 cols) */}
          <section className="lg:col-span-7 flex flex-col gap-6" id="output-section">
            <AnimatePresence mode="wait">
              
              {/* LOADING SKELETON STATE */}
              {isLoading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-black/30 border border-white/10 rounded-2xl p-6 shadow-2xl h-full flex flex-col justify-between min-h-[500px]"
                >
                  <div className="space-y-6 flex-1">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-white/5 rounded-xl animate-pulse" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-white/5 rounded animate-pulse w-1/3" />
                        <div className="h-3 bg-white/5 rounded animate-pulse w-1/4" />
                      </div>
                    </div>
                    
                    {/* AI Loading prompt words */}
                    <div className="bg-black/50 p-4 rounded-xl border border-white/5">
                      <p className="text-[10px] text-slate-500 font-mono mb-2 uppercase tracking-widest">Calibrating Parameters / 正在分析特徵：</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                          <span className="font-mono text-[11px]">VIP 等級: {vipLevel}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                          <span className="font-mono text-[11px]">一週金額: TWD {Number(topUpAmount || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
                          <span className="font-mono text-[11px]">活躍天數: {topUpDays} 天</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                          <span className="font-mono text-[11px]">指定風格: {toneStyle}</span>
                        </div>
                      </div>
                    </div>

                    {/* Fake Skeleton Blocks */}
                    <div className="space-y-3">
                      <div className="h-3 bg-white/5 rounded animate-pulse w-full" />
                      <div className="h-3 bg-white/5 rounded animate-pulse w-[95%]" />
                      <div className="h-3 bg-white/5 rounded animate-pulse w-[85%]" />
                    </div>

                    <div className="space-y-3 pt-4 border-t border-white/5">
                      <div className="h-3 bg-white/5 rounded animate-pulse w-full" />
                      <div className="h-3 bg-white/5 rounded animate-pulse w-[90%]" />
                    </div>

                    <div className="space-y-2 pt-4 border-t border-white/5">
                      <div className="h-5 bg-white/5 rounded animate-pulse w-1/4" />
                      <div className="h-16 bg-white/5 rounded animate-pulse w-full" />
                    </div>
                  </div>

                  <div className="text-center py-4 bg-black/40 rounded-xl border border-white/5 text-xs text-slate-400 flex items-center justify-center gap-2">
                    <Zap className="h-4 w-4 text-cyan-400 animate-bounce" />
                    <span className="font-mono tracking-wider">RUNNING INFERENCE ALGORITHMS... 請稍後</span>
                  </div>
                </motion.div>
              )}

              {/* EMPTY STATE */}
              {!isLoading && !aiResult && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-black/20 border-2 border-dashed border-white/10 rounded-2xl p-8 shadow-md min-h-[500px] flex flex-col items-center justify-center text-center text-slate-500"
                >
                  <div className="bg-white/[0.02] p-4 rounded-full border border-white/5 mb-4 shadow-2xl relative">
                    <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-xl" />
                    <Sparkles className="h-8 w-8 text-cyan-400 animate-pulse relative z-10" />
                  </div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
                    Awaiting System Input / 待命中
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
                    請在左側面板填入玩家帳戶、VIP 特徵與近期儲值指標，或是點擊上方的「模擬情境」，AI 推論模型將即時為您分析玩家焦慮痛點並打造黃金級答覆。
                  </p>
                  
                  <div className="grid grid-cols-3 gap-4 max-w-md w-full pt-6 border-t border-white/5 text-[10px] text-slate-600 uppercase tracking-wider font-mono">
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="bg-white/5 p-2 rounded-lg text-slate-400 border border-white/5">01</div>
                      <span>Inference</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="bg-white/5 p-2 rounded-lg text-slate-400 border border-white/5">02</div>
                      <span>Strategy</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="bg-white/5 p-2 rounded-lg text-slate-400 border border-white/5">03</div>
                      <span>Response</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* RESULT DISPLAY STATE */}
              {!isLoading && aiResult && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col gap-6"
                >
                  
                  {/* Player Scenario Analysis Card */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[60px] pointer-events-none" />
                    
                    <div className="absolute top-0 right-0 p-3 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono rounded-bl-lg border-l border-b border-white/5 flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" />
                      INFERENCE ENGINE READY
                    </div>

                    <div className="flex items-center gap-2 mb-4 pb-2.5 border-b border-white/5">
                      <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></div>
                      <h3 className="font-bold text-xs uppercase tracking-widest text-slate-300">
                        SITUATIONAL INFERENCE / 玩家情境與心理剖析
                      </h3>
                    </div>

                    <div className="p-4 bg-black/40 border border-white/5 rounded-lg leading-relaxed text-sm text-slate-200 whitespace-pre-wrap font-sans">
                      {aiResult.playerContext}
                    </div>
                  </div>

                  {/* Suggested Strategy Card */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 relative overflow-hidden shadow-2xl">
                    <div className="flex items-center gap-2 mb-4 pb-2.5 border-b border-white/5">
                      <div className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#c084fc]"></div>
                      <h3 className="font-bold text-xs uppercase tracking-widest text-slate-300">
                        RECOMMENDED STRATEGY / 建議應對客服策略
                      </h3>
                    </div>

                    <div className="p-4 bg-black/40 border border-white/5 rounded-lg leading-relaxed text-sm text-slate-200 whitespace-pre-wrap font-sans">
                      {aiResult.suggestedStrategy}
                    </div>
                  </div>

                  {/* Generated Replies Template Section */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 relative overflow-hidden shadow-2xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-2.5 border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]"></div>
                        <h3 className="font-bold text-xs uppercase tracking-widest text-slate-300">
                          RESPONSE PROTOCOL / 推薦回覆範本對策
                        </h3>
                      </div>

                      {/* Customize names panel */}
                      <div className="flex items-center gap-2 text-xs bg-black/50 px-3 py-2 rounded-lg border border-white/5">
                        <span className="text-[10px] text-slate-500 font-mono uppercase">VARIABLES / 動態代換:</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="玩家稱呼"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-cyan-200 w-24 text-xs font-semibold focus:outline-none focus:border-cyan-500/50"
                            title="修改將即時替換下方回覆中[玩家稱呼]處"
                          />
                          <input
                            type="text"
                            placeholder="客服專員姓名"
                            value={agentName}
                            onChange={(e) => setAgentName(e.target.value)}
                            className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-cyan-200 w-16 text-xs font-semibold focus:outline-none focus:border-cyan-500/50"
                            title="修改將即時替換下方回覆中[客服姓名]處"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex border-b border-white/5 gap-1 mb-4 overflow-x-auto">
                      {aiResult.replies.map((reply, idx) => {
                        const isActive = activeReplyTab === idx;
                        return (
                          <button
                            key={idx}
                            onClick={() => setActiveReplyTab(idx)}
                            className={`px-3 py-2 text-[10px] uppercase tracking-wider font-bold rounded-t-lg transition-all whitespace-nowrap cursor-pointer ${
                              isActive 
                                ? "bg-black/50 border-t-2 border-x border-white/10 border-t-cyan-500 text-cyan-400" 
                                : "text-slate-500 hover:text-slate-300 hover:bg-white/[0.01]"
                            }`}
                          >
                            T_0{idx + 1}: {reply.title.replace(/^【|】$/g, "")}
                          </button>
                        );
                      })}
                    </div>

                    {/* Tab Content */}
                    <div className="bg-black/40 border border-white/10 rounded-xl p-8 relative min-h-[220px] flex flex-col justify-between">
                      {/* Decorative cyan corners */}
                      <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-l border-b border-cyan-500/50" />
                      <div className="absolute top-0 right-0 w-2.5 h-2.5 border-r border-t border-cyan-500/50" />

                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-4 pb-1.5 border-b border-white/5">
                          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                            {aiResult.replies[activeReplyTab].title} {replyViewModes[activeReplyTab] === "optimized" && <span className="text-cyan-400 font-semibold ml-1">(已套用 AI 潤飾 ✨)</span>}
                          </div>
                          
                          {optimizedReplies[activeReplyTab] && (
                            <div className="flex bg-black/60 p-0.5 rounded border border-white/10 text-[10px] font-mono">
                              <button
                                type="button"
                                onClick={() => setReplyViewModes(prev => ({ ...prev, [activeReplyTab]: "original" }))}
                                className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                                  replyViewModes[activeReplyTab] !== "optimized"
                                    ? "bg-white/10 text-white font-bold"
                                    : "text-slate-500 hover:text-slate-300"
                                }`}
                              >
                                原始內容
                              </button>
                              <button
                                type="button"
                                onClick={() => setReplyViewModes(prev => ({ ...prev, [activeReplyTab]: "optimized" }))}
                                className={`px-2.5 py-1 rounded transition-all cursor-pointer flex items-center gap-1 ${
                                  replyViewModes[activeReplyTab] === "optimized"
                                    ? "bg-cyan-500/20 text-cyan-300 font-bold"
                                    : "text-slate-500 hover:text-slate-300"
                                }`}
                              >
                                ✨ AI 優化版
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Actual Content with Replace */}
                        <pre className="text-slate-100 text-sm sm:text-base leading-relaxed font-light whitespace-pre-wrap select-text pr-4 bg-transparent rounded font-sans">
                          {replyViewModes[activeReplyTab] === "optimized" && optimizedReplies[activeReplyTab]
                            ? getReplacedContent(optimizedReplies[activeReplyTab])
                            : getReplacedContent(aiResult.replies[activeReplyTab].content)}
                        </pre>
                      </div>

                      {/* Workspace copy button footer */}
                      <div className="mt-6 pt-4 border-t border-white/5 flex justify-end gap-3">
                        <button
                          onClick={() => {
                            const contentToCopy = replyViewModes[activeReplyTab] === "optimized" && optimizedReplies[activeReplyTab]
                              ? optimizedReplies[activeReplyTab]
                              : aiResult.replies[activeReplyTab].content;
                            handleCopyText(getReplacedContent(contentToCopy), activeReplyTab);
                          }}
                          className={`px-6 py-2 rounded text-xs uppercase font-bold tracking-widest transition-all cursor-pointer ${
                            copiedIndex === activeReplyTab
                              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                              : "bg-white text-black hover:bg-slate-200 shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                          }`}
                        >
                          {copiedIndex === activeReplyTab ? "Copied Successfully!" : "Copy response to clipboard"}
                        </button>
                      </div>
                    </div>

                    {/* Secondary Optimization / Polishing Controls */}
                    <div className="mt-6 pt-5 border-t border-white/5 bg-black/20 p-5 rounded-xl border border-white/5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 blur-2xl pointer-events-none" />
                      
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                        <h4 className="text-[11px] font-bold uppercase tracking-widest text-slate-300">
                          AI Refine & Polish / AI 二次極致優化與潤色
                        </h4>
                      </div>

                      <p className="text-[11px] text-slate-500 mb-3.5 leading-relaxed">
                        對目前的回答範本不夠滿意？您可以直接輸入微調指令（例如：「語氣再親和一點」、「簡短一半、適合 Line 發送」、「加入補償點數 200 點及特定序號」），AI 將即時為本頁面範本進行微調。
                      </p>

                      {/* Presets for optimization */}
                      <div className="flex flex-wrap gap-1.5 mb-3.5">
                        {[
                          { label: "⚡ 極度精簡", cmd: "請大幅精簡字數，留下最核心的道歉與處理狀態，適合 Line 或 Live Chat 線上即時回覆。" },
                          { label: "❤️ 強化同理心", cmd: "請在信中加入更深層的同理心，站在玩家角度出發，使用更真誠、委婉的措辭，誠懇致歉。" },
                          { label: "🎁 融入補償安撫", cmd: "請幫我適當融入一組虛擬賠償禮包序號 [GIFT888]、以及賠償特權點數 [500點]，說明這是專門為他爭取的專屬特權補償。" },
                          { label: "😊 增添親和幽默", cmd: "請使用更有溫度、更親近且略帶一點點貼心（但仍保持禮貌）的語氣，拉近與玩家的心理距離。" }
                        ].map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleOptimize(item.cmd)}
                            disabled={isOptimizing}
                            className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-400 hover:text-cyan-200 px-2.5 py-1 rounded border border-white/5 cursor-pointer transition-colors"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="請輸入客製化微調指令（例如：口吻多加一些『貼心叮嚀』，字數少三分之一...）"
                          value={optimizeInstruction}
                          onChange={(e) => setOptimizeInstruction(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !isOptimizing) {
                              handleOptimize();
                            }
                          }}
                          disabled={isOptimizing}
                          className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                        />
                        <button
                          type="button"
                          onClick={() => handleOptimize()}
                          disabled={isOptimizing}
                          className={`px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                            isOptimizing
                              ? "bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed animate-pulse"
                              : "bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-500/30"
                          }`}
                        >
                          {isOptimizing ? (
                            <>
                              <RefreshCw className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                              <span>微調中...</span>
                            </>
                          ) : (
                            <>
                              <Zap className="h-3 w-3" />
                              <span>執行優化</span>
                            </>
                          )}
                        </button>
                      </div>

                      {optimizationError && (
                        <div className="mt-2 text-[11px] text-red-400 font-mono bg-red-950/20 border border-red-500/20 p-2 rounded">
                          ⚠️ {optimizationError}
                        </div>
                      )}
                    </div>

                    <div className="mt-3.5 flex items-center justify-between text-[10px] text-slate-600 bg-black/30 p-2.5 rounded-lg border border-white/5">
                      <div className="flex items-center gap-1">
                        <HeartHandshake className="h-3.5 w-3.5 text-cyan-500" />
                        <span>客服專利提示：您可隨時變更上方 dynamic labels 動態參數以配合現行客服流程。</span>
                      </div>
                      <span className="font-mono">STYLE_TONE: {toneStyle}</span>
                    </div>

                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </section>

        </div>

        {/* Informational Help Box at Bottom */}
        <section className="mt-12 bg-black/20 border border-white/10 p-6 rounded-2xl relative overflow-hidden" id="info-section">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-[50px] pointer-events-none" />
          <h3 className="text-xs font-bold text-slate-400 flex items-center gap-2 mb-3 uppercase tracking-widest">
            <HelpCircle className="h-4 w-4 text-cyan-400" />
            Neural Engine Logic / 何謂「AI 客服情境推論」？
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed mb-4">
            本系統運用生成式 AI 模擬頂級客服主管的思維，不只讀取玩家面臨的問題，更能將「VIP 等級、上分頻率（活躍度）、一週累計金額、常玩的遊戲與活動類型」進行多維度交叉推算。這使得客服回覆不再是冷冰冰的機械罐頭訊息，而是能夠主動辨識高價值用戶流失風險、深度同理玩家挫折感，並融入專屬優惠賠償與尊爵話術。
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 text-xs">
            <div className="bg-black/30 border border-white/5 p-3 rounded-xl">
              <span className="font-bold text-cyan-400 block mb-1">💼 VIP 權重劃分</span>
              <span className="text-[11px] text-slate-500">
                高級VIP與普通VIP流失成本截然不同，AI 會自動拉高 VVIP 的安撫規格與賠償提議。
              </span>
            </div>
            <div className="bg-black/30 border border-white/5 p-3 rounded-xl">
              <span className="font-bold text-cyan-400 block mb-1">🎮 偏好精確融入</span>
              <span className="text-[11px] text-slate-500">
                自動在回覆中加入玩家喜愛的遊戲或活動，例如「老虎機愛好者」與「百家樂高額流水」會套用不同同理切入點。
              </span>
            </div>
            <div className="bg-black/30 border border-white/5 p-3 rounded-xl">
              <span className="font-bold text-purple-400 block mb-1">⏱️ 即時與長信雙備</span>
              <span className="text-[11px] text-slate-500">
                同時給予適應 Live Chat 即時對談的短版、以及長篇具有厚度情感的同理信件，靈活切換。
              </span>
            </div>
            <div className="bg-black/30 border border-white/5 p-3 rounded-xl">
              <span className="font-bold text-purple-400 block mb-1">🛡️ 安全代理架構</span>
              <span className="text-[11px] text-slate-500">
                全站架構符合 AI Studio 最新安全規範，所有 AI 密鑰均在後端 Express 安全代理。
              </span>
            </div>
          </div>
        </section>

      </main>

      {/* Subtle Footer */}
      <footer className="mt-16 border-t border-white/5 bg-black/40 py-8 text-center text-xs text-slate-600 font-mono" id="footer">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 智能AI客服情境推論回答系統 - Premium Support AI Helper.</p>
          <p className="mt-1 text-[10px] text-slate-700">Powered by Gemini 3.5 Flash & Node Express Fullstack Server</p>
        </div>
      </footer>
    </div>
  );
}
