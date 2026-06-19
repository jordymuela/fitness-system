"use client";
import { useState, useEffect } from "react";
import { Check } from "lucide-react";

export default function QuickWeight({ current, currentBF, weightSyncedAt, onLog }) {
  const [val, setVal] = useState(current || "");
  const [bf, setBf] = useState(currentBF || "");
  const [editing, setEditing] = useState(!current);

  useEffect(() => {
    setVal(current || "");
    setBf(currentBF || "");
    setEditing(!current);
  }, [current, currentBF]);

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="w-full bg-stone-900 rounded-3xl p-5 border border-stone-800 flex items-center justify-between hover:border-stone-700 transition"
      >
        <div className="text-left">
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">Logged Today</div>
          <div className="mono text-2xl font-bold">
            {current} kg
            {currentBF && <span className="text-stone-500 text-base ml-2">· {currentBF}% BF</span>}
          </div>
          {weightSyncedAt && (
            <div className="mono text-[9px] text-stone-600 mt-1">
              Entered {new Date(weightSyncedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
          )}
        </div>
        <Check size={20} className="text-lime-400" />
      </button>
    );
  }

  return (
    <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
      <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Morning Weigh-In</div>
      <div className="grid grid-cols-2 gap-2 mb-2">
        <div>
          <label className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1.5 block">Weight kg</label>
          <input
            type="number" step="0.1" inputMode="decimal" value={val}
            onChange={(e) => setVal(e.target.value)} placeholder="92.5"
            className="w-full bg-stone-800 text-white rounded-xl px-4 py-3 mono text-lg font-bold border border-stone-700 focus:border-lime-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1.5 block">Body Fat %</label>
          <input
            type="number" step="0.1" inputMode="decimal" value={bf}
            onChange={(e) => setBf(e.target.value)} placeholder="25.0"
            className="w-full bg-stone-800 text-white rounded-xl px-4 py-3 mono text-lg font-bold border border-stone-700 focus:border-lime-400 focus:outline-none"
          />
        </div>
      </div>
      <button
        onClick={() => {
          const w = parseFloat(val);
          const b = parseFloat(bf);
          if (w > 0) {
            onLog(w, b > 0 ? b : null);
            setEditing(false);
          }
        }}
        className="w-full bg-lime-400 text-stone-950 rounded-xl py-3 font-bold mt-1"
      >Log</button>
    </div>
  );
}
