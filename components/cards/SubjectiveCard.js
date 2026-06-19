"use client";
import { Moon, Zap, Heart } from "lucide-react";

function RatingButton({ value, selected, onClick, max = 5 }) {
  return (
    <button
      onClick={onClick}
      className={`w-8 h-8 rounded-lg mono text-sm font-bold transition ${
        selected ? "bg-lime-400 text-stone-950" : "bg-stone-800 text-stone-400 hover:bg-stone-700"
      }`}
    >
      {value}
    </button>
  );
}

function SubjectiveRow({ icon: Icon, label, value, onChange, isSleep }) {
  if (isSleep) {
    return (
      <div className="flex items-center gap-3">
        <Icon size={16} className="text-stone-500 shrink-0" />
        <div className="flex-1">
          <div className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1">{label}</div>
          <input
            type="number" step="0.5" inputMode="decimal" value={value || ""}
            onChange={(e) => onChange(parseFloat(e.target.value) || null)}
            placeholder="7.5"
            className="w-20 bg-stone-800 rounded-lg px-3 py-1.5 mono text-sm border border-stone-700 focus:border-lime-400 focus:outline-none"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Icon size={16} className="text-stone-500 shrink-0" />
      <div className="flex-1">
        <div className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1">{label}</div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <RatingButton key={n} value={n} selected={value === n} onClick={() => onChange(n)} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SubjectiveCard({ subjective, onChange }) {
  const data = subjective || {};

  const update = (key, val) => {
    onChange({ ...data, [key]: val });
  };

  return (
    <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800 space-y-4">
      <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">Recovery Check</div>
      <SubjectiveRow icon={Moon} label="Sleep (hours)" value={data.sleepHrs} onChange={(v) => update("sleepHrs", v)} isSleep />
      <SubjectiveRow icon={Zap} label="Energy" value={data.energy} onChange={(v) => update("energy", v)} />
      <SubjectiveRow icon={Heart} label="Soreness" value={data.soreness} onChange={(v) => update("soreness", v)} />
    </div>
  );
}
