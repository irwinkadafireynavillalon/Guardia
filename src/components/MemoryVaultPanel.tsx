import React, { useState } from 'react';
import { Database, UserCheck, ShieldAlert, Bookmark, Plus, Trash2, Shield, User, Clock, AlertTriangle } from 'lucide-react';

interface ProtectedPerson {
  id: string;
  name: string;
  relationship: string;
  priority: 'alta' | 'media' | 'vital';
  notes: string;
  addedAt: string;
}

interface IdentifiedThreat {
  id: string;
  subject: string;
  category: 'hackeo' | 'manipulacion' | 'rastreo' | 'entorno' | 'otro';
  severity: 'baja' | 'moderada' | 'alta' | 'critica';
  details: string;
  date: string;
}

interface SavePoint {
  id: string;
  title: string;
  summary: string;
  timestamp: string;
}

interface MemoryVaultPanelProps {
  protectedPersons: ProtectedPerson[];
  threats: IdentifiedThreat[];
  savePoints: SavePoint[];
  onAddPerson: (person: { name: string; relationship: string; priority: string; notes: string }) => Promise<void>;
  onDeletePerson: (id: string) => Promise<void>;
  onAddThreat: (threat: { subject: string; category: string; severity: string; details: string }) => Promise<void>;
  onDeleteThreat: (id: string) => Promise<void>;
  onAddSavePoint: (title: string, summary: string) => Promise<void>;
}

