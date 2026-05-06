"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Dumbbell,
  TrendingDown,
  Flame,
  Plus,
  Check,
  ChevronRight,
  Calendar,
  X,
  Trash2,
  Camera,
  Loader2,
  Pencil,
  Sparkles,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

// --- CONFIG ---
const TARGETS = {
  startWeight: 97.55,
  goalWeight: 82,
  startPace: 5.33,
  goalPace: 5.0,
  startBF: 30,
  goalBF: 15,
  phase1End: 89,
  phases: {
    1: {
      name: "Aggressive Cut",
      duration: "Weeks 1–12",
      calories: 2000,
      protein: 210,
      fat: 60,
      carbs: 175,
      deficit: 750,
    },
    2: {
      name: "Steady Cut",
      duration: "Weeks 13–24",
      calories: 2200,
      protein: 195,
      fat: 65,
      carbs: 215,
      deficit: 500,
    },
  },
};

const WEEKLY_PLAN = [
  { day: "Mon", type: "lift", label: "Strength A — Lower" },
  { day: "Tue", type: "run", label: "Intervals — 5×1km" },
  { day: "Wed", type: "lift", label: "Strength B — Upper" },
  { day: "Thu", type: "run", label: "Tempo — 5–6km" },
  { day: "Fri", type: "rest", label: "Rest / Easy 30min" },
  { day: "Sat", type: "run", label: "Long Run — 12–16km" },
  { day: "Sun", type: "lift", label: "Strength C — Full Body" },
];

// --- UTILS ---
const today = () => new Date().toISOString().split("T")[0];
const dayLabel = (iso) => {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};
const paceToStr = (p) => {
  if (!p) return "—";
  const m = Math.floor(p);
  const s = Math.round((p - m) * 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};
const strToPace = (s) => {
  if (!s) return null;
  const [m, sec] = s.split(":").map(Number);
  return m + (sec || 0) / 60;
};

// --- API ---
const fetchLogs = async () => {
  const r = await fetch("/api/logs");
  const d = await r.json();
  return d.logs || {};
};
const writeDay = async (date, patch) => {
  await fetch("/api/logs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, patch }),
  });
};

