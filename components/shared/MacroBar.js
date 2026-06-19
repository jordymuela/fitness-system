"use client";

export default function MacroBar({ label, val, target, color }) {
  const pct = Math.min(100, (val / target) * 100);
  return (
    <div>
      <div className="mono text-[10px] tracking-widest text-stone-500 uppercase mb-1.5">{label}</div>
      <div className="mono text-base font-bold mb-1.5">
        {val}<span className="text-stone-600 text-xs">/{target}g</span>
      </div>
      <div className="h-1 bg-stone-800 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
