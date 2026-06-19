"use client";
import { Flame, Calendar, Activity, Flag } from "lucide-react";

function NavBtn({ active, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick} className="py-4 flex flex-col items-center gap-1">
      <Icon size={20} className={active ? "text-lime-400" : "text-stone-500"} strokeWidth={active ? 2.5 : 2} />
      <span className={`text-[10px] mono tracking-widest uppercase ${active ? "text-lime-400 font-bold" : "text-stone-500"}`}>{label}</span>
    </button>
  );
}

export default function BottomNav({ tab, setTab }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-stone-950/95 backdrop-blur border-t border-stone-800 z-40">
      <div className="grid grid-cols-4 max-w-md mx-auto">
        <NavBtn active={tab === "today"} onClick={() => setTab("today")} icon={Flame} label="Today" />
        <NavBtn active={tab === "plan"} onClick={() => setTab("plan")} icon={Calendar} label="Plan" />
        <NavBtn active={tab === "progress"} onClick={() => setTab("progress")} icon={Activity} label="Progress" />
        <NavBtn active={tab === "race"} onClick={() => setTab("race")} icon={Flag} label="Race" />
      </div>
    </nav>
  );
}
