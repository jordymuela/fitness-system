"use client";

export default function Field({ label, val, setVal, placeholder }) {
  return (
    <div>
      <label className="mono text-[10px] tracking-widest text-stone-500 uppercase mb-1.5 block">{label}</label>
      <input
        type="number"
        inputMode="decimal"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none mono"
      />
    </div>
  );
}
