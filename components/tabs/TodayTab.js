"use client";
import { motion } from "framer-motion";
import QuickWeight from "../cards/QuickWeight";
import DayTypeSelector from "../cards/DayTypeSelector";
import FuelCard from "../cards/FuelCard";
import TrainingCard from "../cards/TrainingCard";
import SubjectiveCard from "../cards/SubjectiveCard";
import InRunFuelCard from "../cards/InRunFuelCard";
import { today } from "../shared/utils";

export default function TodayTab({ todayLog, updateDay, getTargetsForDay, strava, setModal }) {
  const t = todayLog;
  const dayType = t.dayType || "rest";
  const targets = getTargetsForDay(dayType);
  const isLongOrQuality = dayType === "long" || dayType === "quality";

  return (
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
        weightSyncedAt={t.weightSyncedAt}
        onLog={(w, b) => updateDay(today(), { weight: w, bf: b, weightSyncedAt: new Date().toISOString() })}
      />

      <DayTypeSelector
        value={dayType}
        onChange={(dt) => updateDay(today(), { dayType: dt })}
      />

      <FuelCard
        food={t.food}
        targets={targets}
        dayType={dayType}
        onAddFood={() => setModal("food")}
        onRemoveFood={(i) => {
          const next = (t.food || []).filter((_, idx) => idx !== i);
          updateDay(today(), { food: next });
        }}
      />

      <TrainingCard
        day={t}
        dayType={dayType}
        strava={strava}
        onRun={() => setModal("run")}
        onLift={() => setModal("lift")}
        onUpdate={(patch) => updateDay(today(), patch)}
      />

      {isLongOrQuality && (
        <InRunFuelCard
          fuelLog={t.inRunFuel}
          durationMin={t.run?.duration || t.training?.actual?.durationMin || 60}
          targetCarbsPerHour={60}
          onChange={(fuel) => updateDay(today(), { inRunFuel: fuel })}
        />
      )}

      <SubjectiveCard
        subjective={t.subjective}
        onChange={(subj) => updateDay(today(), { subjective: subj })}
      />
    </motion.div>
  );
}
