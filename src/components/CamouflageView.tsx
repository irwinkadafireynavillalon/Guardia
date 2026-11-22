import React, { useState } from 'react';
import { Shield, EyeOff, Calculator, FileText } from 'lucide-react';

interface CamouflageViewProps {
  onDeactivate: () => void;
}

export const CamouflageView: React.FC<CamouflageViewProps> = ({ onDeactivate }) => {
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [notes, setNotes] = useState(
    'Lista de compras / pendientes:\n- Revisar facturas de luz\n- Comprar café y víveres\n- Enviar correo de seguimiento\n- Llamar al técnico'
  );
  const [activeSubTab, setActiveSubTab] = useState<'calc' | 'notes'>('calc');

  const handleCalcClick = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
    } else if (val === '=') {
      try {
        // Safe evaluation of basic math
        const sanitized = calcDisplay.replace(/[^0-9+\-*/.]/g, '');
        // eslint-disable-next-line no-eval
        const res = Function(`'use strict'; return (${sanitized})`)();
        setCalcDisplay(String(res));
      } catch {
        setCalcDisplay('Error');
      }
    } else {
      if (calcDisplay === '0' || calcDisplay === 'Error') {
        setCalcDisplay(val);
      } else {
        setCalcDisplay(calcDisplay + val);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col font-sans select-none">
      {/* Discreet Header */}
      <header className="h-14 border-b border-slate-800 px-4 flex items-center justify-between bg-slate-900/90">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-slate-750 flex items-center justify-center text-slate-400">
            {activeSubTab === 'calc' ? <Calculator className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
          </div>
          <span className="text-sm font-medium text-slate-300">
            {activeSubTab === 'calc' ? 'Calculadora Estándar' : 'Bloc de Notas Rápido'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab(activeSubTab === 'calc' ? 'notes' : 'calc')}
            className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            {activeSubTab === 'calc' ? 'Ver Notas' : 'Ver Calculadora'}
          </button>

          {/* Discreet restoration trigger disguised as tiny lock icon */}
          <button
            onClick={onDeactivate}
            className="group flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-cyan-950/60 border border-slate-700 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400 text-xs transition"
            title="Desactivar modo discreto y volver al Orquestador"
          >
            <Shield className="w-3.5 h-3.5 group-hover:text-cyan-400 transition" />
            <span className="hidden sm:inline">Restaurar</span>
          </button>
        </div>
      </header>

      {/* Camouflage Content */}
      <main className="flex-1 max-w-md w-full mx-auto p-4 flex flex-col justify-center">
        {activeSubTab === 'calc' ? (
          <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-5 shadow-lg">
            <div className="bg-slate-900 rounded-xl p-4 mb-4 text-right">
              <span className="text-3xl font-mono text-white tracking-wider overflow-x-auto block">
                {calcDisplay}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2.5 text-lg font-medium">
              {['C', '(', ')', '/'].map((item) => (
                <button
                  key={item}
                  onClick={() => handleCalcClick(item)}
                  className="py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 active:scale-95 transition"
                >
                  {item}
                </button>
              ))}
              {['7', '8', '9', '*'].map((item) => (
                <button
                  key={item}
                  onClick={() => handleCalcClick(item)}
                  className={`py-3.5 rounded-xl active:scale-95 transition ${
                    item === '*' ? 'bg-slate-800 text-cyan-400' : 'bg-slate-850 hover:bg-slate-800 text-slate-100'
                  }`}
                >
                  {item}
                </button>
              ))}
              {['4', '5', '6', '-'].map((item) => (
                <button
                  key={item}
                  onClick={() => handleCalcClick(item)}
                  className={`py-3.5 rounded-xl active:scale-95 transition ${
                    item === '-' ? 'bg-slate-800 text-cyan-400' : 'bg-slate-850 hover:bg-slate-800 text-slate-100'
                  }`}
                >
                  {item}
                </button>
              ))}
              {['1', '2', '3', '+'].map((item) => (
                <button
                  key={item}
                  onClick={() => handleCalcClick(item)}
                  className={`py-3.5 rounded-xl active:scale-95 transition ${
                    item === '+' ? 'bg-slate-800 text-cyan-400' : 'bg-slate-850 hover:bg-slate-800 text-slate-100'
                  }`}
                >
                  {item}
                </button>
              ))}
              {['0', '.', '=', '%'].map((item) => (
                <button
                  key={item}
                  onClick={() => handleCalcClick(item)}
                  className={`py-3.5 rounded-xl active:scale-95 transition ${
                    item === '='
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold'
                      : 'bg-slate-850 hover:bg-slate-800 text-slate-100'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-4 shadow-lg flex-1 flex flex-col min-h-[400px]">
            <h3 className="text-xs uppercase font-semibold text-slate-400 tracking-wider mb-2">Notas Personales</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 resize-none focus:outline-none focus:border-slate-700 font-mono"
              placeholder="Escribe notas aquí..."
            />
          </div>
        )}

        <div className="mt-4 text-center">
          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <EyeOff className="w-3.5 h-3.5" />
            Modo Discreto Activo (Regla 7). Pulsa "Restaurar" cuando estés solo.
          </p>
        </div>
      </main>
    </div>
  );
};
