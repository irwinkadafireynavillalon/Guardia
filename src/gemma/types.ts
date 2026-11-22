export type GemmaModelVariant = 'gemma-4-micro-450mb' | 'gemma-4-nano-1.1gb' | 'gemma-4-lite-1.5gb';

export type GemmaEngineMode = 'localhost' | 'cloud' | 'auto-hybrid';

export interface GemmaDownloadablePackage {
  id: GemmaModelVariant;
  name: string;
  sizeMB: number;
  parameters: string;
  quantization: string;
  recommendedFor: string;
  downloadStatus: 'not_downloaded' | 'downloading' | 'ready';
  downloadProgress: number; // 0 - 100
}

export interface GemmaLocalhostConfig {
  engineMode: GemmaEngineMode;
  localhostEndpoint: string; // e.g. "http://localhost:11434" or "in-browser-wasm"
  cloudEndpoint: string; // Google Cloud Vertex / Cloud Run
  selectedModelPackage: GemmaModelVariant;
  allowOfflineNoApiKey: boolean;
  autoFailover: boolean;
  interceptRulesEnabled: boolean;
  alphaProtocolStrict: boolean;
}

export interface GemmaModelArchitecture {
  id: string;
  name: string;
  version: string;
  parameters: string;
  quantization: 'q4_k_m' | 'q8_0' | 'fp16' | 'q2_k';
  contextWindowTokens: number;
  memoryRequirementMB: number;
  engine: 'wasm-webgpu' | 'server-accelerator' | 'hybrid' | 'localhost';
  storageFootprintMB: number;
  isReady: boolean;
}

export interface GemmaOrchestratorRequest {
  prompt: string;
  history?: Array<{ role: 'user' | 'model'; content: string }>;
  temperature?: number;
  maxTokens?: number;
  enforceRegulation?: boolean;
  alphaProtocolEnabled?: boolean;
  activeTools?: string[];
}

export interface GemmaOrchestratorResponse {
  output: string;
  modelUsed: string;
  alphaNoticeTriggered: boolean;
  tokensProcessed: number;
  latencyMs: number;
  threatAssessmentScore?: number;
  regulationComplianceCheck: boolean;
  storageSyncDone?: boolean;
  engineSource: 'localhost-offline' | 'google-cloud-online';
}

export interface GemmaToolDefinition {
  name: string;
  description: string;
  execute: (params: any) => Promise<any>;
}
