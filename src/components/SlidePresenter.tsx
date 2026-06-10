import React, { useState } from "react";
import { LessonSlide } from "../types";
import { ChevronLeft, ChevronRight, Presentation, Sparkles, HelpCircle } from "lucide-react";

interface SlidePresenterProps {
  slides: LessonSlide[];
}

export default function SlidePresenter({ slides }: SlidePresenterProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!slides || slides.length === 0) {
    return (
      <div className="p-6 text-center text-slate-500">
        No hay diapositivas de apoyo disponibles para esta clase.
      </div>
    );
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(slides.length - 1, prev + 1));
  };

  const currentSlide = slides[currentIndex];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-light pb-4">
        <div>
          <h3 className="font-sans text-xl font-semibold text-slate-900 flex items-center gap-2">
            <Presentation className="h-5 w-5 text-indigo-600" />
            Diapositivas de Apoyo Visual
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Usa estas tarjetas de resumen visual como apoyo mientras impartes la clase o para repasar los puntos clave.
          </p>
        </div>
      </div>

      {/* Main Slide Stage */}
      <div className="bg-slate-900 text-white rounded-2xl shadow-xl overflow-hidden aspect-[16/9] flex flex-col justify-between relative border border-slate-800">
        
        {/* Top bar */}
        <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-mono font-medium tracking-wider text-slate-400 capitalize">
              Resumen Escénico
            </span>
          </div>
          <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
            Slide {currentIndex + 1} de {slides.length}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-8 sm:p-12 md:p-16 flex flex-col justify-center flex-1">
          <div className="space-y-4 max-w-3xl mx-auto w-full">
            <h4 className="font-sans text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight border-b border-indigo-500/20 pb-2">
              {currentSlide.slideTitle}
            </h4>
            <ul className="space-y-3 sm:space-y-4 pt-4">
              {currentSlide.bulletPoints.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-3 text-slate-200 text-sm sm:text-base md:text-lg">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 mt-2 shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Slide Stage Footer overlay */}
        <div className="px-6 py-4 bg-slate-950/40 text-xs text-slate-500 font-mono text-center sm:text-left flex justify-between items-center border-t border-slate-800/20">
          <span>Generador de Clases Inteligente</span>
          <span className="hidden sm:inline">Pusa las flechas de abajo para navegar</span>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex items-center justify-between px-2">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
            currentIndex === 0
              ? "text-slate-300 border-slate-200 cursor-not-allowed bg-slate-50/50"
              : "text-slate-700 border-slate-200 bg-white hover:bg-slate-50 shadow-sm hover:translate-y-[-1px]"
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </button>

        {/* Dot indicators */}
        <div className="flex items-center gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex ? "w-6 bg-indigo-600" : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={currentIndex === slides.length - 1}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
            currentIndex === slides.length - 1
              ? "text-slate-300 border-slate-200 cursor-not-allowed bg-slate-50/50"
              : "text-slate-700 border-slate-200 bg-white hover:bg-slate-50 shadow-sm hover:translate-y-[-1px]"
          }`}
        >
          Siguiente
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Pro tip */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-slate-500 flex gap-2">
        <HelpCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-700 block">Consejo pedagógico:</span>
          Las diapositivas sintetizan la teoría. Intenta dar la palabra a tus alumnos al presentar cada diapositiva para que intenten deducir de qué se trata, fomentando su participación activa.
        </div>
      </div>
    </div>
  );
}
