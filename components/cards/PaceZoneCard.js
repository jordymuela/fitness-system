"use client";
import { paceToStr } from "../shared/utils";

const ZONE_COLORS = {
  recovery: "bg-stone-600",
  easy: "bg-sky-400",
  tempo: "bg-amber-400",
  threshold: "bg-orange-400",
  interval: "bg-rose-400",
};

export default function PaceZoneCard({ paceZones, recentRuns }) {
  if (!paceZones?.zones) return null;

  const zones = Object.entries(paceZones.zones);
  const tooFastRuns = (recentRuns || []).filter((r) => {
    if (!r.avgPace || r.type === "intervals" || r.type === "tempo") return false;
    const easyZone = paceZones.zones.easy;
    return easyZone && r.avgPace < easyZone.min && (r.type === "easy" || !r.type);
  });

  return (
    <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
      <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">Pace Zones</div>
      <div className="mono text-xs text-stone-600 mb-4">LT: {paceToStr(paceZones.ltPace)}/km</div>

      <div className="space-y-2 mb-4">
        {zones.map(([name, range]) => (
          <div key={name} className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${ZONE_COLORS[name] || "bg-stone-500"}`} />
            <div className="flex-1 flex items-center justify-between">
              <span className="mono text-xs uppercase tracking-widest text-stone-400">{name}</span>
              <span className="mono text-sm font-bold">
                {paceToStr(range.min)} – {paceToStr(range.max)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {tooFastRuns.length > 0 && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl px-4 py-3">
          <div className="mono text-[10px] tracking-widest text-amber-400 uppercase font-bold mb-1">Easy runs too fast</div>
          {tooFastRuns.slice(0, 3).map((r, i) => (
            <div key={i} className="text-xs text-amber-300">
              {r.date}: {paceToStr(r.avgPace)}/km (should be {paceToStr(paceZones.zones.easy.min)}+)
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
