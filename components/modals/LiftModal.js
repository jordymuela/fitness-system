"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import Sheet from "../layout/Sheet";
import Field from "../shared/Field";

export default function LiftModal({ onClose, onSave, existing }) {
  const [exercises, setExercises] = useState(existing?.exercises || []);
  const [name, setName] = useState("");
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [sets, setSets] = useState("");

  const add = () => {
    if (!name) return;
    setExercises([...exercises, { name, weight: parseFloat(weight) || 0, reps: parseInt(reps) || 0, sets: parseInt(sets) || 0 }]);
    setName(""); setWeight(""); setReps(""); setSets("");
  };

  return (
    <Sheet onClose={onClose} title="Log Strength">
      <div className="space-y-2 mb-4">
        {exercises.map((e, i) => (
          <div key={i} className="bg-stone-800 rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm">{e.name}</div>
              <div className="mono text-xs text-stone-400">{e.sets}×{e.reps} @ {e.weight}kg</div>
            </div>
            <button onClick={() => setExercises(exercises.filter((_, idx) => idx !== i))} className="text-stone-500 hover:text-rose-400"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="space-y-3 pt-3 border-t border-stone-800">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Exercise (e.g. Squat)" className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none" />
        <div className="grid grid-cols-3 gap-2">
          <Field label="Sets" val={sets} setVal={setSets} />
          <Field label="Reps" val={reps} setVal={setReps} />
          <Field label="Weight kg" val={weight} setVal={setWeight} />
        </div>
        <button onClick={add} className="w-full bg-stone-800 text-lime-400 border border-lime-400/30 rounded-xl py-2.5 font-semibold">+ Add Exercise</button>
        <button onClick={() => exercises.length > 0 && onSave({ exercises })} disabled={exercises.length === 0} className="w-full bg-lime-400 disabled:opacity-30 text-stone-950 rounded-xl py-3 font-bold">Save Session</button>
      </div>
    </Sheet>
  );
}
