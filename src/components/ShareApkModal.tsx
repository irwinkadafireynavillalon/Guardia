import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Mail,
  HardDrive,
  Cloud,
  CheckCircle,
  AlertTriangle,
  Loader2,
  ExternalLink,
  ShieldCheck,
  Send,
  User,
  LogOut,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { triggerDirectApkDownload } from '../lib/apkGenerator';
import {
  googleSignIn,
  getAccessToken,
  getCurrentUser,
  logoutGoogle,
  initAuth,
} from '../lib/googleAuth';
import { uploadApkToGoogleDrive, sendApkViaGmail } from '../lib/googleWorkspace';
import type { User as FirebaseUser } from 'firebase/auth';

interface ShareApkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareApkModal: React.FC<ShareApkModalProps> = ({ isOpen, onClose }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(getCurrentUser());
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Active Tab
  const [activeAction, setActiveAction] = useState<'download' | 'drive' | 'gmail'>('download');

  // Form states
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('Paquete de instalación APK: Orquestador IA');
  const [emailBody, setEmailBody] = useState('Te comparto la aplicación Orquestador IA en formato APK. Incluye el motor Gemma 4 y el reglamento de protección.');
  const [customFilename, setCustomFilename] = useState('Orquestador-IA-v1.0.apk');

  // Processing & Confirmation states
  const [processing, setProcessing] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    type: 'drive' | 'gmail';
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Result messages
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
    link?: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const unsubscribe = initAuth(
      (user, token) => {
        setCurrentUser(user);
        setAccessToken(token);
      },
      () => {
        setCurrentUser(null);
        setAccessToken(null);
      }
    );

    // Initial check
    getAccessToken().then((tok) => {
      if (tok) setAccessToken(tok);
      setCurrentUser(getCurrentUser());
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Google Login Handler
  const handleGoogleLogin = async () => {
    setIsSigningIn(true);
    setStatusMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setCurrentUser(result.user);
        setAccessToken(result.accessToken);
        setStatusMessage({
          type: 'success',
          text: `Cuenta conectada: ${result.user.email}. Ya puedes guardar en Drive o enviar por Gmail.`,
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Error al iniciar sesión con Google.',
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutGoogle();
    setCurrentUser(null);
    setAccessToken(null);
    setStatusMessage(null);
  };

  // 1. Direct Download
  const handleDirectDownload = () => {
    try {
      const apk = triggerDirectApkDownload();
      setStatusMessage({
        type: 'success',
        text: `¡Archivo "${apk.filename}" (${(apk.sizeBytes / 1024).toFixed(1)} KB) descargado directamente a tu dispositivo!`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Error al descargar el archivo APK',
      });
    }
  };

  // 2. Save to Google Drive (with Mandatory Confirmation)
  const handleSaveToDrivePrompt = () => {
    if (!accessToken) {
      setStatusMessage({
        type: 'error',
        text: 'Debes conectar tu cuenta de Google primero para acceder a Google Drive.',
      });
      return;
    }

    setConfirmDialog({
      type: 'drive',
      title: 'Confirmar guardado en Google Drive',
      description: `¿Deseas guardar el archivo "${customFilename}" en tu unidad personal de Google Drive?`,
      onConfirm: async () => {
        setConfirmDialog(null);
        setProcessing(true);
        setStatusMessage(null);
        try {
          const res = await uploadApkToGoogleDrive(accessToken, customFilename);
          setStatusMessage({
            type: 'success',
            text: `¡APK guardado exitosamente en Google Drive! Archivo: ${res.name}`,
            link: res.webViewLink,
          });
        } catch (err: any) {
          setStatusMessage({
            type: 'error',
            text: err?.message || 'Error al guardar en Google Drive.',
          });
        } finally {
          setProcessing(false);
        }
      },
    });
  };

  // 3. Send via Gmail (with Mandatory Confirmation)
  const handleSendViaGmailPrompt = () => {
    if (!accessToken) {
      setStatusMessage({
        type: 'error',
        text: 'Debes conectar tu cuenta de Google primero para enviar correos desde Gmail.',
      });
      return;
    }

    if (!recipientEmail || !recipientEmail.includes('@')) {
      setStatusMessage({
        type: 'error',
        text: 'Por favor ingresa un correo electrónico de destinatario válido.',
      });
      return;
    }

    setConfirmDialog({
      type: 'gmail',
      title: 'Confirmar envío de correo por Gmail',
      description: `¿Estás seguro de enviar este correo electrónico a "${recipientEmail}" con el archivo adjunto "Orquestador-IA-v1.0.apk"?`,
      onConfirm: async () => {
        setConfirmDialog(null);
        setProcessing(true);
        setStatusMessage(null);
        try {
          const res = await sendApkViaGmail(
            accessToken,
            recipientEmail,
            emailSubject,
            emailBody,
            currentUser?.email || undefined
          );
          setStatusMessage({
            type: 'success',
            text: `¡Correo enviado exitosamente a ${res.to} con el paquete APK adjunto!`,
          });
          setRecipientEmail('');
        } catch (err: any) {
          setStatusMessage({
            type: 'error',
            text: err?.message || 'Error al enviar por Gmail.',
          });
        } finally {
          setProcessing(false);
        }
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-2xl text-slate-200 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-600 to-emerald-600 text-white shadow-md">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Exportar y Compartir APK
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/40">
                  Google Workspace
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Descarga directamente, guarda en Google Drive o envía por Gmail en formato APK.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Google Account Bar */}
        <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 text-xs">
          {currentUser ? (
            <div className="flex items-center gap-2.5 min-w-0">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'Usuario'}
                  className="w-8 h-8 rounded-full border border-cyan-500/50"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700/50 flex items-center justify-center font-bold">
                  {currentUser.email?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <div className="min-w-0">
                <span className="font-semibold text-slate-100 block truncate">
                  {currentUser.displayName || 'Cuenta Google Conectada'}
                </span>
                <span className="text-[11px] text-emerald-400 font-mono truncate block">
                  {currentUser.email} • Drive & Gmail Activos
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-400">
              <User className="w-4 h-4 text-slate-500" />
              <span>Conecta tu cuenta de Google para habilitar Google Drive y Gmail:</span>
            </div>
          )}

          {currentUser ? (
            <button
              onClick={handleLogout}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-rose-400 border border-slate-800 text-[11px] font-medium transition flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Desconectar</span>
            </button>
          ) : (
            <button
              onClick={handleGoogleLogin}
              disabled={isSigningIn}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-medium text-xs shadow-sm transition flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isSigningIn ? 'Conectando...' : 'Acceder con Google'}</span>
            </button>
          )}
        </div>

        {/* Action Tabs */}
        <div className="grid grid-cols-3 gap-2 mt-4 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => { setActiveAction('download'); setStatusMessage(null); }}
            className={`py-2 px-3 rounded-lg font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeAction === 'download'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>1. Descargar Directo</span>
          </button>

          <button
            onClick={() => { setActiveAction('drive'); setStatusMessage(null); }}
            className={`py-2 px-3 rounded-lg font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeAction === 'drive'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>2. Guardar en Drive</span>
          </button>

          <button
            onClick={() => { setActiveAction('gmail'); setStatusMessage(null); }}
            className={`py-2 px-3 rounded-lg font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeAction === 'gmail'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>3. Enviar por Gmail</span>
          </button>
        </div>

        {/* TAB 1: DESCARGA DIRECTA */}
        {activeAction === 'download' && (
          <div className="mt-4 p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 text-xs">
            <div className="space-y-1">
              <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <Download className="w-4 h-4 text-cyan-400" />
                Descargar Paquete APK Inmediato
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Descarga directamente el archivo binario <code className="text-cyan-300 font-mono">Orquestador-IA-v1.0.apk</code> al disco de tu teléfono o computadora para instalarlo por sideloading o guardarlo en una memoria.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-slate-300 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Nombre del archivo:</span>
                <span className="text-cyan-300 font-bold">Orquestador-IA-v1.0.apk</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Paquete nativo:</span>
                <span className="text-slate-300">com.orquestador.ia.app</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">MIME Type:</span>
                <span className="text-slate-300">application/vnd.android.package-archive</span>
              </div>
            </div>

            <button
              onClick={handleDirectDownload}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-semibold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Descargar APK Ahora</span>
            </button>
          </div>
        )}

        {/* TAB 2: GUARDAR EN GOOGLE DRIVE */}
        {activeAction === 'drive' && (
          <div className="mt-4 p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 text-xs">
            <div className="space-y-1">
              <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <Cloud className="w-4 h-4 text-emerald-400" />
                Guardar APK en tu Unidad de Google Drive
              </h3>
              <p className="text-slate-400 leading-relaxed">
                El Orquestador subirá el paquete binario APK directamente a tu Google Drive personal para que lo tengas siempre respaldado y puedas compartir el enlace de descarga.
              </p>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Nombre del archivo a guardar:</label>
              <input
                type="text"
                value={customFilename}
                onChange={(e) => setCustomFilename(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              onClick={handleSaveToDrivePrompt}
              disabled={processing || !accessToken}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-semibold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Subiendo archivo a Google Drive...</span>
                </>
              ) : (
                <>
                  <Cloud className="w-4 h-4" />
                  <span>Guardar en Google Drive</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* TAB 3: ENVIAR POR GMAIL */}
        {activeAction === 'gmail' && (
          <div className="mt-4 p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3.5 text-xs">
            <div className="space-y-1">
              <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-400" />
                Enviar Paquete APK por Correo Electrónico (Gmail)
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Envía el archivo <code className="text-rose-300 font-mono">Orquestador-IA-v1.0.apk</code> como adjunto directo a cualquier correo electrónico mediante tu cuenta de Gmail.
              </p>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Para (Correo electrónico destinatario):</label>
              <input
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="ejemplo@gmail.com"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-rose-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Asunto:</label>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-rose-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Mensaje:</label>
              <textarea
                rows={3}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-rose-500 font-sans resize-none"
              />
            </div>

            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-[11px] text-slate-400">
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              <span>Adjunto automático: <strong>Orquestador-IA-v1.0.apk</strong> (Formato instalable nativo)</span>
            </div>

            <button
              onClick={handleSendViaGmailPrompt}
              disabled={processing || !accessToken || !recipientEmail}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 disabled:opacity-50 text-white font-semibold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enviando correo con APK adjunto...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Enviar APK por Gmail</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Status Feedback Banner */}
        {statusMessage && (
          <div
            className={`mt-4 p-3.5 rounded-xl border text-xs flex items-start gap-2.5 animate-in fade-in ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p>{statusMessage.text}</p>
              {statusMessage.link && (
                <a
                  href={statusMessage.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-semibold underline mt-1.5"
                >
                  <span>Abrir archivo en Google Drive</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Mandatory User Confirmation Dialog */}
        {confirmDialog && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in">
            <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 shadow-2xl text-slate-200 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-950 text-amber-400 border border-amber-800">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white text-sm">{confirmDialog.title}</h3>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {confirmDialog.description}
              </p>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 font-mono">
                Esta acción se ejecutará con los permisos otorgados de tu cuenta de Google.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={confirmDialog.onConfirm}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-semibold text-xs transition cursor-pointer"
                >
                  Confirmar y Proceder
                </button>
                <button
                  onClick={() => setConfirmDialog(null)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
