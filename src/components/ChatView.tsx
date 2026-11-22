import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, Shield, AlertTriangle, Sparkles, RefreshCw, Copy, Check, Terminal, EyeOff } from 'lucide-react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  alphaTriggered?: boolean;
}

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isLoading: boolean;
  onOpenThreatScanner: () => void;
  onActivateCamouflage: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  isLoading,
  onOpenThreatScanner,
  onActivateCamouflage,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSynthesisActive, setSpeechSynthesisActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Voice recognition (Web Speech API)
  const handleToggleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Tu navegador o dispositivo no soporta reconocimiento de voz nativo.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-ES';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  // Text-to-speech
  const handleSpeak = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speechSynthesisActive) {
      window.speechSynthesis.cancel();
      setSpeechSynthesisActive(false);
      return;
    }

    const cleanText = text.replace(/[*#_`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;
    utterance.pitch = 0.95;

    utterance.onend = () => setSpeechSynthesisActive(false);
    utterance.onerror = () => setSpeechSynthesisActive(false);

    setSpeechSynthesisActive(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const toSend = inputText;
    setInputText('');
    await onSendMessage(toSend);
  };

  const QUICK_PROMPTS = [
    'Alpha: ¿Existe alguna duda o contradicción en el reglamento?',
    '¿Qué recomendaciones tienes para evitar hackeos o rastreo en mi teléfono?',
    'Analicemos a una persona de mi entorno que sospecho busca sacar ventaja',
    'Alpha: Dime la verdad cruda sobre mi plan sin filtros',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-130px)] max-h-[850px] bg-slate-900/90 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
      {/* Feed Toolbar */}
      <div className="px-4 py-2.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="font-mono text-cyan-400 text-[11px] font-semibold">
            ENLACE DIRECTO • CANAL PRIVADO (REGLA 7)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenThreatScanner}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-800/40 text-rose-300 text-[11px] font-medium transition cursor-pointer"
            title="Analizar sospecha de persona o mensaje"
          >
            <Shield className="w-3 h-3 text-rose-400" />
            <span className="hidden sm:inline">Scanner de Riesgos</span>
          </button>

          <button
            onClick={onActivateCamouflage}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 text-[11px] border border-slate-700 transition cursor-pointer"
            title="Activar Modo Camuflaje si alguien se acerca (Regla 7)"
          >
            <EyeOff className="w-3 h-3 text-slate-400" />
            <span>Camuflaje</span>
          </button>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          const hasAlpha = m.content.toLowerCase().includes('alpha');

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] text-slate-500 font-mono">
                <span>{isUser ? 'Operador' : 'Orquestador IA'}</span>
                <span>•</span>
                <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {!isUser && hasAlpha && (
                  <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-800 text-[9px] font-bold">
                    PROTOCOLO ALPHA
                  </span>
                )}
              </div>

              <div
                className={`relative group max-w-[88%] sm:max-w-[78%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-[13px] leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-br from-cyan-600 to-blue-700 text-white rounded-br-sm shadow-md'
                    : 'bg-slate-950/90 text-slate-200 border border-slate-850 rounded-bl-sm shadow-md'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans selection:bg-cyan-400 selection:text-black">
                  {m.content}
                </div>

                {/* Floating Actions on Hover/Tap */}
                <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] opacity-75 group-hover:opacity-100 transition">
                  <div className="flex items-center gap-2">
                    {!isUser && (
                      <button
                        onClick={() => handleSpeak(m.content)}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition"
                        title="Escuchar respuesta"
                      >
                        {speechSynthesisActive ? (
                          <VolumeX className="w-3.5 h-3.5 text-cyan-400" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => handleCopy(m.id, m.content)}
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
                      title="Copiar texto"
                    >
                      {copiedId === m.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {!isUser && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      Reglamento Vinculado
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex flex-col items-start max-w-[80%]">
            <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] text-slate-500 font-mono">
              <span>Orquestador IA</span>
              <span>•</span>
              <span className="text-cyan-400">Procesando cognitivamente...</span>
            </div>
            <div className="rounded-2xl p-4 bg-slate-950/90 border border-slate-850 text-slate-300 flex items-center gap-3">
              <span className="flex space-x-1">
                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Evaluando bajo el reglamento de protección...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts (Visible when few messages) */}
      {messages.length <= 4 && (
        <div className="px-4 py-2 border-t border-slate-850/80 bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto text-[11px] no-scrollbar">
          <span className="text-slate-500 shrink-0 font-mono text-[10px]">Sugerencias:</span>
          {QUICK_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => onSendMessage(p)}
              disabled={isLoading}
              className="shrink-0 px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-cyan-300 border border-slate-700/60 transition cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <div className="p-3 bg-slate-950 border-t border-slate-850">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <textarea
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Instrucción u observación para el Orquestador... (Usa 'Alpha' si requieres sinceridad absoluta)"
              className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none max-h-24"
            />
          </div>

          {/* Voice Input Button */}
          <button
            type="button"
            onClick={handleToggleVoiceInput}
            className={`p-2.5 rounded-xl border transition cursor-pointer ${
              isListening
                ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                : 'bg-slate-900 text-slate-400 hover:text-cyan-400 border-slate-800 hover:border-slate-700'
            }`}
            title={isListening ? 'Detener micrófono' : 'Hablar con el Orquestador'}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 disabled:opacity-40 text-white shadow-md transition active:scale-95 cursor-pointer"
            title="Enviar instrucción"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
