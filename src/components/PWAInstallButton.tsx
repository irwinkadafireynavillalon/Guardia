import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle, Info, X, ShieldAlert, Sparkles } from 'lucide-react';
import { usePWAInstall } from '../usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [installing, setInstalling] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        await install();
      } finally {
        setInstalling(false);
      }
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {isInstalled ? (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Modo Nativo:</span> APK Activa
          </div>
        ) : (
          <button
            onClick={handleInstallClick}
            disabled={installing}
            className="group relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white text-xs font-medium shadow-md shadow-cyan-950/40 border border-cyan-400/30 transition-all active:scale-95 cursor-pointer"
            title="Instalar como aplicación nativa APK / PWA"
          >
            <Download className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
            <span className="font-semibold tracking-wide">Instalar APK / App</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
          </button>
        )}

        <button
          onClick={() => setShowModal(true)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent hover:border-slate-700 transition"
          title="Instrucciones del paquete APK / PWA"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Guide Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl text-slate-200">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Instalación APK / PWA Nativa</h3>
                <p className="text-xs text-slate-400">Orquestador IA en tu dispositivo móvil</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-300">
              {/* Alpha Transparency Banner */}
              <div className="rounded-xl bg-amber-950/40 border border-amber-600/40 p-3 text-amber-200/90 space-y-1 font-mono text-[11px]">
                <div className="flex items-center gap-1.5 font-bold text-amber-300 uppercase tracking-wider">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Protocolo Alpha: Transparencia Técnica</span>
                </div>
                <p>
                  <strong>¿Es una aplicación web?</strong> Sí. Técnicamente esta plataforma es una <strong>PWA Full-Stack (Aplicación Web Progresiva)</strong>. Al presionar instalar en Android, el sistema operativo compila automáticamente un <strong>WebAPK nativo</strong> en tu teléfono, con icono en tu menú de aplicaciones, pantalla completa y almacenamiento offline.
                </p>
              </div>

              <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs">
                  <Sparkles className="w-4 h-4" />
                  <span>En Android (Generación WebAPK nativo):</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-1">
                  <li>
                    Presiona el botón <strong className="text-white">"Instalar APK / App"</strong> en la barra superior.
                  </li>
                  <li>
                    Si tu navegador no muestra el diálogo automático, pulsa los tres puntos del navegador (<strong className="text-white">⋮</strong>) arriba a la derecha.
                  </li>
                  <li>
                    Selecciona <strong className="text-white">"Instalar aplicación"</strong> o <strong className="text-white">"Agregar a la pantalla principal"</strong>.
                  </li>
                  <li>Android compilará el paquete APK nativo con icono de seguridad en tu cajón de apps.</li>
                </ol>
              </div>

              {isIOS && (
                <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                    <Smartphone className="w-4 h-4" />
                    <span>En iPhone / iPad (iOS Safari):</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-1">
                    <li>Toca el botón <strong>Compartir</strong> (icono de cuadrado con flecha hacia arriba).</li>
                    <li>Desplázate hacia abajo y selecciona <strong>"Agregar al inicio"</strong>.</li>
                    <li>Quedará guardada como app aislada sin barras de navegador.</li>
                  </ol>
                </div>
              )}

              <div className="rounded-xl bg-cyan-950/30 border border-cyan-800/30 p-3 text-cyan-300/90 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Privacidad Total (Regla 7):</strong> Una vez instalada, la app corre en un contenedor aislado e independiente, sin historial de navegación visible para terceros.
                </span>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              {isInstallable && (
                <button
                  onClick={async () => {
                    await install();
                    setShowModal(false);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-medium text-xs transition"
                >
                  Proceder a Instalar Ahora
                </button>
              )}
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
