"use client";
import { motion } from "framer-motion";
import { AlertTriangle, Download } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { dayLabel, paceToStr } from "../shared/utils";
import PaceZoneCard from "../cards/PaceZoneCard";

export default function ProgressTab({ logs, weightHistory, weightConfig, trend, paceZones }) {
  const { smoothed, ratePerWeek, projectedDate, tooFast, pctPerWeek } = trend;

  const runs = Object.entries(logs)
    .filter(([, v]) => v.run || v.training?.actual)
    .map(([d, v]) => {
      const act = v.training?.actual || v.run || {};
      return { date: d, distance: act.distanceKm || act.distance, avgPace: act.avgPace || act.pace, type: act.type };
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);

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
    .slice(-12)
    .map(([wk, km]) => ({ week: wk, km: parseFloat(km.toFixed(1)) }));

  return (
    <motion.div
      key="progress"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="px-5 space-y-4"
    >
      {tooFast && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl px-5 py-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-amber-400 mt-0.5 shrink-0" />
          <div>
            <div className="font-bold text-amber-300 mb-1">Losing too fast</div>
            <div className="text-xs text-amber-300/80">
              {ratePerWeek}kg/week ({pctPerWeek}% of bodyweight). Recommended: under 1%/week. Consider eating more to protect recovery and muscle.
            </div>
          </div>
        </div>
      )}

      <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
        <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">Weight Trajectory</div>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-xl font-bold">{weightHistory.length} entries</h2>
          {projectedDate && (
            <div className="mono text-xs text-stone-500">
              Goal by ~{dayLabel(projectedDate)}
            </div>
          )}
        </div>
        {smoothed.length > 1 ? (
          <div className="h-48 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={smoothed}>
                <XAxis dataKey="date" hide />
                <YAxis
                  domain={[
                    Math.min(weightConfig.goalWeightKg - 1, ...smoothed.map((w) => w.weight)),
                    Math.max(...smoothed.map((w) => w.weight)) + 0.5,
                  ]}
                  tick={{ fontSize: 10, fill: "#78716c" }}
                  axisLine={false} tickLine={false} width={30}
                />
                <Tooltip contentStyle={{ background: "#1c1917", border: "1px solid #292524", borderRadius: 12, fontSize: 12 }} labelStyle={{ color: "#a8a29e" }} />
                <Line type="monotone" dataKey="weight" stroke="#78716c" strokeWidth={1} dot={{ fill: "#78716c", r: 2 }} name="Raw" />
                <Line type="monotone" dataKey="smoothedWeight" stroke="#a3e635" strokeWidth={2.5} dot={false} name="Trend" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-stone-500 text-sm py-8 text-center">Log weight a few times to see trends</div>
        )}
        {ratePerWeek > 0 && (
          <div className="mt-3 mono text-xs text-stone-500">
            Avg loss: {ratePerWeek} kg/week
          </div>
        )}
      </div>

      {mileageData.length > 0 && (
        <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Weekly Mileage</div>
          <div className="h-32 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mileageData}>
                <XAxis dataKey="week" hide />
                <YAxis tick={{ fontSize: 10, fill: "#78716c" }} axisLine={false} tickLine={false} width={25} />
                <Tooltip contentStyle={{ background: "#1c1917", border: "1px solid #292524", borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="km" stroke="#a3e635" strokeWidth={2} dot={{ fill: "#a3e635", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
        <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Recent Runs</div>
        {runs.length === 0 ? (
          <div className="text-stone-500 text-sm">No runs logged yet</div>
        ) : (
          <div className="space-y-2">
            {runs.map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-stone-800 last:border-0">
                <div>
                  <div className="text-sm font-medium">{dayLabel(r.date)}</div>
                  <div className="mono text-xs text-stone-500 uppercase">{r.type || "run"}</div>
                </div>
                <div className="text-right mono">
                  <div className="font-bold">{r.distance}km</div>
                  <div className="text-xs text-stone-500">{paceToStr(r.avgPace)}/km</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PaceZoneCard paceZones={paceZones} recentRuns={runs} />

      <a
        href="/api/export?days=7"
        download
        className="flex items-center justify-center gap-2 bg-stone-900 border border-stone-800 rounded-2xl py-3 text-sm font-semibold text-stone-300 hover:border-lime-400/30 transition"
      >
        <Download size={16} /> Export Last 7 Days (CSV)
      </a>
    </motion.div>
  );
}
