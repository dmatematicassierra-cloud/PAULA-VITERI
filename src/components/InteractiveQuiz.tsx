import React, { useState } from "react";
import { QuizQuestion } from "../types";
import { Check, X, RotateCcw, Trophy, Brain, GraduationCap } from "lucide-react";

interface InteractiveQuizProps {
  quiz: QuizQuestion[];
}

export default function InteractiveQuiz({ quiz }: InteractiveQuizProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const handleOptionSelect = (qIndex: number, optionIndex: number) => {
    if (showResults) return; // Prevent changing after submission
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIndex]: optionIndex,
    }));
  };

  const answeredAll = quiz.every((_, idx) => selectedAnswers[idx] !== undefined);

  const calculateScore = () => {
    let score = 0;
    quiz.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        score++;
      }
    });
    return score;
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setShowResults(false);
  };

  const score = calculateScore();
  const percentage = Math.round((score / quiz.length) * 100);

  return (
    <div id="quiz-container" className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-light pb-4">
        <div>
          <h3 className="font-sans text-xl font-semibold text-slate-900 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            Cuestionario de Autoevaluación
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Una manera divertida de evaluar la comprensión de la sesión. ¡Pruébate a ti mismo o úsalo con tus alumnos!
          </p>
        </div>
        {Object.keys(selectedAnswers).length > 0 && (
          <button
            onClick={handleReset}
            className="mt-2 sm:mt-0 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar Quiz
          </button>
        )}
      </div>

      {showResults && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 flex flex-col md:flex-row items-center gap-5">
          <div className="bg-indigo-600 text-white rounded-full p-4 flex items-center justify-center">
            <Trophy className="h-8 w-8" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h4 className="font-sans text-lg font-bold text-indigo-900">
              ¡Quiz Completado!
            </h4>
            <p className="text-sm text-indigo-700 mt-1">
              Has respondido correctamente <span className="font-bold">{score}</span> de{" "}
              <span className="font-bold">{quiz.length}</span> preguntas ({percentage}% de aciertos).
            </p>
            <p className="text-xs text-indigo-500 mt-2 italic">
              {percentage === 100
                ? "¡Excelente! Comprensión absoluta de la temática."
                : percentage >= 70
                ? "¡Buen trabajo! La mayoría de los conceptos están claros."
                : "Buen intento. Repasa la lección para afianzar los conceptos clave."}
            </p>
          </div>
          <button
            onClick={handleReset}
            className="px-4 py-2 hover:indigo-700 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="space-y-6">
        {quiz.map((q, qIdx) => {
          const selectedIdx = selectedAnswers[qIdx];
          const isCorrect = selectedIdx === q.correctIndex;
          const isAnswered = selectedIdx !== undefined;

          return (
            <div
              key={qIdx}
              className={`p-5 rounded-xl border transition-all ${
                showResults
                  ? isCorrect
                    ? "bg-emerald-50/50 border-emerald-200"
                    : "bg-rose-50/50 border-rose-200"
                  : isAnswered
                  ? "border-slate-300 bg-white shadow-xs"
                  : "border-slate-200 bg-slate-50/50 hover:bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="bg-slate-200 text-slate-800 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <div className="flex-1">
                  <h4 className="font-sans font-medium text-slate-900 text-base">{q.question}</h4>

                  {/* Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                    {q.options.map((option, oIdx) => {
                      const isOptionSelected = selectedIdx === oIdx;
                      const isOptionCorrect = q.correctIndex === oIdx;

                      let btnStyle = "border-slate-200 text-slate-700 hover:bg-slate-50";
                      
                      if (isOptionSelected) {
                        if (showResults) {
                          btnStyle = isCorrect
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "bg-rose-600 border-rose-600 text-white";
                        } else {
                          btnStyle = "bg-indigo-600 border-indigo-600 text-white";
                        }
                      } else if (showResults && isOptionCorrect) {
                        btnStyle = "bg-emerald-100 border-emerald-300 text-emerald-800 font-medium";
                      }

                      return (
                        <button
                          key={oIdx}
                          disabled={showResults}
                          onClick={() => handleOptionSelect(qIdx, oIdx)}
                          className={`w-full text-left p-3.5 rounded-lg border text-sm transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                        >
                          <span>{option}</span>
                          {showResults && isOptionCorrect && (
                            <Check className="h-4 w-4 text-emerald-700 shrink-0" />
                          )}
                          {showResults && isOptionSelected && !isCorrect && (
                            <X className="h-4 w-4 text-rose-200 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation card (gated behind Submit or answered results) */}
                  {showResults && (
                    <div className="mt-4 p-3.5 rounded-lg text-xs bg-slate-100 border border-slate-200 text-slate-600 flex gap-2 items-start">
                      <Brain className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-700 block mb-0.5">Explicación Didáctica:</span>
                        {q.explanation}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!showResults && (
        <div className="flex items-center justify-end pt-4 border-t border-slate-100">
          <button
            onClick={() => setShowResults(true)}
            disabled={!answeredAll}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              answeredAll
                ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md active:scale-98 cursor-pointer"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            Evaluar mis Respuestas
          </button>
        </div>
      )}
    </div>
  );
}
