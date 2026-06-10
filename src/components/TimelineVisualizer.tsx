import React from "react";
import { ClassDistributionItem } from "../types";
import { Clock, CalendarDays, Compass } from "lucide-react";

interface TimelineVisualizerProps {
  distribution: ClassDistributionItem[];
  totalDurationMin: number;
}

export default function TimelineVisualizer({ distribution, totalDurationMin }: TimelineVisualizerProps) {
  if (!distribution || distribution.length === 0) return null;

  // Palette of beautiful pastel/mellow colors for visual progress sections
  const COLORS = [
    { bg: "bg-indigo-500", border: "border-indigo-600", text: "text-indigo-700 bg-indigo-50" },
    { bg: "bg-emerald-500", border: "border-emerald-600", text: "text-emerald-700 bg-emerald-50" },
    { bg: "bg-amber-500", border: "border-amber-600", text: "text-amber-700 bg-amber-50" },
    { bg: "bg-teal-500", border: "border-teal-600", text: "text-teal-700 bg-teal-50" },
    { bg: "bg-rose-500", border: "border-rose-600", text: "text-rose-700 bg-rose-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono mb-2">
          Distribución de Tiempo ({totalDurationMin} minutos)
        </h4>

        {/* Visual Percent Bar Row */}
        <div className="h-4 w-full rounded-full bg-slate-100 flex overflow-hidden border border-slate-200">
          {distribution.map((item, idx) => {
            const widthPct = Math.max(8, Math.round((item.durationMin / totalDurationMin) * 100));
            const color = COLORS[idx % COLORS.length];

            return (
              <div
                key={idx}
                className={`${color.bg} h-full transition-all`}
                style={{ width: `${widthPct}%` }}
                title={`${item.activity}: ${item.durationMin} mins`}
              />
            );
          })}
        </div>
      </div>

      {/* Stepper Checklist */}
      <div className="relative border-l border-slate-200 pl-4 py-1.5 space-y-6 ml-1.5">
        {distribution.map((item, idx) => {
          const color = COLORS[idx % COLORS.length];

          return (
            <div key={idx} className="relative group">
              {/* Dot Icon marker on left line */}
              <div
                className={`absolute -left-[24.5px] top-0.5 rounded-full w-4 h-4 border-2 bg-white flex items-center justify-center transition-all ${color.border} group-hover:scale-110`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${color.bg}`} />
              </div>

              {/* Checkpoint Item body */}
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold leading-none shrink-0 ${color.text}`}>
                    {item.durationMin} min
                  </span>
                  <span className="font-sans font-bold text-slate-800 text-sm">
                    {item.activity}
                  </span>
                </div>
                <p className="text-xs text-slate-500 max-w-2xl mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
