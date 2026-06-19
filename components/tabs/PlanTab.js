"use client";
import { motion } from "framer-motion";
import { DAY_TYPES } from "../shared/utils";

export default function PlanTab({ macroTargets }) {
  const WEEKLY_PLAN = [
    { day: "Mon", type: "lift", label: "Strength A — Lower" },
    { day: "Tue", type: "run", label: "Intervals — 5×1km" },
    { day: "Wed", type: "lift", label: "Strength B — Upper" },
    { day: "Thu", type: "run", label: "Tempo — 5–6km" },
    { day: "Fri", type: "rest", label: "Rest / Easy 30min" },
    { day: "Sat", type: "run", label: "Long Run — 12–16km" },
    { day: "Sun", type: "lift", label: "Strength C — Full Body" },
  ];

  return (
    <motion.div
      key="plan"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="px-5 space-y-3"
    >
      <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Weekly Protocol</div>
      {WEEKLY_PLAN.map((p, i) => {
        const isToday = i === (new Date().getDay() + 6) % 7;
        return (
          <div
            key={p.day}
            className={`rounded-2xl p-4 border transition ${
              isToday ? "bg-lime-400 text-stone-950 border-lime-400" : "bg-stone-900 border-stone-800"
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`mono text-xs font-bold tracking-widest uppercase ${isToday ? "" : "text-stone-500"}`}>{p.day}</div>
              <div className="flex-1">
                <div className={`text-[10px] mono uppercase tracking-widest ${isToday ? "opacity-60" : "text-stone-600"}`}>{p.type}</div>
                <div className="font-semibold">{p.label}</div>
              </div>
              {isToday && <span className="mono text-[10px] font-bold tracking-widest">TODAY</span>}
            </div>
          </div>
        );
      })}

      <div className="mt-6 space-y-3">
        <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Nutrition Profiles</div>
        {DAY_TYPES.map((dt) => {
          const t = macroTargets?.[dt.key];
          if (!t) return null;
          return (
            <div key={dt.key} className="bg-stone-900 rounded-2xl p-4 border border-stone-800">
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold">{dt.label} Day</div>
                <span className="mono text-xs text-stone-500">{t.kcal} kcal</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mono text-xs">
                <div className="bg-stone-950 rounded-lg p-2 border border-stone-800">
                  <div className="text-[9px] tracking-widest text-stone-500 uppercase">P</div>
                  <div className="font-bold">{t.p}g</div>
                </div>
                <div className="bg-stone-950 rounded-lg p-2 border border-stone-800">
                  <div className="text-[9px] tracking-widest text-stone-500 uppercase">F</div>
                  <div className="font-bold">{t.f}g</div>
                </div>
                <div className="bg-stone-950 rounded-lg p-2 border border-stone-800">
                  <div className="text-[9px] tracking-widest text-stone-500 uppercase">C</div>
                  <div className="font-bold">{t.c}g</div>
                </div>
              </div>
            </div>
          );
        })}
        <div className="bg-stone-900 rounded-2xl p-4 border border-stone-800 text-xs text-stone-400 leading-relaxed">
          Targets set by your nutritionist. Edit in Settings.
        </div>
      </div>
    </motion.div>
  );
}
