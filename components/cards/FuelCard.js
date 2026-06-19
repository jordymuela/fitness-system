"use client";
import { Plus, X, AlertTriangle } from "lucide-react";
import MacroBar from "../shared/MacroBar";

export default function FuelCard({ food, targets, dayType, onAddFood, onRemoveFood }) {
  const foodTotal = (food || []).reduce(
    (a, f) => ({ cal: a.cal + (f.cal || 0), p: a.p + (f.p || 0), f: a.f + (f.f || 0), c: a.c + (f.c || 0) }),
    { cal: 0, p: 0, f: 0, c: 0 }
  );

  const isHardDay = dayType === "quality" || dayType === "long";
  const underFueled = isHardDay && targets?.kcal && foodTotal.cal > 0 && foodTotal.cal < targets.kcal * 0.8;

  return (
    <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">Fuel</div>
          <h2 className="text-xl font-bold">Today's Intake</h2>
        </div>
        <button onClick={onAddFood} className="bg-lime-400 text-stone-950 rounded-full p-2.5 hover:scale-105 transition">
          <Plus size={18} strokeWidth={3} />
        </button>
      </div>

      {underFueled && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl px-4 py-3 mb-4 flex items-start gap-2">
          <AlertTriangle size={16} className="text-amber-400 mt-0.5 shrink-0" />
          <div className="text-xs text-amber-300">
            Under-fuelled for today's {dayType} session. Consider eating more to support recovery.
          </div>
        </div>
      )}

      <div className="mb-4">
        <div className="flex items-baseline justify-between mb-2">
          <span className="mono text-3xl font-extrabold tracking-tighter">{foodTotal.cal}</span>
          <span className="mono text-sm text-stone-500">/ {targets?.kcal || "—"} kcal</span>
        </div>
        <div className="h-1.5 bg-stone-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-lime-400 transition-all"
            style={{ width: `${targets?.kcal ? Math.min(100, (foodTotal.cal / targets.kcal) * 100) : 0}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <MacroBar label="Protein" val={foodTotal.p} target={targets?.p || 180} color="bg-rose-400" />
        <MacroBar label="Fat" val={foodTotal.f} target={targets?.f || 65} color="bg-amber-400" />
        <MacroBar label="Carbs" val={foodTotal.c} target={targets?.c || 200} color="bg-sky-400" />
      </div>

      {(food || []).length > 0 && (
        <div className="mt-4 pt-4 border-t border-stone-800 space-y-1.5">
          {food.map((f, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-stone-300">{f.name}</span>
              <div className="flex items-center gap-2">
                <span className="mono text-stone-500 text-xs">{f.cal}kcal</span>
                <button onClick={() => onRemoveFood(i)} className="text-stone-600 hover:text-rose-400 transition">
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
