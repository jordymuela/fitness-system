"use client";
import { useState } from "react";
import Sheet from "../layout/Sheet";

function SettingsField({ label, value, onChange, placeholder, step }) {
  return (
    <div>
      <label className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1 block">{label}</label>
      <input
        type="number" step={step || "0.1"} inputMode="decimal" value={value || ""}
        onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-stone-800 rounded-xl px-4 py-2.5 mono text-sm border border-stone-700 focus:border-lime-400 focus:outline-none"
      />
    </div>
  );
}

function MacroProfile({ label, profile, onChange }) {
  const update = (key, val) => onChange({ ...profile, [key]: parseInt(val) || 0 });
  return (
    <div className="bg-stone-950 rounded-xl p-3 border border-stone-800">
      <div className="mono text-[10px] tracking-widest text-stone-500 uppercase mb-2">{label}</div>
      <div className="grid grid-cols-4 gap-2">
        <SettingsField label="kcal" value={profile.kcal} onChange={(v) => update("kcal", v)} step="50" />
        <SettingsField label="P (g)" value={profile.p} onChange={(v) => update("p", v)} step="5" />
        <SettingsField label="F (g)" value={profile.f} onChange={(v) => update("f", v)} step="5" />
        <SettingsField label="C (g)" value={profile.c} onChange={(v) => update("c", v)} step="5" />
      </div>
    </div>
  );
}

export default function SettingsModal({ onClose, weightConfig, macroTargets, bodyComp, marathon, paceZones, updateSetting }) {
  const [wc, setWc] = useState({ ...weightConfig });
  const [mt, setMt] = useState({ ...macroTargets });
  const [bc, setBc] = useState({ ...bodyComp });
  const [mr, setMr] = useState({ ...marathon });
  const [pz, setPz] = useState({ ...paceZones });

  const save = async () => {
    await Promise.all([
      updateSetting("weight_config", wc),
      updateSetting("macro_targets", mt),
      updateSetting("body_comp", bc),
      updateSetting("marathon", mr),
      updateSetting("pace_zones", pz),
    ]);
    onClose();
  };

  return (
    <Sheet onClose={onClose} title="Settings">
      <div className="space-y-5 pb-4">
        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Weight Goals</div>
          <div className="grid grid-cols-2 gap-2">
            <SettingsField label="Start Weight (kg)" value={wc.startWeightKg} onChange={(v) => setWc({ ...wc, startWeightKg: parseFloat(v) || 0 })} />
            <SettingsField label="Goal Weight (kg)" value={wc.goalWeightKg} onChange={(v) => setWc({ ...wc, goalWeightKg: parseFloat(v) || 0 })} />
          </div>
        </div>

        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Body Composition</div>
          <div className="grid grid-cols-2 gap-2">
            <SettingsField label="Start BF %" value={bc.startBF} onChange={(v) => setBc({ ...bc, startBF: parseFloat(v) || 0 })} />
            <SettingsField label="Goal BF %" value={bc.goalBF} onChange={(v) => setBc({ ...bc, goalBF: parseFloat(v) || 0 })} />
          </div>
        </div>

        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">
            Macro Targets (from nutritionist)
          </div>
          <div className="space-y-2">
            <MacroProfile label="Rest Day" profile={mt.rest} onChange={(v) => setMt({ ...mt, rest: v })} />
            <MacroProfile label="Easy Day" profile={mt.easy} onChange={(v) => setMt({ ...mt, easy: v })} />
            <MacroProfile label="Quality Day" profile={mt.quality} onChange={(v) => setMt({ ...mt, quality: v })} />
            <MacroProfile label="Long Day" profile={mt.long} onChange={(v) => setMt({ ...mt, long: v })} />
          </div>
        </div>

        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Marathon</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1 block">Race Date</label>
              <input type="date" value={mr.raceDate || ""} onChange={(e) => setMr({ ...mr, raceDate: e.target.value })} className="w-full bg-stone-800 rounded-xl px-4 py-2.5 mono text-sm border border-stone-700 focus:border-lime-400 focus:outline-none" />
            </div>
            <div>
              <label className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1 block">Goal Time</label>
              <input value={mr.goalTime || ""} onChange={(e) => setMr({ ...mr, goalTime: e.target.value })} placeholder="3:50:00" className="w-full bg-stone-800 rounded-xl px-4 py-2.5 mono text-sm border border-stone-700 focus:border-lime-400 focus:outline-none" />
            </div>
          </div>
        </div>

        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Pace Zones</div>
          <SettingsField label="Lactate Threshold Pace (min/km decimal)" value={pz.ltPace} onChange={(v) => setPz({ ...pz, ltPace: parseFloat(v) || 0 })} />
        </div>

        <button onClick={save} className="w-full bg-lime-400 text-stone-950 rounded-xl py-3 font-bold">Save All Settings</button>
      </div>
    </Sheet>
  );
}
