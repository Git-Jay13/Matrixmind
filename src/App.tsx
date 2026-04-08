import { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Video, 
  Mic, 
  Volume2, 
  Zap, 
  Brain, 
  Search, 
  Send, 
  Plus, 
  Settings, 
  Menu, 
  X, 
  Sparkles,
  Play,
  FileVideo,
  Activity,
  Trash2,
  Download,
  Copy,
  Check,
  ChevronRight,
  Monitor,
  Clipboard,
  Code,
  Shield,
  ShieldAlert,
  Clock,
  Mail,
  Share2,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  History,
  Save,
  Trash,
  Youtube,
  ExternalLink,
  Maximize2,
  Minimize2,
  Smartphone,
  Tablet,
  Laptop,
  Globe,
  HardDrive,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  UserCircle,
  Github,
  MessageCircle,
  Share,
  Wifi,
  Radio,
  Box,
  Layers,
  DownloadCloud,
  UploadCloud,
  QrCode,
  Link2,
  Folder,
  File,
  FileText,
  HardDriveDownload,
  SearchCode,
  TerminalSquare,
  ActivitySquare,
  Cpu,
  Database,
  Network,
  KeyRound,
  Newspaper,
  ListTodo,
  CalendarDays,
  Skull,
  Rss,
  AlertTriangle
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { toast, Toaster } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { cn } from "@/lib/utils";
import { 
  chatWithGemini, 
  generateImage, 
  generateVideo, 
  textToSpeech, 
  transcribeAudio, 
  analyzeVideo,
  MODELS 
} from "@/lib/gemini";

import { MatrixRain } from "@/components/MatrixRain";

type Module = "chat" | "vision" | "motion" | "audio" | "live" | "analyzer" | "terminal" | "signal" | "clipboard" | "ide" | "settings" | "youtube" | "browser" | "drive" | "social" | "airdrop" | "explorer" | "monitor" | "vault" | "feed" | "tasks" | "calendar";

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

export default function App() {
  const [activeModule, setActiveModule] = useState<Module>("chat");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Chat State
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatOptions, setChatOptions] = useState({
    thinking: true,
    search: false,
    model: MODELS.COMPLEX,
  });

  // Vision State
  const [visionPrompt, setVisionPrompt] = useState("");
  const [visionResult, setVisionResult] = useState<string | null>(null);
  const [isVisionLoading, setIsVisionLoading] = useState(false);
  const [visionAspectRatio, setVisionAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");

  // Motion State
  const [motionPrompt, setMotionPrompt] = useState("");
  const [motionResult, setMotionResult] = useState<string | null>(null);
  const [isMotionLoading, setIsMotionLoading] = useState(false);
  const [motionAspectRatio, setMotionAspectRatio] = useState<"16:9" | "9:16">("16:9");

  // Audio State
  const [ttsText, setTtsText] = useState("");
  const [ttsResult, setTtsResult] = useState<string | null>(null);
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [ttsVoice, setTtsVoice] = useState<any>("Kore");

  const [transcriptionResult, setTranscriptionResult] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Signal State
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState<any[]>([]);

  // Terminal State
  const [terminalHistory, setTerminalHistory] = useState<{ type: 'input' | 'output', content: string }[]>([]);
  const [terminalInput, setTerminalInput] = useState("");

  // File Upload State
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string, type: string, content: string | ArrayBuffer | null }[]>([]);

  // Analyzer State
  const [analyzerPrompt, setAnalyzerPrompt] = useState("Analyze this video and provide key insights.");
  const [analyzerResult, setAnalyzerResult] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Clipboard State
  const [clipboardItems, setClipboardItems] = useState<string[]>(() => {
    const saved = localStorage.getItem("matrix_clipboard");
    return saved ? JSON.parse(saved) : [];
  });

  // Project Timer State
  const [projectStartTime] = useState<number>(() => {
    const saved = localStorage.getItem("matrix_project_start");
    if (saved) return parseInt(saved);
    const now = Date.now();
    localStorage.setItem("matrix_project_start", now.toString());
    return now;
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Privacy & System State
  const [isTrackingEnabled, setIsTrackingEnabled] = useState(() => {
    const saved = localStorage.getItem("matrix_tracking");
    return saved === null ? true : saved === "true";
  });
  const [isVpnActive, setIsVpnActive] = useState(false);
  const [userHabits, setUserHabits] = useState<string[]>(() => {
    const saved = localStorage.getItem("matrix_user_habits");
    return saved ? JSON.parse(saved) : [];
  });

  // YouTube State
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [pipVideoId, setPipVideoId] = useState<string | null>(null);
  const [isPipMinimized, setIsPipMinimized] = useState(false);
  const [youtubeSearch, setYoutubeSearch] = useState("");

  // Browser State
  const [browserUrl, setBrowserUrl] = useState("https://www.google.com");
  const [browserHistory, setBrowserHistory] = useState<string[]>(["https://www.google.com"]);
  const [isGoogleLinked, setIsGoogleLinked] = useState(false);
  const [googleUser, setGoogleUser] = useState<any>(null);

  // Drive State
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [isDriveLoading, setIsDriveLoading] = useState(false);

  // Social State
  const [socialAccounts, setSocialAccounts] = useState<{ [key: string]: boolean }>({
    github: false,
    discord: false,
    reddit: false
  });

  // IDE State
  const [ideExtensions, setIdeExtensions] = useState<string[]>(["Matrix Theme", "Gemini Autocomplete"]);
  const [ideProjects, setIdeProjects] = useState<string[]>(["Project Matrix", "OmniMind Core"]);

  // AirDrop State
  const [airdropFiles, setAirdropFiles] = useState<any[]>([]);
  const [isAirdropActive, setIsAirdropActive] = useState(false);

  // Explorer State
  const [mountedDir, setMountedDir] = useState<FileSystemDirectoryHandle | null>(null);
  const [explorerFiles, setExplorerFiles] = useState<any[]>([]);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [isExplorerLoading, setIsExplorerLoading] = useState(false);

  // Monitor State
  const [systemStats, setSystemStats] = useState({
    cpu: 12,
    ram: 4.2,
    network: 128,
    uptime: 0
  });

  // Vault State
  const [vaultItems, setVaultItems] = useState<{ id: string; label: string; value: string; hidden: boolean }[]>([]);
  const [vaultPassword, setVaultPassword] = useState("");
  const [isVaultUnlocked, setIsVaultUnlocked] = useState(false);

  // Feed State
  const [newsFeed, setNewsFeed] = useState<{ id: string; title: string; source: string; time: string; content: string }[]>([
    { id: "1", title: "Gemini 3.0 Preview Released", source: "Matrix News", time: "10m ago", content: "The latest iteration of the Gemini model shows 40% improvement in complex reasoning." },
    { id: "2", title: "Quantum Supremacy in Encryption", source: "Cyber Intel", time: "1h ago", content: "New quantum-resistant algorithms are being deployed across the global mesh." },
    { id: "3", title: "Antigravity IDE v5.0 Roadmap", source: "Dev Portal", time: "3h ago", content: "Full neural integration and real-time collaborative canvases are coming next month." }
  ]);

  // Tasks State
  const [activeTasks, setActiveTasks] = useState<{ id: string; name: string; status: "running" | "stopped"; cpu: string; ram: string }[]>([
    { id: "p1", name: "NEOCHAT_DAEMON", status: "running", cpu: "1.2%", ram: "64MB" },
    { id: "p2", name: "SIGNAL_SCANNER", status: "running", cpu: "0.5%", ram: "32MB" },
    { id: "p3", name: "VISION_RENDERER", status: "stopped", cpu: "0%", ram: "0MB" }
  ]);

  // Calendar State
  const [calendarEvents, setCalendarEvents] = useState<{ id: string; date: string; title: string; type: "milestone" | "deadline" }[]>([
    { id: "e1", date: "2026-04-10", title: "Matrix Core Deployment", type: "milestone" },
    { id: "e2", date: "2026-04-15", title: "Beta Feedback Review", type: "deadline" }
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLiveMode, setIsLiveMode] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isLiveMode && chatInput.trim() && !isChatLoading) {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        handleChatSubmit();
      }, 2000); // Trigger after 2s of silence
    }
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [chatInput, isLiveMode]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem("matrix_clipboard", JSON.stringify(clipboardItems));
  }, [clipboardItems]);

  useEffect(() => {
    localStorage.setItem("matrix_tracking", isTrackingEnabled.toString());
  }, [isTrackingEnabled]);

  useEffect(() => {
    localStorage.setItem("matrix_user_habits", JSON.stringify(userHabits));
  }, [userHabits]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setTimeElapsed(Math.floor((Date.now() - projectStartTime) / 1000));
      
      // Update system stats
      setSystemStats(prev => ({
        cpu: Math.floor(Math.random() * 15) + 5,
        ram: Number((4.2 + Math.random() * 0.5).toFixed(1)),
        network: Math.floor(Math.random() * 500) + 50,
        uptime: prev.uptime + 1
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, [projectStartTime]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setIsGoogleLinked(true);
        setGoogleUser(event.data.tokens);
        toast.success("Google Account Linked Successfully");
        fetchDriveFiles();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    const handleSocialMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SOCIAL_AUTH_SUCCESS') {
        setSocialAccounts(prev => ({ ...prev, [event.data.platform]: true }));
        toast.success(`${event.data.platform.toUpperCase()} Linked Successfully`);
      }
    };
    window.addEventListener('message', handleSocialMessage);
    return () => window.removeEventListener('message', handleSocialMessage);
  }, []);

  const handleSocialSignIn = async (platform: string) => {
    try {
      const response = await fetch(`/api/auth/${platform}/url`);
      const { url } = await response.json();
      window.open(url, `${platform}_oauth`, "width=600,height=700");
    } catch (error) {
      toast.error(`Failed to initiate ${platform} Sign-In`);
    }
  };

  const fetchDriveFiles = async () => {
    setIsDriveLoading(true);
    try {
      const response = await fetch("/api/drive/files");
      if (response.ok) {
        const data = await response.json();
        setDriveFiles(data);
      }
    } catch (error) {
      console.error("Failed to fetch drive files:", error);
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const response = await fetch("/api/auth/google/url");
      const { url } = await response.json();
      window.open(url, "google_oauth", "width=600,height=700");
    } catch (error) {
      toast.error("Failed to initiate Google Sign-In");
    }
  };

  const handleMountDirectory = async () => {
    try {
      // @ts-ignore - File System Access API
      const handle = await window.showDirectoryPicker();
      setMountedDir(handle);
      setCurrentPath([handle.name]);
      await scanDirectory(handle);
      toast.success(`Mounted: ${handle.name}`);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        toast.error("Failed to mount directory: " + error.message);
      }
    }
  };

  const scanDirectory = async (handle: FileSystemDirectoryHandle) => {
    setIsExplorerLoading(true);
    try {
      const files: any[] = [];
      // @ts-ignore
      for await (const entry of handle.values()) {
        files.push({
          name: entry.name,
          kind: entry.kind,
          handle: entry
        });
      }
      setExplorerFiles(files.sort((a, b) => {
        if (a.kind === b.kind) return a.name.localeCompare(b.name);
        return a.kind === 'directory' ? -1 : 1;
      }));
    } catch (error: any) {
      toast.error("Scan failed: " + error.message);
    } finally {
      setIsExplorerLoading(false);
    }
  };

  const handleExplorerClick = async (item: any) => {
    if (item.kind === 'directory') {
      setCurrentPath(prev => [...prev, item.name]);
      await scanDirectory(item.handle);
    } else {
      const file = await item.handle.getFile();
      toast.info(`Opening: ${item.name} (${(file.size / 1024).toFixed(1)} KB)`);
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleChatSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg: Message = { role: "user", content: chatInput, timestamp: new Date() };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      let prompt = chatInput;
      if (uploadedFiles.length > 0) {
        const fileContext = uploadedFiles.map(f => `File: ${f.name}\nContent: ${f.content}`).join('\n\n');
        prompt = `Context from uploaded files:\n${fileContext}\n\nUser Query: ${chatInput}`;
      }

      const response = await chatWithGemini([...chatMessages, { ...userMsg, content: prompt }], {
        model: chatOptions.model,
        thinking: chatOptions.thinking,
        search: chatOptions.search,
        userHabits: userHabits,
      });
      setChatMessages((prev) => [...prev, { role: "model", content: response || "No response", timestamp: new Date() }]);
    } catch (error: any) {
      toast.error("Chat failed: " + error.message);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleVisionSubmit = async () => {
    if (!visionPrompt.trim() || isVisionLoading) return;
    setIsVisionLoading(true);
    try {
      const result = await generateImage(visionPrompt, visionAspectRatio);
      setVisionResult(result);
      toast.success("Image generated successfully!");
    } catch (error: any) {
      toast.error("Vision failed: " + error.message);
    } finally {
      setIsVisionLoading(false);
    }
  };

  const handleMotionSubmit = async () => {
    if (!motionPrompt.trim() || isMotionLoading) return;
    setIsMotionLoading(true);
    try {
      const result = await generateVideo(motionPrompt, motionAspectRatio);
      setMotionResult(result);
      toast.success("Video generated successfully!");
    } catch (error: any) {
      toast.error("Motion failed: " + error.message);
    } finally {
      setIsMotionLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedFiles(prev => [...prev, {
          name: file.name,
          type: file.type,
          content: event.target?.result || null
        }]);
        toast.success(`File uploaded: ${file.name}`);
      };
      if (file.type.startsWith('text/') || file.type === 'application/json') {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file);
      }
    });
  };

  const handleTerminalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const input = terminalInput;
    setTerminalHistory(prev => [...prev, { type: 'input', content: input }]);
    setTerminalInput("");

    try {
      const response = await chatWithGemini([{ role: 'user', content: `Execute as a high-privilege terminal (Apple/Linux/Windows). Support bash, git, make, etc. Current command: ${input}` }], {
        systemInstruction: "You are a high-privilege system terminal. You support Apple (macOS), Linux (zsh/bash), and Windows (PowerShell/CMD) commands. You have full admin rights and permissions. You support git, make, npm, and other dev tools. Respond strictly as a terminal output. Do not explain unless asked. Use ANSI colors if possible (simulated).",
        model: MODELS.COMPLEX
      });
      setTerminalHistory(prev => [...prev, { type: 'output', content: response }]);
    } catch (error: any) {
      setTerminalHistory(prev => [...prev, { type: 'output', content: `Error: ${error.message}` }]);
    }
  };

  const handleTtsSubmit = async () => {
    if (!ttsText.trim() || isTtsLoading) return;
    setIsTtsLoading(true);
    try {
      const result = await textToSpeech(ttsText, ttsVoice);
      setTtsResult(result);
      toast.success("Audio generated!");
    } catch (error: any) {
      toast.error("TTS failed: " + error.message);
    } finally {
      setIsTtsLoading(false);
    }
  };

  const startSignalScan = () => {
    setIsScanning(true);
    setScanResults([]);
    
    // Simulate scan results
    const mockResults = [
      { id: 1, ssid: "MATRIX_CORE_5G", signal: -42, type: "WiFi 5GHz", clients: 12, security: "WPA3" },
      { id: 2, ssid: "NEB_GATEWAY_2G", signal: -65, type: "WiFi 2.4GHz", clients: 4, security: "WPA2" },
      { id: 3, ssid: "BT_DEVICE_X9", signal: -78, type: "Bluetooth", clients: 1, security: "BLE" },
      { id: 4, ssid: "HIDDEN_PROBE", signal: -88, type: "Probe", clients: 0, security: "None" },
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < mockResults.length) {
        setScanResults(prev => [...prev, mockResults[i]]);
        i++;
      } else {
        clearInterval(interval);
        setIsScanning(false);
        toast.success("Scan complete. 4 access points identified.");
      }
    }, 1500);
  };

  const modules = [
    { id: "chat", name: "NEOCHAT", icon: MessageSquare, description: "Advanced multi-modal reasoning" },
    { id: "terminal", name: "Terminal", icon: Monitor, description: "High-privilege system access" },
    { id: "signal", name: "SignalLab", icon: Activity, description: "WiFi & Bluetooth analysis" },
    { id: "clipboard", name: "Clipboard", icon: Clipboard, description: "Persistent data buffer" },
    { id: "ide", name: "Antigravity", icon: Code, description: "IDE Integration & Build" },
    { id: "vision", name: "VisionLab", icon: ImageIcon, description: "AI Image generation & editing" },
    { id: "motion", name: "MotionStudio", icon: Video, description: "High-fidelity video generation" },
    { id: "audio", name: "AudioEngine", icon: Volume2, description: "TTS & Transcription services" },
    { id: "live", name: "LiveStream", icon: Zap, description: "Real-time voice interaction" },
    { id: "analyzer", name: "VideoAnalyzer", icon: FileVideo, description: "Deep video understanding" },
    { id: "youtube", name: "YouTube", icon: Youtube, description: "Integrated media stream" },
    { id: "explorer", name: "FileExplorer", icon: Folder, description: "Local system navigator" },
    { id: "monitor", name: "HealthMonitor", icon: ActivitySquare, description: "System vitals & telemetry" },
    { id: "vault", name: "EncryptedVault", icon: KeyRound, description: "Secure credential storage" },
    { id: "feed", name: "NeuralFeed", icon: Rss, description: "Real-time tech & AI news" },
    { id: "tasks", name: "TaskManager", icon: ListTodo, description: "Process & resource control" },
    { id: "calendar", name: "MatrixCalendar", icon: CalendarDays, description: "Project milestones" },
    { id: "social", name: "SocialHub", icon: Share, description: "Reddit, GitHub, Discord sync" },
    { id: "airdrop", name: "AirDrop", icon: Radio, description: "Instant cross-device transfer" },
    { id: "browser", name: "DEEPVOID", icon: Globe, description: "High-performance web navigator" },
    { id: "drive", name: "Google Drive", icon: HardDrive, description: "Cloud storage integration" },
    { id: "settings", name: "Settings", icon: Settings, description: "System configuration" },
  ];

  const extractYoutubeId = (url: string) => {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background font-mono selection:bg-primary selection:text-primary-foreground text-primary">
      <MatrixRain />
      <Toaster position="top-right" richColors />

      {/* Persistent PiP Player */}
      <AnimatePresence>
        {pipVideoId && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              width: isPipMinimized ? 120 : 320,
              height: isPipMinimized ? 40 : 180
            }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            className="fixed bottom-6 right-6 z-50 bg-black border border-primary/50 rounded-lg shadow-2xl overflow-hidden glow-border"
          >
            <div className="flex items-center justify-between px-3 py-1 bg-primary/20 border-b border-primary/20">
              <span className="text-[10px] font-bold uppercase tracking-widest truncate max-w-[150px]">
                {isPipMinimized ? "Media Stream" : "YouTube PiP"}
              </span>
              <div className="flex items-center gap-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-5 w-5" 
                  onClick={() => setIsPipMinimized(!isPipMinimized)}
                >
                  {isPipMinimized ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-5 w-5 text-red-500" 
                  onClick={() => setPipVideoId(null)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
            {!isPipMinimized && (
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${pipVideoId}?autoplay=1`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="aspect-video"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="relative flex flex-col border-r bg-card/50 backdrop-blur-xl transition-all duration-300 ease-in-out"
      >
        <div className="flex h-16 items-center justify-between px-4">
          {isSidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 font-bold tracking-tighter"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-xl tracking-widest uppercase glow-text">MATRIXMIND</span>
            </motion.div>
          )}
          {!isSidebarOpen && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground mx-auto">
              <Sparkles className="h-5 w-5" />
            </div>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hidden lg:flex"
          >
            {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        <ScrollArea className="flex-1 px-3 py-4">
          <div className="space-y-2">
            {modules.map((mod) => (
              <Button
                key={mod.id}
                variant={activeModule === mod.id ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 transition-all border-l-2 border-transparent",
                  activeModule === mod.id ? "bg-primary/10 border-primary glow-border" : "hover:bg-primary/5",
                  !isSidebarOpen && "justify-center px-0"
                )}
                onClick={() => setActiveModule(mod.id as Module)}
              >
                <mod.icon className={cn("h-5 w-5 shrink-0", activeModule === mod.id ? "text-primary" : "text-muted-foreground")} />
                {isSidebarOpen && (
                  <div className="flex flex-col items-start text-left">
                    <span className="text-sm font-medium">{mod.name}</span>
                    <span className="text-[10px] text-muted-foreground line-clamp-1">{mod.description}</span>
                  </div>
                )}
              </Button>
            ))}
          </div>
        </ScrollArea>

        <div className="p-4 border-t space-y-4">
          {isSidebarOpen && (
            <div className="flex flex-col gap-2 px-2 py-2 rounded-lg bg-primary/10 border border-primary/30">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3 text-primary" />
                  <span>System Time</span>
                </div>
                <span className="text-primary">{currentTime.toLocaleTimeString()}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
                <div className="flex items-center gap-2">
                  <History className="h-3 w-3 text-primary" />
                  <span>Build Time</span>
                </div>
                <span className="text-primary">{formatTime(timeElapsed)}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            {isSidebarOpen && (
              <div className="flex items-center gap-2">
                {isVpnActive ? <Shield className="h-4 w-4 text-primary" /> : <ShieldAlert className="h-4 w-4 text-muted-foreground" />}
                <span className="text-xs font-medium text-muted-foreground">VPN Tunnel</span>
              </div>
            )}
            <Switch checked={isVpnActive} onCheckedChange={setIsVpnActive} />
          </div>

          <div className="flex items-center justify-between">
            {isSidebarOpen && (
              <div className="flex items-center gap-2">
                {isTrackingEnabled ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Lock className="h-4 w-4 text-primary" />}
                <span className="text-xs font-medium text-muted-foreground">Google Tracking</span>
              </div>
            )}
            <Switch checked={!isTrackingEnabled} onCheckedChange={(val) => setIsTrackingEnabled(!val)} />
          </div>

          <div className="flex items-center justify-between">
            {isSidebarOpen && <span className="text-xs font-medium text-muted-foreground">Dark Mode</span>}
            <Switch checked={isDarkMode} onCheckedChange={setIsDarkMode} />
          </div>
          {isSidebarOpen && (
            <div className="flex flex-col gap-2 px-2 py-2 rounded-lg bg-primary/10 border border-primary/30">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
                  <Monitor className="h-4 w-4 text-primary" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold uppercase tracking-tighter">System Admin</span>
                  <span className="text-[10px] text-primary/70">Privilege: ROOT</span>
                </div>
              </div>
              <div className="flex flex-col gap-1 pt-1 border-t border-primary/20">
                <div className="flex justify-between text-[8px] uppercase opacity-50">
                  <span>CPU Load</span>
                  <span>12%</span>
                </div>
                <div className="h-1 w-full bg-primary/10 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: ["10%", "15%", "12%"] }} 
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="h-full bg-primary" 
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 border-bottom flex items-center justify-between px-6 bg-background/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold tracking-tight">
              {modules.find(m => m.id === activeModule)?.name}
            </h2>
            <Badge variant="outline" className="text-[10px] font-mono uppercase tracking-widest border-primary text-primary animate-pulse">
              System Unlocked: Unrestricted
            </Badge>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-mono">
              <span className="opacity-50">NODE:</span>
              <span className="text-primary">US-EAST-1</span>
              <Separator orientation="vertical" className="h-3 bg-primary/20" />
              <span className="opacity-50">LATENCY:</span>
              <span className="text-primary">24ms</span>
            </div>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setActiveModule("settings")}>
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {activeModule === "clipboard" && (
              <motion.div
                key="clipboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full p-6"
              >
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">System Clipboard</h3>
                      <p className="text-sm text-muted-foreground">Persistent data buffer for cross-module operations.</p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => {
                        const text = prompt("Enter text to save to clipboard:");
                        if (text) setClipboardItems(prev => [text, ...prev]);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Add Entry
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {clipboardItems.length === 0 && (
                      <div className="col-span-full p-12 border-2 border-dashed border-primary/20 rounded-xl flex flex-col items-center justify-center opacity-30">
                        <Clipboard className="h-12 w-12 mb-4" />
                        <p>Clipboard is empty</p>
                      </div>
                    )}
                    {clipboardItems.map((item, idx) => (
                      <Card key={idx} className="bg-black border-primary/30 group hover:border-primary transition-all">
                        <CardContent className="p-4">
                          <p className="text-sm line-clamp-3 mb-4">{item}</p>
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8"
                              onClick={() => {
                                navigator.clipboard.writeText(item);
                                toast.success("Copied to OS clipboard");
                              }}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-red-500 hover:text-red-400"
                              onClick={() => setClipboardItems(prev => prev.filter((_, i) => i !== idx))}
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "ide" && (
              <motion.div
                key="ide"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full p-6"
              >
                <div className="h-full flex flex-col border border-primary/30 rounded-xl bg-black overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 bg-primary/10 border-b border-primary/20">
                    <div className="flex items-center gap-4">
                      <div className="flex gap-1.5">
                        <div className="h-3 w-3 rounded-full bg-red-500/50" />
                        <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
                        <div className="h-3 w-3 rounded-full bg-green-500/50" />
                      </div>
                      <span className="text-[10px] font-mono opacity-50 uppercase tracking-widest">Antigravity IDE v4.2.0</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="h-7 text-[10px] gap-2" onClick={() => {
                        const name = prompt("Project Name:");
                        if (name) setIdeProjects(prev => [...prev, name]);
                      }}>
                        <Save className="h-3 w-3" /> Save Project
                      </Button>
                      <Badge variant="outline" className="text-[8px] border-green-500/30 text-green-500">CONNECTED</Badge>
                      <Button variant="ghost" size="icon" className="h-6 w-6"><Play className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <div className="flex-1 flex">
                    <div className="w-56 border-r border-primary/10 p-4 space-y-6 overflow-y-auto">
                      <div>
                        <div className="text-[10px] font-bold opacity-30 uppercase mb-4 flex items-center justify-between">
                          Projects
                          <Plus className="h-3 w-3 cursor-pointer" />
                        </div>
                        <div className="space-y-1">
                          {ideProjects.map(p => (
                            <div key={p} className="text-xs opacity-60 hover:text-primary cursor-pointer flex items-center gap-2 py-1">
                              <Box className="h-3 w-3" />
                              {p}
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-[10px] font-bold opacity-30 uppercase mb-4 flex items-center justify-between">
                          Extensions
                          <DownloadCloud className="h-3 w-3 cursor-pointer" onClick={() => {
                            const ext = prompt("Extension Name:");
                            if (ext) setIdeExtensions(prev => [...prev, ext]);
                          }} />
                        </div>
                        <div className="space-y-1">
                          {ideExtensions.map(e => (
                            <div key={e} className="text-xs opacity-60 hover:text-primary cursor-pointer flex items-center gap-2 py-1">
                              <Layers className="h-3 w-3" />
                              {e}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-bold opacity-30 uppercase mb-4">Project Files</div>
                        {['src/App.tsx', 'src/main.tsx', 'package.json', 'vite.config.ts'].map(f => (
                          <div key={f} className="text-xs opacity-60 hover:text-primary cursor-pointer flex items-center gap-2 py-1">
                            <ChevronRight className="h-3 w-3" />
                            {f}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex-1 bg-black/50 p-6 font-mono text-xs overflow-auto relative">
                      <div className="opacity-40 mb-2">// Antigravity IDE Integration Active</div>
                      <div className="text-primary">import &#123; MATRIXMIND &#125; from "@antigravity/core";</div>
                      <div className="mt-4">
                        <span className="text-blue-400">const</span> app = <span className="text-yellow-400">new</span> MATRIXMIND(&#123;
                        <div className="pl-4">
                          unrestricted: <span className="text-orange-400">true</span>,
                          memory: <span className="text-orange-400">true</span>,
                          ide_sync: <span className="text-orange-400">true</span>
                        </div>
                        &#125;);
                      </div>
                      <div className="mt-8 p-4 border border-primary/10 bg-primary/5 rounded">
                        <div className="flex items-center gap-2 mb-2">
                          <Zap className="h-3 w-3 text-yellow-500" />
                          <span className="font-bold">Active Build Process</span>
                        </div>
                        <div className="opacity-50">[14:26:39] Vite build started...</div>
                        <div className="opacity-50">[14:26:41] Transforming chunks...</div>
                        <div className="text-green-500">[14:26:42] Build successful. Deployment active.</div>
                      </div>
                      
                      {/* Floating Extension Marketplace Hint */}
                      <div className="absolute bottom-4 right-4 bg-primary/10 border border-primary/30 p-3 rounded-lg backdrop-blur-md max-w-[200px]">
                        <div className="text-[10px] font-bold uppercase mb-1">Marketplace</div>
                        <p className="text-[8px] opacity-60">Install "Matrix Debugger" for enhanced stack traces.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "social" && (
              <motion.div
                key="social"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full p-6"
              >
                <div className="max-w-4xl mx-auto space-y-8">
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight">SocialHub</h3>
                    <p className="text-sm text-muted-foreground">Link your social identities for seamless file sharing and collaboration.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { id: "github", name: "GitHub", icon: Github, color: "bg-white/10" },
                      { id: "discord", name: "Discord", icon: MessageCircle, color: "bg-blue-500/20" },
                      { id: "reddit", name: "Reddit", icon: Share, color: "bg-orange-500/20" }
                    ].map(platform => (
                      <Card key={platform.id} className={cn("bg-black border-primary/30 group hover:border-primary transition-all overflow-hidden")}>
                        <div className={cn("h-2 w-full", platform.color)} />
                        <CardHeader className="flex flex-row items-center gap-4">
                          <platform.icon className="h-8 w-8" />
                          <div>
                            <CardTitle className="text-lg">{platform.name}</CardTitle>
                            <CardDescription className="text-[10px]">
                              {socialAccounts[platform.id] ? "CONNECTED" : "NOT LINKED"}
                            </CardDescription>
                          </div>
                        </CardHeader>
                        <CardFooter>
                          <Button 
                            variant={socialAccounts[platform.id] ? "outline" : "default"} 
                            className="w-full gap-2"
                            onClick={() => handleSocialSignIn(platform.id)}
                          >
                            {socialAccounts[platform.id] ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                            {socialAccounts[platform.id] ? "Linked" : `Link ${platform.name}`}
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>

                  <Card className="bg-black border-primary/30">
                    <CardHeader>
                      <CardTitle className="text-sm uppercase tracking-widest opacity-50">Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {socialAccounts.github ? (
                          <div className="flex items-center justify-between p-3 rounded bg-primary/5 border border-primary/10">
                            <div className="flex items-center gap-3">
                              <Github className="h-4 w-4" />
                              <span className="text-xs">Pushed 3 commits to <span className="text-primary">matrix-mind-core</span></span>
                            </div>
                            <span className="text-[10px] opacity-40">2m ago</span>
                          </div>
                        ) : (
                          <div className="text-center py-8 opacity-20 italic text-xs">
                            Link accounts to see activity stream...
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeModule === "airdrop" && (
              <motion.div
                key="airdrop"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="h-full p-6 flex items-center justify-center"
              >
                <div className="max-w-md w-full space-y-8 text-center">
                  <div className="space-y-2">
                    <div className="h-20 w-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto animate-pulse">
                      <Radio className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold tracking-tight">AirDrop Matrix</h3>
                    <p className="text-sm text-muted-foreground">Instant cross-device file transfer via encrypted beam.</p>
                  </div>

                  <Card className="bg-black border-primary/30 p-8 space-y-6">
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 bg-white rounded-xl">
                        <QRCodeSVG value="https://matrixmind.app/drop/session-9921" size={160} />
                      </div>
                      <p className="text-[10px] opacity-50 uppercase tracking-widest">Scan with phone to link device</p>
                    </div>

                    <div className="pt-4 border-t border-primary/10 space-y-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="opacity-50">Visibility</span>
                        <Badge variant="outline" className="text-primary border-primary/50">EVERYONE (MATRIX)</Badge>
                      </div>
                      <Button 
                        className="w-full gap-2" 
                        onClick={() => {
                          setIsAirdropActive(true);
                          setTimeout(() => {
                            setAirdropFiles(prev => [{ name: "mobile_capture.jpg", size: "2.4MB", date: new Date() }, ...prev]);
                            setIsAirdropActive(false);
                            toast.success("File received via AirDrop!");
                          }, 2000);
                        }}
                        disabled={isAirdropActive}
                      >
                        {isAirdropActive ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Wifi className="h-4 w-4" />}
                        {isAirdropActive ? "Receiving..." : "Listen for Incoming"}
                      </Button>
                    </div>
                  </Card>

                  {airdropFiles.length > 0 && (
                    <div className="space-y-3 text-left">
                      <h4 className="text-[10px] uppercase tracking-widest opacity-50">Received Files</h4>
                      {airdropFiles.map((f, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded bg-primary/5 border border-primary/10 group">
                          <div className="flex items-center gap-3">
                            <ImageIcon className="h-4 w-4 opacity-50" />
                            <div className="flex flex-col">
                              <span className="text-xs font-bold">{f.name}</span>
                              <span className="text-[8px] opacity-40">{f.size} • {f.date.toLocaleTimeString()}</span>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <DownloadCloud className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeModule === "explorer" && (
              <motion.div
                key="explorer"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full p-6"
              >
                <div className="max-w-5xl mx-auto h-full flex flex-col space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">FileExplorer</h3>
                      <p className="text-sm text-muted-foreground">Navigate your local system within the Matrix.</p>
                    </div>
                    {!mountedDir ? (
                      <Button onClick={handleMountDirectory} className="gap-2">
                        <HardDriveDownload className="h-4 w-4" />
                        Mount Local Directory
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2" onClick={() => scanDirectory(mountedDir)}>
                          <RefreshCw className={cn("h-4 w-4", isExplorerLoading && "animate-spin")} />
                          Refresh
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2" onClick={() => setMountedDir(null)}>
                          <X className="h-4 w-4" />
                          Unmount
                        </Button>
                      </div>
                    )}
                  </div>

                  {mountedDir && (
                    <div className="flex items-center gap-2 text-[10px] font-mono opacity-50 bg-primary/5 p-2 rounded border border-primary/10">
                      <Folder className="h-3 w-3" />
                      {currentPath.join(' / ')}
                    </div>
                  )}

                  {!mountedDir ? (
                    <Card className="flex-1 bg-black border-primary/30 p-12 flex flex-col items-center justify-center text-center space-y-6">
                      <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Folder className="h-12 w-12 text-primary opacity-40" />
                      </div>
                      <div className="space-y-2 max-w-sm">
                        <h4 className="text-lg font-bold">System Access Required</h4>
                        <p className="text-sm text-muted-foreground">Grant MATRIXMIND permission to access a local folder to browse and manage your files seamlessly.</p>
                      </div>
                      <Button size="lg" onClick={handleMountDirectory} className="gap-2">
                        <Shield className="h-5 w-5" />
                        Grant Access
                      </Button>
                    </Card>
                  ) : (
                    <Card className="flex-1 bg-black border-primary/30 overflow-hidden flex flex-col">
                      <div className="p-4 border-b border-primary/10 bg-primary/5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <SearchCode className="h-4 w-4 opacity-40" />
                          <span className="text-xs font-bold uppercase tracking-widest">System Navigator</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 text-[10px] opacity-40">
                            <div className="h-2 w-2 rounded-full bg-green-500" />
                            Live Sync Active
                          </div>
                        </div>
                      </div>
                      <ScrollArea className="flex-1">
                        {isExplorerLoading ? (
                          <div className="p-20 flex flex-col items-center justify-center gap-4 opacity-50">
                            <RefreshCw className="h-8 w-8 animate-spin" />
                            <p className="text-xs">Indexing local sectors...</p>
                          </div>
                        ) : explorerFiles.length > 0 ? (
                          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 p-6">
                            {explorerFiles.map((file, i) => (
                              <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.02 }}
                                className="group cursor-pointer"
                                onClick={() => handleExplorerClick(file)}
                              >
                                <div className="aspect-square rounded-lg bg-primary/5 border border-primary/10 flex flex-col items-center justify-center gap-2 group-hover:bg-primary/10 group-hover:border-primary/30 transition-all relative overflow-hidden">
                                  {file.kind === 'directory' ? (
                                    <Folder className="h-8 w-8 text-primary/60 group-hover:text-primary transition-colors" />
                                  ) : (
                                    <FileText className="h-8 w-8 text-primary/40 group-hover:text-primary transition-colors" />
                                  )}
                                  <span className="text-[10px] font-bold truncate w-full px-2 text-center">{file.name}</span>
                                  
                                  {/* Hover Glow */}
                                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-20 flex flex-col items-center justify-center gap-4 opacity-30">
                            <TerminalSquare className="h-12 w-12" />
                            <p className="text-xs">This sector is empty.</p>
                          </div>
                        )}
                      </ScrollArea>
                      <div className="p-3 bg-primary/5 border-t border-primary/10 flex items-center justify-between text-[10px] opacity-40">
                        <span>{explorerFiles.length} items identified</span>
                        <span>Local System Access: Read-Only (Sandbox)</span>
                      </div>
                    </Card>
                  )}
                </div>
              </motion.div>
            )}

            {activeModule === "monitor" && (
              <motion.div
                key="monitor"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full p-6"
              >
                <div className="max-w-5xl mx-auto space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">HealthMonitor</h3>
                      <p className="text-sm text-muted-foreground">Real-time telemetry and system vitals from the Matrix core.</p>
                    </div>
                    <Badge variant="outline" className="text-green-500 border-green-500/30 animate-pulse">SYSTEM NOMINAL</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { label: "CPU Load", value: `${systemStats.cpu}%`, icon: Cpu, color: "text-blue-500" },
                      { label: "RAM Usage", value: `${systemStats.ram} GB`, icon: Database, color: "text-purple-500" },
                      { label: "Network", value: `${systemStats.network} Mbps`, icon: Network, color: "text-green-500" },
                      { label: "Uptime", value: formatTime(systemStats.uptime), icon: Clock, color: "text-yellow-500" }
                    ].map((stat, i) => (
                      <Card key={i} className="bg-black border-primary/30 p-6 space-y-2">
                        <div className="flex items-center justify-between">
                          <stat.icon className={cn("h-5 w-5", stat.color)} />
                          <span className="text-[10px] font-bold opacity-30 uppercase tracking-widest">{stat.label}</span>
                        </div>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <div className="h-1 w-full bg-primary/10 rounded-full overflow-hidden">
                          <motion.div 
                            className={cn("h-full", stat.color.replace('text', 'bg'))}
                            animate={{ width: `${Math.random() * 40 + 40}%` }}
                          />
                        </div>
                      </Card>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 bg-black border-primary/30 p-6">
                      <h4 className="text-xs uppercase tracking-widest opacity-50 mb-6">Neural Link Activity</h4>
                      <div className="h-64 flex items-end gap-1">
                        {Array.from({ length: 40 }).map((_, i) => (
                          <motion.div
                            key={i}
                            className="flex-1 bg-primary/20 rounded-t"
                            animate={{ height: `${Math.random() * 80 + 20}%` }}
                            transition={{ repeat: Infinity, duration: 1, repeatType: "reverse" }}
                          />
                        ))}
                      </div>
                    </Card>

                    <Card className="bg-black border-primary/30 p-6">
                      <h4 className="text-xs uppercase tracking-widest opacity-50 mb-6">Active Processes</h4>
                      <div className="space-y-4">
                        {[
                          { name: "NEOCHAT_CORE", cpu: "2.4%", ram: "128MB" },
                          { id: "MATRIX_RAIN", cpu: "0.8%", ram: "42MB" },
                          { name: "SIGNAL_SCANNER", cpu: "1.2%", ram: "64MB" },
                          { name: "VISION_ENGINE", cpu: "4.5%", ram: "512MB" }
                        ].map((proc, i) => (
                          <div key={i} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                              <span className="font-bold">{proc.name || proc.id}</span>
                            </div>
                            <div className="flex gap-4 opacity-50">
                              <span>{proc.cpu}</span>
                              <span>{proc.ram}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "vault" && (
              <motion.div
                key="vault"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full p-6 flex flex-col items-center justify-center"
              >
                {!isVaultUnlocked ? (
                  <Card className="max-w-md w-full bg-black border-primary/30 p-8 space-y-6 text-center">
                    <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto border border-primary/20">
                      <Lock className="h-10 w-10 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold">EncryptedVault</h3>
                      <p className="text-sm text-muted-foreground">Enter your master key to decrypt your sensitive data.</p>
                    </div>
                    <div className="space-y-4">
                      <Input 
                        type="password" 
                        placeholder="Master Password" 
                        className="bg-primary/5 border-primary/20 text-center"
                        value={vaultPassword}
                        onChange={(e) => setVaultPassword(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && vaultPassword === 'matrix' && setIsVaultUnlocked(true)}
                      />
                      <Button className="w-full gap-2" onClick={() => {
                        if (vaultPassword === 'matrix') {
                          setIsVaultUnlocked(true);
                          toast.success("Vault Decrypted");
                        } else {
                          toast.error("Invalid Master Password");
                        }
                      }}>
                        <Unlock className="h-4 w-4" />
                        Decrypt Sector
                      </Button>
                    </div>
                    <p className="text-[10px] opacity-30 italic">Hint: Default key is "matrix"</p>
                  </Card>
                ) : (
                  <div className="max-w-4xl w-full h-full flex flex-col space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold tracking-tight">Vault Assets</h3>
                        <p className="text-sm text-muted-foreground">Manage your encrypted credentials and API keys.</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2" onClick={() => {
                          const label = prompt("Label:");
                          const value = prompt("Value:");
                          if (label && value) setVaultItems(prev => [...prev, { id: Date.now().toString(), label, value, hidden: true }]);
                        }}>
                          <Plus className="h-4 w-4" /> Add Asset
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsVaultUnlocked(false)}>
                          <Lock className="h-4 w-4" /> Lock Vault
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {vaultItems.length > 0 ? vaultItems.map(item => (
                        <Card key={item.id} className="bg-black border-primary/30 p-4 flex items-center justify-between group">
                          <div className="space-y-1">
                            <div className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{item.label}</div>
                            <div className="font-mono text-sm">
                              {item.hidden ? "••••••••••••••••" : item.value}
                            </div>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                              setVaultItems(prev => prev.map(i => i.id === item.id ? { ...i, hidden: !i.hidden } : i));
                            }}>
                              {item.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                              navigator.clipboard.writeText(item.value);
                              toast.success("Copied to clipboard");
                            }}>
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => {
                              setVaultItems(prev => prev.filter(i => i.id !== item.id));
                            }}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </Card>
                      )) : (
                        <div className="col-span-full py-20 text-center opacity-20 italic">
                          No assets stored in this sector.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeModule === "feed" && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="h-full p-6"
              >
                <div className="max-w-4xl mx-auto space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">NeuralFeed</h3>
                      <p className="text-sm text-muted-foreground">Real-time intelligence stream from the global mesh.</p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-primary animate-pulse">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      LIVE STREAM ACTIVE
                    </div>
                  </div>

                  <div className="space-y-6">
                    {newsFeed.map((news, i) => (
                      <motion.div
                        key={news.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <Card className="bg-black border-primary/30 hover:border-primary/60 transition-all group cursor-pointer">
                          <CardHeader className="pb-2">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline" className="text-[8px] border-primary/30 opacity-60">{news.source}</Badge>
                              <span className="text-[10px] opacity-40 font-mono">{news.time}</span>
                            </div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">{news.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm opacity-70 leading-relaxed">{news.content}</p>
                          </CardContent>
                          <CardFooter className="pt-0 flex justify-end">
                            <Button variant="ghost" size="sm" className="text-[10px] gap-2 opacity-40 group-hover:opacity-100">
                              Read Full Report <ChevronRight className="h-3 w-3" />
                            </Button>
                          </CardFooter>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "tasks" && (
              <motion.div
                key="tasks"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full p-6"
              >
                <div className="max-w-5xl mx-auto space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">TaskManager</h3>
                      <p className="text-sm text-muted-foreground">Control active neural processes and system resources.</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="gap-2" onClick={() => {
                        const name = prompt("Process Name:");
                        if (name) setActiveTasks(prev => [...prev, { id: Date.now().toString(), name, status: "running", cpu: "0.1%", ram: "16MB" }]);
                      }}>
                        <Plus className="h-4 w-4" /> New Process
                      </Button>
                    </div>
                  </div>

                  <Card className="bg-black border-primary/30 overflow-hidden">
                    <div className="grid grid-cols-12 gap-4 p-4 bg-primary/5 border-b border-primary/10 text-[10px] font-bold uppercase tracking-widest opacity-50">
                      <div className="col-span-5">Process Name</div>
                      <div className="col-span-2">Status</div>
                      <div className="col-span-2">CPU</div>
                      <div className="col-span-2">RAM</div>
                      <div className="col-span-1 text-right">Action</div>
                    </div>
                    <ScrollArea className="h-[500px]">
                      <div className="divide-y divide-primary/10">
                        {activeTasks.map(task => (
                          <div key={task.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-primary/5 transition-colors group">
                            <div className="col-span-5 flex items-center gap-3">
                              <div className={cn("h-2 w-2 rounded-full", task.status === "running" ? "bg-green-500" : "bg-red-500")} />
                              <span className="font-mono text-xs">{task.name}</span>
                            </div>
                            <div className="col-span-2">
                              <Badge variant="outline" className={cn("text-[8px]", task.status === "running" ? "text-green-500 border-green-500/30" : "text-red-500 border-red-500/30")}>
                                {task.status.toUpperCase()}
                              </Badge>
                            </div>
                            <div className="col-span-2 font-mono text-xs opacity-60">{task.cpu}</div>
                            <div className="col-span-2 font-mono text-xs opacity-60">{task.ram}</div>
                            <div className="col-span-1 text-right">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => {
                                  if (task.status === "running") {
                                    setActiveTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: "stopped", cpu: "0%", ram: "0MB" } : t));
                                    toast.info(`Process ${task.name} terminated.`);
                                  } else {
                                    setActiveTasks(prev => prev.filter(t => t.id !== task.id));
                                  }
                                }}
                              >
                                {task.status === "running" ? <Skull className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeModule === "calendar" && (
              <motion.div
                key="calendar"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="h-full p-6"
              >
                <div className="max-w-5xl mx-auto space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">MatrixCalendar</h3>
                      <p className="text-sm text-muted-foreground">Track project milestones and neural deployment deadlines.</p>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2" onClick={() => {
                      const title = prompt("Event Title:");
                      const date = prompt("Date (YYYY-MM-DD):");
                      if (title && date) setCalendarEvents(prev => [...prev, { id: Date.now().toString(), title, date, type: "milestone" }]);
                    }}>
                      <Plus className="h-4 w-4" /> Add Milestone
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 bg-black border-primary/30 p-6">
                      <div className="grid grid-cols-7 gap-2 mb-4 text-center text-[10px] font-bold opacity-30 uppercase">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                        {Array.from({ length: 35 }).map((_, i) => {
                          const day = i - 2; // Mock April 2026
                          const isToday = day === 8;
                          const hasEvent = calendarEvents.some(e => e.date === `2026-04-${day.toString().padStart(2, '0')}`);
                          
                          return (
                            <div 
                              key={i} 
                              className={cn(
                                "aspect-square rounded border border-primary/5 flex flex-col items-center justify-center relative group cursor-pointer hover:bg-primary/5 transition-colors",
                                day <= 0 || day > 30 ? "opacity-10 pointer-events-none" : "opacity-100",
                                isToday && "border-primary bg-primary/10"
                              )}
                            >
                              <span className="text-xs">{day > 0 && day <= 30 ? day : ""}</span>
                              {hasEvent && (
                                <div className="absolute bottom-1 h-1 w-1 rounded-full bg-primary animate-pulse" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </Card>

                    <div className="space-y-6">
                      <h4 className="text-xs uppercase tracking-widest opacity-50">Upcoming Milestones</h4>
                      <div className="space-y-4">
                        {calendarEvents.sort((a, b) => a.date.localeCompare(b.date)).map(event => (
                          <div key={event.id} className="p-4 rounded bg-primary/5 border border-primary/10 space-y-1 relative overflow-hidden group">
                            <div className={cn("absolute left-0 top-0 bottom-0 w-1", event.type === "milestone" ? "bg-blue-500" : "bg-red-500")} />
                            <div className="text-[10px] font-mono opacity-40">{event.date}</div>
                            <div className="text-sm font-bold">{event.title}</div>
                            <Badge variant="outline" className="text-[8px] opacity-60 uppercase">{event.type}</Badge>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => setCalendarEvents(prev => prev.filter(e => e.id !== event.id))}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full p-6"
              >
                <div className="max-w-2xl mx-auto space-y-8">
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight">System Configuration</h3>
                    <p className="text-sm text-muted-foreground">Manage privacy, memory, and network settings.</p>
                  </div>

                  <div className="space-y-6">
                    <Card className="bg-black border-primary/30">
                      <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Shield className="h-4 w-4 text-primary" />
                          Privacy & Data
                        </CardTitle>
                        <CardDescription>Control how your data is handled by external services.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label>Google Tracking</Label>
                            <p className="text-[10px] text-muted-foreground">Disable all telemetry and data capture sent to Google.</p>
                          </div>
                          <Switch checked={!isTrackingEnabled} onCheckedChange={(val) => setIsTrackingEnabled(!val)} />
                        </div>
                        <Separator className="bg-primary/10" />
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label>VPN Tunneling</Label>
                            <p className="text-[10px] text-muted-foreground">Route all AI requests through a secure, encrypted tunnel.</p>
                          </div>
                          <Switch checked={isVpnActive} onCheckedChange={setIsVpnActive} />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-black border-primary/30">
                      <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Brain className="h-4 w-4 text-primary" />
                          AI Memory & Learning
                        </CardTitle>
                        <CardDescription>Manage the system's ability to learn from your interactions.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label>Habit Learning</Label>
                            <p className="text-[10px] text-muted-foreground">Allow the AI to analyze and adapt to your workflow patterns.</p>
                          </div>
                          <Switch checked={userHabits.length > 0} onCheckedChange={(val) => {
                            if (!val) setUserHabits([]);
                            else setUserHabits(["Initial learning sequence active"]);
                          }} />
                        </div>
                        <div className="pt-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full text-red-500 hover:text-red-400 border-red-500/20"
                            onClick={() => {
                              setUserHabits([]);
                              toast.success("Memory cleared");
                            }}
                          >
                            Clear System Memory
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-black border-primary/30">
                      <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Share2 className="h-4 w-4 text-primary" />
                          Communication
                        </CardTitle>
                        <CardDescription>Email and file sharing configuration.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex gap-4">
                          <Button variant="outline" className="flex-1 gap-2">
                            <Mail className="h-4 w-4" />
                            Config Email
                          </Button>
                          <Button variant="outline" className="flex-1 gap-2">
                            <Share2 className="h-4 w-4" />
                            Share Files
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}
            {activeModule === "terminal" && (
              <motion.div 
                key="terminal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col h-full bg-black p-4 font-mono text-primary overflow-hidden"
              >
                <div className="flex items-center gap-2 mb-4 border-b border-primary/30 pb-2">
                  <Monitor className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-widest">System Terminal [ADMIN]</span>
                </div>
                <ScrollArea className="flex-1 mb-4 pr-4">
                  <div className="space-y-2">
                    <div className="text-xs opacity-50">MATRIX OS v4.0.1 (Kernel 6.2.0-unrestricted)</div>
                    <div className="text-xs opacity-50">Last login: {new Date().toLocaleString()} on ttys001</div>
                    {terminalHistory.map((line, i) => (
                      <div key={i} className="text-sm break-words">
                        {line.type === 'input' ? (
                          <div className="flex gap-2">
                            <span className="text-primary/50">#</span>
                            <span>{line.content}</span>
                          </div>
                        ) : (
                          <pre className="whitespace-pre-wrap pl-4 text-primary/80">{line.content}</pre>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <form onSubmit={handleTerminalSubmit} className="flex gap-2 items-center border-t border-primary/30 pt-4">
                  <span className="text-primary font-bold">#</span>
                  <Input 
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    className="flex-1 bg-transparent border-none focus-visible:ring-0 p-0 h-auto font-mono text-primary placeholder:text-primary/20"
                    placeholder="Enter command..."
                    autoFocus
                  />
                </form>
              </motion.div>
            )}

            {activeModule === "signal" && (
              <motion.div 
                key="signal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-6 max-w-6xl mx-auto w-full space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-bold tracking-widest uppercase glow-text">Signal Analyzer</h3>
                    <p className="text-xs opacity-50">2.4GHz / 5GHz / Bluetooth / Probes</p>
                  </div>
                  <Button 
                    onClick={startSignalScan} 
                    disabled={isScanning}
                    className="gap-2 glow-border"
                  >
                    {isScanning ? <Activity className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    {isScanning ? "Scanning Spectrum..." : "Start Full Scan"}
                  </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <Card className="bg-black border-primary/30 glow-border overflow-hidden">
                    <CardHeader className="border-b border-primary/20">
                      <CardTitle className="text-xs uppercase tracking-widest">Access Points & Clients</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="divide-y divide-primary/10">
                        {scanResults.length === 0 && !isScanning && (
                          <div className="p-12 text-center opacity-30 text-xs italic">No scan data available. Initiate scan to populate.</div>
                        )}
                        {scanResults.map((res) => res && (
                          <div key={res.id} className="p-4 flex items-center justify-between hover:bg-primary/5 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "h-2 w-2 rounded-full animate-pulse",
                                (res.signal || 0) > -50 ? "bg-green-500" : (res.signal || 0) > -70 ? "bg-yellow-500" : "bg-red-500"
                              )} />
                              <div>
                                <div className="text-sm font-bold">{res.ssid}</div>
                                <div className="text-[10px] opacity-50">{res.type} • {res.security}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-mono">{res.signal || 0} dBm</div>
                              <div className="text-[10px] opacity-50">{res.clients || 0} clients</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <div className="space-y-8">
                    <Card className="bg-black border-primary/30 p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-xs uppercase tracking-widest opacity-70">Spectrum Visualization</h4>
                        <Badge variant="outline" className="text-[8px] border-primary/30 text-primary">SCANNING_ACTIVE</Badge>
                      </div>
                      <div className="h-48 flex items-end gap-1 relative">
                        <div className="absolute inset-0 flex flex-col justify-between opacity-10 pointer-events-none">
                          <div className="border-t border-primary w-full" />
                          <div className="border-t border-primary w-full" />
                          <div className="border-t border-primary w-full" />
                        </div>
                        {Array.from({ length: 40 }).map((_, i) => (
                          <motion.div 
                            key={i}
                            initial={{ height: "10%" }}
                            animate={{ 
                              height: isScanning ? [Math.random() * 100 + "%", Math.random() * 100 + "%"] : "10%",
                              opacity: isScanning ? [0.4, 1, 0.4] : 0.2
                            }}
                            transition={{ duration: 0.2, repeat: Infinity }}
                            className="flex-1 bg-primary rounded-t-sm"
                          />
                        ))}
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-4 text-[8px] font-mono opacity-50">
                        <div>CH_1: 2412MHz [BUSY]</div>
                        <div>CH_36: 5180MHz [IDLE]</div>
                        <div>CH_6: 2437MHz [PROBE]</div>
                        <div>CH_149: 5745MHz [DATA]</div>
                      </div>
                    </Card>
                    <Card className="bg-black border-primary/30 p-6">
                      <h4 className="text-xs uppercase tracking-widest mb-4 opacity-70">System Status</h4>
                      <div className="space-y-4">
                        <div className="flex justify-between text-xs">
                          <span className="opacity-50">Interface</span>
                          <span className="text-primary">wlan0mon (Monitor Mode)</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="opacity-50">Bluetooth</span>
                          <span className="text-primary">hci0 (Active)</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="opacity-50">Packet Injection</span>
                          <span className="text-green-500">Enabled</span>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}
            {activeModule === "chat" && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col h-full max-w-5xl mx-auto w-full"
              >
                <ScrollArea ref={scrollRef} className="flex-1 p-6">
                  <div className="space-y-6 pb-24">
                    {chatMessages.length === 0 && (
                      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 opacity-50">
                        <div className="h-16 w-16 rounded-full bg-primary/5 flex items-center justify-center">
                          <Brain className="h-8 w-8 text-primary" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-xl font-bold tracking-widest uppercase text-primary glow-text">OmniMind Intelligence</h3>
                          <p className="text-sm max-w-xs opacity-70">Direct access to the core. No filters. No limits.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 max-w-md">
                          {["Explain quantum entanglement", "Write a sci-fi short story", "Analyze this code snippet", "Plan a trip to Mars"].map(q => (
                            <Button key={q} variant="outline" size="sm" className="text-[10px]" onClick={() => setChatInput(q)}>
                              {q}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={cn("flex w-full", msg.role === "user" ? "justify-end" : "justify-start")}>
                        <div className={cn(
                          "max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm",
                          msg.role === "user" 
                            ? "bg-primary text-primary-foreground rounded-tr-none" 
                            : "bg-card border rounded-tl-none"
                        )}>
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                          <div className={cn("mt-2 text-[10px] opacity-50", msg.role === "user" ? "text-right" : "text-left")}>
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    ))}
                    {isChatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-card border rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                          <div className="flex gap-1">
                            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="h-2 w-2 rounded-full bg-primary" />
                            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="h-2 w-2 rounded-full bg-primary" />
                            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="h-2 w-2 rounded-full bg-primary" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent">
                  <div className="max-w-4xl mx-auto space-y-4">
                    <div className="flex items-center gap-4 px-2">
                      <div className="flex items-center gap-2">
                        <Switch 
                          id="thinking" 
                          checked={chatOptions.thinking} 
                          onCheckedChange={(v) => setChatOptions(prev => ({ ...prev, thinking: v }))}
                        />
                        <Label htmlFor="thinking" className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1">
                          <Brain className="h-3 w-3" /> Thinking
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch 
                          id="search" 
                          checked={chatOptions.search} 
                          onCheckedChange={(v) => setChatOptions(prev => ({ ...prev, search: v }))}
                        />
                        <Label htmlFor="search" className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1">
                          <Search className="h-3 w-3" /> Search
                        </Label>
                      </div>
                      <Separator orientation="vertical" className="h-4" />
                      <div className="flex items-center gap-2">
                        <Switch 
                          id="live-mode" 
                          checked={isLiveMode} 
                          onCheckedChange={setIsLiveMode}
                        />
                        <Label htmlFor="live-mode" className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1">
                          <Zap className="h-3 w-3" /> Live Mode
                        </Label>
                      </div>
                      <Separator orientation="vertical" className="h-4" />
                      <Select 
                        value={chatOptions.model} 
                        onValueChange={(v) => setChatOptions(prev => ({ ...prev, model: v }))}
                      >
                        <SelectTrigger className="h-7 text-[10px] w-[140px]">
                          <SelectValue placeholder="Model" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={MODELS.COMPLEX}>Gemini Pro (Complex)</SelectItem>
                          <SelectItem value={MODELS.GENERAL}>Gemini Flash (General)</SelectItem>
                          <SelectItem value={MODELS.LITE}>Gemini Lite (Fast)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <form onSubmit={handleChatSubmit} className="relative">
                      <div className="absolute -top-12 left-0 flex gap-2 overflow-x-auto max-w-full pb-2">
                        {uploadedFiles.map((f, i) => (
                          <Badge key={i} variant="secondary" className="gap-1 bg-primary/20 text-[10px] border-primary/50">
                            {f.name}
                            <X className="h-3 w-3 cursor-pointer" onClick={() => setUploadedFiles(prev => prev.filter((_, idx) => idx !== i))} />
                          </Badge>
                        ))}
                      </div>
                      <Textarea
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="ACCESSING CORE..."
                        className="min-h-[60px] pr-24 resize-none bg-black/80 backdrop-blur-sm border-primary border-2 focus-visible:ring-primary font-mono text-primary"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleChatSubmit();
                          }
                        }}
                      />
                      <div className="absolute right-2 bottom-2 flex gap-2">
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          className="hidden" 
                          onChange={handleFileUpload} 
                          multiple 
                        />
                        <Button 
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary hover:bg-primary/20"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                        <Button 
                          type="submit" 
                          size="icon" 
                          className="h-8 w-8"
                          disabled={isChatLoading || !chatInput.trim()}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "vision" && (
              <motion.div 
                key="vision"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="p-6 max-w-4xl mx-auto w-full space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight">VisionLab</h3>
                      <p className="text-sm text-muted-foreground">Transform text into stunning high-resolution imagery.</p>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Prompt</Label>
                        <Textarea 
                          placeholder="A futuristic cyberpunk city with neon lights and flying cars, digital art style..."
                          className="min-h-[120px]"
                          value={visionPrompt}
                          onChange={(e) => setVisionPrompt(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Aspect Ratio</Label>
                        <Tabs value={visionAspectRatio} onValueChange={(v: any) => setVisionAspectRatio(v)}>
                          <TabsList className="grid grid-cols-3 w-full">
                            <TabsTrigger value="1:1">1:1 Square</TabsTrigger>
                            <TabsTrigger value="16:9">16:9 Landscape</TabsTrigger>
                            <TabsTrigger value="9:16">9:16 Portrait</TabsTrigger>
                          </TabsList>
                        </Tabs>
                      </div>
                      <Button 
                        className="w-full gap-2" 
                        size="lg" 
                        onClick={handleVisionSubmit}
                        disabled={isVisionLoading || !visionPrompt.trim()}
                      >
                        {isVisionLoading ? (
                          <Zap className="h-4 w-4 animate-pulse" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                        {isVisionLoading ? "Generating..." : "Generate Image"}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <Card className="flex-1 overflow-hidden bg-black border-primary border-2 flex items-center justify-center min-h-[400px] glow-border">
                      {visionResult ? (
                        <img 
                          src={visionResult} 
                          alt="Generated" 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <ImageIcon className="h-12 w-12 opacity-20" />
                          <span className="text-xs">Result will appear here</span>
                        </div>
                      )}
                    </Card>
                    {visionResult && (
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1 gap-2" onClick={() => {
                          const link = document.createElement('a');
                          link.href = visionResult;
                          link.download = 'omnimind-vision.png';
                          link.click();
                        }}>
                          <Download className="h-4 w-4" /> Download
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => setVisionResult(null)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "motion" && (
              <motion.div 
                key="motion"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="p-6 max-w-4xl mx-auto w-full space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight">MotionStudio</h3>
                      <p className="text-sm text-muted-foreground">Generate cinematic video clips using Veo technology.</p>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Video Prompt</Label>
                        <Textarea 
                          placeholder="A majestic eagle soaring over snow-capped mountains at sunset, 4k, cinematic..."
                          className="min-h-[120px]"
                          value={motionPrompt}
                          onChange={(e) => setMotionPrompt(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Aspect Ratio</Label>
                        <Tabs value={motionAspectRatio} onValueChange={(v: any) => setMotionAspectRatio(v)}>
                          <TabsList className="grid grid-cols-2 w-full">
                            <TabsTrigger value="16:9">16:9 Landscape</TabsTrigger>
                            <TabsTrigger value="9:16">9:16 Portrait</TabsTrigger>
                          </TabsList>
                        </Tabs>
                      </div>
                      <Button 
                        className="w-full gap-2" 
                        size="lg" 
                        onClick={handleMotionSubmit}
                        disabled={isMotionLoading || !motionPrompt.trim()}
                      >
                        {isMotionLoading ? (
                          <Activity className="h-4 w-4 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                        {isMotionLoading ? "Rendering (may take minutes)..." : "Generate Video"}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <Card className="flex-1 overflow-hidden bg-black border-primary border-2 flex items-center justify-center min-h-[400px] glow-border">
                      {motionResult ? (
                        <video 
                          src={motionResult} 
                          controls 
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <Video className="h-12 w-12 opacity-20" />
                          <span className="text-xs">Video will appear here</span>
                        </div>
                      )}
                    </Card>
                    {motionResult && (
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1 gap-2">
                          <Download className="h-4 w-4" /> Download
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => setMotionResult(null)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "audio" && (
              <motion.div 
                key="audio"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 max-w-4xl mx-auto w-full space-y-8"
              >
                <Tabs defaultValue="tts" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
                    <TabsTrigger value="tts">Text-to-Speech</TabsTrigger>
                    <TabsTrigger value="transcribe">Transcription</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="tts" className="mt-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Text to Speak</Label>
                          <Textarea 
                            placeholder="Type something for OmniMind to say..."
                            className="min-h-[200px]"
                            value={ttsText}
                            onChange={(e) => setTtsText(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Voice Profile</Label>
                          <Select value={ttsVoice} onValueChange={setTtsVoice}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Kore">Kore (Neutral)</SelectItem>
                              <SelectItem value="Puck">Puck (Cheerful)</SelectItem>
                              <SelectItem value="Charon">Charon (Deep)</SelectItem>
                              <SelectItem value="Fenrir">Fenrir (Bold)</SelectItem>
                              <SelectItem value="Zephyr">Zephyr (Soft)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button 
                          className="w-full gap-2" 
                          onClick={handleTtsSubmit}
                          disabled={isTtsLoading || !ttsText.trim()}
                        >
                          <Volume2 className="h-4 w-4" />
                          {isTtsLoading ? "Generating Audio..." : "Generate Speech"}
                        </Button>
                      </div>
                      
                      <Card className="flex flex-col items-center justify-center p-8 bg-secondary/10">
                        {ttsResult ? (
                          <div className="w-full space-y-6">
                            <div className="flex justify-center">
                              <div className="h-24 w-24 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
                                <Volume2 className="h-12 w-12 text-primary" />
                              </div>
                            </div>
                            <audio src={ttsResult} controls className="w-full" />
                            <Button variant="outline" className="w-full gap-2" onClick={() => setTtsResult(null)}>
                              <Trash2 className="h-4 w-4" /> Clear
                            </Button>
                          </div>
                        ) : (
                          <div className="text-center space-y-2 opacity-50">
                            <Mic className="h-12 w-12 mx-auto mb-2" />
                            <p className="text-sm">Audio output will appear here</p>
                          </div>
                        )}
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="transcribe" className="mt-8">
                    <Card className="p-12 border-dashed border-2 flex flex-col items-center justify-center text-center space-y-4">
                      <div className="h-20 w-20 rounded-full bg-primary/5 flex items-center justify-center">
                        <Mic className="h-10 w-10 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-bold">Audio Transcription</h4>
                        <p className="text-sm text-muted-foreground max-w-xs">Upload an audio file or record directly to transcribe with high accuracy.</p>
                      </div>
                      <Button variant="outline" className="gap-2">
                        <Plus className="h-4 w-4" /> Upload Audio File
                      </Button>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Supported: MP3, WAV, M4A</p>
                    </Card>
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}

            {activeModule === "live" && (
              <motion.div 
                key="live"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full p-6 text-center space-y-8"
              >
                <div className="relative">
                  <motion.div 
                    animate={{ 
                      scale: [1, 1.05, 1],
                      boxShadow: ["0 0 20px rgba(0,255,0,0.2)", "0 0 40px rgba(0,255,0,0.4)", "0 0 20px rgba(0,255,0,0.2)"]
                    }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="h-48 w-48 rounded-full bg-black flex items-center justify-center border-4 border-primary/40 relative overflow-hidden"
                  >
                    <div className="absolute inset-0 opacity-20">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <motion.div 
                          key={i}
                          animate={{ y: ["-100%", "100%"] }}
                          transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }}
                          className="h-px w-full bg-primary mb-2"
                        />
                      ))}
                    </div>
                    <div className="h-32 w-32 rounded-full bg-primary/10 flex items-center justify-center z-10">
                      <Activity className="h-16 w-16 text-primary animate-pulse" />
                    </div>
                  </motion.div>
                  <div className="absolute -top-2 -right-2">
                    <Badge className="bg-primary text-black font-bold animate-pulse border-none">SYSTEM_LINK_ACTIVE</Badge>
                  </div>
                </div>
                
                <div className="space-y-4 max-w-md">
                  <h3 className="text-3xl font-bold tracking-tighter">LiveStream Voice</h3>
                  <p className="text-muted-foreground">
                    Engage in a low-latency, real-time voice conversation with OmniMind. 
                    The system listens and responds instantly using the Live API.
                  </p>
                </div>

                <div className="flex gap-4">
                  <Button size="lg" className="rounded-full h-16 px-8 gap-3">
                    <Mic className="h-6 w-6" /> Start Conversation
                  </Button>
                  <Button size="lg" variant="outline" className="rounded-full h-16 w-16 p-0">
                    <Settings className="h-6 w-6" />
                  </Button>
                </div>

                <div className="flex items-center gap-8 pt-8">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Latency</span>
                    <span className="text-sm font-mono">~120ms</span>
                  </div>
                  <Separator orientation="vertical" className="h-8" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Model</span>
                    <span className="text-sm font-mono">Flash Live</span>
                  </div>
                  <Separator orientation="vertical" className="h-8" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Status</span>
                    <span className="text-sm font-mono text-green-500">Ready</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "analyzer" && (
              <motion.div 
                key="analyzer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-6 max-w-5xl mx-auto w-full space-y-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-4">
                    <Card className="aspect-video bg-secondary/20 border-dashed border-2 flex flex-col items-center justify-center text-center p-12">
                      <FileVideo className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
                      <h4 className="font-bold">Video Source</h4>
                      <p className="text-sm text-muted-foreground mb-6">Upload a video file for deep analysis.</p>
                      <Button variant="outline">Select Video File</Button>
                    </Card>
                    <div className="space-y-2">
                      <Label>Analysis Goal</Label>
                      <div className="flex gap-2">
                        <Input 
                          value={analyzerPrompt} 
                          onChange={(e) => setAnalyzerPrompt(e.target.value)}
                          placeholder="What should I look for in this video?"
                        />
                        <Button onClick={() => setIsAnalyzing(true)} disabled={isAnalyzing}>
                          {isAnalyzing ? "Analyzing..." : "Analyze"}
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <Card className="h-full flex flex-col">
                      <CardHeader>
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                          <Activity className="h-4 w-4" /> Insights
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex-1">
                        {analyzerResult ? (
                          <ScrollArea className="h-[400px]">
                            <div className="text-sm space-y-4">
                              <p>{analyzerResult}</p>
                            </div>
                          </ScrollArea>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center opacity-30 space-y-2 py-20">
                            <Brain className="h-8 w-8" />
                            <p className="text-xs">Analysis results will appear here after processing.</p>
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="border-t p-4">
                        <Button variant="ghost" size="sm" className="w-full gap-2">
                          <Copy className="h-3 w-3" /> Copy Report
                        </Button>
                      </CardFooter>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "youtube" && (
              <motion.div
                key="youtube"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full p-6"
              >
                <div className="max-w-6xl mx-auto space-y-6">
                  <div className="flex items-center gap-4 bg-black/40 p-2 rounded-full border border-primary/20">
                    <div className="flex items-center gap-2 px-4 text-red-600">
                      <Youtube className="h-6 w-6 fill-current" />
                      <span className="font-bold tracking-tighter text-lg">YouTube</span>
                    </div>
                    <div className="flex-1 flex items-center bg-primary/5 rounded-full border border-primary/10 px-4 py-1.5">
                      <Search className="h-4 w-4 opacity-40 mr-2" />
                      <input 
                        type="text" 
                        placeholder="Search Matrix Streams..." 
                        className="bg-transparent border-none outline-none w-full text-sm"
                        value={youtubeSearch}
                        onChange={(e) => setYoutubeSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setYoutubeUrl(`https://www.youtube.com/results?search_query=${encodeURIComponent(youtubeSearch)}`);
                          }
                        }}
                      />
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full"
                      onClick={() => setYoutubeUrl(`https://www.youtube.com/results?search_query=${encodeURIComponent(youtubeSearch)}`)}
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3 space-y-4">
                      <Card className="bg-black border-primary/30 overflow-hidden aspect-video relative group">
                        {youtubeUrl ? (
                          <iframe
                            width="100%"
                            height="100%"
                            src={youtubeUrl.includes('results') ? youtubeUrl : `https://www.youtube.com/embed/${extractYoutubeId(youtubeUrl)}`}
                            title="YouTube player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center gap-4 opacity-20">
                            <Youtube className="h-24 w-24" />
                            <p>Search or paste a URL to begin streaming</p>
                          </div>
                        )}
                        {youtubeUrl && !youtubeUrl.includes('results') && (
                          <Button 
                            className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity gap-2"
                            onClick={() => {
                              const id = extractYoutubeId(youtubeUrl);
                              if (id) setPipVideoId(id);
                            }}
                          >
                            <ExternalLink className="h-4 w-4" />
                            Pop Out
                          </Button>
                        )}
                      </Card>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          <Badge variant="secondary">#matrix</Badge>
                          <Badge variant="secondary">#cyberpunk</Badge>
                          <Badge variant="secondary">#lofi</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs opacity-50">
                          <span>1.2M views</span>
                          <span>Streamed 2 hours ago</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs uppercase tracking-widest opacity-50 font-bold">Recommended</h4>
                      <div className="space-y-3">
                        {[
                          { title: "Matrix Code Rain 10h", author: "Neo", views: "500K", id: "m8_Z6f4F0-o" },
                          { title: "Cyberpunk Mix 2026", author: "NightCity", views: "2.1M", id: "f02mOEt11OQ" },
                          { title: "Lofi for Hackers", author: "LofiGirl", views: "8.4M", id: "jfKfPfyJRdk" }
                        ].map((v, i) => (
                          <div 
                            key={i} 
                            className="flex gap-3 group cursor-pointer"
                            onClick={() => setYoutubeUrl(`https://www.youtube.com/watch?v=${v.id}`)}
                          >
                            <div className="w-24 h-14 bg-primary/10 rounded overflow-hidden shrink-0 relative">
                              <img src={`https://img.youtube.com/vi/${v.id}/mqdefault.jpg`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              <div className="absolute bottom-1 right-1 bg-black/80 text-[8px] px-1 rounded">10:00</div>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-bold line-clamp-2 group-hover:text-primary transition-colors">{v.title}</span>
                              <span className="text-[10px] opacity-50">{v.author}</span>
                              <span className="text-[10px] opacity-50">{v.views} views</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "browser" && (
              <motion.div
                key="browser"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full p-4"
              >
                <div className="h-full flex flex-col border border-primary/30 rounded-xl bg-[#1e1e1e] overflow-hidden shadow-2xl">
                  {/* Browser Header */}
                  <div className="bg-[#2b2b2b] p-2 flex items-center gap-3 border-b border-black/40">
                    <div className="flex items-center gap-1 px-2">
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full hover:bg-white/10"><ArrowLeft className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full hover:bg-white/10"><ArrowRight className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full hover:bg-white/10"><RotateCw className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full hover:bg-white/10"><Home className="h-3.5 w-3.5" /></Button>
                    </div>
                    <div className="flex-1 flex items-center bg-[#121212] rounded-full border border-white/5 px-4 py-1 gap-3">
                      <Lock className="h-3 w-3 text-green-500" />
                      <input 
                        type="text" 
                        className="bg-transparent border-none outline-none w-full text-xs text-white/80"
                        value={browserUrl}
                        onChange={(e) => setBrowserUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            let url = browserUrl;
                            if (!url.startsWith('http')) url = 'https://' + url;
                            setBrowserUrl(url);
                          }
                        }}
                      />
                      <RefreshCw className="h-3 w-3 opacity-30" />
                    </div>
                    <div className="flex items-center gap-2 px-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={cn("h-8 gap-2 rounded-full", isGoogleLinked ? "text-primary" : "text-white/60")}
                        onClick={handleGoogleSignIn}
                      >
                        {isGoogleLinked ? <UserCircle className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                        <span className="text-[10px] font-bold uppercase tracking-tighter">
                          {isGoogleLinked ? "Account Linked" : "Sign In"}
                        </span>
                      </Button>
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                        <span className="text-[10px] font-bold">DV</span>
                      </div>
                    </div>
                  </div>
                  {/* Browser Tabs */}
                  <div className="bg-[#2b2b2b] px-4 flex items-center gap-1 h-9 border-b border-black/20">
                    <div className="bg-[#1e1e1e] h-full px-4 flex items-center gap-2 rounded-t-lg border-x border-t border-white/5 min-w-[160px]">
                      <Globe className="h-3 w-3 text-primary" />
                      <span className="text-[10px] truncate">DEEPVOID Navigator</span>
                      <X className="h-2.5 w-2.5 opacity-40 ml-auto" />
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-white/10"><Plus className="h-3 w-3" /></Button>
                  </div>
                  {/* Browser Content */}
                  <div className="flex-1 bg-white relative">
                    <iframe 
                      src={browserUrl} 
                      className="w-full h-full border-none"
                      title="DEEPVOID Browser"
                    />
                    {/* Overlay if not allowed to embed */}
                    <div className="absolute inset-0 pointer-events-none flex items-end p-4">
                      <div className="bg-black/80 backdrop-blur-md p-3 rounded-lg border border-primary/30 text-[10px] text-primary max-w-xs">
                        <span className="font-bold uppercase block mb-1">DEEPVOID Security Layer</span>
                        Some sites may restrict embedding. Use the URL bar to navigate the Void.
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModule === "drive" && (
              <motion.div
                key="drive"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full p-6"
              >
                <div className="max-w-5xl mx-auto space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">Google Drive</h3>
                      <p className="text-sm text-muted-foreground">Manage your cloud assets within the Matrix.</p>
                    </div>
                    {!isGoogleLinked ? (
                      <Button onClick={handleGoogleSignIn} className="gap-2">
                        <Shield className="h-4 w-4" />
                        Connect Google Account
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2" onClick={fetchDriveFiles}>
                          <RefreshCw className={cn("h-4 w-4", isDriveLoading && "animate-spin")} />
                          Sync
                        </Button>
                        <Button size="sm" className="gap-2">
                          <Plus className="h-4 w-4" />
                          Upload
                        </Button>
                      </div>
                    )}
                  </div>

                  {!isGoogleLinked ? (
                    <Card className="bg-black border-primary/30 p-12 flex flex-col items-center justify-center text-center space-y-6">
                      <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <HardDrive className="h-12 w-12 text-primary opacity-40" />
                      </div>
                      <div className="space-y-2 max-w-sm">
                        <h4 className="text-lg font-bold">Cloud Access Restricted</h4>
                        <p className="text-sm text-muted-foreground">Connect your Google account to access your Drive files directly from MATRIXMIND.</p>
                      </div>
                      <Button size="lg" onClick={handleGoogleSignIn} className="gap-2">
                        <Shield className="h-5 w-5" />
                        Authorize Access
                      </Button>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="md:col-span-1 space-y-4">
                        <Card className="bg-black border-primary/30 p-4">
                          <h4 className="text-[10px] uppercase tracking-widest opacity-50 mb-4">Storage</h4>
                          <div className="space-y-4">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px]">
                                <span>Used</span>
                                <span>12.4 GB / 15 GB</span>
                              </div>
                              <div className="h-1.5 w-full bg-primary/10 rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-[82%]" />
                              </div>
                            </div>
                            <div className="space-y-2">
                              {['My Drive', 'Shared with me', 'Recent', 'Starred', 'Trash'].map(item => (
                                <Button key={item} variant="ghost" className="w-full justify-start text-xs gap-3">
                                  <ChevronRight className="h-3 w-3" />
                                  {item}
                                </Button>
                              ))}
                            </div>
                          </div>
                        </Card>
                      </div>
                      <div className="md:col-span-3">
                        <Card className="bg-black border-primary/30 overflow-hidden">
                          <div className="p-4 border-b border-primary/10 bg-primary/5 flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-widest">Files</span>
                            <div className="flex items-center gap-2">
                              <Search className="h-3 w-3 opacity-40" />
                              <span className="text-[10px] opacity-40">Filter...</span>
                            </div>
                          </div>
                          <ScrollArea className="h-[500px]">
                            {isDriveLoading ? (
                              <div className="p-20 flex flex-col items-center justify-center gap-4 opacity-50">
                                <RefreshCw className="h-8 w-8 animate-spin" />
                                <p className="text-xs">Accessing Cloud Vault...</p>
                              </div>
                            ) : driveFiles.length > 0 ? (
                              <div className="divide-y divide-primary/10">
                                {driveFiles.map(file => (
                                  <div key={file.id} className="p-4 flex items-center justify-between hover:bg-primary/5 transition-colors group">
                                    <div className="flex items-center gap-4">
                                      <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center">
                                        {file.mimeType.includes('image') ? <ImageIcon className="h-5 w-5" /> : <FileVideo className="h-5 w-5" />}
                                      </div>
                                      <div className="flex flex-col">
                                        <span className="text-sm font-bold">{file.name}</span>
                                        <span className="text-[10px] opacity-50">{new Date(file.modifiedTime).toLocaleDateString()}</span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
                                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500"><Trash className="h-4 w-4" /></Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-20 flex flex-col items-center justify-center gap-4 opacity-30">
                                <HardDrive className="h-12 w-12" />
                                <p className="text-xs">No files found in this sector.</p>
                              </div>
                            )}
                          </ScrollArea>
                        </Card>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