// --- MAIN ---
export default function Dashboard() {
  const [tab, setTab] = useState("today");
  const [logs, setLogs] = useState({});
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    (async () => {
      const data = await fetchLogs();
      setLogs(data);
      setLoading(false);
    })();
  }, []);

  const updateDay = async (date, patch) => {
    const next = { ...logs, [date]: { ...(logs[date] || {}), ...patch } };
    setLogs(next);
    await writeDay(date, patch);
  };

  const t = logs[today()] || {};
  const foodTotal = (t.food || []).reduce(
    (a, f) => ({
      cal: a.cal + (f.cal || 0),
      p: a.p + (f.p || 0),
      f: a.f + (f.f || 0),
      c: a.c + (f.c || 0),
    }),
    { cal: 0, p: 0, f: 0, c: 0 }
  );

  const weightHistory = Object.entries(logs)
    .filter(([_, v]) => v.weight)
    .map(([d, v]) => ({ date: d, weight: v.weight, bf: v.bf }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const latestWeight = weightHistory.at(-1)?.weight || TARGETS.startWeight;
  const lost = TARGETS.startWeight - latestWeight;
  const toGo = latestWeight - TARGETS.goalWeight;
  const progress = Math.max(
    0,
    Math.min(
      100,
      ((TARGETS.startWeight - latestWeight) /
        (TARGETS.startWeight - TARGETS.goalWeight)) *
        100
    )
  );

  const activePhase = latestWeight > TARGETS.phase1End ? 1 : 2;
  const phase = TARGETS.phases[activePhase];

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <div className="text-stone-500 text-sm tracking-widest uppercase mono">
          Loading
        </div>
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
              Phase {activePhase} ▸ {phase.name}
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              {dayLabel(today())}
            </h1>
          </div>
          <div className="text-right">
            <div className="mono text-[10px] tracking-widest text-stone-500 uppercase">
              Goal
            </div>
            <div className="mono text-lg font-semibold">
              {TARGETS.goalWeight}kg
            </div>
          </div>
        </div>
      </header>

      <section className="px-5 mb-6">
        <div className="bg-gradient-to-br from-lime-400 to-lime-500 text-stone-950 rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-stone-950/10 rounded-full" />
          <div className="relative">
            <div className="mono text-[10px] tracking-[0.2em] uppercase opacity-70 mb-2">
              Body Recomposition
            </div>
            <div className="flex items-end gap-3 mb-3">
              <span className="text-5xl font-extrabold tracking-tighter mono">
                {latestWeight.toFixed(1)}
              </span>
              <span className="text-xl font-medium mb-1">kg</span>
            </div>
            <div className="flex items-center justify-between mono text-xs mb-2">
              <span>{TARGETS.startWeight}kg start</span>
              <span className="font-bold">
                {toGo > 0 ? `${toGo.toFixed(1)}kg to go` : "GOAL HIT"}
              </span>
              <span>{TARGETS.goalWeight}kg goal</span>
            </div>
            <div className="h-2 bg-stone-950/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-stone-950 rounded-full"
              />
            </div>
            {lost > 0 && (
              <div className="mt-3 text-xs font-semibold flex items-center gap-1">
                <TrendingDown size={12} /> {lost.toFixed(1)}kg lost
              </div>
            )}
          </div>
        </div>
      </section>

      <AnimatePresence mode="wait">
        {tab === "today" && (
          <motion.div
            key="today"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-5 space-y-4"
          >
            <QuickWeight
              current={t.weight}
              currentBF={t.bf}
              onLog={(w, b) => updateDay(today(), { weight: w, bf: b })}
            />

            <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">
                    Fuel
                  </div>
                  <h2 className="text-xl font-bold">Today's Intake</h2>
                </div>
                <button
                  onClick={() => setModal("food")}
                  className="bg-lime-400 text-stone-950 rounded-full p-2.5 hover:scale-105 transition"
                >
                  <Plus size={18} strokeWidth={3} />
                </button>
              </div>

              <div className="mb-4">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="mono text-3xl font-extrabold tracking-tighter">
                    {foodTotal.cal}
                  </span>
                  <span className="mono text-sm text-stone-500">
                    / {phase.calories} kcal
                  </span>
                </div>
                <div className="h-1.5 bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-lime-400 transition-all"
                    style={{
                      width: `${Math.min(100, (foodTotal.cal / phase.calories) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <MacroBar label="Protein" val={foodTotal.p} target={phase.protein} color="bg-rose-400" />
                <MacroBar label="Fat" val={foodTotal.f} target={phase.fat} color="bg-amber-400" />
                <MacroBar label="Carbs" val={foodTotal.c} target={phase.carbs} color="bg-sky-400" />
              </div>

              {(t.food || []).length > 0 && (
                <div className="mt-4 pt-4 border-t border-stone-800 space-y-1.5">
                  {t.food.map((f, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-stone-300">{f.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="mono text-stone-500 text-xs">{f.cal}kcal</span>
                        <button
                          onClick={() => {
                            const next = t.food.filter((_, idx) => idx !== i);
                            updateDay(today(), { food: next });
                          }}
                          className="text-stone-600 hover:text-rose-400 transition"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <TrainingCard
              day={t}
              plan={WEEKLY_PLAN[(new Date().getDay() + 6) % 7]}
              onRun={() => setModal("run")}
              onLift={() => setModal("lift")}
              onUpdate={(patch) => updateDay(today(), patch)}
            />
          </motion.div>
        )}

        {tab === "plan" && (
          <motion.div
            key="plan"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-5 space-y-3"
          >
            <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">
              Weekly Protocol
            </div>
            {WEEKLY_PLAN.map((p, i) => {
              const isToday = i === (new Date().getDay() + 6) % 7;
              return (
                <div
                  key={p.day}
                  className={`rounded-2xl p-4 border transition ${
                    isToday
                      ? "bg-lime-400 text-stone-950 border-lime-400"
                      : "bg-stone-900 border-stone-800"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`mono text-xs font-bold tracking-widest uppercase ${isToday ? "" : "text-stone-500"}`}>
                      {p.day}
                    </div>
                    <div className="flex-1">
                      <div className={`text-[10px] mono uppercase tracking-widest ${isToday ? "opacity-60" : "text-stone-600"}`}>
                        {p.type}
                      </div>
                      <div className="font-semibold">{p.label}</div>
                    </div>
                    {isToday && <span className="mono text-[10px] font-bold tracking-widest">TODAY</span>}
                  </div>
                </div>
              );
            })}

            <div className="mt-6 space-y-3">
              <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Cut Protocol</div>
              {[1, 2].map((pNum) => {
                const p = TARGETS.phases[pNum];
                const isActive = pNum === activePhase;
                return (
                  <div
                    key={pNum}
                    className={`rounded-2xl p-4 border transition ${
                      isActive ? "bg-stone-900 border-lime-400/40" : "bg-stone-900/50 border-stone-800 opacity-60"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="mono text-[10px] tracking-widest text-stone-500 uppercase mb-0.5">
                          Phase {pNum} · {p.duration}
                        </div>
                        <div className="font-bold">{p.name}</div>
                      </div>
                      {isActive && (
                        <span className="mono text-[10px] font-bold tracking-widest text-lime-400">ACTIVE</span>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-2 mono">
                      <Stat label="kcal" val={p.calories} unit="" />
                      <Stat label="P" val={p.protein} unit="g" />
                      <Stat label="F" val={p.fat} unit="g" />
                      <Stat label="C" val={p.carbs} unit="g" />
                    </div>
                    <div className="mt-3 mono text-[10px] tracking-widest text-stone-500 uppercase">
                      −{p.deficit} kcal/day deficit
                    </div>
                  </div>
                );
              })}
              <div className="bg-stone-900 rounded-2xl p-4 border border-stone-800 text-xs text-stone-400 leading-relaxed">
                Phase auto-switches at <span className="text-lime-400 mono font-bold">{TARGETS.phase1End}kg</span>.
                Phase 1: 0.8–1.0 kg/week. If 3+ sessions feel destroyed or strength drops 2 weeks, add 200 kcal that day.
              </div>
            </div>
          </motion.div>
        )}

        {tab === "progress" && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-5 space-y-4"
          >
            <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
              <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">
                Weight Trajectory
              </div>
              <h2 className="text-xl font-bold mb-4">{weightHistory.length} entries logged</h2>
              {weightHistory.length > 1 ? (
                <div className="h-48 -mx-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightHistory}>
                      <XAxis dataKey="date" hide />
                      <YAxis
                        domain={[
                          Math.min(TARGETS.goalWeight - 1, ...weightHistory.map((w) => w.weight)),
                          Math.max(...weightHistory.map((w) => w.weight)) + 0.5,
                        ]}
                        tick={{ fontSize: 10, fill: "#78716c" }}
                        axisLine={false}
                        tickLine={false}
                        width={30}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#1c1917",
                          border: "1px solid #292524",
                          borderRadius: 12,
                          fontSize: 12,
                        }}
                        labelStyle={{ color: "#a8a29e" }}
                      />
                      <Line type="monotone" dataKey="weight" stroke="#a3e635" strokeWidth={2.5} dot={{ fill: "#a3e635", r: 3 }} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-stone-500 text-sm py-8 text-center">Log weight a few times to see trends</div>
              )}
            </div>

            <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
              <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Recent Runs</div>
              <RunHistory logs={logs} />
            </div>

            <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
              <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Pace Goal</div>
              <div className="flex items-baseline gap-2">
                <span className="mono text-4xl font-extrabold tracking-tighter">{paceToStr(TARGETS.goalPace)}</span>
                <span className="mono text-sm text-stone-500">min/km</span>
              </div>
              <div className="mt-3 text-xs text-stone-400 leading-relaxed">
                Drop interval pace 5s/km every 2–3 weeks. By week 8: 5×1km @ 4:15–4:20.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="fixed bottom-0 inset-x-0 bg-stone-950/95 backdrop-blur border-t border-stone-800">
        <div className="grid grid-cols-3 max-w-md mx-auto">
          <NavBtn active={tab === "today"} onClick={() => setTab("today")} icon={Flame} label="Today" />
          <NavBtn active={tab === "plan"} onClick={() => setTab("plan")} icon={Calendar} label="Plan" />
          <NavBtn active={tab === "progress"} onClick={() => setTab("progress")} icon={Activity} label="Progress" />
        </div>
      </nav>

      <AnimatePresence>
        {modal === "food" && (
          <FoodModal
            onClose={() => setModal(null)}
            onAdd={(item) => {
              const next = [...(t.food || []), item];
              updateDay(today(), { food: next });
              setModal(null);
            }}
          />
        )}
        {modal === "run" && (
          <RunModal onClose={() => setModal(null)} onSave={(run) => { updateDay(today(), { run }); setModal(null); }} existing={t.run} />
        )}
        {modal === "lift" && (
          <LiftModal onClose={() => setModal(null)} onSave={(lift) => { updateDay(today(), { lift }); setModal(null); }} existing={t.lift} />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- COMPONENTS ---
function QuickWeight({ current, currentBF, onLog }) {
  const [val, setVal] = useState(current || "");
  const [bf, setBf] = useState(currentBF || "");
  const [editing, setEditing] = useState(!current);

  useEffect(() => {
    setVal(current || "");
    setBf(currentBF || "");
    setEditing(!current);
  }, [current, currentBF]);

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="w-full bg-stone-900 rounded-3xl p-5 border border-stone-800 flex items-center justify-between hover:border-stone-700 transition"
      >
        <div className="text-left">
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">Logged Today</div>
          <div className="mono text-2xl font-bold">
            {current} kg
            {currentBF && <span className="text-stone-500 text-base ml-2">· {currentBF}% BF</span>}
          </div>
        </div>
        <Check size={20} className="text-lime-400" />
      </button>
    );
  }

  return (
    <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800">
      <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-3">Morning Weigh-In</div>
      <div className="grid grid-cols-2 gap-2 mb-2">
        <div>
          <label className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1.5 block">Weight kg</label>
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="97.0"
            className="w-full bg-stone-800 text-white rounded-xl px-4 py-3 mono text-lg font-bold border border-stone-700 focus:border-lime-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="mono text-[9px] tracking-widest text-stone-500 uppercase mb-1.5 block">Body Fat %</label>
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            value={bf}
            onChange={(e) => setBf(e.target.value)}
            placeholder="30.0"
            className="w-full bg-stone-800 text-white rounded-xl px-4 py-3 mono text-lg font-bold border border-stone-700 focus:border-lime-400 focus:outline-none"
          />
        </div>
      </div>
      <button
        onClick={() => {
          const w = parseFloat(val);
          const b = parseFloat(bf);
          if (w > 0) {
            onLog(w, b > 0 ? b : null);
            setEditing(false);
          }
        }}
        className="w-full bg-lime-400 text-stone-950 rounded-xl py-3 font-bold mt-1"
      >
        Log
      </button>
    </div>
  );
}

function MacroBar({ label, val, target, color }) {
  const pct = Math.min(100, (val / target) * 100);
  return (
    <div>
      <div className="mono text-[10px] tracking-widest text-stone-500 uppercase mb-1.5">{label}</div>
      <div className="mono text-base font-bold mb-1.5">
        {val}<span className="text-stone-600 text-xs">/{target}g</span>
      </div>
      <div className="h-1 bg-stone-800 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function TrainingCard({ day, plan, onRun, onLift, onUpdate }) {
  const isRest = plan.type === "rest";
  const done = (plan.type === "run" && day.run) || (plan.type === "lift" && day.lift) || (isRest && day.rested);

  return (
    <div className={`rounded-3xl p-5 border ${done ? "bg-lime-400/5 border-lime-400/30" : "bg-stone-900 border-stone-800"}`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-1">Today's Training</div>
          <h2 className="text-xl font-bold">{plan.label}</h2>
        </div>
        {done && <div className="bg-lime-400 text-stone-950 rounded-full p-2"><Check size={16} strokeWidth={3} /></div>}
      </div>

      {plan.type === "run" && (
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
      )}

      {plan.type === "lift" && (
        <button onClick={onLift} className="w-full bg-stone-800 hover:bg-stone-700 rounded-2xl p-4 flex items-center justify-between transition">
          <div className="flex items-center gap-3">
            <Dumbbell size={20} className="text-lime-400" />
            <div className="text-left">
              <div className="font-semibold">{day.lift ? "Edit session" : "Log session"}</div>
              {day.lift && <div className="mono text-xs text-stone-400">{(day.lift.exercises || []).length} exercises</div>}
            </div>
          </div>
          <ChevronRight size={18} className="text-stone-500" />
        </button>
      )}

      {isRest && (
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
  );
}

function NavBtn({ active, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick} className="py-4 flex flex-col items-center gap-1">
      <Icon size={20} className={active ? "text-lime-400" : "text-stone-500"} strokeWidth={active ? 2.5 : 2} />
      <span className={`text-[10px] mono tracking-widest uppercase ${active ? "text-lime-400 font-bold" : "text-stone-500"}`}>{label}</span>
    </button>
  );
}

function Stat({ label, val, unit }) {
  return (
    <div className="bg-stone-950 rounded-xl p-3 border border-stone-800">
      <div className="text-[10px] tracking-widest text-stone-500 uppercase mb-1">{label}</div>
      <div className="font-bold">{val}<span className="text-stone-500 text-xs ml-0.5">{unit}</span></div>
    </div>
  );
}

function RunHistory({ logs }) {
  const runs = Object.entries(logs)
    .filter(([_, v]) => v.run)
    .map(([d, v]) => ({ date: d, ...v.run }))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  if (runs.length === 0) return <div className="text-stone-500 text-sm">No runs logged yet</div>;

  return (
    <div className="space-y-2">
      {runs.map((r, i) => (
        <div key={i} className="flex items-center justify-between py-2 border-b border-stone-800 last:border-0">
          <div>
            <div className="text-sm font-medium">{dayLabel(r.date)}</div>
            <div className="mono text-xs text-stone-500 uppercase">{r.type || "run"}</div>
          </div>
          <div className="text-right mono">
            <div className="font-bold">{r.distance}km</div>
            <div className="text-xs text-stone-500">{paceToStr(r.pace)}/km</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// --- MODALS ---
function Sheet({ children, onClose, title }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-stone-900 w-full max-w-md rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto border-t border-stone-800"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white"><X size={22} /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

function FoodModal({ onClose, onAdd }) {
  const [mode, setMode] = useState("photo");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [photoResult, setPhotoResult] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [textDesc, setTextDesc] = useState("");

  const [name, setName] = useState("");
  const [cal, setCal] = useState("");
  const [p, setP] = useState("");
  const [f, setF] = useState("");
  const [c, setC] = useState("");

  const quick = [
    { name: "Chicken breast 200g", cal: 330, p: 62, f: 7, c: 0 },
    { name: "Rice 100g (dry)", cal: 360, p: 7, f: 1, c: 78 },
    { name: "Eggs ×3", cal: 220, p: 19, f: 15, c: 1 },
    { name: "Greek yogurt 200g", cal: 120, p: 18, f: 3, c: 8 },
    { name: "Whey scoop", cal: 120, p: 24, f: 2, c: 3 },
    { name: "Banana", cal: 105, p: 1, f: 0, c: 27 },
  ];

  const submitCustom = () => {
    if (!name || !cal) return;
    onAdd({ name, cal: parseInt(cal) || 0, p: parseInt(p) || 0, f: parseInt(f) || 0, c: parseInt(c) || 0 });
  };

  const fileToBase64 = (file) =>
    new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result.split(",")[1]);
      r.onerror = () => rej(new Error("read failed"));
      r.readAsDataURL(file);
    });

  const analyzePhoto = async (file) => {
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const base64 = await fileToBase64(file);
      setPhotoPreview(`data:${file.type};base64,${base64}`);

      const r = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, mediaType: file.type }),
      });

      if (!r.ok) throw new Error(`API ${r.status}`);
      const parsed = await r.json();
      if (parsed.error) throw new Error(parsed.error);
      setPhotoResult(parsed);
    } catch (e) {
      console.error(e);
      setPhotoResult({
        name: "",
        items: [],
        cal: 0, p: 0, f: 0, c: 0,
        confidence: "low",
        note: "Couldn't auto-analyze. Fill in manually.",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const analyzeText = async () => {
    if (!textDesc.trim()) return;
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const r = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: textDesc }),
      });
      if (!r.ok) throw new Error(`API ${r.status}`);
      const parsed = await r.json();
      if (parsed.error) throw new Error(parsed.error);
      setPhotoResult(parsed);
    } catch (e) {
      console.error(e);
      setPhotoResult({
        name: textDesc,
        items: [],
        cal: 0, p: 0, f: 0, c: 0,
        confidence: "low",
        note: "Couldn't estimate. Fill in manually.",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  if (photoResult) {
    return (
      <Sheet onClose={onClose} title="Review & Confirm">
        <div className="space-y-4">
          {photoPreview && <img src={photoPreview} alt="meal" className="w-full h-48 object-cover rounded-2xl" />}

          <div className="bg-stone-800 rounded-2xl p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <input
                  value={photoResult.name}
                  onChange={(e) => setPhotoResult({ ...photoResult, name: e.target.value })}
                  className="w-full bg-transparent font-bold text-lg outline-none border-b border-transparent focus:border-lime-400 pb-1"
                  placeholder="Meal name"
                />
                {photoResult.items && photoResult.items.length > 0 && (
                  <div className="text-xs text-stone-400 mt-1.5">{photoResult.items.join(" · ")}</div>
                )}
              </div>
              <ConfidenceBadge level={photoResult.confidence} />
            </div>

            <div className="grid grid-cols-4 gap-2 mt-4">
              <EditableMacro label="kcal" val={photoResult.cal} onChange={(v) => setPhotoResult({ ...photoResult, cal: v })} />
              <EditableMacro label="P" val={photoResult.p} onChange={(v) => setPhotoResult({ ...photoResult, p: v })} />
              <EditableMacro label="F" val={photoResult.f} onChange={(v) => setPhotoResult({ ...photoResult, f: v })} />
              <EditableMacro label="C" val={photoResult.c} onChange={(v) => setPhotoResult({ ...photoResult, c: v })} />
            </div>

            {photoResult.note && (
              <div className="mt-3 pt-3 border-t border-stone-700 text-xs text-stone-400 italic">{photoResult.note}</div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => { setPhotoResult(null); setPhotoPreview(null); setTextDesc(""); }}
              className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl py-3 font-semibold"
            >Retry</button>
            <button
              onClick={() => onAdd({
                name: photoResult.name || "Meal",
                cal: parseInt(photoResult.cal) || 0,
                p: parseInt(photoResult.p) || 0,
                f: parseInt(photoResult.f) || 0,
                c: parseInt(photoResult.c) || 0,
              })}
              className="flex-1 bg-lime-400 text-stone-950 rounded-xl py-3 font-bold"
            >Log it</button>
          </div>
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
          <button
            key={k}
            onClick={() => setMode(k)}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg mono text-[11px] font-bold uppercase tracking-wider transition ${mode === k ? "bg-lime-400 text-stone-950" : "text-stone-400"}`}
          ><Icon size={13} strokeWidth={2.5} /> {l}</button>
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
                <div className="mono text-[10px] tracking-[0.2em] text-stone-500 uppercase mb-2">Or describe it</div>
                <textarea
                  value={textDesc}
                  onChange={(e) => setTextDesc(e.target.value)}
                  placeholder="e.g. 2 eggs, 100g oats with banana, black coffee"
                  rows={2}
                  className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none text-sm"
                />
                <button onClick={analyzeText} disabled={!textDesc.trim()} className="w-full mt-2 bg-stone-800 disabled:opacity-30 text-lime-400 border border-lime-400/30 rounded-xl py-2.5 font-semibold text-sm">
                  Estimate from description
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {mode === "quick" && (
        <div className="grid grid-cols-2 gap-2">
          {quick.map((q, i) => (
            <button key={i} onClick={() => onAdd(q)} className="bg-stone-800 hover:bg-stone-700 rounded-xl p-3 text-left text-xs transition">
              <div className="font-semibold mb-1">{q.name}</div>
              <div className="mono text-stone-400">{q.cal}kcal · {q.p}p</div>
            </button>
          ))}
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

function RunModal({ onClose, onSave, existing }) {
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

function LiftModal({ onClose, onSave, existing }) {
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

function Field({ label, val, setVal }) {
  return (
    <div>
      <label className="mono text-[10px] tracking-widest text-stone-500 uppercase mb-1.5 block">{label}</label>
      <input type="number" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} className="w-full bg-stone-800 rounded-xl px-4 py-3 border border-stone-700 focus:border-lime-400 focus:outline-none mono" />
    </div>
  );
}
