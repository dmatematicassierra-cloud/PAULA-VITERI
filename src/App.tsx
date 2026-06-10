import React, { useState, useEffect } from "react";
import {
  Sparkles,
  BookOpen,
  Clock,
  Compass,
  Printer,
  Download,
  History,
  Plus,
  Trash2,
  ChevronRight,
  GraduationCap,
  Award,
  Lightbulb,
  ArrowRight,
  ClipboardList,
  Presentation,
  BookOpenText,
  Layers,
  Activity,
  FileText,
  AlertCircle,
  Play,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { GeneratedClass } from "./types";
import ClassGeneratorForm from "./components/ClassGeneratorForm";
import ClassHistory from "./components/ClassHistory";
import TimelineVisualizer from "./components/TimelineVisualizer";
import SlidePresenter from "./components/SlidePresenter";
import InteractiveQuiz from "./components/InteractiveQuiz";

export default function App() {
  const [savedClasses, setSavedClasses] = useState<GeneratedClass[]>([]);
  const [currentClass, setCurrentClass] = useState<GeneratedClass | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"dossier" | "slides" | "quiz">("dossier");
  const [activeDossierSection, setActiveDossierSection] = useState<"all" | "intro" | "timeline" | "concepts" | "deep" | "practice" | "homework">("all");
  const [error, setError] = useState<string | null>(null);
  
  // Progress states shown during loading to make the experience highly immersive
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingSteps = [
    "Analizando el tema y definiendo los objetivos de aprendizaje...",
    "Redactando el Gancho Pedagógico para capturar la atención...",
    "Distribuyendo la duración óptima en etapas pedagógicas estructuradas...",
    "Definiendo los conceptos clave y buscando analogías de la vida real...",
    "Desarrollando los apartados teóricos detallados y notas de interés...",
    "Diseñando la dinámica de grupo y la tarea final práctica...",
    "Elaborando el cuestionario interactivo de autoevaluación...",
    "Maquetando las diapositivas sintéticas de repaso...",
  ];

  // Load from localstorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("generated_classes_v1");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as GeneratedClass[];
        setSavedClasses(parsed);
        if (parsed.length > 0) {
          setCurrentClass(parsed[0]);
        }
      } catch (e) {
        console.error("Error parsing localstorage classes", e);
      }
    }
  }, []);

  // Sync to localstorage
  const saveToLocalStorage = (updated: GeneratedClass[]) => {
    localStorage.setItem("generated_classes_v1", JSON.stringify(updated));
    setSavedClasses(updated);
  };

  // Simulated progress timer during generation
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < loadingSteps.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 3500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleGenerateClass = async (payload: {
    theme: string;
    level: string;
    durationMin: number;
    focus: string;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/class/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Ocurrió un error inesperado al procesar la clase.");
      }

      const generated: GeneratedClass = await response.json();
      
      const updatedList = [generated, ...savedClasses.filter((c) => c.theme !== generated.theme)];
      saveToLocalStorage(updatedList);
      setCurrentClass(generated);
      setActiveTab("dossier");
      setActiveDossierSection("all");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "No se pudo conectar con el servidor para la generación.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectClass = (id: string) => {
    const found = savedClasses.find((c) => c.id === id);
    if (found) {
      setCurrentClass(found);
      setActiveTab("dossier");
      setActiveDossierSection("all");
      setError(null);
    }
  };

  const handleDeleteClass = (id: string) => {
    const updated = savedClasses.filter((c) => c.id !== id);
    saveToLocalStorage(updated);
    if (currentClass?.id === id) {
      setCurrentClass(updated.length > 0 ? updated[0] : null);
    }
  };

  const startNewClass = () => {
    setCurrentClass(null);
    setError(null);
  };

  // Markdown exporter
  const handleExportMarkdown = () => {
    if (!currentClass) return;

    const c = currentClass;
    let md = `# ${c.title}\n\n`;
    md += `**Temática:** ${c.theme}\n`;
    md += `**Nivel Educativo:** ${c.level}\n`;
    md += `**Duración:** ${c.durationMin} minutos\n`;
    md += `**Enfoque:** ${c.focus}\n`;
    md += `**Fecha de Creación:** ${new Date(c.createdAt).toLocaleDateString()}\n\n`;
    md += `## 🌟 Gancho Pedagógico (Hook)\n\n${c.hook}\n\n`;
    
    md += `## ⏱️ Distribución del Tiempo de Clase\n\n`;
    c.durationDistribution.forEach((step) => {
      md += `- **${step.durationMin} min** - *${step.activity}*: ${step.description}\n`;
    });
    md += `\n`;

    md += `## 🔑 Conceptos Clave\n\n`;
    c.concepts.forEach((concept) => {
      md += `### ${concept.concept}\n`;
      md += `* **Definición:** ${concept.explanation}\n`;
      md += `* **Analogía/Ejemplo:** ${concept.example}\n\n`;
    });

    md += `## 📖 Desarrollo Detallado del Contenido\n\n`;
    c.detailedSections.forEach((section) => {
      md += `### ${section.heading}\n\n${section.content}\n\n`;
      if (section.highlightText) {
        md += `> **Dato Clave / Reto:** ${section.highlightText}\n\n`;
      }
    });

    md += `## 🛠️ Actividad Práctica Dinámica\n\n`;
    md += `### Taller: ${c.practicalActivity.name} (${c.practicalActivity.estimatedTimeMin} min)\n\n`;
    md += `**Materiales Necesarios:**\n`;
    c.practicalActivity.materials.forEach((m) => {
      md += `- ${m}\n`;
    });
    md += `\n**Instrucciones de Realización:**\n`;
    c.practicalActivity.instructions.forEach((inst, index) => {
      md += `${index + 1}. ${inst}\n`;
    });
    md += `\n`;

    md += `## 🏡 Reto para Casa/Tarea\n\n`;
    md += `**Título de la Tarea:** ${c.homeworkChallenge.title}\n`;
    md += `**Instrucción:** ${c.homeworkChallenge.description}\n`;
    md += `**Entregable:** ${c.homeworkChallenge.deliverable}\n\n`;

    md += `## 🧠 Cuestionario de Autoevaluación (Quiz)\n\n`;
    c.quiz.forEach((q, qIndex) => {
      md += `${qIndex + 1}. ${q.question}\n`;
      q.options.forEach((opt, oIndex) => {
        md += `   - ${opt} ${q.correctIndex === oIndex ? "[RESPUESTA CORRECTA]" : ""}\n`;
      });
      md += `   *Explicación:* ${q.explanation}\n\n`;
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Clase_${c.title.replace(/\s+/g, "_")}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased">
      {/* Header and Branding */}
      <header id="app-header" className="bg-white border-b border-slate-200/80 sticky top-0 z-40 print:hidden shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md flex items-center justify-center">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-sans font-black tracking-tight text-slate-900 text-lg sm:text-xl flex items-center gap-2">
                SimulaClase
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-100">
                  IA v3.5
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Metodología ágil y diseño curricular pedagógico al instante
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              <Award className="h-3 w-3 text-indigo-600" />
              Módulo del Diseñador Curricular
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main id="app-main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:grid md:grid-cols-12 gap-6">
        
        {/* Left Column: Form & History */}
        <div id="left-column" className="md:col-span-5 lg:col-span-4 space-y-6 print:hidden">
          
          {/* Main Action buttons */}
          {currentClass && (
            <button
              onClick={startNewClass}
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-emerald-100 flex items-center justify-center gap-2 hover:translate-y-[-1px] active:scale-98 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Diseñar otra clase
            </button>
          )}

          {/* Configuration Generator Form */}
          <div className={`${!currentClass ? "block" : "hidden md:block"}`}>
            <ClassGeneratorForm isLoading={isLoading} onGenerate={handleGenerateClass} />
          </div>

          {/* Navigation/History List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <ClassHistory
              savedClasses={savedClasses}
              onSelectClass={handleSelectClass}
              onDeleteClass={handleDeleteClass}
              currentClassId={currentClass?.id || null}
            />
          </div>

          {/* Quick pedagogical tips card */}
          <div className="bg-indigo-900 text-indigo-100 p-5 rounded-2xl relative overflow-hidden shadow-md">
            <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5 pointer-events-none">
              <GraduationCap className="h-40 w-40" />
            </div>
            <h4 className="font-sans font-bold text-base text-white flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-300 shrink-0" />
              ¿Cómo impartir esta clase?
            </h4>
            <p className="text-xs text-indigo-200 mt-2 leading-relaxed">
              La IA genera clases basadas en metodologías de aprendizaje activo. El <strong>Gancho</strong> sirve para encender la curiosidad inicial, seguido de una fase expositiva estructurada y una dinámica cooperativa práctica.
            </p>
            <div className="mt-3.5 pt-3.5 border-t border-indigo-800 text-[11px] text-indigo-300">
              💡 Tip: Imprime la guía docente en formato libre de distracciones con el botón de la esquina derecha.
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Stage & Generated Preview */}
        <div id="right-column" className="md:col-span-7 lg:col-span-8 space-y-6 print:col-span-12 print:w-full">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex gap-3 items-start print:hidden">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Error de Generación:</span>
                <p className="mt-0.5 text-rose-700">{error}</p>
                <button
                  onClick={() => handleGenerateClass({
                    theme: "Revolución Industrial",
                    level: "Educación Secundaria / ESO (12-15 años)",
                    durationMin: 60,
                    focus: "Equilibrado (Teoría + Práctica)"
                  })}
                  className="mt-2 text-xs font-bold text-rose-800 hover:underline flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> O intentar con una temática preajustada
                </button>
              </div>
            </div>
          )}

          {isLoading ? (
            /* Immersive progress staging loading widget */
            <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 text-center shadow-md space-y-8 min-h-[460px] flex flex-col justify-center items-center">
              <div className="relative flex items-center justify-center">
                {/* Outer spin rings */}
                <div className="animate-spin rounded-full h-24 w-24 border-4 border-indigo-100 border-t-indigo-600" />
                <div className="absolute animate-ping h-8 w-8 rounded-full bg-indigo-400 opacity-20" />
                <GraduationCap className="absolute h-10 w-10 text-indigo-600 animate-pulse" />
              </div>

              <div className="space-y-3 max-w-md mx-auto">
                <h3 className="font-sans text-xl font-extrabold text-slate-800 animate-pulse">
                  Generando Dossier de la Lección
                </h3>
                <p className="text-sm text-slate-500 font-medium transition-all duration-300">
                  {loadingSteps[loadingStep]}
                </p>
                
                {/* Horizontal progress indicators */}
                <div className="flex justify-center gap-1 pt-2">
                  {loadingSteps.map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx < loadingStep
                          ? "w-4 bg-indigo-600"
                          : idx === loadingStep
                          ? "w-8 bg-indigo-500 animate-pulse"
                          : "w-2 bg-slate-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="text-[10px] text-slate-400 font-mono tracking-wider pt-6 border-t border-slate-100 w-full">
                DISEÑADOR DE CURRÍCULUM INTELIGENTE GEMINI v3.5-FLASH
              </div>
            </div>
          ) : currentClass ? (
            /* Generated Class Render View */
            <div className="space-y-6">
              
              {/* Class Header Toolbar */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs print:border-none print:shadow-none">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full">
                      {currentClass.level}
                    </span>
                    <h2 className="font-sans font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight leading-tight pt-1">
                      {currentClass.title}
                    </h2>
                    <p className="text-xs text-slate-400 font-medium flex items-center gap-3 pt-1">
                      <span>Temática: <strong className="text-slate-600 font-semibold">{currentClass.theme}</strong></span>
                      <span className="h-1 w-1 bg-slate-300 rounded-full" />
                      <span>Enfoque: <strong className="text-slate-600 font-semibold">{currentClass.focus}</strong></span>
                    </p>
                  </div>

                  {/* Actions: Export, print, download for teacher */}
                  <div className="flex items-center gap-2 self-start shrink-0 print:hidden">
                    <button
                      onClick={handleExportMarkdown}
                      title="Descargar como Markdown (.md)"
                      className="px-3.5 py-2 hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Exportar .md
                    </button>
                    <button
                      onClick={handlePrint}
                      title="Imprimir guía didáctica para clase"
                      className="px-3.5 py-2 hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Imprimir
                    </button>
                  </div>
                </div>

                {/* Meta details grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t border-slate-100 text-xs font-medium text-slate-500">
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block mb-0.5">Duración Completa:</span>
                    <span className="text-slate-800 font-bold flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-indigo-500" />
                      {currentClass.durationMin} Minutos
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block mb-0.5">Conceptos Clave:</span>
                    <span className="text-slate-800 font-bold flex items-center gap-1">
                      <BookOpenText className="h-3.5 w-3.5 text-indigo-500" />
                      {currentClass.concepts.length} Definidos
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block mb-0.5">Secciones Teóricas:</span>
                    <span className="text-slate-800 font-bold flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-indigo-500" />
                      {currentClass.detailedSections.length} Bloques
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block mb-0.5">Evaluación Activa:</span>
                    <span className="text-slate-800 font-bold flex items-center gap-1">
                      <Activity className="h-3.5 w-3.5 text-indigo-500" />
                      Quiz ({currentClass.quiz.length} preguntas)
                    </span>
                  </div>
                </div>
              </div>

              {/* View/Tab Choice Controls */}
              <div className="flex border-b border-slate-200 print:hidden">
                <button
                  onClick={() => setActiveTab("dossier")}
                  className={`py-3 px-5 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "dossier"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  Dossier del Docente
                </button>
                <button
                  onClick={() => setActiveTab("slides")}
                  className={`py-3 px-5 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "slides"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Presentation className="h-4 w-4" />
                  Diapositivas Resumen
                </button>
                <button
                  onClick={() => setActiveTab("quiz")}
                  className={`py-3 px-5 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "quiz"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Activity className="h-4 w-4" />
                  Quiz de Evaluación
                </button>
              </div>

              {/* Tab Content Rendering */}

              {/* TAB 1: Dossier Completo */}
              {activeTab === "dossier" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
                  
                  {/* Left Floating Index inside Dossier (For easier reading filtering) */}
                  <div className="lg:col-span-3 print:hidden sticky top-24 self-start bg-white p-3 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-2.5 pb-2">
                      Apartados
                    </span>
                    {[
                      { id: "all", label: "Vista Completa", count: null },
                      { id: "intro", label: "Motivación" },
                      { id: "timeline", label: "Distribución" },
                      { id: "concepts", label: "Conceptos" },
                      { id: "deep", label: "Temario" },
                      { id: "practice", label: "Clase Práctica" },
                      { id: "homework", label: "Tarea" },
                    ].map((sec) => (
                      <button
                        key={sec.id}
                        onClick={() => setActiveDossierSection(sec.id as any)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                          activeDossierSection === sec.id
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span>{sec.label}</span>
                        <ChevronRight className="h-3 w-3 opacity-50" />
                      </button>
                    ))}
                  </div>

                  {/* Main content body */}
                  <div className="lg:col-span-9 space-y-6 print:space-y-8">
                    
                    {/* SECTION: Hook Intro */}
                    {(activeDossierSection === "all" || activeDossierSection === "intro") && (
                      <section id="sec-intro" className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs break-inside-avoid">
                        <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Fase 1: Gancho Pedagógico (Motivación)
                        </span>
                        <h3 className="font-sans text-xl font-bold text-slate-900 mt-2 flex items-center gap-2">
                          <Lightbulb className="h-5 w-5 text-indigo-600" />
                          ¿Cómo encender la chispa del interés?
                        </h3>
                        <p className="text-slate-600 hover:text-slate-700 text-sm mt-3 leading-relaxed bg-amber-50/40 p-4 border border-amber-100/50 rounded-xl italic">
                          "{currentClass.hook}"
                        </p>
                        <p className="text-xs text-slate-400 mt-3">
                          💡 <strong>Consejo para el facilitador:</strong> Lee las líneas de arriba modulando la voz o escríbelas en la pizarra para propiciar incertidumbre o debate antes de comenzar con la teoría.
                        </p>
                      </section>
                    )}

                    {/* SECTION: Duration & Stage Timeline */}
                    {(activeDossierSection === "all" || activeDossierSection === "timeline") && (
                      <section id="sec-timeline" className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs break-inside-avoid">
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Fase 2: Estructura Cronológica
                        </span>
                        <h3 className="font-sans text-xl font-bold text-slate-900 mt-2 flex items-center gap-2 mb-4">
                          <Clock className="h-5 w-5 text-emerald-600" />
                          Plan de Tiempos Recomendado
                        </h3>
                        <TimelineVisualizer
                          distribution={currentClass.durationDistribution}
                          totalDurationMin={currentClass.durationMin}
                        />
                      </section>
                    )}

                    {/* SECTION: Concepts deck */}
                    {(activeDossierSection === "all" || activeDossierSection === "concepts") && (
                      <section id="sec-concepts" className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs break-inside-avoid">
                        <span className="bg-violet-100 text-violet-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Fase 3: Glosario y Conceptos Base
                        </span>
                        <h3 className="font-sans text-xl font-bold text-slate-900 mt-2 flex items-center gap-2 mb-4">
                          <BookOpen className="h-5 w-5 text-violet-600" />
                          Definiciones y Analogías de Soporte
                        </h3>

                        <div className="grid grid-cols-1 gap-4">
                          {currentClass.concepts.map((concept, index) => (
                            <div key={index} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                              <span className="bg-indigo-600/10 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full inline-block">
                                Concepto {index + 1}: {concept.concept}
                              </span>
                              <p className="text-sm text-slate-700 font-medium leading-relaxed">
                                <strong className="text-slate-950 font-bold block mb-1">Explicación:</strong>
                                {concept.explanation}
                              </p>
                              {concept.example && (
                                <div className="text-xs bg-white text-slate-600 p-3 rounded-lg border border-slate-150 flex items-center gap-2">
                                  <span className="text-indigo-500 font-bold">Analogía:</span>
                                  <span>{concept.example}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* SECTION: Deep theoretical content */}
                    {(activeDossierSection === "all" || activeDossierSection === "deep") && (
                      <section id="sec-deep" className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs break-inside-avoid">
                        <span className="bg-sky-100 text-sky-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Fase 4: Desarrollo de Bloques Temáticos
                        </span>
                        <h3 className="font-sans text-xl font-bold text-slate-900 mt-2 flex items-center gap-2 mb-5">
                          <BookOpenText className="h-5 w-5 text-sky-600" />
                          Unidades de Profundización
                        </h3>

                        <div className="space-y-6">
                          {currentClass.detailedSections.map((sec, idx) => (
                            <div key={idx} className="border-b border-slate-100 last:border-none pb-5 last:pb-0 space-y-3">
                              <h4 className="font-sans text-base font-extrabold text-slate-800">
                                {idx + 1}. {sec.heading}
                              </h4>
                              <p className="text-sm text-slate-600 leading-relaxed max-w-none text-left whitespace-pre-wrap">
                                {sec.content}
                              </p>
                              {sec.highlightText && (
                                <div className="bg-slate-50 border-l-4 border-slate-400 p-3.5 rounded-r-lg text-xs italic text-slate-600">
                                  📌 {sec.highlightText}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* SECTION: Practical Activity Workshop */}
                    {(activeDossierSection === "all" || activeDossierSection === "practice") && (
                      <section id="sec-practice" className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs break-inside-avoid">
                        <span className="bg-rose-100 text-rose-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Fase 5: Dinámica Práctica Cooperativa
                        </span>
                        
                        <div className="flex items-center justify-between mt-2 flex-wrap gap-2 mb-4">
                          <h3 className="font-sans text-xl font-bold text-slate-900 flex items-center gap-2">
                            <Activity className="h-5 w-5 text-rose-600" />
                            Actividad Práctica: {currentClass.practicalActivity.name}
                          </h3>
                          <span className="bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-md text-xs border border-rose-100 shrink-0">
                            Duración: {currentClass.practicalActivity.estimatedTimeMin} mins
                          </span>
                        </div>

                        {/* Materials required */}
                        <div className="space-y-3 border border-slate-150 p-4 rounded-xl bg-slate-50/50">
                          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                            🛠️ Materiales requeridos:
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {currentClass.practicalActivity.materials.map((m, idx) => (
                              <span key={idx} className="bg-white text-slate-700 text-xs px-2.5 py-1 rounded-full border border-slate-200">
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Step by step steps */}
                        <div className="space-y-3 mt-4">
                          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                            🚀 Instrucciones paso a paso:
                          </label>
                          <div className="space-y-2">
                            {currentClass.practicalActivity.instructions.map((inst, idx) => (
                              <div key={idx} className="flex gap-3 text-sm text-slate-600">
                                <span className="font-bold text-rose-600 select-none">{idx + 1}.</span>
                                <p>{inst}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>
                    )}

                    {/* SECTION: Homework Challenge */}
                    {(activeDossierSection === "all" || activeDossierSection === "homework") && (
                      <section id="sec-homework" className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs break-inside-avoid">
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                          Fase 6: Desafío para el Hogar
                        </span>
                        
                        <h3 className="font-sans text-xl font-bold text-slate-900 mt-2 flex items-center gap-2 mb-3">
                          <ClipboardList className="h-5 w-5 text-amber-600" />
                          Tarea Creativa: {currentClass.homeworkChallenge.title}
                        </h3>

                        <div className="p-4 bg-slate-50 rounded-xl space-y-3 border border-slate-200">
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {currentClass.homeworkChallenge.description}
                          </p>
                          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
                            <span className="font-bold text-indigo-700 uppercase tracking-wider shrink-0 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                              Entregable:
                            </span>
                            <span className="italic">{currentClass.homeworkChallenge.deliverable}</span>
                          </div>
                        </div>
                      </section>
                    )}

                  </div>
                </div>
              )}

              {/* TAB 2: Diapositivas Resumen */}
              {activeTab === "slides" && (
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs print:hidden">
                  <SlidePresenter slides={currentClass.slides} />
                </div>
              )}

              {/* TAB 3: Quiz interactivo */}
              {activeTab === "quiz" && (
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs print:hidden">
                  <InteractiveQuiz quiz={currentClass.quiz} />
                </div>
              )}

            </div>
          ) : (
            /* Empty welcome placeholder */
            <div className="bg-white border border-slate-200 text-center py-16 px-6 sm:px-12 rounded-3xl shadow-xs flex flex-col justify-center items-center h-full min-h-[460px]">
              <div className="bg-indigo-50 text-indigo-600 p-4 rounded-full mb-4">
                <Compass className="h-10 w-10 animate-spin-slow" />
              </div>
              <h3 className="font-sans text-2xl font-black text-slate-900 tracking-tight">
                Planifica tu Clase con IA Profesionalmente
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
                Nuestra Inteligencia Artificial avanzada diseña ganchos introductorios, planes cronológicos secuenciados, actividades prácticas grupales divertidas, diapositivas, glosarios y cuestionarios autoevaluativos en base a cualquier temática, adaptándolo de manera exacta al nivel escolar solicitado.
              </p>

              {/* Features key highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 max-w-xl w-full text-left">
                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Gancho de Atención
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Preguntas estimulantes y analogías para conectar el contenido con el mundo real.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Dinámicas Cooperativas
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Instrucciones paso a paso para desarrollar talleres en equipo con materiales sencillos.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Materiales Interactivos
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Diapositivas listas para impartir y cuestionarios didácticos de autoevaluación.
                  </p>
                </div>
              </div>

              {/* Arrow guider to configuration form */}
              <div className="mt-8 flex items-center justify-center gap-2 text-indigo-600 text-xs font-bold animate-bounce md:hidden">
                <span className="bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full flex items-center gap-1">
                  Rellena el formulario de arriba para comenzar
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Aesthetic Footer */}
      <footer id="app-footer" className="bg-white border-t border-slate-200 mt-auto py-5 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 font-medium gap-2">
          <span>
            © {new Date().getFullYear()} SimulaClase IA. Diseñado para optimizar procesos docentes de alta excelencia.
          </span>
          <span className="flex items-center gap-2">
            <span>Powered by Gemini 3.5 Flash</span>
            <span className="h-3 w-px bg-slate-200" />
            <span>Formato de Salida Educativo Español</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
