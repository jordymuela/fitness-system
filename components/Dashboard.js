"use client";

import React, { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { TrendingDown, Settings } from "lucide-react";
import { useLogs } from "./hooks/useLogs";
import { useSettings } from "./hooks/useSettings";
import { useWeightTrend } from "./hooks/useWeightTrend";
import { today, dayLabel } from "./shared/utils";
import BottomNav from "./layout/BottomNav";
import TodayTab from "./tabs/TodayTab";
import PlanTab from "./tabs/PlanTab";
import ProgressTab from "./tabs/ProgressTab";
import MarathonTab from "./tabs/MarathonTab";
import FoodModal from "./modals/FoodModal";
import RunModal from "./modals/RunModal";
import LiftModal from "./modals/LiftModal";
import SettingsModal from "./modals/SettingsModal";

export default function Dashboard() {
  const [tab, setTab] = useState("today");
  const [modal, setModal] = useState(null);

  const { logs, loading, updateDay, todayLog, weightHistory } = useLogs();
  const {
    loaded, updateSetting,
    weightConfig, macroTargets, bodyComp, paceZones, marathon, strava,
    getTargetsForDay,
  } = useSettings();

  const trend = useWeightTrend(weightHistory, weightConfig);

  const latestWeight = weightHistory.at(-1)?.weight || weightConfig.startWeightKg;
  const lost = weightConfig.startWeightKg - latestWeight;
  const toGo = latestWeight - weightConfig.goalWeightKg;
  const progress = Math.max(
    0,
    Math.min(100, (lost / (weightConfig.startWeightKg - weightConfig.goalWeightKg)) * 100)
  );

  if (loading || !loaded) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <div className="text-stone-500 text-sm tracking-widest uppercase mono">Loading</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 pb-24">
      <div className="grid-bg fixed inset-0 pointer-events-none" />

      <header className="px-5 pt-8 pb-4 relative">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="mono text-[10px] tracking-[0.2em] text-lime-400 uppercase mb-1">
              JML Fit
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{dayLabel(today())}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="mono text-[10px] tracking-widest text-stone-500 uppercase">Goal</div>
              <div className="mono text-lg font-semibold">{weightConfig.goalWeightKg}kg</div>
            </div>
            <button onClick={() => setModal("settings")} className="text-stone-500 hover:text-lime-400 transition p-1">
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      <section className="px-5 mb-6">
        <div className="bg-gradient-to-br from-lime-400 to-lime-500 text-stone-950 rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-stone-950/10 rounded-full" />
          <div className="relative">
            <div className="mono text-[10px] tracking-[0.2em] uppercase opacity-70 mb-2">Body Recomposition</div>
            <div className="flex items-end gap-3 mb-3">
              <span className="text-5xl font-extrabold tracking-tighter mono">{latestWeight.toFixed(1)}</span>
              <span className="text-xl font-medium mb-1">kg</span>
            </div>
            <div className="flex items-center justify-between mono text-xs mb-2">
              <span>{weightConfig.startWeightKg}kg start</span>
              <span className="font-bold">{toGo > 0 ? `${toGo.toFixed(1)}kg to go` : "GOAL HIT"}</span>
              <span>{weightConfig.goalWeightKg}kg goal</span>
            </div>
            <div className="h-2 bg-stone-950/20 rounded-full overflow-hidden">
              <div className="h-full bg-stone-950 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            {lost > 0 && (
              <div className="mt-3 text-xs font-semibold flex items-center gap-1">
                <TrendingDown size={12} /> {lost.toFixed(1)}kg lost
              </div>
            )}
            {trend.projectedDate && (
              <div className="mt-1 mono text-[10px] opacity-60">
                On track for goal by ~{dayLabel(trend.projectedDate)}
              </div>
            )}
          </div>
        </div>
      </section>

      {strava && (
        <div className="px-5 mb-4">
          <div className="bg-orange-400/10 border border-orange-400/20 rounded-xl px-4 py-2 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-400" />
            <span className="mono text-[10px] tracking-widest text-orange-400 uppercase">Strava Connected</span>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {tab === "today" && (
          <TodayTab
            todayLog={todayLog}
            updateDay={updateDay}
            getTargetsForDay={getTargetsForDay}
            strava={strava}
            setModal={setModal}
          />
        )}
        {tab === "plan" && (
          <PlanTab macroTargets={macroTargets} />
        )}
        {tab === "progress" && (
          <ProgressTab
            logs={logs}
            weightHistory={weightHistory}
            weightConfig={weightConfig}
            trend={trend}
            paceZones={paceZones}
          />
        )}
        {tab === "race" && (
          <MarathonTab logs={logs} marathon={marathon} />
        )}
      </AnimatePresence>

      <BottomNav tab={tab} setTab={setTab} />

      <AnimatePresence>
        {modal === "food" && (
          <FoodModal
            onClose={() => setModal(null)}
            onAdd={(item) => {
              const next = [...(todayLog.food || []), item];
              updateDay(today(), { food: next });
              setModal(null);
            }}
          />
        )}
        {modal === "run" && (
          <RunModal
            onClose={() => setModal(null)}
            onSave={(run) => { updateDay(today(), { run }); setModal(null); }}
            existing={todayLog.run}
          />
        )}
        {modal === "lift" && (
          <LiftModal
            onClose={() => setModal(null)}
            onSave={(lift) => { updateDay(today(), { lift }); setModal(null); }}
            existing={todayLog.lift}
          />
        )}
        {modal === "settings" && (
          <SettingsModal
            onClose={() => setModal(null)}
            weightConfig={weightConfig}
            macroTargets={macroTargets}
            bodyComp={bodyComp}
            marathon={marathon}
            paceZones={paceZones}
            updateSetting={updateSetting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
