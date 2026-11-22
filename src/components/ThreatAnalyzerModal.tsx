import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle, Sparkles, X, BrainCircuit, Eye, ArrowRight, ShieldCheck } from 'lucide-react';

interface ThreatAnalysisResult {
  riskLevel: 'Bajo' | 'Moderado' | 'Alto' | 'Crítico';
  summary: string;
  badIntentionFlags: string[];
  technicalVulnerabilities: string[];
  psychologicalManipulation: string[];
  actionPlan: string[];
  alphaNotice?: string;
}

interface ThreatAnalyzerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveToVault?: (threat: { subject: string; category: string; severity: string; details: string }) => void;
}

export const ThreatAnalyzerModal: React.FC<ThreatAnalyzerModalProps> = ({
  isOpen,
  onClose,
  onSaveToVault,
}) => {
  const [inputText, setInputText] = useState('');
  const [analysisType, setAnalysisType] = useState<'persona' | 'mensaje' | 'ciberseguridad' | 'propuesta'>('persona');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ThreatAnalysisResult | null>(null);

  if (!isOpen) return null;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/analyze-threat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          type: analysisType,
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveResult = () => {
    if (!result || !onSaveToVault) return;
    const severityMap: Record<string, string> = {
      Crítico: 'critica',
      Alto: 'alta',
      Moderado: 'moderada',
      Bajo: 'baja',
    };
    onSaveToVault({
      subject: `Análisis de ${analysisType}: ${inputText.slice(0, 35)}...`,
      category: analysisType === 'ciberseguridad' ? 'hackeo' : 'manipulacion',
      severity: severityMap[result.riskLevel] || 'moderada',
      details: `${result.summary}\nBanderas rojas: ${result.badIntentionFlags?.join(', ')}\nPlan: ${result.actionPlan?.join('; ')}`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-2xl text-slate-200 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-950/80 border border-rose-500/30 text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                Scanner de Intenciones & Riesgos Ocultos
                <span className="text-[10px] font-mono font-normal uppercase px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800/40">
                  Reglas 1 y 6 (Confidencial)
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Análisis preventivo de manipulación, ventajismo o posibles hackeos/rastreos.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleAnalyze} className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'persona', label: 'Persona / Entorno' },
              { id: 'mensaje', label: 'Mensaje / WhatsApp' },
              { id: 'propuesta', label: 'Negocio / Propuesta' },
              { id: 'ciberseguridad', label: 'Enlace / Hackeo / App' },
            ].map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setAnalysisType(t.id as any)}
                className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  analysisType === t.id
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div>
            <textarea
              rows={4}
              required
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Describe lo que te dijo esa persona, pega el texto sospechoso, o relata la situación. Recuerda: aunque te caiga muy bien o diga ser tu amigo del alma, yo evaluaré fríamente si busca sacar ventaja de ti..."
              className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-sans"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              Procesamiento confidencial y directo
            </span>

            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 disabled:opacity-50 text-white font-medium text-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>{loading ? 'Analizando Patrones...' : 'Ejecutar Diagnóstico'}</span>
            </button>
          </div>
        </form>

        {/* Results */}
        {result && (
          <div className="mt-5 space-y-3.5 animate-in fade-in duration-200">
            {/* Risk Badge & Summary */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs font-bold font-mono px-2.5 py-0.5 rounded-full uppercase ${
                      result.riskLevel === 'Crítico'
                        ? 'bg-red-950 text-red-300 border border-red-800'
                        : result.riskLevel === 'Alto'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : result.riskLevel === 'Moderado'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    Nivel de Riesgo: {result.riskLevel}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-medium">
                  {result.summary}
                </p>
              </div>
            </div>

            {/* Bad Intentions Flags */}
            {result.badIntentionFlags && result.badIntentionFlags.length > 0 && (
              <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/40">
                <h4 className="text-[11px] font-semibold text-rose-300 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Banderas Rojas de Intención Oculta / Ventajismo
                </h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-rose-200/90 pl-1">
                  {result.badIntentionFlags.map((flag, idx) => (
                    <li key={idx}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Psychological Manipulation */}
            {result.psychologicalManipulation && result.psychologicalManipulation.length > 0 && (
              <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-900/40">
                <h4 className="text-[11px] font-semibold text-purple-300 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  <Sparkles className="w-3.5 h-3.5" />
                  Tácticas Psicológicas / Manipulación Detectadas
                </h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-purple-200/90 pl-1">
                  {result.psychologicalManipulation.map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Technical Vulnerabilities */}
            {result.technicalVulnerabilities && result.technicalVulnerabilities.length > 0 && (
              <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-900/40">
                <h4 className="text-[11px] font-semibold text-cyan-300 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Riesgos de Rastreo o Vulnerabilidades Técnicas
                </h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-cyan-200/90 pl-1">
                  {result.technicalVulnerabilities.map((v, idx) => (
                    <li key={idx}>{v}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Plan */}
            {result.actionPlan && result.actionPlan.length > 0 && (
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/40">
                <h4 className="text-[11px] font-semibold text-emerald-300 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Plan de Acción Preventivo Recomendado
                </h4>
                <div className="space-y-1 text-xs text-emerald-200/90">
                  {result.actionPlan.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Alpha Notice */}
            {result.alphaNotice && (
              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/40 text-[11px] text-amber-300/90 font-mono">
                <strong>Alpha:</strong> {result.alphaNotice}
              </div>
            )}

            {/* Save to memory button */}
            {onSaveToVault && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveResult}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-cyan-300 border border-cyan-500/30 text-xs font-medium transition cursor-pointer"
                >
                  Registrar esta Alerta en Bóveda Privada
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
