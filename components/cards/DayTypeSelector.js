"use client";
import { DAY_TYPES } from "../shared/utils";

export default function DayTypeSelector({ value, onChange }) {
  return (
    <div className="bg-stone-900 rounded-3xl p-4 border border-stone-800">
      <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Day Type</div>
      <div className="grid grid-cols-4 gap-1.5">
        {DAY_TYPES.map((dt) => (
          <button
            key={dt.key}
            onClick={() => onChange(dt.key)}
            className={`py-2.5 rounded-xl mono text-[11px] font-bold uppercase tracking-wider transition ${
              value === dt.key
                ? "bg-lime-400 text-stone-950"
                : "bg-stone-800 text-stone-400 hover:bg-stone-700"
            }`}
          >
            {dt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
