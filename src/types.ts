export interface HardwareOption {
  id: string;
  name: string;
  cpu: string;
  ram: string;
  storage: string;
  basePrice: number;
  description: string;
  pros: string[];
  cons: string[];
  specs: {
    cores: number;
    powerUsage: string;
    expandability: string;
  };
}

export interface PartItem {
  id: string;
  name: string;
  category: "ram" | "storage" | "connectivity" | "peripheral";
  price: number;
  description: string;
  compatibleWith: string[]; // ids of HardwareOption or "all"
}

export interface InstallStep {
  id: string;
  phase: "preparacion" | "instalacion" | "redes" | "servicios";
  phaseTitle: string;
  title: string;
  description: string;
  details: string[];
  codeBlock?: string;
  codeLanguage?: string;
  proTip?: string;
}

export interface AppTemplate {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: "media" | "network" | "automation" | "storage" | "utility";
  ramUsageMb: number;
  cpuUsagePct: number;
  diskUsageGb: number;
  dockerCompose: string;
  defaultPort: string;
  features: string[];
  dockerComposeInstructions?: string;
}

export interface DeployedApp {
  templateId: string;
  isActive: boolean;
  port: string;
  customName?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
