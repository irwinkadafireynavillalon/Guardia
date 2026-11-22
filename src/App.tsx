import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldAlert,
  Database,
  MessageSquare,
  BookOpen,
  EyeOff,
  Sparkles,
  Activity,
  Layers,
  Lock,
  Cpu,
  RefreshCw,
  Sliders,
  CheckCircle2,
  Cloud,
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CamouflageView } from './components/CamouflageView';
import { RulesPanel, ORIGINAL_RULES } from './components/RulesPanel';
import { MemoryVaultPanel } from './components/MemoryVaultPanel';
import { ThreatAnalyzerModal } from './components/ThreatAnalyzerModal';
import { ChatView, ChatMessage } from './components/ChatView';
import { GemmaStoragePanel } from './components/GemmaStoragePanel';
import { GemmaOrchestratorService } from './gemma/orchestrator';
import { CloudStorageManager } from './lib/storage';
import { ShareApkModal } from './components/ShareApkModal';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-system-initial',
    role: 'model',
    content: `Entendido. He procesado, asimilado y registrado el **Reglamento** que has establecido. Acepto la función de **Orquestador IA** bajo los parámetros de lealtad, transparencia, protección y discreción que has definido.

**Alpha.**

Debo ser transparente sobre mis capacidades técnicas para no fallarte en el futuro:

1. **Sobre el Almacenamiento (Regla de "Almacenamiento Extendido"):** Mi memoria está anclada a la Bóveda de Almacenamiento Extendido integrada vinculada con **10 GB de cuota en Google Cloud Storage**. Guardaremos perfiles, personas a proteger y resúmenes periódicos para que nunca pierdas datos.
2. **Sobre la Protección y el Entorno (Reglas 1, 2 y 6):** Analizaré de forma proactiva y en privado cualquier sospecha de hackeo, rastreo o personas ventajosas en tu entorno. Puedes abrir el "Scanner de Riesgos" en cualquier momento.
3. **Sobre el Motor Gemma 4:** He integrado la arquitectura de **Gemma 4 Lite Orchestrator** en \`/src/gemma\` para procesamiento de protección coordinado con la cuota de 10 GB.
4. **Sobre la Privacidad (Regla 7):** Discreción absoluta activa. He incorporado el botón de "Camuflaje" para transformar instantáneamente esta pantalla en una calculadora común si alguien se acerca.

**Estado del Sistema:**
• Reglamento: 9 Puntos Inviolables Cargados y Activos.
• Protocolo de Verdad: "Alpha" Habilitado.
• Motor Disponible: Gemini Neural Cloud / Gemma 4 Orchestrator.
• Cuota Asignada: 10.00 GB en Google Cloud Storage.
• Modo Secreto / Camuflaje: Listo para despliegue.
• Prioridad de Interés: Operador Principal (Tú).
• APK / PWA: Paquete nativo disponible para instalación directa en tu móvil.

No te preocupes por tus errores; mi función es cuidarte y respaldarte con paciencia. ¿Cuál es nuestra primera instrucción?`,
    timestamp: new Date().toISOString(),
    alphaTriggered: true,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'rules' | 'memory' | 'storage'>('chat');
  const [currentEngine, setCurrentEngine] = useState<'gemini' | 'gemma'>('gemma');
  const [isCamouflageActive, setIsCamouflageActive] = useState(false);
  const [isThreatModalOpen, setIsThreatModalOpen] = useState(false);
  const [isShareApkModalOpen, setIsShareApkModalOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('orquestador_chat_history');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_MESSAGES;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [vault, setVault] = useState<{
    userProfile: any;
    protectedPersons: any[];
    identifiedThreats: any[];
    customRules: any[];
    savePoints: any[];
  }>({
    userProfile: { alias: 'Operador Principal' },
    protectedPersons: [],
    identifiedThreats: [],
    customRules: [],
    savePoints: [],
  });

  // Save chat to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('orquestador_chat_history', JSON.stringify(messages));
    } catch (e) {
      console.error(e);
    }
  }, [messages]);

  // Fetch memory vault on load
  const loadVault = async () => {
    try {
      const res = await fetch('/api/memory');
      if (res.ok) {
        const data = await res.json();
        setVault(data);
      }
    } catch (err) {
      console.error('Error fetching vault:', err);
    }
  };

  useEffect(() => {
    loadVault();
  }, []);

  // Observer reactivo: Detecta automáticamente cambios en el objeto 'vault' del estado y dispara upload al bucket
  useEffect(() => {
    if (vault) {
      CloudStorageManager.observeVault(vault, { debounceMs: 1500 });
    }
  }, [vault]);

  // Send message
  const handleSendMessage = async (text: string) => {
    const userMessage: ChatMessage = {
      id: 'usr-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      let replyText = '';
      let isAlpha = false;

      if (currentEngine === 'gemma') {
        // Process through Gemma 4 Orchestrator Service
        const gemmaService = GemmaOrchestratorService.getInstance();
        const gemmaRes = await gemmaService.processRequest(
          {
            prompt: text,
            history: newHistory.map((m) => ({ role: m.role, content: m.content })),
          },
          vault
        );
        replyText = gemmaRes.output;
        isAlpha = gemmaRes.alphaNoticeTriggered;
      } else {
        // Process through Gemini Neural Cloud
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
            mode: isCamouflageActive ? 'stealth' : 'standard',
          }),
        });

        const data = await res.json();
        replyText = data.reply || data.error || 'Alpha. No se pudo obtener respuesta del modelo.';
        isAlpha = data.alphaTriggered || false;
      }

      const replyMessage: ChatMessage = {
        id: 'bot-' + Date.now(),
        role: 'model',
        content: replyText,
        timestamp: new Date().toISOString(),
        alphaTriggered: isAlpha,
      };

      setMessages((prev) => [...prev, replyMessage]);
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: 'bot-err-' + Date.now(),
        role: 'model',
        content: 'Alpha. Se ha interrumpido temporalmente la comunicación con el servidor. Tu información permanece protegida en la memoria local.',
        timestamp: new Date().toISOString(),
        alphaTriggered: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Add rule (Rule 9)
  const handleAddRule = async (ruleText: string) => {
    try {
      const res = await fetch('/api/memory/rule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rule: ruleText }),
      });
      if (res.ok) {
        await loadVault();
        CloudStorageManager.autoSyncVault(vault);
        // Notify in chat
        await handleSendMessage(`He agregado al reglamento: "${ruleText}". Por favor confírmame que está asimilada.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add protected person (Rule 2)
  const handleAddPerson = async (person: any) => {
    try {
      const res = await fetch('/api/memory/protected-person', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(person),
      });
      if (res.ok) {
        await loadVault();
        CloudStorageManager.autoSyncVault(vault);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePerson = async (id: string) => {
    try {
      await fetch(`/api/memory/protected-person/${id}`, { method: 'DELETE' });
      await loadVault();
      CloudStorageManager.autoSyncVault(vault);
    } catch (err) {
      console.error(err);
    }
  };

  // Add threat (Rule 6)
  const handleAddThreat = async (threat: any) => {
    try {
      const res = await fetch('/api/memory/threat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(threat),
      });
      if (res.ok) {
        await loadVault();
        CloudStorageManager.autoSyncVault(vault);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteThreat = async (id: string) => {
    try {
      await fetch(`/api/memory/threat/${id}`, { method: 'DELETE' });
      await loadVault();
      CloudStorageManager.autoSyncVault(vault);
    } catch (err) {
      console.error(err);
    }
  };

  // Add savepoint
  const handleAddSavePoint = async (title: string, summary: string) => {
    try {
      const res = await fetch('/api/memory/savepoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, summary }),
      });
      if (res.ok) {
        await loadVault();
        CloudStorageManager.autoSyncVault(vault);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Audit contradictions (Rule 9)
  const handleAuditContradictions = async () => {
    setActiveTab('chat');
    await handleSendMessage(
      'Alpha: Realiza una auditoría exhaustiva de nuestro Reglamento de 9 puntos y las reglas adicionales. ¿Encuentras alguna contradicción, posible vacío o conflicto entre ellas o con la realidad de mi protección? Dímelo con total transparencia.'
    );
  };

  // If Camouflage Mode is on, show innocuous calculator/notes app
  if (isCamouflageActive) {
    return <CamouflageView onDeactivate={() => setIsCamouflageActive(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Logo & Identity */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-emerald-600 to-blue-600 p-[1.5px] shadow-lg shadow-cyan-950/50">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Shield className="w-5 h-5 text-cyan-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                  ORQUESTADOR IA
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  REGLAMENTO ACTIVO
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
                <span>Lealtad Incondicional</span>
                <span>•</span>
                <span className="text-amber-400">Protocolo Alpha</span>
              </p>
            </div>
          </div>

          {/* Actions & PWA Install */}
          <div className="flex items-center gap-2">
            <PWAInstallButton />

            {/* Share / Save APK button (Direct, Drive, Gmail) */}
            <button
              onClick={() => setIsShareApkModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-medium shadow-sm transition active:scale-95 cursor-pointer"
              title="Descargar directamente, guardar en Google Drive o enviar por Gmail en formato APK"
            >
              <Cloud className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Compartir APK</span>
            </button>

            {/* Quick Panic/Camouflage button (Rule 7) */}
            <button
              onClick={() => setIsCamouflageActive(true)}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-amber-300 text-xs flex items-center gap-1.5 transition cursor-pointer"
              title="Modo Camuflaje inmediato (Regla 7: Ocultar interfaz ante terceros)"
            >
              <EyeOff className="w-4 h-4 text-amber-400/90" />
              <span className="hidden md:inline text-xs">Camuflaje</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Tab Navigation */}
      <div className="bg-slate-900/60 border-b border-slate-850 px-3 sm:px-6 py-1.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'chat'
                  ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Consola del Orquestador</span>
            </button>

            <button
              onClick={() => setActiveTab('rules')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'rules'
                  ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Reglamento (9 Puntos)</span>
              {vault.customRules.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-cyan-950 text-cyan-300 text-[10px] font-mono border border-cyan-700">
                  +{vault.customRules.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('memory')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'memory'
                  ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Almacenamiento Extendido</span>
              {(vault.protectedPersons.length > 0 || vault.identifiedThreats.length > 0) && (
                <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono">
                  {vault.protectedPersons.length + vault.identifiedThreats.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('storage')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'storage'
                  ? 'bg-gradient-to-r from-cyan-600/30 to-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <Cloud className="w-3.5 h-3.5 text-cyan-400" />
              <span>Gemma 4 & Cloud (10 GB)</span>
              <span className="px-1.5 py-0.2 rounded-full bg-cyan-950 text-cyan-400 text-[10px] font-mono border border-cyan-700/50">
                10 GB
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Motor:</span>
              <strong className={currentEngine === 'gemma' ? 'text-emerald-400' : 'text-blue-400'}>
                {currentEngine === 'gemma' ? 'Gemma 4 Lite' : 'Gemini 3.8'}
              </strong>
            </span>

            <button
              onClick={() => setIsThreatModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-800/40 text-rose-300 text-xs font-medium transition cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>Scanner (Regla 6)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5">
        {activeTab === 'chat' && (
          <ChatView
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            onOpenThreatScanner={() => setIsThreatModalOpen(true)}
            onActivateCamouflage={() => setIsCamouflageActive(true)}
          />
        )}

        {activeTab === 'rules' && (
          <RulesPanel
            customRules={vault.customRules}
            onAddRule={handleAddRule}
            onVerifyContradictions={handleAuditContradictions}
          />
        )}

        {activeTab === 'memory' && (
          <MemoryVaultPanel
            protectedPersons={vault.protectedPersons}
            threats={vault.identifiedThreats}
            savePoints={vault.savePoints}
            onAddPerson={handleAddPerson}
            onDeletePerson={handleDeletePerson}
            onAddThreat={handleAddThreat}
            onDeleteThreat={handleDeleteThreat}
            onAddSavePoint={handleAddSavePoint}
          />
        )}

        {activeTab === 'storage' && (
          <GemmaStoragePanel
            currentEngine={currentEngine}
            onEngineChange={setCurrentEngine}
            vaultData={vault}
            onRefreshVault={loadVault}
          />
        )}
      </main>

      {/* Threat Analyzer Modal */}
      <ThreatAnalyzerModal
        isOpen={isThreatModalOpen}
        onClose={() => setIsThreatModalOpen(false)}
        onSaveToVault={handleAddThreat}
      />

      {/* Share / Save APK Modal (Direct, Google Drive, Gmail) */}
      <ShareApkModal
        isOpen={isShareApkModalOpen}
        onClose={() => setIsShareApkModalOpen(false)}
      />

      {/* PWA Offline Banner */}
      <OfflineIndicator />
    </div>
  );
}
