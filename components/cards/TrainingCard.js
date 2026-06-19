"use client";
import { Check, ChevronRight, Activity, Dumbbell, RefreshCw } from "lucide-react";
import { paceToStr } from "../shared/utils";
import { useState } from "react";

export default function TrainingCard({ day, dayType, strava, onRun, onLift, onUpdate }) {
  const [syncing, setSyncing] = useState(false);
  const stravaActivity = day.training?.actual;
  const hasActivity = !!stravaActivity || !!day.run || !!day.lift;

  const syncStrava = async () => {
    setSyncing(true);
    try {
      await fetch("/api/strava/sync", { method: "POST" });
      window.location.reload();
    } catch (e) {
      console.error(e);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className={`rounded-3xl p-5 border ${hasActivity ? "bg-lime-400/5 border-lime-400/30" : "bg-stone-900 border-stone-800"}`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">Training</div>
          <h2 className="text-xl font-bold">
            {stravaActivity?.name || (dayType === "rest" ? "Rest Day" : "Log Session")}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {strava && (
            <button
              onClick={syncStrava}
              disabled={syncing}
              className="text-stone-500 hover:text-lime-400 transition p-1"
              title="Sync Strava"
            >
              <RefreshCw size={16} className={syncing ? "animate-spin" : ""} />
            </button>
          )}
          {hasActivity && <div className="bg-lime-400 text-stone-950 rounded-full p-2"><Check size={16} strokeWidth={3} /></div>}
        </div>
      </div>

      {stravaActivity && (
        <div className="bg-stone-800/50 rounded-2xl p-4 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="mono text-[9px] tracking-widest text-orange-400 uppercase font-bold px-2 py-0.5 rounded-full bg-orange-400/10 border border-orange-400/30">
              Strava
            </div>
            <span className="mono text-[10px] text-stone-500 uppercase">{stravaActivity.type}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mono text-sm">
            <div>
              <div className="text-[9px] tracking-widest text-stone-500 uppercase">Distance</div>
              <div className="font-bold">{stravaActivity.distanceKm}km</div>
            </div>
            <div>
              <div className="text-[9px] tracking-widest text-stone-500 uppercase">Pace</div>
              <div className="font-bold">{paceToStr(stravaActivity.avgPace)}/km</div>
            </div>
            {stravaActivity.avgHr && (
              <div>
                <div className="text-[9px] tracking-widest text-stone-500 uppercase">Avg HR</div>
                <div className="font-bold">{stravaActivity.avgHr} bpm</div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <button onClick={onRun} className="w-full bg-stone-800 hover:bg-stone-700 rounded-2xl p-4 flex items-center justify-between transition">
          <div className="flex items-center gap-3">
            <Activity size={20} className="text-lime-400" />
            <div className="text-left">
              <div className="font-semibold">{day.run ? "Edit run" : "Log run"}</div>
              {day.run && <div className="mono text-xs text-stone-400">{day.run.distance}km · {paceToStr(day.run.pace)}/km</div>}
            </div>
          </div>
          <ChevronRight size={18} className="text-stone-500" />
        </button>

        <button onClick={onLift} className="w-full bg-stone-800 hover:bg-stone-700 rounded-2xl p-4 flex items-center justify-between transition">
          <div className="flex items-center gap-3">
            <Dumbbell size={20} className="text-lime-400" />
            <div className="text-left">
              <div className="font-semibold">{day.lift ? "Edit session" : "Log strength"}</div>
              {day.lift && <div className="mono text-xs text-stone-400">{(day.lift.exercises || []).length} exercises</div>}
            </div>
          </div>
          <ChevronRight size={18} className="text-stone-500" />
        </button>

        {dayType === "rest" && (
          <button
            onClick={() => onUpdate({ rested: !day.rested })}
            className={`w-full rounded-2xl p-4 flex items-center justify-between transition ${day.rested ? "bg-lime-400/10" : "bg-stone-800 hover:bg-stone-700"}`}
          >
            <div className="text-left">
              <div className="font-semibold">{day.rested ? "Recovery logged" : "Mark recovered"}</div>
              <div className="mono text-xs text-stone-500">Rest is a weapon</div>
            </div>
            <Check size={18} className={day.rested ? "text-lime-400" : "text-stone-500"} />
          </button>
        )}
      </div>
    </div>
  );
}
