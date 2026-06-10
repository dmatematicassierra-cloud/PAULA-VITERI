import React from "react";
import { GeneratedClass } from "../types";
import { History, BookOpen, Clock, Trash2, Calendar, Award } from "lucide-react";

interface ClassHistoryProps {
  savedClasses: GeneratedClass[];
  onSelectClass: (id: string) => void;
  onDeleteClass: (id: string | any) => void;
  currentClassId: string | null;
}

export default function ClassHistory({
  savedClasses,
  onSelectClass,
  onDeleteClass,
  currentClassId,
}: ClassHistoryProps) {
  if (savedClasses.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
        <History className="h-8 w-8 mx-auto text-slate-300 mb-2" />
        <p className="text-sm font-medium">Historial vacío</p>
        <p className="text-xs text-slate-400 mt-1">
          Las clases que generes aparecerán listadas aquí para rápido acceso.
        </p>
      </div>
    );
  }

  // Format date helper
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <History className="h-3.5 w-3.5" />
          Clases Guardadas ({savedClasses.length})
        </span>
      </div>

      <div className="max-h-[340px] overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
        {savedClasses.map((item) => {
          const isActive = item.id === currentClassId;

          return (
            <div
              key={item.id}
              className={`group relative p-3 rounded-xl border text-left transition-all ${
                isActive
                  ? "border-indigo-600 bg-indigo-50/40 shadow-xs"
                  : "border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50"
              }`}
            >
              {/* Main click trigger area */}
              <button
                onClick={() => onSelectClass(item.id)}
                className="w-full text-left focus:outline-none"
              >
                <div className="pr-6">
                  <h4 className="font-sans font-semibold text-slate-800 text-sm line-clamp-1 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium mt-0.5 mt-1">
                    Tema: <span className="font-normal">{item.theme}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-2 text-[11px] text-slate-400 font-medium">
                    <span className="flex items-center gap-0.5 text-indigo-700 font-bold">
                      <Award className="h-3 w-3" />
                      {item.level.split("(")[0].trim()}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Clock className="h-3 w-3" />
                      {item.durationMin} min
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Calendar className="h-3 w-3" />
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                </div>
              </button>

              {/* Trash/delete action */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteClass(item.id);
                }}
                title="Eliminar de historial"
                className="absolute top-2.5 right-2.5 p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all focus:outline-none"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
