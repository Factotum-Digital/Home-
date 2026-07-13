import React, { useState, useMemo, useEffect, useRef } from "react";
import { 
  Server, 
  Cpu, 
  Layers, 
  Settings, 
  Terminal, 
  Check, 
  Plus, 
  Minus, 
  Info, 
  BookOpen, 
  Sparkles, 
  DollarSign, 
  TrendingUp, 
  HardDrive, 
  Network, 
  Activity, 
  ChevronRight, 
  Copy, 
  Send, 
  AlertTriangle, 
  RefreshCw, 
  Play, 
  Trash2,
  X,
  Lock,
  ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { HARDWARE_OPTIONS, UPGRADE_PARTS, INSTALL_STEPS, APP_TEMPLATES } from "./data";
import { HardwareOption, PartItem, InstallStep, AppTemplate, DeployedApp, ChatMessage } from "./types";

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"hardware" | "guia" | "simulador" | "chat">("hardware");

  // State 1: Hardware & Budget Planner
  const [selectedBaseId, setSelectedBaseId] = useState<string>("hp-elitedesk");
  const [selectedUpgradeIds, setSelectedUpgradeIds] = useState<string[]>([]);

  // State 2: Step-by-Step Installation Guide
  const [currentStepId, setCurrentStepId] = useState<string>("step-1");
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    // Initializing state with false
    const init: Record<string, boolean> = {};
    INSTALL_STEPS.forEach(step => {
      init[step.id] = false;
    });
    return init;
  });
  const [copiedStepId, setCopiedStepId] = useState<string | null>(null);

  // State 3: Virtual Home Lab Simulator
  const [deployedApps, setDeployedApps] = useState<Record<string, DeployedApp>>(() => {
    const init: Record<string, DeployedApp> = {};
    APP_TEMPLATES.forEach(app => {
      init[app.id] = { templateId: app.id, isActive: false, port: app.defaultPort };
    });
    return init;
  });
  // Active connection log or output in the simulator console
  const [simLog, setSimLog] = useState<string[]>([
    "System booted successfully.",
    "Proxmox VE network adapter 'vmbr0' is online.",
    "Waiting for services to be deployed..."
  ]);

  // State 4: AI Advisor
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "¡Hola! Soy tu Consultor de Home Lab Inteligente. Me especializo en ayudarte a montar, configurar y mantener tu servidor doméstico con un presupuesto ajustado (especialmente PCs usadas de $100).\n\n¿Tienes alguna duda sobre qué hardware elegir, cómo configurar Proxmox, comandos de Docker o seguridad de red? Pregúntame lo que quieras.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  // Derived Calculations: Hardware
  const selectedBase = useMemo(() => {
    return HARDWARE_OPTIONS.find(h => h.id === selectedBaseId) || HARDWARE_OPTIONS[0];
  }, [selectedBaseId]);

  // Get compatible upgrades based on selected base hardware
  const compatibleUpgrades = useMemo(() => {
    return UPGRADE_PARTS.filter(p => 
      p.compatibleWith.includes("all") || p.compatibleWith.includes(selectedBaseId)
    );
  }, [selectedBaseId]);

  // Clear incompatible upgrades when changing base
  useEffect(() => {
    setSelectedUpgradeIds(prev => {
      const validIds = compatibleUpgrades.map(u => u.id);
      return prev.filter(id => validIds.includes(id));
    });
  }, [selectedBaseId, compatibleUpgrades]);

  const totalCost = useMemo(() => {
    const baseCost = selectedBase.basePrice;
    const upgradesCost = selectedUpgradeIds.reduce((sum, id) => {
      const part = UPGRADE_PARTS.find(p => p.id === id);
      return sum + (part ? part.price : 0);
    }, 0);
    return baseCost + upgradesCost;
  }, [selectedBase, selectedUpgradeIds]);

  // Max specs of the machine (base + upgrades)
  const serverSpecs = useMemo(() => {
    let baseRamGb = parseInt(selectedBase.ram); // e.g. "8 GB" -> 8
    let maxRamGb = baseRamGb;
    let baseStorageGb = selectedBase.storage.includes("NVMe SSD") ? 256 : selectedBase.storage.includes("500 GB") ? 500 : 64;
    let maxStorageGb = baseStorageGb;
    let diskType = selectedBase.storage.includes("SSD") || selectedBase.storage.includes("NVMe") ? "SSD" : "HDD";

    selectedUpgradeIds.forEach(id => {
      const part = UPGRADE_PARTS.find(p => p.id === id);
      if (!part) return;
      if (part.category === "ram") {
        if (part.id === "ram-8gb") maxRamGb += 8;
        if (part.id === "ram-16gb") maxRamGb += 16;
      }
      if (part.category === "storage") {
        if (part.id === "ssd-512gb") {
          maxStorageGb += 512;
          diskType = "SSD / Híbrido";
        }
        if (part.id === "hdd-1tb") maxStorageGb += 1000;
        if (part.id === "sd-card-high") maxStorageGb += 128;
      }
    });

    return {
      ramGb: maxRamGb,
      storageGb: maxStorageGb,
      cores: selectedBase.specs.cores,
      diskType,
      power: selectedBase.specs.powerUsage
    };
  }, [selectedBase, selectedUpgradeIds]);

  // Derived Calculations: Simulator resource usage
  const simMetrics = useMemo(() => {
    let cpuUsed = 5; // Base idle CPU
    let ramUsedMb = 600; // Base OS idle RAM (Proxmox VE/Debian idle)
    let diskUsedGb = 15; // Base OS storage

    APP_TEMPLATES.forEach(app => {
      if (deployedApps[app.id]?.isActive) {
        cpuUsed += app.cpuUsagePct;
        ramUsedMb += app.ramUsageMb;
        diskUsedGb += app.diskUsageGb;
      }
    });

    const totalRamMb = serverSpecs.ramGb * 1024;
    const totalDiskGb = serverSpecs.storageGb;

    const cpuPct = Math.min(Math.round(cpuUsed), 100);
    const ramPct = Math.min(Math.round((ramUsedMb / totalRamMb) * 100), 100);
    const diskPct = Math.min(Math.round((diskUsedGb / totalDiskGb) * 100), 100);

    // Savings calculated (per month self-hosting alternatives)
    let monthlySavings = 0;
    if (deployedApps["pihole"]?.isActive) monthlySavings += 3; // equivalent to paid DNS/AdBlockers
    if (deployedApps["jellyfin"]?.isActive) monthlySavings += 15; // Netflix
    if (deployedApps["homeassistant"]?.isActive) monthlySavings += 5; // SmartThings Cloud / Tuya fee
    if (deployedApps["nextcloud"]?.isActive) monthlySavings += 10; // Google Drive 2TB plan
    if (deployedApps["nginxproxymanager"]?.isActive) monthlySavings += 2; // Domain SSL services

    return {
      cpuUsed: Math.min(cpuUsed, 100),
      cpuPct,
      ramUsedGb: (ramUsedMb / 1024).toFixed(2),
      ramTotalGb: serverSpecs.ramGb,
      ramPct,
      diskUsedGb,
      diskTotalGb: totalDiskGb,
      diskPct,
      monthlySavings
    };
  }, [deployedApps, serverSpecs]);

  // Handlers
  const handleUpgradeToggle = (upgradeId: string) => {
    setSelectedUpgradeIds(prev => 
      prev.includes(upgradeId) 
        ? prev.filter(id => id !== upgradeId) 
        : [...prev, upgradeId]
    );
  };

  const toggleStepCompleted = (stepId: string) => {
    setCompletedSteps(prev => ({
      ...prev,
      [stepId]: !prev[stepId]
    }));
  };

  const copyToClipboard = (text: string, stepId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStepId(stepId);
    setTimeout(() => setCopiedStepId(null), 2000);
  };

  // Deploy/Undeploy app in the virtual simulator
  const toggleAppDeployment = (appId: string) => {
    const isActivating = !deployedApps[appId]?.isActive;
    const appTemplate = APP_TEMPLATES.find(app => app.id === appId);
    if (!appTemplate) return;

    setDeployedApps(prev => ({
      ...prev,
      [appId]: {
        ...prev[appId],
        isActive: isActivating
      }
    }));

    // Add log entry
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (isActivating) {
      setSimLog(prev => [
        `[${timeStr}] 🚀 Desplegando contenedor Docker '${appTemplate.name}'...`,
        `[${timeStr}] 🐳 Descargando imagen de Docker Hub: ${appTemplate.name}:latest`,
        `[${timeStr}] ⚡ Iniciando contenedor en puerto :${appTemplate.defaultPort}`,
        `[${timeStr}] ✅ '${appTemplate.name}' está activo y respondiendo correctamente.`,
        ...prev.slice(0, 15)
      ]);
    } else {
      setSimLog(prev => [
        `[${timeStr}] 🛑 Deteniendo servicio '${appTemplate.name}'...`,
        `[${timeStr}] 🧹 Removiendo contenedor de la pila Docker Compose...`,
        `[${timeStr}] 🔌 Puerto :${appTemplate.defaultPort} liberado.`,
        ...prev.slice(0, 15)
      ]);
    }
  };

  // Send message to Gemini Advisor API
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userText = chatInput;
    setChatInput("");

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      // We pass the conversation context
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg].map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        })
      });

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: data.reply || "Disculpa, obtuve una respuesta vacía del servidor.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        role: "assistant",
        content: "⚠️ Hubo un error de red al intentar conectarme con mi backend. Por favor verifica que tu servidor de desarrollo esté corriendo correctamente en el puerto 3000.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleQuickQuestion = (question: string) => {
    setChatInput(question);
    // Submit in next tick
    setTimeout(() => {
      const button = document.getElementById("submit-chat-btn");
      button?.click();
    }, 50);
  };

  // Calculate guide progress
  const guideProgressPercent = useMemo(() => {
    const total = INSTALL_STEPS.length;
    const completed = Object.values(completedSteps).filter(Boolean).length;
    return Math.round((completed / total) * 100);
  }, [completedSteps]);

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans flex flex-col antialiased selection:bg-secondary selection:text-white">
      {/* Organic Prestige Style Top Header */}
      <header className="py-6 px-6 md:px-12 lg:px-16 border-b border-muted-soft grid grid-cols-1 md:grid-cols-3 items-center gap-6 bg-white shadow-organic relative">
        <div className="md:col-span-2">
          <div className="text-[10px] tracking-widest text-muted uppercase mb-2 font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-primary rounded-full inline-block animate-pulse" />
            <span>[01] MANUAL DE HARDWARE V1.2.0 • PRESUPUESTO: $0 USD</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0d0f0d] uppercase leading-tight">
            Guía de Home Lab Free
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-2 max-w-2xl font-medium">
            Planifica componentes reales, simula tu rendimiento en Proxmox, sigue la guía paso a paso y consulta con el Consultor Inteligente en tiempo real.
          </p>
        </div>
        <div className="flex justify-start md:justify-end gap-4 text-xs border-t md:border-t-0 pt-4 md:pt-0 border-muted-soft">
          <div className="bg-white border border-muted-soft px-4 py-3 rounded-lg shadow-organic hover:shadow-organic-hover transition-all">
            <div className="text-[9px] tracking-wider text-muted uppercase font-bold">POTENCIA</div>
            <div className="font-extrabold text-sm mt-0.5 text-[#e07324]">{selectedBaseId === "raspberry-pi-4" ? "~4W" : "~8W"}</div>
          </div>
          <div className="bg-primary/5 border border-primary/10 px-4 py-3 rounded-lg shadow-organic hover:shadow-organic-hover transition-all">
            <div className="text-[9px] tracking-wider text-primary uppercase font-bold">AHORRO</div>
            <div className="font-extrabold text-primary text-sm mt-0.5">+${simMetrics.monthlySavings}/mes</div>
          </div>
          <div className="bg-secondary/5 border border-secondary/15 px-4 py-3 rounded-lg shadow-organic hover:shadow-organic-hover transition-all">
            <div className="text-[9px] tracking-wider text-secondary uppercase font-bold">ESTADO</div>
            <div className="font-extrabold text-[#ed0909] text-sm mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#ed0909] animate-pulse" />
              ONLINE
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Layout - Organic Prestige design */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 bg-canvas">
        
        {/* Navigation Column (Col 1: 2 cols width) */}
        <nav className="col-span-12 lg:col-span-2 border-b lg:border-b-0 lg:border-r border-muted-soft p-6 flex flex-col gap-6 bg-canvas/40">
          <div className="text-[10px] tracking-widest text-primary uppercase font-bold">FASES DEL PROYECTO</div>
          <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-3 pb-2 lg:pb-0">
            <button
              onClick={() => setActiveTab("hardware")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider font-bold py-3 px-4 transition-all cursor-pointer rounded-lg border ${
                activeTab === "hardware"
                  ? "bg-[#491a00] text-white border-[#491a00] shadow-organic"
                  : "bg-white/70 text-ink border-muted-soft/40 hover:bg-white hover:border-muted shadow-sm hover:translate-y-[-1px]"
              }`}
            >
              01 Hardware y Presupuesto
            </button>
            <button
              onClick={() => setActiveTab("guia")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider font-bold py-3 px-4 transition-all cursor-pointer rounded-lg border flex items-center justify-between gap-1.5 ${
                activeTab === "guia"
                  ? "bg-primary text-white border-primary shadow-organic"
                  : "bg-white/70 text-ink border-muted-soft/40 hover:bg-white hover:border-muted shadow-sm hover:translate-y-[-1px]"
              }`}
            >
              <span>02 Guía Paso a Paso</span>
              {guideProgressPercent > 0 && (
                <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                  activeTab === "guia" ? "bg-white text-primary" : "bg-secondary/15 text-secondary border border-secondary/20"
                }`}>
                  {guideProgressPercent}%
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("simulador")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider font-bold py-3 px-4 transition-all cursor-pointer rounded-lg border ${
                activeTab === "simulador"
                  ? "bg-primary text-white border-primary shadow-organic"
                  : "bg-white/70 text-ink border-muted-soft/40 hover:bg-white hover:border-muted shadow-sm hover:translate-y-[-1px]"
              }`}
            >
              03 Laboratorio Virtual
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider font-bold py-3 px-4 transition-all cursor-pointer rounded-lg border ${
                activeTab === "chat"
                  ? "bg-primary text-white border-primary shadow-organic"
                  : "bg-white/70 text-ink border-muted-soft/40 hover:bg-white hover:border-muted shadow-sm hover:translate-y-[-1px]"
              }`}
            >
              04 Consultor de IA
            </button>
          </div>
        </nav>
 
        {/* Content & Sidebar Wrapper: Cols 10 of 12 */}
        <div className="col-span-12 lg:col-span-10 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-muted-soft">
          
          <AnimatePresence mode="wait">
            {/* TAB 1: HARDWARE & BUDGET PLANNER */}
            {activeTab === "hardware" && (
              <React.Fragment key="hardware">
                {/* Middle Column (2 cols width) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-8 bg-canvas"
                >
                  <div className="text-[10px] tracking-widest text-muted uppercase font-bold">
                    FASE 01: HARDWARE DE ENTRADA
                  </div>

                  {/* Step 1: Base Machine Selection */}
                  <div>
                    <h2 className="text-xl font-bold text-[#0b0b0b] uppercase tracking-tight">
                      Paso 1: Elige tu computadora base
                    </h2>
                    <p className="text-xs text-muted mt-1.5 font-medium leading-relaxed">
                      El cerebro de tu Home Lab. Busca estos modelos de bajo costo en plataformas de segunda mano.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
                      {HARDWARE_OPTIONS.map(hw => {
                        const isSelected = selectedBaseId === hw.id;
                        return (
                          <button
                            key={hw.id}
                            onClick={() => setSelectedBaseId(hw.id)}
                            className={`flex flex-col text-left p-5 border transition-all relative rounded-lg cursor-pointer ${
                              isSelected
                                ? "bg-primary/5 border-primary shadow-organic ring-1 ring-primary"
                                : "bg-white border-muted-soft/40 shadow-organic hover:border-muted hover:shadow-organic-hover hover:translate-y-[-1px]"
                            }`}
                          >
                            {isSelected && (
                              <span className="absolute top-4 right-4 text-secondary font-bold text-xs">✓ SELECCIONADO</span>
                            )}
                            <span className={`text-2xl font-bold ${
                              hw.id === "hp-elitedesk" 
                                ? "text-[#1d1f1d]" 
                                : hw.id === "raspberry-pi-4" 
                                  ? "text-[#101110]" 
                                  : "text-[#131413]"
                            }`}>${hw.basePrice}</span>
                            <span className="font-bold text-xs uppercase text-ink mt-3 leading-tight block">{hw.name}</span>
                            <span className="text-[10px] text-muted mt-2 flex items-center gap-1 font-medium">
                              {hw.cpu.split("(")[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Specifications box */}
                    <div className="mt-8 p-6 bg-white border border-muted-soft/40 rounded-xl shadow-organic">
                      <div className="text-[10px] tracking-widest text-muted uppercase font-bold mb-3">
                        ESPECIFICACIONES DE REFERENCIA
                      </div>
                      <p className="text-xs mt-2 leading-relaxed text-ink font-medium">
                        {selectedBase.description}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-muted-soft/30">
                        <div>
                          <div className="text-[9px] text-muted uppercase font-bold">ARQUITECTURA</div>
                          <div className="text-xs font-bold text-[#2b2b42] mt-0.5">{selectedBase.cpu}</div>
                        </div>
                        <div className="text-[#2323b6]">
                          <div className="text-[9px] text-muted uppercase font-bold">MEMORIA BASE</div>
                          <div className="text-xs font-bold text-[#2b2b42] mt-0.5">{selectedBase.ram}</div>
                        </div>
                        <div>
                          <div className="text-[9px] text-muted uppercase font-bold">ALMACENAMIENTO</div>
                          <div className="text-xs font-bold text-[#2b2b42] mt-0.5">{selectedBase.storage}</div>
                        </div>
                        <div>
                          <div className="text-[9px] text-muted uppercase font-bold">EXPANSIÓN</div>
                          <div className="text-xs font-bold text-[#2b2b42] mt-0.5">{selectedBase.specs.expandability}</div>
                        </div>
                      </div>
                    </div>
 
                      {/* Pros & Cons */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-muted-soft/30 text-xs">
                        <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                          <div className="text-[10px] tracking-wider text-primary uppercase font-bold mb-3 flex items-center gap-1">
                            <span>[+] VENTAJAS</span>
                          </div>
                          <ul className="space-y-2 text-ink font-medium">
                            {selectedBase.pros.map((pro, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-secondary font-bold">✦</span>
                                <span>{pro}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-error/5 p-4 rounded-lg border border-error/10">
                          <div className="text-[10px] tracking-wider text-error uppercase font-bold mb-3 flex items-center gap-1">
                            <span>[-] LIMITACIONES</span>
                          </div>
                          <ul className="space-y-2 text-ink font-medium">
                            {selectedBase.cons.map((con, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-error font-bold">✕</span>
                                <span>{con}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                  {/* Step 2: Crucial Upgrades */}
                  <div className="mt-2">
                    <h2 className="text-xl font-bold text-primary uppercase tracking-tight">
                      Paso 2: Crucial Upgrades
                    </h2>
                    <p className="text-xs text-muted mt-1.5 font-medium leading-relaxed">
                      Añade mejoras opcionales de memoria o almacenamiento compatibles para habilitar múltiples laboratorios.
                    </p>
 
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                      {compatibleUpgrades.map(upgrade => {
                        const isSelected = selectedUpgradeIds.includes(upgrade.id);
                        return (
                          <div
                            key={upgrade.id}
                            onClick={() => handleUpgradeToggle(upgrade.id)}
                            className={`p-4 border cursor-pointer transition-all flex justify-between items-start gap-3 rounded-lg ${
                              isSelected
                                ? "bg-primary/5 border-primary shadow-organic"
                                : "bg-white border-muted-soft/40 shadow-organic hover:border-muted hover:shadow-organic-hover hover:translate-y-[-1px]"
                            }`}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[8px] uppercase px-2 py-0.5 bg-primary/10 text-primary rounded-full font-bold tracking-wider">
                                  {upgrade.category}
                                </span>
                                <h3 className="font-bold text-xs text-ink uppercase">{upgrade.name}</h3>
                              </div>
                              <p className="text-[10px] text-muted mt-2 leading-relaxed font-medium">{upgrade.description}</p>
                            </div>
                            
                            <div className="text-right flex flex-col items-end flex-shrink-0 gap-2">
                              <span className="text-sm font-bold text-primary">+${upgrade.price}</span>
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 border rounded-full transition-all ${
                                isSelected 
                                  ? "bg-secondary text-white border-secondary" 
                                  : "bg-surface-soft text-muted border-muted-soft/40"
                              }`}>
                                {isSelected ? "SI" : "NO"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>

                {/* Right Column (1 col width: Budget Panel) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-canvas p-6 md:p-8 flex flex-col gap-6"
                >
                  <div className="bg-white border border-muted-soft/40 p-6 rounded-xl shadow-organic flex flex-col gap-6">
                    <div className="text-[10px] tracking-widest text-muted uppercase font-bold">
                      PRESUPUESTO DEL PROYECTO
                    </div>

                    <div className="my-1">
                      <div className="flex items-baseline gap-1 text-primary">
                        <span className="text-xl font-bold text-muted">$</span>
                        <span className="text-5xl font-bold tracking-tight text-[#0d0d0d]">{totalCost}</span>
                        <span className="text-xs text-muted ml-2 font-bold">USD</span>
                      </div>
                      <div className="text-[10px] text-muted uppercase mt-1 font-semibold">
                        De un total de $100 USD recomendados
                      </div>
                    </div>

                    {/* Organic Progress Bar */}
                    <div className="relative h-2.5 bg-surface-soft rounded-full overflow-hidden">
                      <div 
                        className="absolute h-full left-0 top-0 transition-all duration-300 rounded-full" 
                        style={{ 
                          width: `${Math.min((totalCost / 100) * 100, 100)}%`,
                          backgroundColor: totalCost > 100 ? '#B62B17' : '#492000'
                        }} 
                        id="budget-progress-bar"
                      />
                    </div>

                    {/* Alarm boxes */}
                    {totalCost > 0 ? (
                      <div className="p-4 bg-error/5 border border-error/15 text-xs text-[#1e361e] font-medium rounded-lg">
                        <strong className="uppercase block mb-1">Presupuesto Superado:</strong> Tu total es de ${totalCost} USD. Considera remover algunos de los componentes opcionales para mantenerte bajo el umbral de los $100 USD.
                      </div>
                    ) : (
                      <div className="p-4 bg-primary/5 border border-primary/15 text-xs text-[#1e361e] font-medium rounded-lg">
                        <strong className="uppercase block mb-1">Presupuesto Óptimo:</strong> ¡Excelente! Has configurado tu máquina con éxito bajo el límite saludable de los $100 USD.
                      </div>
                    )}

                    {/* Final specifications */}
                    <div className="mt-2 pt-4 border-t border-muted-soft/30">
                      <div className="text-[9px] tracking-widest text-muted uppercase mb-3 font-bold">SPECS FINALES</div>
                      <div className="text-xs space-y-2.5 font-medium">
                        <div className="flex justify-between border-b border-muted-soft/20 pb-1.5">
                          <span className="text-muted">CPU:</span>
                          <span className="text-primary font-bold">{serverSpecs.cores} NÚCLEOS</span>
                        </div>
                        <div className="flex justify-between border-b border-muted-soft/20 pb-1.5">
                          <span className="text-muted">RAM:</span>
                          <span className="text-primary font-bold">{serverSpecs.ramGb} GB DDR4</span>
                        </div>
                        <div className="flex justify-between border-b border-muted-soft/20 pb-1.5">
                          <span className="text-muted">DISCO:</span>
                          <span className="text-primary font-bold">{serverSpecs.storageGb} GB</span>
                        </div>
                        <div className="flex justify-between pb-1">
                          <span className="text-muted">CONSUMO:</span>
                          <span className="text-primary font-bold uppercase">{serverSpecs.power}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action CTA Button */}
                    <button 
                      onClick={() => setActiveTab("guia")}
                      className="w-full bg-[#491f00] hover:bg-[#491f00]/90 text-white font-bold uppercase tracking-wider py-4 px-4 transition-all text-xs text-center block cursor-pointer mt-4 rounded-lg shadow-organic hover:shadow-organic-hover hover:translate-y-[-1px]"
                      id="hardware-cta-button"
                    >
                      Comenzar Instalación
                    </button>
                  </div>
                </motion.div>
              </React.Fragment>
            )}

            {/* TAB 2: STEP-BY-STEP INSTALLATION GUIDE */}
            {activeTab === "guia" && (
              <React.Fragment key="guia">
                {/* Middle Column (2 cols width: Active Step Detail) */}
                {(() => {
                  const step = INSTALL_STEPS.find(s => s.id === currentStepId) || INSTALL_STEPS[0];
                  const isCompleted = completedSteps[step.id];
                  return (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-6 bg-canvas"
                      >
                        <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 border-b border-muted-soft/30 pb-5">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider px-3 py-1 bg-primary/10 text-primary rounded-full font-bold inline-block">
                              {step.phaseTitle}
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-bold text-primary uppercase tracking-tight mt-3 leading-tight">{step.title}</h2>
                          </div>

                          <button
                            onClick={() => toggleStepCompleted(step.id)}
                            className={`flex items-center gap-1.5 px-4 py-2 border transition-all cursor-pointer rounded-full text-xs font-bold uppercase tracking-wider ${
                              isCompleted
                                ? "bg-primary text-white border-primary shadow-organic"
                                : "bg-white text-ink border-muted-soft/40 hover:border-muted hover:shadow-organic shadow-sm"
                            }`}
                          >
                            <span>{isCompleted ? "✓ Completado" : "Pendiente"}</span>
                          </button>
                        </div>

                        {/* Step Description */}
                        <div className="flex flex-col gap-4 text-xs sm:text-sm text-ink leading-relaxed font-sans">
                          <p className="text-sm text-ink font-semibold">
                            {step.description}
                          </p>

                          <ul className="mt-2 space-y-3 pl-4 border-l border-primary/20">
                            {step.details.map((detail, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-xs text-ink font-sans">
                                <span className="text-secondary font-bold">✦</span>
                                <span className="flex-1 whitespace-pre-line font-medium">{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Script / Code block */}
                        {step.codeBlock && (
                          <div className="bg-[#121111] border border-muted-soft/30 overflow-hidden mt-2 rounded-xl shadow-organic">
                            <div className="flex justify-between items-center bg-[#1c1b1b] px-4 py-2.5 border-b border-[#2d2c2c] text-[9px] font-bold text-muted">
                              <span className="uppercase tracking-wider">{step.codeLanguage || "bash"}</span>
                              <button
                                onClick={() => copyToClipboard(step.codeBlock!, step.id)}
                                className="flex items-center gap-1 text-secondary hover:text-white transition-all uppercase font-bold cursor-pointer"
                              >
                                {copiedStepId === step.id ? (
                                  <span className="text-secondary font-bold">¡COPIADO!</span>
                                ) : (
                                  <span>COPIAR</span>
                                )}
                              </button>
                            </div>
                            <pre className="p-4 text-xs text-secondary/90 overflow-x-auto leading-relaxed max-h-[250px] font-mono">
                              <code>{step.codeBlock}</code>
                            </pre>
                          </div>
                        )}

                        {/* Pro-Tip Box */}
                        {step.proTip && (
                          <div className="p-5 bg-secondary/5 border border-secondary/15 flex items-start gap-3 mt-2 rounded-xl shadow-organic">
                            <div>
                              <p className="text-[10px] tracking-wider text-secondary uppercase font-bold flex items-center gap-1.5 font-sans">
                                <span>💡</span>
                                <span>CONSEJO DE EXPERTO</span>
                              </p>
                              <p className="text-xs text-ink mt-1.5 leading-relaxed font-medium font-sans">
                                {step.proTip}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Stepper Navigation Buttons */}
                        <div className="flex justify-between items-center pt-6 border-t border-muted-soft/30 mt-4">
                          {(() => {
                            const idx = INSTALL_STEPS.findIndex(s => s.id === step.id);
                            const prevStep = INSTALL_STEPS[idx - 1];
                            const nextStep = INSTALL_STEPS[idx + 1];

                            return (
                              <>
                                {prevStep ? (
                                  <button
                                    onClick={() => setCurrentStepId(prevStep.id)}
                                    className="px-4 py-2.5 text-xs uppercase tracking-wider text-ink border border-muted-soft bg-white hover:bg-surface-soft transition-all cursor-pointer rounded-lg shadow-sm hover:translate-y-[-1px]"
                                  >
                                    Anterior
                                  </button>
                                ) : (
                                  <div />
                                )}

                                {nextStep ? (
                                  <button
                                    onClick={() => setCurrentStepId(nextStep.id)}
                                    className="px-5 py-2.5 text-xs uppercase tracking-wider text-white bg-primary hover:bg-primary-hover border border-primary transition-all cursor-pointer rounded-lg shadow-organic hover:translate-y-[-1px]"
                                  >
                                    Siguiente Paso
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => setActiveTab("simulador")}
                                    className="px-5 py-2.5 text-xs uppercase tracking-wider text-white bg-secondary hover:bg-secondary-hover border border-secondary transition-all cursor-pointer rounded-lg shadow-organic hover:translate-y-[-1px]"
                                  >
                                    Ir al Simulador
                                  </button>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </motion.div>

                      {/* Right Column (1 col width: Steps Checklist) */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="bg-canvas p-6 md:p-8 flex flex-col gap-6"
                      >
                        <div className="bg-white border border-muted-soft/40 p-6 rounded-xl shadow-organic flex flex-col gap-6">
                          <div className="text-[10px] tracking-widest text-muted uppercase font-bold">
                            PROGRESO DE LA GUÍA
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="text-2xl font-bold text-primary">{guideProgressPercent}%</span>
                              <span className="text-[10px] text-muted font-bold uppercase">completado</span>
                            </div>
                            <div className="w-full h-2.5 bg-surface-soft rounded-full overflow-hidden relative">
                              <div 
                                className="absolute h-full bg-primary transition-all duration-300 rounded-full"
                                style={{ width: `${guideProgressPercent}%` }}
                              />
                            </div>
                          </div>

                          <div className="text-[9px] tracking-widest text-muted uppercase pb-2 border-b border-muted-soft/20 font-bold mt-2">
                            LISTA DE VERIFICACIÓN
                          </div>

                          <div className="space-y-3 overflow-y-auto max-h-[320px] pr-2">
                            {INSTALL_STEPS.map((s, idx) => {
                              const isCurrent = currentStepId === s.id;
                              const isCompleted = completedSteps[s.id];
                              return (
                                <div
                                  key={s.id}
                                  onClick={() => setCurrentStepId(s.id)}
                                  className={`flex items-start gap-2.5 p-3 border cursor-pointer transition-all rounded-lg ${
                                    isCurrent
                                      ? "bg-primary/5 border-primary shadow-organic"
                                      : "bg-white border-muted-soft/40 shadow-organic hover:border-muted hover:shadow-organic-hover hover:translate-y-[-1px]"
                                  }`}
                                >
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleStepCompleted(s.id);
                                    }}
                                    className={`w-5 h-5 rounded border transition-all flex items-center justify-center mt-0.5 flex-shrink-0 cursor-pointer ${
                                      isCompleted 
                                        ? "bg-primary border-primary text-white" 
                                        : "bg-white border-muted-soft/60 text-transparent"
                                    }`}
                                  >
                                    {isCompleted && <span className="font-bold text-[10px]">✓</span>}
                                  </button>
                                  <div className="text-left flex-1 min-w-0 font-sans">
                                    <div className={`text-xs leading-snug font-bold ${isCompleted ? "line-through text-muted" : "text-ink"}`}>
                                      {s.title.split(".")[1] || s.title}
                                    </div>
                                    <div className="text-[9px] text-muted font-bold uppercase mt-1">
                                      FASE 0{idx + 1}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Simulated CTA to Launch Lab */}
                          <button
                            onClick={() => setActiveTab("simulador")}
                            className="w-full bg-primary hover:bg-primary-hover text-white font-bold uppercase tracking-wider py-4 px-4 transition-all text-xs text-center block cursor-pointer mt-4 rounded-lg shadow-organic hover:shadow-organic-hover hover:translate-y-[-1px]"
                          >
                            Laboratorio Virtual
                          </button>
                        </div>
                      </motion.div>
                    </>
                  );
                })()}
              </React.Fragment>
            )}

            {/* TAB 3: VIRTUAL HOME LAB SIMULATOR */}
            {activeTab === "simulador" && (
              <React.Fragment key="simulador">
                {/* Middle Column (2 cols width: Active simulator dials and catalogs) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-6 bg-canvas"
                >
                  <div className="text-[9px] tracking-widest text-muted uppercase font-bold">
                    FASE 03: SERVIDOR VIRTUALIZADO
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-primary uppercase">
                      PROXMOX VE ({selectedBase.name.split("(")[0]})
                    </h2>
                    <p className="text-xs text-muted font-sans mt-2 font-medium leading-relaxed">
                      Monitoriza la carga de tu CPU, memoria RAM y almacenamiento en tiempo real bajo la pila Docker simulada.
                    </p>

                    {/* Dials Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
                      {/* CPU Dial */}
                      <div className="bg-white border border-muted-soft/40 p-5 flex flex-col items-center rounded-xl shadow-organic hover:shadow-organic-hover hover:translate-y-[-1px] transition-all">
                        <span className="text-[10px] tracking-wider text-muted uppercase font-bold">CARGA DE CPU</span>
                        <div className="relative w-24 h-24 flex items-center justify-center mt-4">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="48" cy="48" r="38" className="stroke-surface-soft" strokeWidth="6" fill="transparent" />
                            <circle 
                              cx="48" 
                              cy="48" 
                              r="38" 
                              className="stroke-primary transition-all duration-500" 
                              strokeWidth="6" 
                              strokeDasharray={`${2 * Math.PI * 38}`}
                              strokeDashoffset={`${2 * Math.PI * 38 * (1 - simMetrics.cpuPct / 100)}`}
                              strokeLinecap="round"
                              fill="transparent" 
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center font-sans">
                            <span className="text-lg font-bold text-ink">{simMetrics.cpuPct}%</span>
                            <span className="text-[8px] font-bold text-muted uppercase">{serverSpecs.cores} CORES</span>
                          </div>
                        </div>
                      </div>

                      {/* RAM Dial */}
                      <div className="bg-white border border-muted-soft/40 p-5 flex flex-col items-center rounded-xl shadow-organic hover:shadow-organic-hover hover:translate-y-[-1px] transition-all">
                        <span className="text-[10px] tracking-wider text-muted uppercase font-bold">MEMORIA RAM</span>
                        <div className="relative w-24 h-24 flex items-center justify-center mt-4">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="48" cy="48" r="38" className="stroke-surface-soft" strokeWidth="6" fill="transparent" />
                            <circle 
                              cx="48" 
                              cy="48" 
                              r="38" 
                              className={`transition-all duration-500 ${simMetrics.ramPct > 90 ? 'stroke-red-500' : 'stroke-secondary'}`} 
                              strokeWidth="6" 
                              strokeDasharray={`${2 * Math.PI * 38}`}
                              strokeDashoffset={`${2 * Math.PI * 38 * (1 - simMetrics.ramPct / 100)}`}
                              strokeLinecap="round"
                              fill="transparent" 
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center font-sans">
                            <span className="text-lg font-bold text-ink">{simMetrics.ramPct}%</span>
                            <span className="text-[8px] font-bold text-muted uppercase">{simMetrics.ramUsedGb}/{simMetrics.ramTotalGb}GB</span>
                          </div>
                        </div>
                      </div>

                      {/* Storage Dial */}
                      <div className="bg-white border border-muted-soft/40 p-5 flex flex-col items-center rounded-xl shadow-organic hover:shadow-organic-hover hover:translate-y-[-1px] transition-all">
                        <span className="text-[10px] tracking-wider text-muted uppercase font-bold">ALMACENAMIENTO</span>
                        <div className="relative w-24 h-24 flex items-center justify-center mt-4">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="48" cy="48" r="38" className="stroke-surface-soft" strokeWidth="6" fill="transparent" />
                            <circle 
                              cx="48" 
                              cy="48" 
                              r="38" 
                              className="stroke-primary/80 transition-all duration-500" 
                              strokeWidth="6" 
                              strokeDasharray={`${2 * Math.PI * 38}`}
                              strokeDashoffset={`${2 * Math.PI * 38 * (1 - simMetrics.diskPct / 100)}`}
                              strokeLinecap="round"
                              fill="transparent" 
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center font-sans">
                            <span className="text-lg font-bold text-ink">{simMetrics.diskPct}%</span>
                            <span className="text-[8px] font-bold text-muted uppercase">{simMetrics.diskUsedGb}/{simMetrics.diskTotalGb}GB</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Exceeded RAM error info */}
                    {simMetrics.ramPct > 90 && (
                      <div className="mt-4 p-4 bg-red-50 border border-red-200 text-xs text-red-800 font-sans rounded-xl shadow-organic">
                        <strong className="uppercase block mb-1 text-red-900 font-bold">💡 LÍMITE DE RAM EXCEDIDO:</strong> Has superado el 90% de RAM virtual. Proxmox activará 'OOM Killer' en producción. Añade más RAM en la pestaña de Hardware para prevenir bloqueos de contenedores.
                      </div>
                    )}
                  </div>

                  {/* App Docker Catalog */}
                  <div className="mt-2">
                    <h2 className="text-xl font-bold tracking-tight text-primary uppercase">
                      Tienda de Aplicaciones (Contenedores Docker)
                    </h2>
                    <p className="text-xs text-muted font-sans mt-2 font-medium leading-relaxed">
                      Despliega contenedores virtuales en un clic para autohospedar tus servicios web favoritos.
                    </p>

                    <div className="space-y-5 mt-5">
                      {APP_TEMPLATES.map(app => {
                        const isDeployed = deployedApps[app.id]?.isActive;
                        return (
                          <div 
                            key={app.id} 
                            className={`p-5 border transition-all rounded-xl ${
                              isDeployed 
                                ? "bg-primary/5 border-primary shadow-organic" 
                                : "bg-white border-muted-soft/40 shadow-sm hover:shadow-organic hover:border-muted hover:translate-y-[-1px]"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-base text-ink font-bold uppercase">{app.name}</h3>
                                  <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 bg-surface-soft text-primary rounded-full">
                                    {app.category}
                                  </span>
                                  <span className="text-[10px] font-semibold text-muted font-mono">PUERTO: {app.defaultPort}</span>
                                </div>
                                <p className="text-xs font-bold text-secondary mt-1.5 uppercase font-sans">{app.tagline}</p>
                                <p className="text-xs text-ink mt-2 font-medium leading-relaxed font-sans">{app.description}</p>
                                
                                <details className="mt-3 group">
                                  <summary className="text-[10px] text-muted hover:text-ink cursor-pointer font-bold uppercase tracking-wider select-none">
                                    [Ver Docker Compose YML]
                                  </summary>
                                  <div className="mt-3 bg-[#121111] p-4 border border-muted-soft/30 font-mono text-[10px] text-secondary/90 overflow-x-auto relative rounded-lg shadow-organic">
                                    <button 
                                      onClick={() => copyToClipboard(app.dockerCompose, app.id)}
                                      className="absolute top-2.5 right-2.5 text-secondary hover:text-white bg-[#1c1b1b] px-3 py-1.5 text-[9px] font-bold uppercase border border-muted-soft/30 rounded cursor-pointer"
                                    >
                                      {copiedStepId === app.id ? "¡COPIADO!" : "COPIAR"}
                                    </button>
                                    <pre className="mt-2 text-secondary/80 font-mono">{app.dockerCompose}</pre>
                                  </div>
                                </details>
                              </div>

                              <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-start gap-4 flex-shrink-0">
                                <div className="text-[10px] text-muted font-bold space-y-0.5 text-left sm:text-right uppercase">
                                  <div>RAM: ~{app.ramUsageMb} MB</div>
                                  <div>CPU: ~{app.cpuUsagePct}%</div>
                                  <div>DISCO: ~{app.diskUsageGb} GB</div>
                                </div>

                                <button
                                  onClick={() => toggleAppDeployment(app.id)}
                                  className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer rounded-lg border ${
                                    isDeployed
                                      ? "bg-red-600 hover:bg-red-700 text-white border-red-600 shadow-sm"
                                      : "bg-primary hover:bg-primary-hover text-white border-primary shadow-organic"
                                  }`}
                                >
                                  {isDeployed ? "Apagar" : "Instalar"}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>

                {/* Right Column (1 col width: ROI Analysis & Simulated Terminal Console Logs) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-canvas p-6 md:p-8 flex flex-col gap-6"
                >
                  <div className="bg-white border border-muted-soft/40 p-6 rounded-xl shadow-organic flex flex-col gap-6">
                    {/* ROI Analysis */}
                    <div>
                      <div className="text-[10px] tracking-widest text-muted uppercase font-bold mb-3">
                        ANÁLISIS FINANCIERO
                      </div>
                      <h3 className="text-lg font-bold text-primary uppercase">
                        Retorno de Inversión (ROI)
                      </h3>
                      <p className="text-xs text-muted mt-2 font-medium leading-relaxed font-sans">
                        Al autohospedar en lugar de pagar almacenamiento u otras cuotas en la nube, ahorras capital real:
                      </p>

                      <div className="my-4 p-4 bg-primary/5 border border-primary/20 rounded-lg shadow-organic transition-all hover:translate-y-[-1px]">
                        <div className="text-[9px] text-muted uppercase font-bold">Ahorro Mensual Estimado</div>
                        <div className="text-2xl font-bold text-primary mt-1">+${simMetrics.monthlySavings} USD / MES</div>
                      </div>

                      <div className="text-[10px] text-muted font-bold space-y-1.5 mt-4 uppercase font-sans">
                        <div className="flex justify-between border-b border-muted-soft/20 pb-1.5">
                          <span>Costo inicial:</span>
                          <span className="text-ink font-bold">${totalCost} USD</span>
                        </div>
                        <div className="flex justify-between border-b border-muted-soft/20 pb-1.5">
                          <span>Luz estimada:</span>
                          <span className="text-ink font-bold">~${selectedBaseId === "raspberry-pi-4" ? "6" : "15"} USD/año</span>
                        </div>
                        <div className="flex justify-between text-secondary font-bold">
                          <span>Amortización:</span>
                          <span>
                            {simMetrics.monthlySavings > 0 
                              ? `${Math.max(Math.ceil(totalCost / simMetrics.monthlySavings), 1)} meses` 
                              : "ACTIVA APPS"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Terminal simulation log log */}
                    <div className="flex-1 flex flex-col min-h-[220px] border-t border-muted-soft/20 pt-6">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] tracking-widest text-muted font-bold uppercase">REGISTRO DE CONSOLA</span>
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      </div>

                      <div className="bg-[#121111] text-[#E5C07B] p-4 font-mono text-[10px] flex-1 overflow-y-auto space-y-1 max-h-[280px] border border-muted-soft/30 rounded-lg shadow-organic">
                        {simLog.map((log, idx) => (
                          <p key={idx} className="leading-relaxed whitespace-pre-wrap break-all text-secondary/90">{log}</p>
                        ))}
                      </div>
                    </div>
                  </div>

                </motion.div>
              </React.Fragment>
            )}

            {/* TAB 4: AI ADVISOR */}
            {activeTab === "chat" && (
              <React.Fragment key="chat">
                {/* Middle Column (2 cols width: Active chat pane) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-4 bg-canvas"
                >
                  <div className="text-[9px] tracking-widest text-muted uppercase font-bold">
                    FASE 04: CONSULTORÍA ESTRATÉGICA IA
                  </div>

                  {/* Main chat window container */}
                  <div className="flex flex-col h-[500px] bg-white border border-muted-soft/40 rounded-xl shadow-organic overflow-hidden">
                    {/* Chat header */}
                    <div className="px-5 py-4 border-b border-muted-soft/30 flex justify-between items-center bg-surface-soft">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs sm:text-sm text-primary uppercase">CONSULTOR HOME LAB INTELIGENTE</span>
                        <span className="text-[8px] uppercase tracking-wider px-2.5 py-1 bg-primary/10 text-primary font-bold rounded-full">
                          Gemini 2.5 Flash
                        </span>
                      </div>
                      <span className="text-[9px] font-bold text-muted uppercase">Conexión Segura</span>
                    </div>

                    {/* Chat messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-canvas/30">
                      {chatMessages.map(msg => {
                        const isUser = msg.role === "user";
                        return (
                          <div
                            key={msg.id}
                            className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                          >
                            <div className={`w-8 h-8 rounded-full font-sans text-[10px] font-bold flex items-center justify-center border shadow-sm ${
                              isUser 
                                ? "bg-primary text-white border-primary" 
                                : "bg-secondary text-white border-secondary"
                            }`}>
                              {isUser ? "Tú" : "IA"}
                            </div>

                            <div className="p-4 border border-muted-soft/30 text-xs sm:text-sm leading-relaxed rounded-xl shadow-sm bg-white text-ink font-sans">
                              <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                              <div className="mt-2 text-[8px] text-muted font-bold text-right">{msg.timestamp}</div>
                            </div>
                          </div>
                        );
                      })}

                      {isChatLoading && (
                        <div className="flex gap-3 max-w-[85%] mr-auto">
                          <div className="w-8 h-8 rounded-full bg-secondary border border-secondary text-white flex items-center justify-center text-[10px] font-bold animate-pulse">
                            IA
                          </div>
                          <div className="bg-white text-muted border border-muted-soft/30 p-4 text-xs rounded-xl flex items-center gap-2 shadow-sm font-sans">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            <span className="font-bold">Redactando respuesta técnica...</span>
                          </div>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    {/* Chat input form */}
                    <form onSubmit={handleSendMessage} className="p-3.5 border-t border-muted-soft/20 bg-white flex items-center gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Pregúntame sobre BIOS, Docker Compose, Proxmox, RAID, VPN..."
                        disabled={isChatLoading}
                        className="flex-1 bg-canvas border border-muted-soft/40 px-4 py-3 text-xs sm:text-sm focus:outline-none focus:border-primary focus:bg-white placeholder-neutral-400 rounded-full shadow-inner font-sans font-medium"
                      />
                      <button
                        id="submit-chat-btn"
                        type="submit"
                        disabled={!chatInput.trim() || isChatLoading}
                        className="p-3 bg-primary text-white border border-primary hover:bg-primary-hover disabled:opacity-40 transition-all cursor-pointer rounded-full shadow-organic flex items-center justify-center"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </motion.div>

                {/* Right Column (1 col width: FAQ starter list) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-canvas p-6 md:p-8 flex flex-col gap-6"
                >
                  <div className="bg-white border border-muted-soft/40 p-6 rounded-xl shadow-organic flex flex-col gap-6">
                    <div>
                      <div className="text-[10px] tracking-widest text-muted uppercase font-bold mb-3">
                        PREGUNTAS DE ARRANQUE
                      </div>
                      <p className="text-xs text-muted leading-relaxed font-sans font-medium mb-4">
                        Presiona una de estas sugerencias preparadas para consultarle al experto del laboratorio:
                      </p>

                      <div className="space-y-3">
                        {[
                          "¿Por qué se prefiere Proxmox sobre Windows Server?",
                          "¿Cómo configuro la BIOS de un HP Prodesk?",
                          "¿Qué es Docker y por qué es mejor que una VM?",
                          "¿Cómo puedo acceder seguro desde afuera con VPN?",
                          "Plantilla docker-compose para Jellyfin",
                          "¿Cuánto consume en electricidad una Mini PC de 35W?"
                        ].map((question, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleQuickQuestion(question)}
                            className="w-full text-left p-2.5 border border-muted-soft/40 bg-white hover:bg-surface-soft hover:border-primary text-xs text-ink transition-all cursor-pointer leading-snug flex items-start gap-1.5 rounded-lg shadow-sm font-sans font-medium"
                          >
                            <span className="text-secondary font-bold">✦</span>
                            <span>{question}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-auto border-t border-muted-soft/20 pt-4">
                      <div className="text-[9px] text-muted font-bold uppercase flex items-center gap-1.5 leading-none">
                        <span>💡</span>
                        <span>CANAL OPTIMIZADO CON GEMINI API</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </React.Fragment>
            )}
          </AnimatePresence>

        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 md:px-12 lg:px-16 border-t border-muted-soft/30 flex flex-col sm:flex-row justify-between items-center gap-3 text-[10px] text-muted font-bold bg-canvas">
        <div className="text-center sm:text-left uppercase font-sans">Inspirado en la guía de Erik Taveras de $100 PC.</div>
        <div className="uppercase tracking-wider font-sans">© 2026 Guía Interactiva Home Lab • Powered by Factotum.digital</div>
      </footer>
    </div>
  );
}
