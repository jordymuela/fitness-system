"use client";
import { useState, useEffect } from "react";
import { Camera, Sparkles, Pencil, Loader2, Heart } from "lucide-react";
import Sheet from "../layout/Sheet";
import Field from "../shared/Field";

function ConfidenceBadge({ level }) {
  const styles = {
    high: "bg-lime-400/15 text-lime-400 border-lime-400/30",
    medium: "bg-amber-400/15 text-amber-400 border-amber-400/30",
    low: "bg-rose-400/15 text-rose-400 border-rose-400/30",
  };
  return (
    <div className={`mono text-[9px] tracking-widest uppercase font-bold px-2 py-1 rounded-full border ${styles[level] || styles.medium}`}>{level || "med"}</div>
  );
}

function EditableMacro({ label, val, onChange }) {
  return (
    <div className="bg-stone-900 rounded-lg p-2.5 border border-stone-700">
      <div className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1">{label}</div>
      <input type="number" inputMode="numeric" value={val} onChange={(e) => onChange(parseInt(e.target.value) || 0)} className="w-full bg-transparent mono font-bold text-base outline-none" />
    </div>
  );
}

export default function FoodModal({ onClose, onAdd }) {
  const [mode, setMode] = useState("photo");
  const [analyzing, setAnalyzing] = useState(false);
  const [photoResult, setPhotoResult] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [textDesc, setTextDesc] = useState("");
  const [favorites, setFavorites] = useState([]);

  const [name, setName] = useState("");
  const [cal, setCal] = useState("");
  const [p, setP] = useState("");
  const [f, setF] = useState("");
  const [c, setC] = useState("");

  useEffect(() => {
    fetch("/api/favorites").then((r) => r.json()).then((d) => setFavorites(d.favorites || [])).catch(() => {});
  }, []);

  const quickDefaults = [
    { name: "Chicken breast 200g", cal: 330, p: 62, f: 7, c: 0 },
    { name: "Rice 100g (dry)", cal: 360, p: 7, f: 1, c: 78 },
    { name: "Eggs ×3", cal: 220, p: 19, f: 15, c: 1 },
    { name: "Greek yogurt 200g", cal: 120, p: 18, f: 3, c: 8 },
    { name: "Whey scoop", cal: 120, p: 24, f: 2, c: 3 },
    { name: "Banana", cal: 105, p: 1, f: 0, c: 27 },
  ];

  const quickItems = favorites.length > 0
    ? favorites.map((fav) => ({ name: fav.name, cal: fav.cal, p: fav.protein_g, f: fav.fat_g, c: fav.carbs_g, isFav: true }))
    : quickDefaults;

  const submitCustom = () => {
    if (!name || !cal) return;
    onAdd({ name, cal: parseInt(cal) || 0, p: parseInt(p) || 0, f: parseInt(f) || 0, c: parseInt(c) || 0 });
  };

  const saveFavorite = async (item) => {
    await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: item.name, cal: item.cal, protein_g: item.p, fat_g: item.f, carbs_g: item.c }),
    });
  };

  const fileToBase64 = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(",")[1]);
    r.onerror = () => rej(new Error("read failed"));
    r.readAsDataURL(file);
  });

  const analyzePhoto = async (file) => {
    setAnalyzing(true);
    try {
      const base64 = await fileToBase64(file);
      setPhotoPreview(`data:${file.type};base64,${base64}`);
      const r = await fetch("/api/analyze-food", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: base64, mediaType: file.type }) });
      if (!r.ok) throw new Error(`API ${r.status}`);
      const parsed = await r.json();
      if (parsed.error) throw new Error(parsed.error);
      setPhotoResult(parsed);
    } catch (e) {
      setPhotoResult({ name: "", items: [], cal: 0, p: 0, f: 0, c: 0, confidence: "low", note: "Couldn't auto-analyze. Fill in manually." });
    } finally { setAnalyzing(false); }
  };

  const analyzeText = async () => {
    if (!textDesc.trim()) return;
    setAnalyzing(true);
    try {
      const r = await fetch("/api/analyze-food", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description: textDesc }) });
      if (!r.ok) throw new Error(`API ${r.status}`);
      const parsed = await r.json();
      if (parsed.error) throw new Error(parsed.error);
      setPhotoResult(parsed);
    } catch (e) {
      setPhotoResult({ name: textDesc, items: [], cal: 0, p: 0, f: 0, c: 0, confidence: "low", note: "Couldn't estimate. Fill in manually." });
    } finally { setAnalyzing(false); }
  };

  if (photoResult) {
    return (
      <Sheet onClose={onClose} title="Review & Confirm">
        <div className="space-y-4">
          {photoPreview && <img src={photoPreview} alt="meal" className="w-full h-48 object-cover rounded-2xl" />}
          <div className="bg-stone-800 rounded-2xl p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <input value={photoResult.name} onChange={(e) => setPhotoResult({ ...photoResult, name: e.target.value })} className="w-full bg-transparent font-bold text-lg outline-none border-b border-transparent focus:border-lime-400 pb-1" placeholder="Meal name" />
                {photoResult.items?.length > 0 && <div className="text-xs text-stone-400 mt-1.5">{photoResult.items.join(" · ")}</div>}
              </div>
              <ConfidenceBadge level={photoResult.confidence} />
            </div>
            <div className="grid grid-cols-4 gap-2 mt-4">
              <EditableMacro label="kcal" val={photoResult.cal} onChange={(v) => setPhotoResult({ ...photoResult, cal: v })} />
              <EditableMacro label="P" val={photoResult.p} onChange={(v) => setPhotoResult({ ...photoResult, p: v })} />
              <EditableMacro label="F" val={photoResult.f} onChange={(v) => setPhotoResult({ ...photoResult, f: v })} />
              <EditableMacro label="C" val={photoResult.c} onChange={(v) => setPhotoResult({ ...photoResult, c: v })} />
            </div>
            {photoResult.note && <div className="mt-3 pt-3 border-t border-stone-700 text-xs text-stone-400 italic">{photoResult.note}</div>}
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setPhotoResult(null); setPhotoPreview(null); setTextDesc(""); }} className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl py-3 font-semibold">Retry</button>
            <button
              onClick={() => {
                const item = { name: photoResult.name || "Meal", cal: parseInt(photoResult.cal) || 0, p: parseInt(photoResult.p) || 0, f: parseInt(photoResult.f) || 0, c: parseInt(photoResult.c) || 0 };
                onAdd(item);
              }}
              className="flex-1 bg-lime-400 text-stone-950 rounded-xl py-3 font-bold"
            >Log it</button>
          </div>
          <button onClick={() => saveFavorite(photoResult)} className="w-full bg-stone-800 hover:bg-stone-700 rounded-xl py-2.5 text-sm font-semibold text-stone-300 flex items-center justify-center gap-2">
            <Heart size={14} /> Save to Favorites
          </button>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet onClose={onClose} title="Add Food">
      <div className="grid grid-cols-3 gap-1.5 mb-5 bg-stone-800 p-1 rounded-xl">
        {[
          { k: "photo", l: "Photo", i: Camera },
          { k: "quick", l: "Quick", i: Sparkles },
          { k: "custom", l: "Custom", i: Pencil },
        ].map(({ k, l, i: Icon }) => (
          <button key={k} onClick={() => setMode(k)} className={`flex items-center justify-center gap-1.5 py-2 rounded-lg mono text-[11px] font-bold uppercase tracking-wider transition ${mode === k ? "bg-lime-400 text-stone-950" : "text-stone-400"}`}>
            <Icon size={13} strokeWidth={2.5} /> {l}
          </button>
        ))}
      </div>

      {mode === "photo" && (
        <div className="space-y-4">
          {analyzing ? (
            <div className="bg-stone-800 rounded-2xl p-8 flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-lime-400" size={32} />
              <div className="mono text-[11px] tracking-widest uppercase text-stone-400">Analyzing...</div>
            </div>
          ) : (
            <>
              <label className="block">
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && analyzePhoto(e.target.files[0])} />
                <div className="bg-gradient-to-br from-lime-400 to-lime-500 text-stone-950 rounded-2xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:scale-[1.02] transition">
                  <Camera size={32} strokeWidth={2.5} />
                  <div className="font-bold">Take photo of meal</div>
                  <div className="mono text-[10px] tracking-widest uppercase opacity-70">Auto calorie + macro estimate</div>
                </div>
              </label>
              <label className="block">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && analyzePhoto(e.target.files[0])} />
                <div className="bg-stone-800 hover:bg-stone-700 rounded-xl py-3 text-center font-semibold cursor-pointer transition text-sm">Choose from library</div>
              </label>
              <div className="pt-3 border-t border-stone-800">
                <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Or describe it (EN/IT)</div>
                <textarea value={textDesc} onChange={(e) => setTextDesc(e.target.value)} placeholder="e.g. 2 eggs, 100g oats with banana / 2 uova, 100g avena con banana" rows={2} className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none text-sm" />
                <button onClick={analyzeText} disabled={!textDesc.trim()} className="w-full mt-2 bg-stone-800 disabled:opacity-30 text-lime-400 border border-lime-400/30 rounded-xl py-2.5 font-semibold text-sm">Estimate from description</button>
              </div>
            </>
          )}
        </div>
      )}

      {mode === "quick" && (
        <div className="space-y-3">
          {favorites.length > 0 && <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">Your Favorites</div>}
          <div className="grid grid-cols-2 gap-2">
            {quickItems.map((q, i) => (
              <button key={i} onClick={() => onAdd(q)} className="bg-stone-800 hover:bg-stone-700 rounded-xl p-3 text-left text-xs transition">
                <div className="font-semibold mb-1 flex items-center gap-1">
                  {q.isFav && <Heart size={10} className="text-rose-400" />}
                  {q.name}
                </div>
                <div className="mono text-stone-400">{q.cal}kcal · {q.p}p</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === "custom" && (
        <div className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Food name" className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none" />
          <div className="grid grid-cols-2 gap-2">
            <Field label="kcal" val={cal} setVal={setCal} />
            <Field label="protein g" val={p} setVal={setP} />
            <Field label="fat g" val={f} setVal={setF} />
            <Field label="carbs g" val={c} setVal={setC} />
          </div>
          <button onClick={submitCustom} className="w-full bg-lime-400 text-stone-950 rounded-xl py-3 font-bold mt-2">Add</button>
        </div>
      )}
    </Sheet>
  );
}
