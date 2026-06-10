import React, { useState } from "react";
import { Sparkles, BookOpen, Clock, Compass, Target, GraduationCap } from "lucide-react";

interface ClassGeneratorFormProps {
  isLoading: boolean;
  onGenerate: (data: { theme: string; level: string; durationMin: number; focus: string }) => void;
}

const LEVEL_OPTIONS = [
  "Educación Primaria (6-11 años)",
  "Educación Secundaria / ESO (12-15 años)",
  "Bachillerato / Preparatoria (16-18 años)",
  "Universidad / Superior (18+ años)",
  "Divulgación General / Todos los públicos",
];

const DURATION_OPTIONS = [
  { label: "30 minutos (Express)", value: 30 },
  { label: "45 minutos (Estándar corto)", value: 45 },
  { label: "60 minutos (Clase estándar)", value: 60 },
  { label: "90 minutos (Clase extendida/taller)", value: 90 },
];

const FOCUS_OPTIONS = [
  "Equilibrado (Teoría + Práctica)",
  "Profundo y Científico",
  "Histórico y Narrativo",
  "Lúdico y Gamificado (Aprender Jugando)",
  "Filosófico y Debate Grupal",
];

const PRESET_TOPICS = [
  { topic: "El Ciclo del Agua", level: "Educación Primaria (6-11 años)", durationMin: 45, focus: "Lúdico y Gamificado (Aprender Jugando)" },
  { topic: "La Revolución Francesa", level: "Educación Secundaria / ESO (12-15 años)", durationMin: 60, focus: "Histórico y Narrativo" },
  { topic: "El Universo y los Agujeros Negros", level: "Bachillerato / Preparatoria (16-18 años)", durationMin: 60, focus: "Profundo y Científico" },
  { topic: "Algoritmos y Estructuras de Datos", level: "Universidad / Superior (18+ años)", durationMin: 90, focus: "Equilibrado (Teoría + Práctica)" },
];

export default function ClassGeneratorForm({ isLoading, onGenerate }: ClassGeneratorFormProps) {
  const [theme, setTheme] = useState("");
  const [level, setLevel] = useState(LEVEL_OPTIONS[1]); // Default to Secondary
  const [durationMin, setDurationMin] = useState(60); // Default to 60 min
  const [focus, setFocus] = useState(FOCUS_OPTIONS[0]); // Default to Balanced

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!theme.trim()) return;
    onGenerate({ theme: theme.trim(), level, durationMin, focus });
  };

  const selectPreset = (preset: typeof PRESET_TOPICS[number]) => {
    setTheme(preset.topic);
    setLevel(preset.level);
    setDurationMin(preset.durationMin);
    setFocus(preset.focus);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
      <div>
        <h3 className="font-sans text-lg font-bold text-slate-800 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          Nueva Simulación Educativa
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Escribe un tema o materia y la Inteligencia Artificial creará una sesión didáctica de nivel profesional estructurada por etapas.
        </p>
      </div>

      {/* Preset Suggestions */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 block">Sugerencias Pedagógicas:</label>
        <div className="flex flex-wrap gap-2">
          {PRESET_TOPICS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => selectPreset(p)}
              disabled={isLoading}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-700 transition-all font-medium select-none cursor-pointer text-left shrink-0 active:scale-98"
            >
              🚀 {p.topic}
            </button>
          ))}
        </div>
      </div>

      {/* Theme Input */}
      <div className="space-y-1.5">
        <label htmlFor="theme" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-slate-500" />
          Temática de la clase *
        </label>
        <div className="relative">
          <input
            id="theme"
            type="text"
            required
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            disabled={isLoading}
            placeholder="Ej. Fotosíntesis, Geometría Analítica, El Imperio Romano, Finanzas Personales..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-slate-800 placeholder-slate-400 bg-slate-50/50 hover:bg-white focus:bg-white text-sm font-medium transition-all"
          />
        </div>
        <p className="text-[11px] text-slate-400">
          Puedes agregar pautas adicionales (Ej: "La fotosíntesis sin usar tecnicismos avanzados").
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Level Select */}
        <div className="space-y-1.5">
          <label htmlFor="level" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-slate-500" />
            Nivel Educativo
          </label>
          <select
            id="level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            disabled={isLoading}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 bg-white text-sm text-slate-800 transition-all focus:ring-2 focus:ring-indigo-100 font-medium input-shadow"
          >
            {LEVEL_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Duration Select */}
        <div className="space-y-1.5">
          <label htmlFor="duration" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            Duración Estimada
          </label>
          <select
            id="duration"
            value={durationMin}
            onChange={(e) => setDurationMin(Number(e.target.value))}
            disabled={isLoading}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 bg-white text-sm text-slate-800 transition-all focus:ring-2 focus:ring-indigo-100 font-medium input-shadow"
          >
            {DURATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Focus Select */}
        <div className="space-y-1.5">
          <label htmlFor="focus" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-slate-500" />
            Enfoque del Contenido
          </label>
          <select
            id="focus"
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            disabled={isLoading}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 bg-white text-sm text-slate-800 transition-all focus:ring-2 focus:ring-indigo-100 font-medium input-shadow"
          >
            {FOCUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !theme.trim()}
        className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer ${
          isLoading || !theme.trim()
            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
            : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-100 hover:shadow-indigo-200 text-shadow-sm"
        }`}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>Generando Estructura de Clase...</span>
          </>
        ) : (
          <>
            <Target className="h-4 w-4" />
            <span>Generar Clase Inteligente</span>
          </>
        )}
      </button>
    </form>
  );
}
