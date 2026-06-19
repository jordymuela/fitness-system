"use client";
import { useState } from "react";
import { Plus, Trash2, Droplets } from "lucide-react";

const COMMON_GELS = [
  { item: "Gel (25g carbs)", carbsG: 25 },
  { item: "Gel (30g carbs)", carbsG: 30 },
  { item: "Sports drink 500ml", carbsG: 35 },
  { item: "Energy chew ×3", carbsG: 24 },
  { item: "Banana", carbsG: 27 },
  { item: "Date ×2", carbsG: 36 },
];

export default function InRunFuelCard({ fuelLog, durationMin, targetCarbsPerHour, onChange }) {
  const [showAdd, setShowAdd] = useState(false);
  const [customItem, setCustomItem] = useState("");
  const [customCarbs, setCustomCarbs] = useState("");
  const [customTime, setCustomTime] = useState("");

  const entries = fuelLog || [];
  const totalCarbs = entries.reduce((s, e) => s + (e.carbsG || 0), 0);
  const hours = (durationMin || 60) / 60;
  const carbsPerHour = hours > 0 ? (totalCarbs / hours).toFixed(0) : 0;
  const target = targetCarbsPerHour || 60;

  const addEntry = (item, carbsG, timeMin) => {
    const next = [...entries, { item, carbsG, timeMin: timeMin || null }];
    onChange(next);
    setShowAdd(false);
    setCustomItem("");
    setCustomCarbs("");
    setCustomTime("");
  };

  const removeEntry = (i) => {
    onChange(entries.filter((_, idx) => idx !== i));
  };

  return (
    <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">In-Run Fuel</div>
          <div className="flex items-baseline gap-2">
            <span className="mono text-2xl font-extrabold">{carbsPerHour}</span>
            <span className="mono text-sm text-stone-500">/ {target} g/hr</span>
          </div>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="bg-lime-400 text-stone-950 rounded-full p-2 hover:scale-105 transition">
          <Plus size={16} strokeWidth={3} />
        </button>
      </div>

      <div className="h-1.5 bg-stone-800 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full transition-all ${parseInt(carbsPerHour) >= target ? "bg-lime-400" : "bg-amber-400"}`}
          style={{ width: `${Math.min(100, (parseInt(carbsPerHour) / target) * 100)}%` }}
        />
      </div>

      {entries.length > 0 && (
        <div className="space-y-1.5 mb-3">
          {entries.map((e, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Droplets size={12} className="text-sky-400" />
                <span className="text-stone-300">{e.item}</span>
                {e.timeMin && <span className="mono text-[10px] text-stone-600">@{e.timeMin}min</span>}
              </div>
              <div className="flex items-center gap-2">
                <span className="mono text-xs text-stone-500">{e.carbsG}g</span>
                <button onClick={() => removeEntry(i)} className="text-stone-600 hover:text-rose-400"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="pt-3 border-t border-stone-800 space-y-2">
          <div className="grid grid-cols-3 gap-1.5">
            {COMMON_GELS.map((g, i) => (
              <button key={i} onClick={() => addEntry(g.item, g.carbsG)} className="bg-stone-800 hover:bg-stone-700 rounded-lg p-2 text-left text-[11px] transition">
                <div className="font-semibold truncate">{g.item}</div>
                <div className="mono text-stone-500">{g.carbsG}g</div>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2">
            <input value={customItem} onChange={(e) => setCustomItem(e.target.value)} placeholder="Item" className="col-span-1 bg-stone-800 rounded-lg px-3 py-2 text-sm border border-stone-700 focus:border-lime-400 focus:outline-none" />
            <input type="number" value={customCarbs} onChange={(e) => setCustomCarbs(e.target.value)} placeholder="g carbs" className="bg-stone-800 rounded-lg px-3 py-2 text-sm mono border border-stone-700 focus:border-lime-400 focus:outline-none" />
            <button
              onClick={() => customItem && customCarbs && addEntry(customItem, parseInt(customCarbs), parseInt(customTime) || null)}
              className="bg-lime-400 text-stone-950 rounded-lg py-2 font-bold text-sm"
            >Add</button>
          </div>
        </div>
      )}
    </div>
  );
}
