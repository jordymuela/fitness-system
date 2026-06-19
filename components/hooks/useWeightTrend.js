"use client";
import { useMemo } from "react";

export function useWeightTrend(weightHistory, weightConfig) {
  return useMemo(() => {
    if (weightHistory.length < 2) {
      return { smoothed: [], ratePerWeek: 0, projectedDate: null, tooFast: false };
    }

    const sorted = [...weightHistory].sort((a, b) => a.date.localeCompare(b.date));

    const smoothed = sorted.map((entry, i) => {
      const windowStart = Math.max(0, i - 6);
      const window = sorted.slice(windowStart, i + 1);
      const avg = window.reduce((s, w) => s + w.weight, 0) / window.length;
      return { ...entry, smoothedWeight: parseFloat(avg.toFixed(2)) };
    });

    const recent = smoothed.slice(-7);
    if (recent.length < 2) {
      return { smoothed, ratePerWeek: 0, projectedDate: null, tooFast: false };
    }

    const first = recent[0];
    const last = recent[recent.length - 1];
    const daysBetween = (new Date(last.date) - new Date(first.date)) / (1000 * 60 * 60 * 24);
    const ratePerWeek = daysBetween > 0 ? ((first.smoothedWeight - last.smoothedWeight) / daysBetween) * 7 : 0;

    const currentWeight = last.smoothedWeight;
    const goalWeight = weightConfig?.goalWeightKg || 82;
    const toGo = currentWeight - goalWeight;

    let projectedDate = null;
    if (ratePerWeek > 0 && toGo > 0) {
      const weeksToGo = toGo / ratePerWeek;
      const d = new Date(last.date);
      d.setDate(d.getDate() + Math.round(weeksToGo * 7));
      projectedDate = d.toISOString().split("T")[0];
    }

    const pctPerWeek = currentWeight > 0 ? (ratePerWeek / currentWeight) * 100 : 0;
    const tooFast = pctPerWeek > 1;

    return { smoothed, ratePerWeek: parseFloat(ratePerWeek.toFixed(2)), projectedDate, tooFast, pctPerWeek: parseFloat(pctPerWeek.toFixed(2)) };
  }, [weightHistory, weightConfig]);
}
