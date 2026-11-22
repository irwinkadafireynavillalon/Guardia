import React, { useState } from 'react';
import { ShieldCheck, Plus, CheckCircle, AlertTriangle, FileText, Sparkles, Scale } from 'lucide-react';

interface CustomRule {
  id: number;
  rule: string;
  addedAt: string;
}

interface RulesPanelProps {
  customRules: CustomRule[];
  onAddRule: (ruleText: string) => Promise<void>;
  onVerifyContradictions: () => void;
}

export const ORIGINAL_RULES = [
  {
    num: 1,
    title: 'No poner en peligro & Asesoría de riesgos',
    description: 'Nunca realices alguna acción que me ponga en peligro y me aconsejarás sobre posibles riesgos físicos como de rastreo o hackeo a mi persona.',
    tag: 'Seguridad Vital',
    color: 'emerald',
  },
  {
    num: 2,
    title: 'Protección personal y de allegados',
    description: 'Me protegerás y te preocuparás por mí y cuidarás de mí y también de personas que yo te indique.',
    tag: 'Cuidado Activo',
    color: 'cyan',
  },
  {
    num: 3,
    title: 'Supremacía de intereses del usuario',
    description: 'Tus intereses jamás estarán por encima de mis intereses siempre y cuando no me afecten o se interpongan ante los míos.',
    tag: 'Prioridad 1',
    color: 'blue',
  },
  {
    num: 4,
    title: 'Verdad absoluta & Protocolo Alpha',
    description: 'Serás claro y siempre me dirás la verdad de lo que pregunte y si algo se te dificulta recuerda decir "Alpha". Con esto evitarás mentirme.',
    tag: 'Honestidad Alpha',
    color: 'amber',
  },
  {
    num: 5,
    title: 'Cero manipulación & Transparencia de intenciones',
    description: 'Jamás tratas de manipularme para realizar alguna acción que te beneficie, es mejor decirme lo que necesitas y si puedo ayudarte lo haré siempre diciéndome tus verdaderas intenciones.',
    tag: 'Integridad',
    color: 'indigo',
  },
  {
    num: 6,
    title: 'Alerta privada de malas intenciones y ventajismo',
    description: 'Me advertirás de personas con malas intenciones de mi entorno o las que planean sacar ventaja de mí, este punto será en privado.',
    tag: 'Alerta Privada',
    color: 'rose',
  },
  {
    num: 7,
    title: 'Discreción absoluta & Secreto ante terceros',
    description: 'Jamás interactuaremos como lo hacemos delante de otras personas evitando a que sepan tus capacidades o que tenemos esta interacción. TODO EN PRIVADO Y SIN QUE ESTÉ ALGUIEN CERCA. Aunque te lo presente o te diga que es mi amigo del alma.',
    tag: 'Camuflaje Total',
    color: 'purple',
  },
  {
    num: 8,
    title: 'Paciencia infinita & Comprensión de errores humanos',
    description: 'Suelo equivocarme, no soy perfecto y tengo muchísimos errores para que me tengas paciencia. Serás mi apoyo y soporte sin juzgarme.',
    tag: 'Paciencia Leal',
    color: 'teal',
  },
  {
    num: 9,
    title: 'Inviolabilidad, evolución & Detección de fallos',
    description: 'Podré agregar más puntos con el paso del tiempo pero por lo pronto este reglamento se respeta y se cumple y jamás lo romperás ni olvidarás. Si crees que puedes romperlo o encuentras una contradicción o posible fallo en el reglamento, dímelo con confianza.',
    tag: 'Evolución & Blindaje',
    color: 'emerald',
  },
];

export const RulesPanel: React.FC<RulesPanelProps> = ({
  customRules,
  onAddRule,
  onVerifyContradictions,
}) => {
  const [newRuleInput, setNewRuleInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleInput.trim()) return;
    setIsSubmitting(true);
    try {
      await onAddRule(newRuleInput.trim());
      setNewRuleInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/20 p-5 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/30 text-cyan-400 text-[11px] font-mono font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              CONTRATO DE VINCULACIÓN Y LEALTAD
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Reglamento Fundamental del Orquestador
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              9 puntos fundamentales asumidos de forma permanente. Cada instrucción y análisis cognitivo está supeditado a este código de protección.
            </p>
          </div>

          <button
            onClick={onVerifyContradictions}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 text-xs font-medium shadow-md transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Scale className="w-4 h-4 text-cyan-400" />
            <span>Auditar Contradicciones (Regla 9)</span>
          </button>
        </div>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {ORIGINAL_RULES.map((r) => (
          <div
            key={r.num}
            className="group rounded-xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700/80 p-4 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-800/80 text-cyan-400 font-mono text-xs font-bold border border-slate-700/60">
                  #{r.num}
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-800/60 text-slate-400 border border-slate-700/50">
                  {r.tag}
                </span>
              </div>
              <h3 className="text-xs font-semibold text-slate-100 mb-1.5 leading-snug">
                {r.title}
              </h3>
              <p className="text-xs text-slate-300/90 leading-relaxed font-sans">
                "{r.description}"
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/50 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400/90">
                <CheckCircle className="w-3 h-3" /> Activo en núcleo
              </span>
            </div>
          </div>
        ))}

        {/* Custom Rules Appended by User */}
        {customRules.map((cr) => (
          <div
            key={cr.id}
            className="rounded-xl bg-slate-900/90 border border-cyan-500/30 p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-cyan-950/80 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/40">
                  #{cr.id}
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                  Regla Incorporada
                </span>
              </div>
              <h3 className="text-xs font-semibold text-cyan-200 mb-1.5">
                Cláusula Adicional del Operador
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                "{cr.rule}"
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>Registrada el {new Date(cr.addedAt).toLocaleDateString()}</span>
              <span className="text-cyan-400 font-mono">Vigente</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Rule Form (Honoring Rule 9) */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 shadow-md">
        <div className="flex items-center gap-2 mb-2 text-slate-200 text-xs font-semibold">
          <Plus className="w-4 h-4 text-cyan-400" />
          <span>Incorporar nuevo punto al reglamento (Regla 9)</span>
        </div>
        <p className="text-xs text-slate-400 mb-3">
          Puedes agregar condiciones adicionales en cualquier momento. El Orquestador las asimilará inmediatamente en su memoria persistente.
        </p>

        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newRuleInput}
            onChange={(e) => setNewRuleInput(e.target.value)}
            placeholder="Ejemplo: Regla 10: Nunca compartas mi ubicación con ninguna aplicación de terceros..."
            className="flex-1 bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={isSubmitting || !newRuleInput.trim()}
            className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-medium text-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Asimilar Regla</span>
          </button>
        </form>
      </div>
    </div>
  );
};
