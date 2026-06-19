"use client";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { dayLabel } from "../shared/utils";

export default function MarathonTab({ logs, marathon }) {
  const raceDate = marathon?.raceDate;
  const goalTime = marathon?.goalTime || "3:50:00";

  const daysToRace = raceDate
    ? Math.max(0, Math.ceil((new Date(raceDate) - new Date()) / (1000 * 60 * 60 * 24)))
    : null;

  const weeksToRace = daysToRace ? Math.floor(daysToRace / 7) : null;

  const longRuns = Object.entries(logs)
    .filter(([, v]) => {
      const act = v.training?.actual || v.run;
      if (!act) return false;
      const dist = act.distanceKm || act.distance || 0;
      return dist >= 10;
    })
    .map(([d, v]) => {
      const act = v.training?.actual || v.run || {};
      return { date: d, distance: parseFloat(act.distanceKm || act.distance || 0) };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const weeklyMileage = {};
  Object.entries(logs).forEach(([d, v]) => {
    const act = v.training?.actual || v.run;
    if (!act) return;
    const dist = act.distanceKm || act.distance || 0;
    const weekStart = new Date(d + "T00:00:00");
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
    const wk = weekStart.toISOString().split("T")[0];
    weeklyMileage[wk] = (weeklyMileage[wk] || 0) + parseFloat(dist);
  });
  const mileageData = Object.entries(weeklyMileage)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-16)
    .map(([wk, km]) => ({ week: wk, km: parseFloat(km.toFixed(1)) }));

  return (
    <motion.div
      key="race"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="px-5 space-y-4"
    >
      <div className="bg-gradient-to-br from-stone-900 to-stone-800 rounded-3xl p-6 border border-stone-700 relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-32 h-32 bg-lime-400/5 rounded-full" />
        <div className="relative">
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Marathon</div>
          {daysToRace !== null ? (
            <>
              <div className="flex items-end gap-2 mb-1">
                <span className="mono text-5xl font-extrabold tracking-tighter text-lime-400">{daysToRace}</span>
                <span className="text-lg text-stone-400 mb-1">days to go</span>
              </div>
              <div className="mono text-sm text-stone-500">{weeksToRace} weeks · Goal: {goalTime}</div>
              {raceDate && (
                <div className="mono text-xs text-stone-600 mt-1">Race: {dayLabel(raceDate)}</div>
              )}
            </>
          ) : (
            <div className="text-stone-500">Set your race date in Settings</div>
          )}
        </div>
      </div>

      {daysToRace !== null && daysToRace <= 56 && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl px-5 py-3 text-xs text-amber-300">
          {daysToRace <= 42
            ? "Taper zone: reduce volume and return to full fuelling. Race fresh, not depleted."
            : "Final 6–8 weeks: consider tapering the deficit to race fresh."}
        </div>
      )}

      <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
        <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Long Run Progression</div>
        {longRuns.length > 1 ? (
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={longRuns}>
                <XAxis dataKey="date" hide />
                <YAxis tick={{ fontSize: 10, fill: "#78716c" }} axisLine={false} tickLine={false} width={25} />
                <Tooltip contentStyle={{ background: "#1c1917", border: "1px solid #292524", borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="distance" stroke="#a3e635" strokeWidth={2.5} dot={{ fill: "#a3e635", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-stone-500 text-sm py-6 text-center">Log long runs (10km+) to see progression</div>
        )}
      </div>

      <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
        <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Weekly Volume</div>
        {mileageData.length > 1 ? (
          <div className="h-32 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mileageData}>
                <XAxis dataKey="week" hide />
                <YAxis tick={{ fontSize: 10, fill: "#78716c" }} axisLine={false} tickLine={false} width={25} unit="km" />
                <Tooltip contentStyle={{ background: "#1c1917", border: "1px solid #292524", borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="km" stroke="#a3e635" strokeWidth={2} dot={{ fill: "#a3e635", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-stone-500 text-sm py-6 text-center">Log more runs to see weekly volume</div>
        )}
      </div>

      <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
        <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Race Pace Target</div>
        <div className="flex items-baseline gap-2">
          <span className="mono text-4xl font-extrabold tracking-tighter">5:27</span>
          <span className="mono text-sm text-stone-500">min/km avg for sub-{goalTime}</span>
        </div>
        <div className="mt-3 text-xs text-stone-400 leading-relaxed">
          42.195km @ 5:27/km = 3:49:xx. Build long runs to marathon pace in the last 8 weeks.
        </div>
      </div>
    </motion.div>
  );
}
