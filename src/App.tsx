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
    <div className="min-h-screen bg-[#f8f7f4] text-[#1a1a1a] font-sans flex flex-col antialiased selection:bg-[#2d5a27] selection:text-white">
      {/* Editorial Header */}
      <header className="py-8 px-6 md:px-12 lg:px-16 border-b border-[rgba(26,26,26,0.08)] grid grid-cols-1 md:grid-cols-3 items-end gap-6 bg-[#f8f7f4]">
        <div className="md:col-span-2">
          <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase mb-2">
            [01] Manual de Hardware v1.2.0 • Presupuesto: $100 USD
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1a1a1a] leading-none">
            Guía de Home Lab de $100
          </h1>
          <p className="text-xs sm:text-sm text-[rgba(26,26,26,0.6)] mt-3 max-w-2xl font-serif italic">
            "El arte de la soberanía digital en el hogar." Planifica componentes reales, simula tu rendimiento en Proxmox, sigue la guía paso a paso y consulta con el Consultor Inteligente.
          </p>
        </div>
        <div className="flex justify-start md:justify-end gap-8 font-mono text-xs border-t md:border-t-0 pt-4 md:pt-0 border-[rgba(26,26,26,0.08)]">
          <div>
            <div className="text-[10px] tracking-wider text-[rgba(26,26,26,0.6)] uppercase">Potencia</div>
            <div className="font-semibold text-sm mt-0.5">{selectedBaseId === "raspberry-pi-4" ? "~4W" : "~8W"}</div>
          </div>
          <div>
            <div className="text-[10px] tracking-wider text-[rgba(26,26,26,0.6)] uppercase">Ahorro</div>
            <div className="font-semibold text-[#2d5a27] text-sm mt-0.5 font-bold">+${simMetrics.monthlySavings}/mes</div>
          </div>
          <div>
            <div className="text-[10px] tracking-wider text-[rgba(26,26,26,0.6)] uppercase">Estado</div>
            <div className="font-semibold text-sm mt-0.5 flex items-center gap-1.5 text-[#2d5a27]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2d5a27] animate-pulse" />
              ONLINE
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Layout - Editorial Columns */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 bg-[#f8f7f4]">
        
        {/* Navigation Column (Col 1: 2 cols width) */}
        <nav className="col-span-12 lg:col-span-2 border-b lg:border-b-0 lg:border-r border-[rgba(26,26,26,0.08)] p-6 flex flex-col gap-6">
          <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">Fases del Proyecto</div>
          <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-4 lg:gap-5 pb-2 lg:pb-0">
            <button
              onClick={() => setActiveTab("hardware")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "hardware"
                  ? "text-[#2d5a27] font-bold underline underline-offset-4 decoration-2"
                  : "text-[rgba(26,26,26,0.6)] hover:text-[#1a1a1a]"
              }`}
            >
              01 Hardware y Presupuesto
            </button>
            <button
              onClick={() => setActiveTab("guia")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "guia"
                  ? "text-[#2d5a27] font-bold underline underline-offset-4 decoration-2"
                  : "text-[rgba(26,26,26,0.6)] hover:text-[#1a1a1a]"
              }`}
            >
              02 Guía Paso a Paso
              {guideProgressPercent > 0 && (
                <span className="px-1.5 py-0.5 text-[8px] font-bold font-mono bg-[#2d5a27]/10 text-[#2d5a27] border border-[#2d5a27]/20 rounded">
                  {guideProgressPercent}%
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("simulador")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "simulador"
                  ? "text-[#2d5a27] font-bold underline underline-offset-4 decoration-2"
                  : "text-[rgba(26,26,26,0.6)] hover:text-[#1a1a1a]"
              }`}
            >
              03 Laboratorio Virtual
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`whitespace-nowrap text-left text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "chat"
                  ? "text-[#2d5a27] font-bold underline underline-offset-4 decoration-2"
                  : "text-[rgba(26,26,26,0.6)] hover:text-[#1a1a1a]"
              }`}
            >
              04 Consultor de IA
            </button>
          </div>
        </nav>

        {/* Content & Sidebar Wrapper: Cols 10 of 12 */}
        <div className="col-span-12 lg:col-span-10 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[rgba(26,26,26,0.08)]">
          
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
                  className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-6"
                >
                  <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">
                    Fase 01: Hardware de Entrada
                  </div>
                  
                  {/* Step 1: Base Machine Selection */}
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1a1a1a]">
                      Paso 1: Elige tu Computadora Base
                    </h2>
                    <p className="text-xs text-[rgba(26,26,26,0.6)] mt-1">
                      El cerebro de tu Home Lab. Busca estos modelos usados o reacondicionados en eBay, Amazon o Facebook Marketplace.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
                      {HARDWARE_OPTIONS.map(hw => {
                        const isSelected = selectedBaseId === hw.id;
                        return (
                          <button
                            key={hw.id}
                            onClick={() => setSelectedBaseId(hw.id)}
                            className={`flex flex-col text-left p-5 border transition-all relative ${
                              isSelected
                                ? "bg-white border-[#2d5a27] ring-1 ring-[#2d5a27]/20"
                                : "bg-white/50 border-[rgba(26,26,26,0.08)] hover:border-[rgba(26,26,26,0.6)] hover:bg-white"
                            }`}
                          >
                            {isSelected && (
                              <span className="absolute top-4 right-4 text-[#2d5a27] font-mono text-xs font-bold">[V]</span>
                            )}
                            <span className="text-2xl font-mono font-bold text-[#2d5a27]">${hw.basePrice}</span>
                            <span className="font-serif font-semibold text-sm text-[#1a1a1a] mt-3 leading-tight block">{hw.name}</span>
                            <span className="text-[10px] text-[rgba(26,26,26,0.6)] mt-2 font-mono flex items-center gap-1">
                              {hw.cpu.split("(")[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Specifications box */}
                    <div className="mt-6 p-5 bg-[#fffef2] border border-[rgba(26,26,26,0.08)]">
                      <div className="font-mono text-[9px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">
                        Especificaciones de Referencia
                      </div>
                      <p className="text-sm text-[#1a1a1a] mt-2 font-serif leading-relaxed italic">
                        {selectedBase.description}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t border-[rgba(26,26,26,0.08)]">
                        <div>
                          <div className="font-mono text-[9px] text-[rgba(26,26,26,0.6)] uppercase">Arquitectura</div>
                          <div className="text-xs font-semibold text-[#1a1a1a] mt-0.5">{selectedBase.cpu}</div>
                        </div>
                        <div>
                          <div className="font-mono text-[9px] text-[rgba(26,26,26,0.6)] uppercase">Memoria Base</div>
                          <div className="text-xs font-semibold text-[#1a1a1a] mt-0.5">{selectedBase.ram}</div>
                        </div>
                        <div>
                          <div className="font-mono text-[9px] text-[rgba(26,26,26,0.6)] uppercase">Almacenamiento</div>
                          <div className="text-xs font-semibold text-[#1a1a1a] mt-0.5">{selectedBase.storage}</div>
                        </div>
                        <div>
                          <div className="font-mono text-[9px] text-[rgba(26,26,26,0.6)] uppercase">Expansión</div>
                          <div className="text-xs font-semibold text-[#2d5a27] mt-0.5">{selectedBase.specs.expandability}</div>
                        </div>
                      </div>

                      {/* Pros & Cons */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5 pt-5 border-t border-[rgba(26,26,26,0.08)] text-xs">
                        <div>
                          <div className="font-mono text-[9px] tracking-wider text-[#2d5a27] uppercase font-semibold mb-2 flex items-center gap-1">
                            <span>[+] Pros</span>
                          </div>
                          <ul className="space-y-1 text-[rgba(26,26,26,0.6)] font-serif italic">
                            {selectedBase.pros.map((pro, idx) => (
                              <li key={idx} className="flex items-start gap-1">
                                <span className="text-[#2d5a27] font-mono font-bold">+</span>
                                <span>{pro}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-mono text-[9px] tracking-wider text-red-700 uppercase font-semibold mb-2 flex items-center gap-1">
                            <span>[-] Contras</span>
                          </div>
                          <ul className="space-y-1 text-[rgba(26,26,26,0.6)] font-serif italic">
                            {selectedBase.cons.map((con, idx) => (
                              <li key={idx} className="flex items-start gap-1">
                                <span className="text-red-700 font-mono font-bold">-</span>
                                <span>{con}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Crucial Upgrades */}
                  <div className="mt-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#1a1a1a]">
                      Paso 2: Crucial Upgrades
                    </h2>
                    <p className="text-xs text-[rgba(26,26,26,0.6)] mt-1">
                      Añade mejoras opcionales de memoria o almacenamiento compatibles para habilitar múltiples laboratorios.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                      {compatibleUpgrades.map(upgrade => {
                        const isSelected = selectedUpgradeIds.includes(upgrade.id);
                        return (
                          <div
                            key={upgrade.id}
                            onClick={() => handleUpgradeToggle(upgrade.id)}
                            className={`p-4 border cursor-pointer transition-all flex justify-between items-start gap-3 ${
                              isSelected
                                ? "bg-[#fffef2] border-[#2d5a27] ring-1 ring-[#2d5a27]/10"
                                : "bg-white/60 border-[rgba(26,26,26,0.08)] hover:border-[rgba(26,26,26,0.6)] hover:bg-white"
                            }`}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[8px] uppercase px-1.5 py-0.5 bg-neutral-900/5 border border-neutral-900/10 text-neutral-900/70">
                                  {upgrade.category}
                                </span>
                                <h3 className="font-serif font-bold text-xs text-[#1a1a1a]">{upgrade.name}</h3>
                              </div>
                              <p className="text-[11px] text-[rgba(26,26,26,0.6)] mt-1 font-serif italic leading-snug">{upgrade.description}</p>
                            </div>
                            
                            <div className="text-right flex flex-col items-end flex-shrink-0 gap-2">
                              <span className="font-mono text-sm font-bold text-[#2d5a27]">+${upgrade.price}</span>
                              <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                                isSelected ? "bg-[#2d5a27] text-white" : "bg-[rgba(26,26,26,0.08)] text-neutral-400"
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
                  className="bg-white p-6 md:p-8 flex flex-col gap-6"
                >
                  <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">
                    Presupuesto del Proyecto
                  </div>

                  <div className="my-2">
                    <div className="flex items-baseline gap-1 text-[#1a1a1a]">
                      <span className="font-serif text-3xl font-light">$</span>
                      <span className="text-5xl lg:text-6xl font-mono font-bold tracking-tight">{totalCost}</span>
                      <span className="font-mono text-xs text-[rgba(26,26,26,0.6)] ml-2">USD</span>
                    </div>
                    <div className="font-mono text-[10px] text-[rgba(26,26,26,0.6)] uppercase mt-1">
                      De un total de $100 USD recomendados
                    </div>
                  </div>

                  {/* Tiny progress bar */}
                  <div className="relative h-[2px] bg-[rgba(26,26,26,0.08)] w-full">
                    <div 
                      className="absolute h-[2px] left-0 top-0 transition-all duration-300" 
                      style={{ 
                        width: `${Math.min((totalCost / 100) * 100, 100)}%`,
                        backgroundColor: totalCost > 100 ? '#b91c1c' : '#2d5a27'
                      }} 
                    />
                  </div>

                  {/* Alarm boxes */}
                  {totalCost > 100 ? (
                    <div className="p-4 bg-red-50 border border-red-300 text-xs text-red-900 font-serif italic">
                      <strong>Presupuesto Superado:</strong> Tu total es de ${totalCost} USD. Considera remover algunos de los componentes opcionales para mantenerte bajo el umbral de los $100 USD.
                    </div>
                  ) : (
                    <div className="p-4 bg-green-50/50 border border-[#2d5a27]/30 text-xs text-[#2d5a27] font-serif italic">
                      <strong>Presupuesto Óptimo:</strong> ¡Excelente! Has configurado tu máquina con éxito bajo el límite saludable de los $100 USD.
                    </div>
                  )}

                  {/* Final specifications */}
                  <div className="mt-4 pt-4 border-t border-[rgba(26,26,26,0.08)]">
                    <div className="font-mono text-[9px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase mb-3">Specs Finales</div>
                    <div className="font-mono text-xs space-y-2">
                      <div className="flex justify-between border-b border-[rgba(26,26,26,0.08)] pb-1.5">
                        <span className="text-[rgba(26,26,26,0.6)]">CPU:</span>
                        <span className="text-[#1a1a1a] font-semibold">{serverSpecs.cores} Núcleos</span>
                      </div>
                      <div className="flex justify-between border-b border-[rgba(26,26,26,0.08)] pb-1.5">
                        <span className="text-[rgba(26,26,26,0.6)]">RAM:</span>
                        <span className="text-[#2d5a27] font-semibold">{serverSpecs.ramGb} GB DDR4</span>
                      </div>
                      <div className="flex justify-between border-b border-[rgba(26,26,26,0.08)] pb-1.5">
                        <span className="text-[rgba(26,26,26,0.6)]">Disco:</span>
                        <span className="text-[#2d5a27] font-semibold">{serverSpecs.storageGb} GB</span>
                      </div>
                      <div className="flex justify-between pb-1">
                        <span className="text-[rgba(26,26,26,0.6)]">Consumo:</span>
                        <span className="text-[#1a1a1a] font-semibold">{serverSpecs.power}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action CTA Button */}
                  <button 
                    onClick={() => setActiveTab("guia")}
                    className="w-full bg-[#1a1a1a] text-white font-semibold uppercase tracking-wider p-4 hover:bg-[#2d5a27] hover:text-white transition-all text-xs text-center block cursor-pointer mt-auto"
                  >
                    Comenzar Instalación
                  </button>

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
                        className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-6"
                      >
                        <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 border-b border-[rgba(26,26,26,0.08)] pb-4">
                          <div>
                            <span className="font-mono text-[10px] tracking-widest text-[#2d5a27] uppercase font-semibold border border-[#2d5a27]/20 px-2.5 py-1 bg-[#2d5a27]/5">
                              {step.phaseTitle}
                            </span>
                            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1a1a1a] mt-3 leading-tight">{step.title}</h2>
                          </div>

                          <button
                            onClick={() => toggleStepCompleted(step.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                              isCompleted
                                ? "bg-[#2d5a27] text-white border-[#2d5a27]"
                                : "bg-white text-[#1a1a1a] border-[#1a1a1a] hover:bg-neutral-50"
                            }`}
                          >
                            <span>{isCompleted ? "[X] Completado" : "[ ] Pendiente"}</span>
                          </button>
                        </div>

                        {/* Step Description */}
                        <div className="flex flex-col gap-4 font-serif text-sm text-[#1a1a1a] leading-relaxed">
                          <p className="italic text-base text-[#1a1a1a] font-light">
                            {step.description}
                          </p>

                          <ul className="mt-2 space-y-3 pl-4 border-l border-[#2d5a27]/20">
                            {step.details.map((detail, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[rgba(26,26,26,0.6)]">
                                <span className="text-[#2d5a27] font-mono font-bold">▸</span>
                                <span className="flex-1 whitespace-pre-line">{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Script / Code block */}
                        {step.codeBlock && (
                          <div className="bg-[#1a1a1a] border border-[rgba(26,26,26,0.08)] overflow-hidden mt-2 font-mono">
                            <div className="flex justify-between items-center bg-[#252525] px-4 py-2 border-b border-[#333] text-[10px]">
                              <span className="text-neutral-400 font-bold uppercase tracking-wider">{step.codeLanguage || "bash"}</span>
                              <button
                                onClick={() => copyToClipboard(step.codeBlock!, step.id)}
                                className="flex items-center gap-1 text-neutral-300 hover:text-white transition-all"
                              >
                                {copiedStepId === step.id ? (
                                  <span className="text-emerald-400">¡Copiado!</span>
                                ) : (
                                  <span>[Copiar]</span>
                                )}
                              </button>
                            </div>
                            <pre className="p-4 text-xs text-emerald-400 overflow-x-auto leading-relaxed max-h-[250px]">
                              <code>{step.codeBlock}</code>
                            </pre>
                          </div>
                        )}

                        {/* Pro-Tip Box */}
                        {step.proTip && (
                          <div className="p-5 bg-[#fffef2] border border-[rgba(26,26,26,0.08)] flex items-start gap-3 mt-2">
                            <div>
                              <p className="font-mono text-[10px] tracking-wider text-[#2d5a27] uppercase font-semibold">💡 Consejo de Experto</p>
                              <p className="text-xs text-[rgba(26,26,26,0.6)] mt-1 font-serif italic leading-relaxed">
                                {step.proTip}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Stepper Navigation Buttons */}
                        <div className="flex justify-between items-center pt-6 border-t border-[rgba(26,26,26,0.08)] mt-4">
                          {(() => {
                            const idx = INSTALL_STEPS.findIndex(s => s.id === step.id);
                            const prevStep = INSTALL_STEPS[idx - 1];
                            const nextStep = INSTALL_STEPS[idx + 1];

                            return (
                              <>
                                {prevStep ? (
                                  <button
                                    onClick={() => setCurrentStepId(prevStep.id)}
                                    className="px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#1a1a1a] border border-[#1a1a1a] hover:bg-neutral-50 transition-colors cursor-pointer"
                                  >
                                    Anterior
                                  </button>
                                ) : (
                                  <div />
                                )}

                                {nextStep ? (
                                  <button
                                    onClick={() => setCurrentStepId(nextStep.id)}
                                    className="px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white bg-[#1a1a1a] hover:bg-[#2d5a27] transition-colors cursor-pointer"
                                  >
                                    Siguiente Paso
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => setActiveTab("simulador")}
                                    className="px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white bg-[#2d5a27] hover:bg-emerald-800 transition-colors cursor-pointer"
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
                        className="bg-white p-6 md:p-8 flex flex-col gap-6"
                      >
                        <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">
                          Progreso de la Guía
                        </div>

                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-2xl font-bold font-mono text-[#2d5a27]">{guideProgressPercent}%</span>
                            <span className="text-xs font-mono text-[rgba(26,26,26,0.6)]">completado</span>
                          </div>
                          <div className="w-full h-[2px] bg-[rgba(26,26,26,0.08)] relative">
                            <div 
                              className="absolute h-[2px] bg-[#2d5a27] transition-all duration-300"
                              style={{ width: `${guideProgressPercent}%` }}
                            />
                          </div>
                        </div>

                        <div className="font-mono text-[9px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase pb-2 border-b border-[rgba(26,26,26,0.08)] mt-2">
                          Lista de Verificación
                        </div>

                        <div className="space-y-1.5 overflow-y-auto max-h-[350px] pr-2">
                          {INSTALL_STEPS.map((s, idx) => {
                            const isCurrent = currentStepId === s.id;
                            const isCompleted = completedSteps[s.id];
                            return (
                              <div
                                key={s.id}
                                onClick={() => setCurrentStepId(s.id)}
                                className={`flex items-start gap-2.5 p-2 border cursor-pointer transition-all ${
                                  isCurrent
                                    ? "bg-[#fffef2] border-[#2d5a27]"
                                    : "bg-transparent border-transparent hover:bg-neutral-50"
                                }`}
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleStepCompleted(s.id);
                                  }}
                                  className={`p-0.5 rounded border transition-all text-[8px] font-mono leading-none mt-0.5 flex-shrink-0 ${
                                    isCompleted 
                                      ? "bg-[#2d5a27] text-white border-[#2d5a27]" 
                                      : "bg-white border-[rgba(26,26,26,0.08)] text-transparent"
                                  }`}
                                >
                                  [x]
                                </button>
                                <div className="text-left">
                                  <div className={`text-xs leading-tight font-serif ${isCompleted ? "line-through text-[rgba(26,26,26,0.6)]" : "text-[#1a1a1a] font-semibold"}`}>
                                    {s.title.split(".")[1] || s.title}
                                  </div>
                                  <div className="text-[9px] font-mono text-[rgba(26,26,26,0.6)] uppercase mt-0.5">
                                    Fase 0{idx + 1}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Simulated CTA to Launch Lab */}
                        <button
                          onClick={() => setActiveTab("simulador")}
                          className="w-full bg-[#1a1a1a] text-white font-semibold uppercase tracking-wider p-4 hover:bg-[#2d5a27] hover:text-white transition-all text-xs text-center block cursor-pointer mt-auto"
                        >
                          Laboratorio Virtual
                        </button>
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
                  className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-6"
                >
                  <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">
                    Fase 03: Servidor Virtualizado
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1a1a1a]">
                      Proxmox VE ({selectedBase.name.split("(")[0]})
                    </h2>
                    <p className="text-xs text-[rgba(26,26,26,0.6)] mt-1">
                      Monitoriza la carga de tu CPU, memoria RAM y almacenamiento en tiempo real bajo la pila Docker simulada.
                    </p>

                    {/* Dials Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
                      {/* CPU Dial */}
                      <div className="bg-white border border-[rgba(26,26,26,0.08)] p-4 flex flex-col items-center">
                        <span className="text-[9px] font-mono font-bold text-[rgba(26,26,26,0.6)] uppercase tracking-wider">Carga de CPU</span>
                        <div className="relative w-24 h-24 flex items-center justify-center mt-3">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="48" cy="48" r="38" className="stroke-[rgba(26,26,26,0.08)]" strokeWidth="4" fill="transparent" />
                            <circle 
                              cx="48" 
                              cy="48" 
                              r="38" 
                              className="stroke-[#2d5a27] transition-all duration-500" 
                              strokeWidth="4" 
                              strokeDasharray={`${2 * Math.PI * 38}`}
                              strokeDashoffset={`${2 * Math.PI * 38 * (1 - simMetrics.cpuPct / 100)}`}
                              strokeLinecap="round"
                              fill="transparent" 
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center font-mono">
                            <span className="text-lg font-bold text-[#1a1a1a]">{simMetrics.cpuPct}%</span>
                            <span className="text-[8px] text-[rgba(26,26,26,0.6)]">{serverSpecs.cores} Cores</span>
                          </div>
                        </div>
                      </div>

                      {/* RAM Dial */}
                      <div className="bg-white border border-[rgba(26,26,26,0.08)] p-4 flex flex-col items-center">
                        <span className="text-[9px] font-mono font-bold text-[rgba(26,26,26,0.6)] uppercase tracking-wider">Memoria RAM</span>
                        <div className="relative w-24 h-24 flex items-center justify-center mt-3">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="48" cy="48" r="38" className="stroke-[rgba(26,26,26,0.08)]" strokeWidth="4" fill="transparent" />
                            <circle 
                              cx="48" 
                              cy="48" 
                              r="38" 
                              className={`transition-all duration-500 ${simMetrics.ramPct > 90 ? 'stroke-red-650' : 'stroke-[#2d5a27]'}`} 
                              strokeWidth="4" 
                              strokeDasharray={`${2 * Math.PI * 38}`}
                              strokeDashoffset={`${2 * Math.PI * 38 * (1 - simMetrics.ramPct / 100)}`}
                              strokeLinecap="round"
                              fill="transparent" 
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center font-mono">
                            <span className="text-lg font-bold text-[#1a1a1a]">{simMetrics.ramPct}%</span>
                            <span className="text-[8px] text-[rgba(26,26,26,0.6)]">{simMetrics.ramUsedGb}/{simMetrics.ramTotalGb}GB</span>
                          </div>
                        </div>
                      </div>

                      {/* Storage Dial */}
                      <div className="bg-white border border-[rgba(26,26,26,0.08)] p-4 flex flex-col items-center">
                        <span className="text-[9px] font-mono font-bold text-[rgba(26,26,26,0.6)] uppercase tracking-wider">Almacenamiento</span>
                        <div className="relative w-24 h-24 flex items-center justify-center mt-3">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="48" cy="48" r="38" className="stroke-[rgba(26,26,26,0.08)]" strokeWidth="4" fill="transparent" />
                            <circle 
                              cx="48" 
                              cy="48" 
                              r="38" 
                              className="stroke-[#2d5a27] transition-all duration-500" 
                              strokeWidth="4" 
                              strokeDasharray={`${2 * Math.PI * 38}`}
                              strokeDashoffset={`${2 * Math.PI * 38 * (1 - simMetrics.diskPct / 100)}`}
                              strokeLinecap="round"
                              fill="transparent" 
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center font-mono">
                            <span className="text-lg font-bold text-[#1a1a1a]">{simMetrics.diskPct}%</span>
                            <span className="text-[8px] text-[rgba(26,26,26,0.6)]">{simMetrics.diskUsedGb}/{simMetrics.diskTotalGb}GB</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Exceeded RAM error info */}
                    {simMetrics.ramPct > 90 && (
                      <div className="mt-4 p-4 bg-red-50 border border-red-300 text-xs text-red-900 font-serif italic">
                        <strong>Límite de RAM Excedido:</strong> Has superado el 90% de RAM virtual. Proxmox activará 'OOM Killer' en producción. Añade más RAM en la pestaña de Hardware para prevenir bloqueos de contenedores.
                      </div>
                    )}
                  </div>

                  {/* App Docker Catalog */}
                  <div className="mt-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#1a1a1a]">
                      Tienda de Aplicaciones (Contenedores Docker)
                    </h2>
                    <p className="text-xs text-[rgba(26,26,26,0.6)] mt-1">
                      Despliega contenedores virtuales en un clic para autohospedar tus servicios web favoritos.
                    </p>

                    <div className="space-y-4 mt-5">
                      {APP_TEMPLATES.map(app => {
                        const isDeployed = deployedApps[app.id]?.isActive;
                        return (
                          <div 
                            key={app.id} 
                            className={`p-5 border transition-all ${
                              isDeployed 
                                ? "bg-[#fffef2] border-[#2d5a27]" 
                                : "bg-white border-[rgba(26,26,26,0.08)] hover:bg-neutral-50"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-serif font-bold text-base text-[#1a1a1a]">{app.name}</h3>
                                  <span className="font-mono text-[8px] uppercase tracking-wider px-1.5 py-0.5 bg-[#2d5a27]/10 text-[#2d5a27] border border-[#2d5a27]/20 rounded">
                                    {app.category}
                                  </span>
                                  <span className="font-mono text-[10px] text-[rgba(26,26,26,0.6)]">Puerto: {app.defaultPort}</span>
                                </div>
                                <p className="text-xs font-semibold text-[#2d5a27] mt-1">{app.tagline}</p>
                                <p className="text-xs text-[rgba(26,26,26,0.6)] mt-2 font-serif leading-relaxed italic">{app.description}</p>
                                
                                <details className="mt-3 group">
                                  <summary className="text-[10px] text-[rgba(26,26,26,0.6)] hover:text-[#1a1a1a] cursor-pointer font-mono uppercase tracking-wider select-none">
                                    [Ver Docker Compose YML]
                                  </summary>
                                  <div className="mt-2 bg-[#1a1a1a] p-4 border border-[#333] font-mono text-[10px] text-emerald-400 overflow-x-auto relative">
                                    <button 
                                      onClick={() => copyToClipboard(app.dockerCompose, app.id)}
                                      className="absolute top-2 right-2 text-neutral-400 hover:text-white bg-[#333] px-2 py-0.5 text-[9px] font-mono"
                                    >
                                      {copiedStepId === app.id ? "¡Copiado!" : "Copiar"}
                                    </button>
                                    <pre>{app.dockerCompose}</pre>
                                  </div>
                                </details>
                              </div>

                              <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-start gap-4 flex-shrink-0">
                                <div className="font-mono text-[10px] text-[rgba(26,26,26,0.6)] space-y-0.5 text-left sm:text-right">
                                  <div>RAM: ~{app.ramUsageMb} MB</div>
                                  <div>CPU: ~{app.cpuUsagePct}%</div>
                                  <div>Disco: ~{app.diskUsageGb} GB</div>
                                </div>

                                <button
                                  onClick={() => toggleAppDeployment(app.id)}
                                  className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                    isDeployed
                                      ? "bg-red-50 text-red-700 border border-red-300 hover:bg-red-100"
                                      : "bg-[#1a1a1a] text-white hover:bg-[#2d5a27]"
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
                  className="bg-white p-6 md:p-8 flex flex-col gap-6"
                >
                  {/* ROI Analysis */}
                  <div>
                    <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase mb-3">
                      Análisis Financiero
                    </div>
                    <h3 className="font-serif text-lg font-bold text-[#1a1a1a]">
                      Retorno de Inversión (ROI)
                    </h3>
                    <p className="text-xs text-[rgba(26,26,26,0.6)] mt-1 font-serif leading-relaxed italic">
                      Al autohospedar en lugar de pagar almacenamiento u otras cuotas en la nube, ahorras capital real:
                    </p>

                    <div className="my-4 p-4 bg-[#fffef2] border border-[rgba(26,26,26,0.08)]">
                      <div className="font-mono text-[9px] text-[rgba(26,26,26,0.6)] uppercase">Ahorro Mensual</div>
                      <div className="font-mono text-3xl font-bold text-[#2d5a27] mt-1">+${simMetrics.monthlySavings} USD</div>
                    </div>

                    <div className="font-mono text-[10px] text-[rgba(26,26,26,0.6)] space-y-1.5 mt-2">
                      <div className="flex justify-between border-b border-[rgba(26,26,26,0.08)] pb-1">
                        <span>Costo inicial:</span>
                        <span>${totalCost} USD</span>
                      </div>
                      <div className="flex justify-between border-b border-[rgba(26,26,26,0.08)] pb-1">
                        <span>Luz estimada:</span>
                        <span>~${selectedBaseId === "raspberry-pi-4" ? "6" : "15"} USD/año</span>
                      </div>
                      <div className="flex justify-between text-[#2d5a27] font-bold">
                        <span>Amortización:</span>
                        <span>
                          {simMetrics.monthlySavings > 0 
                            ? `${Math.max(Math.ceil(totalCost / simMetrics.monthlySavings), 1)} meses` 
                            : "Activa apps"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Terminal simulation log log */}
                  <div className="flex-1 flex flex-col min-h-[250px] border-t border-[rgba(26,26,26,0.08)] pt-6">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">Registro de Consola</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2d5a27] animate-pulse" />
                    </div>

                    <div className="bg-[#1a1a1a] text-emerald-400 p-4 font-mono text-[10px] flex-1 overflow-y-auto space-y-1 max-h-[300px] border border-[#333]">
                      {simLog.map((log, idx) => (
                        <p key={idx} className="leading-relaxed whitespace-pre-wrap break-all">{log}</p>
                      ))}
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
                  className="md:col-span-2 p-6 md:p-8 overflow-y-auto max-h-[85vh] flex flex-col gap-4"
                >
                  <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase">
                    Fase 04: Consultoría Estratégica IA
                  </div>

                  {/* Main chat window container */}
                  <div className="flex flex-col h-[500px] bg-white border border-[rgba(26,26,26,0.08)]">
                    {/* Chat header */}
                    <div className="px-5 py-3 border-b border-[rgba(26,26,26,0.08)] flex justify-between items-center bg-[#fffef2]">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-sm text-[#1a1a1a]">Consultor de Home Lab Inteligente</span>
                        <span className="font-mono text-[8px] uppercase tracking-wider px-1.5 py-0.5 bg-[#2d5a27]/10 text-[#2d5a27] border border-[#2d5a27]/20 rounded">
                          Gemini 3.5 Flash
                        </span>
                      </div>
                      <span className="font-mono text-[9px] text-[rgba(26,26,26,0.6)]">Server Proxy</span>
                    </div>

                    {/* Chat messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-50/50">
                      {chatMessages.map(msg => {
                        const isUser = msg.role === "user";
                        return (
                          <div
                            key={msg.id}
                            className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                          >
                            <div className={`w-7 h-7 rounded font-mono text-[10px] font-bold flex items-center justify-center border ${
                              isUser 
                                ? "bg-[#2d5a27] border-[#2d5a27] text-white" 
                                : "bg-white border-[rgba(26,26,26,0.08)] text-[#1a1a1a]"
                            }`}>
                              {isUser ? "TÚ" : "IA"}
                            </div>

                            <div className={`p-4 border font-serif text-xs sm:text-sm leading-relaxed ${
                              isUser
                                ? "bg-[#fffef2] text-[#1a1a1a] border-[#2d5a27]/30"
                                : "bg-white text-[#1a1a1a] border-[rgba(26,26,26,0.08)]"
                            }`}>
                              <p className="whitespace-pre-wrap">{msg.content}</p>
                              <div className="mt-1.5 font-mono text-[8px] text-[rgba(26,26,26,0.6)] text-right">{msg.timestamp}</div>
                            </div>
                          </div>
                        );
                      })}

                      {isChatLoading && (
                        <div className="flex gap-3 max-w-[85%] mr-auto">
                          <div className="w-7 h-7 rounded bg-white border border-[rgba(26,26,26,0.08)] flex items-center justify-center font-mono text-[10px] animate-pulse">
                            IA
                          </div>
                          <div className="bg-white text-[rgba(26,26,26,0.6)] border border-[rgba(26,26,26,0.08)] p-4 text-xs font-serif italic flex items-center gap-2">
                            <span>Redactando solución técnica...</span>
                          </div>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    {/* Chat input form */}
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-[rgba(26,26,26,0.08)] bg-[#fffef2] flex items-center gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Pregúntame sobre BIOS, Docker compose, Proxmox, RAID, VPN..."
                        disabled={isChatLoading}
                        className="flex-1 bg-white border border-[rgba(26,26,26,0.08)] px-4 py-3 text-xs sm:text-sm focus:outline-none focus:border-[#2d5a27] placeholder-neutral-400"
                      />
                      <button
                        id="submit-chat-btn"
                        type="submit"
                        disabled={!chatInput.trim() || isChatLoading}
                        className="p-3 bg-[#1a1a1a] text-white hover:bg-[#2d5a27] disabled:opacity-40 transition-colors cursor-pointer"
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
                  className="bg-white p-6 md:p-8 flex flex-col gap-6"
                >
                  <div>
                    <div className="font-mono text-[10px] tracking-widest text-[rgba(26,26,26,0.6)] uppercase mb-3">
                      Preguntas de Arranque
                    </div>
                    <p className="text-xs text-[rgba(26,26,26,0.6)] font-serif italic leading-relaxed mb-4">
                      Presiona una de estas sugerencias preparadas para consultarle al experto del laboratorio:
                    </p>

                    <div className="space-y-2">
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
                          className="w-full text-left p-2.5 border border-[rgba(26,26,26,0.08)] hover:border-[#2d5a27] hover:bg-[#fffef2] text-xs font-serif text-[rgba(26,26,26,0.6)] hover:text-[#1a1a1a] transition-all cursor-pointer leading-snug flex items-start gap-1.5"
                        >
                          <span className="text-[#2d5a27] font-mono">▸</span>
                          <span>{question}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto border-t border-[rgba(26,26,26,0.08)] pt-4">
                    <div className="font-mono text-[9px] text-[rgba(26,26,26,0.6)] uppercase flex items-center gap-1.5 leading-none">
                      <span>[!]</span>
                      <span>Canal cifrado con Gemini API</span>
                    </div>
                  </div>
                </motion.div>
              </React.Fragment>
            )}
          </AnimatePresence>

        </div>
      </main>

      {/* Editorial Footer */}
      <footer className="py-6 px-6 md:px-12 lg:px-16 border-t border-[rgba(26,26,26,0.08)] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[rgba(26,26,26,0.6)] bg-[#fffef2]">
        <div className="font-serif italic text-center sm:text-left">Inspirado en la Guía de Erik Taveras de $100 PC.</div>
        <div className="font-mono text-[10px] uppercase tracking-wider">© 2026 Guía Interactiva Home Lab • Powered by Gemini API</div>
      </footer>
    </div>
  );
}
