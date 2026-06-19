"use client";
import { useState } from "react";
import Sheet from "../layout/Sheet";
import Field from "../shared/Field";
import { paceToStr, strToPace } from "../shared/utils";

export default function RunModal({ onClose, onSave, existing }) {
  const [type, setType] = useState(existing?.type || "easy");
  const [distance, setDistance] = useState(existing?.distance || "");
  const [paceStr, setPaceStr] = useState(existing?.pace ? paceToStr(existing.pace) : "");
  const [notes, setNotes] = useState(existing?.notes || "");

  const submit = () => {
    if (!distance) return;
    onSave({ type, distance: parseFloat(distance), pace: strToPace(paceStr), notes });
  };

  return (
    <Sheet onClose={onClose} title="Log Run">
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-2">
          {["intervals", "tempo", "easy", "long"].map((tp) => (
            <button key={tp} onClick={() => setType(tp)} className={`mono text-xs uppercase tracking-widest font-bold py-2 rounded-lg transition ${type === tp ? "bg-lime-400 text-stone-950" : "bg-stone-800 text-stone-400"}`}>{tp}</button>
          ))}
        </div>
        <Field label="Distance (km)" val={distance} setVal={setDistance} />
        <div>
          <label className="mono text-[10px] tracking-widest text-stone-500 uppercase mb-1.5 block">Avg Pace (mm:ss)</label>
          <input value={paceStr} onChange={(e) => setPaceStr(e.target.value)} placeholder="5:00" className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none mono" />
        </div>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How'd it feel?" rows={2} className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none text-sm" />
        <button onClick={submit} className="w-full bg-lime-400 text-stone-950 rounded-xl py-3 font-bold">Save Run</button>
      </div>
    </Sheet>
  );
}