export const MemoryVaultPanel: React.FC<MemoryVaultPanelProps> = ({
  protectedPersons,
  threats,
  savePoints,
  onAddPerson,
  onDeletePerson,
  onAddThreat,
  onDeleteThreat,
  onAddSavePoint,
}) => {
  const [activeTab, setActiveTab] = useState<'persons' | 'threats' | 'checkpoints'>('persons');

  // Person modal form state
  const [showPersonModal, setShowPersonModal] = useState(false);
  const [personForm, setPersonForm] = useState({ name: '', relationship: '', priority: 'alta', notes: '' });

  // Threat modal form state
  const [showThreatModal, setShowThreatModal] = useState(false);
  const [threatForm, setThreatForm] = useState({ subject: '', category: 'entorno', severity: 'moderada', details: '' });

  // Checkpoint modal state
  const [showCheckpointModal, setShowCheckpointModal] = useState(false);
  const [checkpointForm, setCheckpointForm] = useState({ title: '', summary: '' });

  const handleCreatePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personForm.name) return;
    await onAddPerson(personForm);
    setPersonForm({ name: '', relationship: '', priority: 'alta', notes: '' });
    setShowPersonModal(false);
  };

  const handleCreateThreat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!threatForm.subject || !threatForm.details) return;
    await onAddThreat(threatForm);
    setThreatForm({ subject: '', category: 'entorno', severity: 'moderada', details: '' });
    setShowThreatModal(false);
  };

  const handleCreateCheckpoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkpointForm.title) return;
    await onAddSavePoint(checkpointForm.title, checkpointForm.summary);
    setCheckpointForm({ title: '', summary: '' });
    setShowCheckpointModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-400 text-[11px] font-mono mb-1.5">
            <Database className="w-3.5 h-3.5" />
            ALMACENAMIENTO EXTENDIDO COGNITIVO
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Bóveda de Memoria & Protección Persistente
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Almacena perfiles de personas a proteger (Regla 2), amenazas detectadas en privado (Regla 6) y puntos de guardado para no perder nunca contexto.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('persons')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'persons'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Personas ({protectedPersons.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('threats')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'threats'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Amenazas ({threats.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('checkpoints')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'checkpoints'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Guardados ({savePoints.length})</span>
          </button>
        </div>
      </div>

      {/* Subtab 1: Personas Protegidas (Regla 2) */}
      {activeTab === 'persons' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Registradas bajo la <strong className="text-cyan-300">Regla 2</strong>: El Orquestador prioriza su seguridad y bienestar en todos sus análisis.
            </p>
            <button
              onClick={() => setShowPersonModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Persona</span>
            </button>
          </div>

          {protectedPersons.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center bg-slate-900/40">
              <User className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-medium">Aún no has registrado personas para protección.</p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                Indica familiares, parejas o amigos de confianza que deban ser salvaguardados según la Regla 2.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {protectedPersons.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col justify-between hover:border-slate-700 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-cyan-400" />
                        {p.name}
                      </h3>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase ${
                          p.priority === 'vital'
                            ? 'bg-rose-950 text-rose-300 border border-rose-800/40'
                            : p.priority === 'alta'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800/40'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        Prioridad {p.priority}
                      </span>
                    </div>
                    <p className="text-xs text-cyan-400/90 font-mono mb-2">
                      Relación: {p.relationship}
                    </p>
                    {p.notes && (
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-2 rounded-lg border border-slate-850">
                        {p.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-850 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Agregada {new Date(p.addedAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => onDeletePerson(p.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 transition"
                      title="Eliminar de lista"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subtab 2: Amenazas Detectadas en Privado (Regla 6) */}
      {activeTab === 'threats' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Advertencias confidenciales bajo la <strong className="text-rose-300">Regla 6</strong>: Individuos sospechosos o intentos de sacar ventaja.
            </p>
            <button
              onClick={() => setShowThreatModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Advertencia</span>
            </button>
          </div>

          {threats.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center bg-slate-900/40">
              <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-medium">No hay registros de amenazas activas en privado.</p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                Cualquier persona que detectes con intenciones ventajosas o engañosas quedará catalogada aquí de forma confidencial.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {threats.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl bg-slate-900/80 border border-rose-900/30 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-400" />
                        <h3 className="font-semibold text-slate-100 text-sm">{t.subject}</h3>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800/50">
                        {t.severity}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono block mb-2">
                      Categoría: {t.category}
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
                      {t.details}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(t.date).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => onDeleteThreat(t.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 transition"
                      title="Eliminar amenaza"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subtab 3: Checkpoints y Resúmenes Cognitivos */}
      {activeTab === 'checkpoints' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Puntos de guardado cognitivo: Garantizan que el Orquestador nunca olvide decisiones cruciales aunque el diálogo sea extenso.
            </p>
            <button
              onClick={() => setShowCheckpointModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear Punto de Guardado</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {savePoints.map((sp) => (
              <div
                key={sp.id}
                className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Bookmark className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-semibold text-white">{sp.title}</h3>
                  </div>
                  <p className="text-xs text-slate-300">{sp.summary}</p>
                </div>
                <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap self-end sm:self-center">
                  {new Date(sp.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(sp.timestamp).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: New Protected Person */}
      {showPersonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-slate-200">
            <h3 className="text-sm font-semibold text-white mb-3">Registrar Persona a Proteger (Regla 2)</h3>
            <form onSubmit={handleCreatePerson} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Nombre completo / Alias:</label>
                <input
                  type="text"
                  required
                  value={personForm.name}
                  onChange={(e) => setPersonForm({ ...personForm, name: e.target.value })}
                  placeholder="Ej. Mi hermano Carlos"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Relación / Vínculo:</label>
                  <input
                    type="text"
                    value={personForm.relationship}
                    onChange={(e) => setPersonForm({ ...personForm, relationship: e.target.value })}
                    placeholder="Hermano, Pareja, etc."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Nivel de Prioridad:</label>
                  <select
                    value={personForm.priority}
                    onChange={(e) => setPersonForm({ ...personForm, priority: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                  >
                    <option value="alta">Alta</option>
                    <option value="vital">Vital</option>
                    <option value="media">Media</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Instrucciones o cuidados específicos:</label>
                <textarea
                  rows={2}
                  value={personForm.notes}
                  onChange={(e) => setPersonForm({ ...personForm, notes: e.target.value })}
                  placeholder="Ej. Es confiable pero confía demasiado en desconocidos; avisarme si lo involucran en negocios..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium cursor-pointer"
                >
                  Guardar en Memoria
                </button>
                <button
                  type="button"
                  onClick={() => setShowPersonModal(false)}
                  className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Threat */}
      {showThreatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-slate-200">
            <h3 className="text-sm font-semibold text-rose-300 mb-3">Registrar Advertencia / Amenaza Privada (Regla 6)</h3>
            <form onSubmit={handleCreateThreat} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Sujeto / Situación sospechosa:</label>
                <input
                  type="text"
                  required
                  value={threatForm.subject}
                  onChange={(e) => setThreatForm({ ...threatForm, subject: e.target.value })}
                  placeholder="Ej. Roberto (supuesto socio comercial)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Categoría:</label>
                  <select
                    value={threatForm.category}
                    onChange={(e) => setThreatForm({ ...threatForm, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                  >
                    <option value="manipulacion">Manipulación / Engaño</option>
                    <option value="entorno">Entorno personal / Amistad falsa</option>
                    <option value="hackeo">Ciberseguridad / Hackeo</option>
                    <option value="rastreo">Rastreo / Privacidad</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Severidad estimada:</label>
                  <select
                    value={threatForm.severity}
                    onChange={(e) => setThreatForm({ ...threatForm, severity: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                  >
                    <option value="moderada">Moderada</option>
                    <option value="alta">Alta</option>
                    <option value="critica">Crítica</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Motivos de sospecha / Banderas rojas:</label>
                <textarea
                  rows={3}
                  required
                  value={threatForm.details}
                  onChange={(e) => setThreatForm({ ...threatForm, details: e.target.value })}
                  placeholder="Describe qué detectas o qué comportamiento ventajoso planea tener..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium cursor-pointer"
                >
                  Registrar en Privado
                </button>
                <button
                  type="button"
                  onClick={() => setShowThreatModal(false)}
                  className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Checkpoint */}
      {showCheckpointModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-slate-200">
            <h3 className="text-sm font-semibold text-emerald-300 mb-3">Punto de Guardado Cognitivo</h3>
            <form onSubmit={handleCreateCheckpoint} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Título del Punto de Guardado:</label>
                <input
                  type="text"
                  required
                  value={checkpointForm.title}
                  onChange={(e) => setCheckpointForm({ ...checkpointForm, title: e.target.value })}
                  placeholder="Ej. Definición de estrategia de seguridad personal"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Resumen de acuerdos / Memoria:</label>
                <textarea
                  rows={3}
                  value={checkpointForm.summary}
                  onChange={(e) => setCheckpointForm({ ...checkpointForm, summary: e.target.value })}
                  placeholder="Puntos esenciales acordados que no deben olvidarse..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium cursor-pointer"
                >
                  Fijar en Memoria
                </button>
                <button
                  type="button"
                  onClick={() => setShowCheckpointModal(false)}
                  className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
