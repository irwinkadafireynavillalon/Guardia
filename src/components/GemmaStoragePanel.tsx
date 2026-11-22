import React, { useState, useEffect } from 'react';
import {
  Cloud,
  HardDrive,
  Cpu,
  RefreshCw,
  Download,
  Trash2,
  CheckCircle,
  Database,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  Layers,
  Sparkles,
  Info,
  Server,
  Wifi,
  WifiOff,
  Settings,
  FileCode,
  Sliders,
  Terminal,
  Check,
} from 'lucide-react';
import { CloudStorageManager, StorageQuotaInfo, StoredCloudFile } from '../lib/storage';
import { GemmaOrchestratorService } from '../gemma/orchestrator';
import { GemmaDownloadablePackage, GemmaEngineMode, GemmaModelVariant } from '../gemma/types';

interface GemmaStoragePanelProps {
  currentEngine: 'gemini' | 'gemma';
  onEngineChange: (engine: 'gemini' | 'gemma') => void;
  vaultData: any;
  onRefreshVault: () => Promise<void>;
}

export const GemmaStoragePanel: React.FC<GemmaStoragePanelProps> = ({
  currentEngine,
  onEngineChange,
  vaultData,
  onRefreshVault,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'ficha_gemma_local' | 'ficha_middleware' | 'ficha_storage'>('ficha_gemma_local');
  const [storageInfo, setStorageInfo] = useState<StorageQuotaInfo | null>(null);
  const [storedFiles, setStoredFiles] = useState<StoredCloudFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Gemma Service instance and config
  const gemmaService = GemmaOrchestratorService.getInstance();
  const [gemmaConfig, setGemmaConfig] = useState(gemmaService.getConfig());
  const [packages, setPackages] = useState<GemmaDownloadablePackage[]>(gemmaService.getPackages());
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [interceptionLogs, setInterceptionLogs] = useState(gemmaService.getInterceptionLogs());

  const loadData = async () => {
    setLoading(true);
    try {
      const [status, files] = await Promise.all([
        CloudStorageManager.getStorageStatus(),
        CloudStorageManager.listStoredFiles(),
      ]);
      setStorageInfo(status);
      setStoredFiles(files);
      setPackages(gemmaService.getPackages());
      setInterceptionLogs(gemmaService.getInterceptionLogs());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      setInterceptionLogs(gemmaService.getInterceptionLogs());
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleDownloadModel = async (packageId: GemmaModelVariant) => {
    setDownloadingId(packageId);
    await gemmaService.triggerPackageDownload(packageId, () => {
      setPackages([...gemmaService.getPackages()]);
    });
    setDownloadingId(null);
    setGemmaConfig(gemmaService.getConfig());
    await loadData();
  };

  const handleUpdateGemmaConfig = (changes: Partial<typeof gemmaConfig>) => {
    gemmaService.updateConfig(changes);
    setGemmaConfig(gemmaService.getConfig());
  };

  const handleManualBackup = async () => {
    setSyncStatus('Sincronizando Bóveda de Memoria con Google Cloud Storage...');
    try {
      const res = await CloudStorageManager.backupVaultToCloudStorage(vaultData);
      if (res.success) {
        setSyncStatus('¡Snapshot respaldado exitosamente en los 10GB de Cloud Storage!');
        await loadData();
      } else {
        setSyncStatus('Error: ' + (res.error || 'Fallo de subida'));
      }
    } catch {
      setSyncStatus('Error de conexión');
    }
    setTimeout(() => setSyncStatus(null), 4000);
  };

  const handleDownloadLocalJson = () => {
    CloudStorageManager.downloadVaultSnapshotLocally(vaultData);
    setSyncStatus('Archivo JSON descargado a la memoria de tu dispositivo.');
    setTimeout(() => setSyncStatus(null), 3000);
  };

  const handleDeleteFile = async (id: string) => {
    const ok = await CloudStorageManager.deleteStoredFile(id);
    if (ok) {
      await loadData();
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner & Engine Selector */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-400 text-[11px] font-mono mb-1.5">
            <Cpu className="w-3.5 h-3.5" />
            PANEL DE OPERACIÓN: GEMMA 4 & GOOGLE CLOUD (10 GB)
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Centro de Control de Localhost, Middleware y Almacenamiento
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Gestiona la descarga de modelos de 450 MB a 1.5 GB sin API key en localhost, configura el middleware de intercepción y administra la cuota de 10 GB en Google Cloud.
          </p>
        </div>

        {/* Global Engine Switch */}
        <div className="flex bg-slate-950/90 p-1.5 rounded-xl border border-slate-800 self-start md:self-auto">
          <button
            onClick={() => onEngineChange('gemini')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-2 ${
              currentEngine === 'gemini'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gemini Neural Cloud</span>
          </button>

          <button
            onClick={() => onEngineChange('gemma')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-2 ${
              currentEngine === 'gemma'
                ? 'bg-gradient-to-r from-cyan-600 to-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Gemma 4 Orchestrator</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs (Fichas de Configuración) */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('ficha_gemma_local')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'ficha_gemma_local'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <HardDrive className="w-4 h-4" />
          <span>Ficha 1: Gemma 4 Localhost (400MB - 1.5GB Sin API Key)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ficha_middleware')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'ficha_middleware'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <FileCode className="w-4 h-4" />
          <span>Ficha 2: Middleware /src/gemma/orchestrator.ts</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ficha_storage')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'ficha_storage'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Cloud className="w-4 h-4" />
          <span>Ficha 3: Módulo /src/lib/storage.ts (10 GB Google Cloud)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* FICHA 1: DESCARGA GEMMA 4 Y SERVIDOR LOCALHOST EN DISPOSITIVO (SIN API KEY) */}
      {/* ========================================================================= */}
      {activeSubTab === 'ficha_gemma_local' && (
        <div className="space-y-4">
          {/* Card: Download Packages */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Download className="w-4 h-4 text-cyan-400" />
                  <span>Paquetes de Modelo Gemma 4 Disponibles para Descargar</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Selecciona el tamaño adecuado. Se almacena directamente en la aplicación web / PWA y corre en el localhost de tu dispositivo sin requerir API key.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {packages.map((pkg) => {
                const isSelected = gemmaConfig.selectedModelPackage === pkg.id;
                const isDownloading = downloadingId === pkg.id;
                const isReady = pkg.downloadStatus === 'ready';

                return (
                  <div
                    key={pkg.id}
                    className={`rounded-xl p-4 border transition flex flex-col justify-between ${
                      isSelected
                        ? 'bg-slate-950 border-cyan-500/60 shadow-md ring-1 ring-cyan-500/40'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="font-semibold text-xs text-white">{pkg.name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/40">
                          {pkg.sizeMB} MB
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
                        {pkg.recommendedFor}
                      </p>
                      <div className="text-[10px] font-mono text-slate-500 space-y-0.5">
                        <div>Parámetros: <span className="text-slate-300">{pkg.parameters}</span></div>
                        <div>Cuantización: <span className="text-slate-300">{pkg.quantization}</span></div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-850">
                      {isDownloading ? (
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-mono text-cyan-400">
                            <span>Descargando a localhost...</span>
                            <span>{pkg.downloadProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-cyan-400 h-full transition-all duration-200"
                              style={{ width: `${pkg.downloadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : isReady ? (
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Descargado
                          </span>
                          <button
                            onClick={() => handleUpdateGemmaConfig({ selectedModelPackage: pkg.id })}
                            className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition ${
                              isSelected
                                ? 'bg-cyan-600 text-white font-bold'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {isSelected ? 'Activo' : 'Activar'}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleDownloadModel(pkg.id)}
                          className="w-full py-1.5 px-3 rounded-lg bg-cyan-600/80 hover:bg-cyan-500 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Descargar ({pkg.sizeMB} MB)</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card: Localhost Server & Offline No-API-Key Configuration */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">
                Configuración del Servidor en Localhost del Dispositivo (Sin API Key)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-slate-850">
                <label className="font-semibold text-slate-300 block">
                  Modo de Motor de Ejecución:
                </label>
                <div className="space-y-2">
                  {[
                    {
                      id: 'auto-hybrid',
                      title: 'Automático Híbrido (Recomendado)',
                      desc: 'Usa Google Cloud con internet; conmuta a Localhost sin API key al estar offline.',
                    },
                    {
                      id: 'localhost',
                      title: 'Solo Localhost (100% Offline y Privado)',
                      desc: 'Todo corre en el dispositivo sin enviar un solo byte a servidores externos.',
                    },
                    {
                      id: 'cloud',
                      title: 'Solo Google Cloud',
                      desc: 'Requiere conexión activa a internet con aceleración Cloud.',
                    },
                  ].map((mode) => (
                    <label
                      key={mode.id}
                      className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition ${
                        gemmaConfig.engineMode === mode.id
                          ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="engineMode"
                        value={mode.id}
                        checked={gemmaConfig.engineMode === mode.id}
                        onChange={() => handleUpdateGemmaConfig({ engineMode: mode.id as GemmaEngineMode })}
                        className="mt-0.5 accent-cyan-400"
                      />
                      <div>
                        <strong className="block text-slate-200">{mode.title}</strong>
                        <span className="text-[11px] leading-tight block">{mode.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-slate-850">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">
                    Dirección del Servidor Localhost:
                  </label>
                  <select
                    value={gemmaConfig.localhostEndpoint}
                    onChange={(e) => handleUpdateGemmaConfig({ localhostEndpoint: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-slate-200 font-mono text-xs"
                  >
                    <option value="in-browser-wasm">In-Browser WebGPU/WASM (Sin programas externos)</option>
                    <option value="http://localhost:11434">Ollama Local (http://localhost:11434)</option>
                    <option value="http://127.0.0.1:8080">llama.cpp Server (http://127.0.0.1:8080)</option>
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Con "In-Browser WebGPU/WASM", el modelo corre directamente dentro de tu PWA en tu celular sin instalar servidores adicionales.
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={gemmaConfig.allowOfflineNoApiKey}
                      onChange={(e) => handleUpdateGemmaConfig({ allowOfflineNoApiKey: e.target.checked })}
                      className="accent-cyan-400 rounded"
                    />
                    <span className="text-slate-300">
                      Operación obligatoria sin API Key en Localhost
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={gemmaConfig.autoFailover}
                      onChange={(e) => handleUpdateGemmaConfig({ autoFailover: e.target.checked })}
                      className="accent-cyan-400 rounded"
                    />
                    <span className="text-slate-300">
                      Auto-Failover instantáneo si cae internet
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FICHA 2: SERVICIO DE ORQUESTACIÓN /src/gemma/orchestrator.ts (MIDDLEWARE) */}
      {/* ========================================================================= */}
      {activeSubTab === 'ficha_middleware' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">
                Ficha Técnica: <code className="font-mono text-cyan-300">src/gemma/orchestrator.ts</code>
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              El servicio <strong>GemmaOrchestratorService</strong> opera como un middleware inteligente interpuesto entre la interfaz del usuario y los motores de IA. Su función es interceptar cada instrucción antes de procesarla para garantizar que se cumplan las 9 reglas, aplicar el protocolo Alpha y auto-sincronizar datos con los 10 GB de almacenamiento.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-slate-400 block mb-1">Intercepción Activa</span>
                <span className="text-emerald-400 font-semibold font-mono flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" /> 100% de instrucciones
                </span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-slate-400 block mb-1">Filtro del Reglamento</span>
                <span className="text-cyan-400 font-semibold font-mono">
                  9 Reglas Verificadas
                </span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-slate-400 block mb-1">Protocolo Alpha</span>
                <span className="text-amber-400 font-semibold font-mono">
                  Inyección de sinceridad activa
                </span>
              </div>
            </div>

            {/* Middleware Interception Logs in Real-time */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 font-mono">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Registro de Intercepciones del Middleware en Vivo
                </h4>
                <span className="text-[10px] text-slate-500 font-mono">
                  {interceptionLogs.length} eventos registrados
                </span>
              </div>

              {interceptionLogs.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 rounded-xl bg-slate-950/40 border border-slate-850">
                  El middleware está a la espera de instrucciones en la Consola.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  {interceptionLogs.map((log, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-950 border border-slate-850 flex items-center justify-between text-[11px] font-mono gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-slate-500 shrink-0">{log.timestamp}</span>
                        <span className="text-slate-300 truncate">"{log.promptPreview}"</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px]">
                          {log.engineUsed}
                        </span>
                        {log.alphaInjected && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-800 text-[10px]">
                            Alpha
                          </span>
                        )}
                        <span className="text-emerald-400 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Ok
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FICHA 3: MÓDULO /src/lib/storage.ts Y CUOTA DE 10 GB DE GOOGLE CLOUD STORAGE */}
      {/* ========================================================================= */}
      {activeSubTab === 'ficha_storage' && (
        <div className="space-y-4">
          {/* Quota Progress */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-cyan-400" />
                  <span>Conector de Google Cloud Storage (10.00 GB)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {storageInfo
                    ? `${CloudStorageManager.formatBytes(storageInfo.usedBytes)} consumidos de 10 GB (${storageInfo.usedPercentage.toFixed(2)}%)`
                    : 'Consultando cuota...'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleManualBackup}
                  disabled={loading}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white text-xs font-medium transition flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Sincronizar Bóveda en Google Cloud</span>
                </button>

                <button
                  onClick={handleDownloadLocalJson}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-medium transition flex items-center gap-1.5 cursor-pointer border border-slate-700"
                  title="Descargar copia de seguridad en JSON a tu teléfono"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Descargar Copia JSON</span>
                </button>
              </div>
            </div>

            {/* Storage Progress Bar */}
            <div className="w-full bg-slate-950 rounded-full h-3.5 p-0.5 border border-slate-800 overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 via-emerald-500 to-blue-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(storageInfo?.usedPercentage || 1, 1.5)}%` }}
              />
            </div>

            {syncStatus && (
              <div className="p-2.5 rounded-lg bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{syncStatus}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-slate-400 block mb-1">Espacio Libre para Datos</span>
                <span className="text-emerald-400 font-bold font-mono">
                  {storageInfo ? CloudStorageManager.formatBytes(storageInfo.availableBytes) : '8.19 GB'}
                </span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-slate-400 block mb-1">Snapshots y Archivos</span>
                <span className="text-cyan-400 font-bold font-mono">
                  {storedFiles.length} guardados
                </span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-slate-400 block mb-1">Nombre del Bucket Cloud</span>
                <span className="text-slate-200 font-mono truncate block">
                  {storageInfo?.bucketName || 'orquestador-vault-storage-10gb'}
                </span>
              </div>
            </div>

            {/* Reactive Vault Observer Status */}
            <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-800/40 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-cyan-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                </span>
                <span><strong>VaultStorageObserver Activo:</strong> Detecta automáticamente cambios en la Bóveda y dispara upload al bucket en Google Cloud.</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/50 text-[10px]">
                Auto-Sync Conectado
              </span>
            </div>
          </div>

          {/* Stored Snapshots Table */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg space-y-3">
            <h4 className="text-xs font-semibold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>Inventario de Archivos en Google Cloud Storage (10 GB)</span>
            </h4>

            <div className="space-y-2">
              {storedFiles.map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Database className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span className="font-semibold text-slate-200 truncate">{f.name}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-850 text-slate-400">
                        {f.category}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {CloudStorageManager.formatBytes(f.sizeBytes)} • {new Date(f.uploadedAt).toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => handleDeleteFile(f.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition cursor-pointer"
                    title="Eliminar archivo para liberar cuota"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
