"use client";
import { useState, useEffect, useCallback } from "react";

const DEFAULTS = {
  weight_config: { startWeightKg: 92.55, goalWeightKg: 82, startDate: "2025-05-01", weightUpdatedAt: null },
  macro_targets: {
    rest: { kcal: 2000, p: 180, f: 65, c: 150 },
    easy: { kcal: 2200, p: 180, f: 65, c: 200 },
    quality: { kcal: 2400, p: 180, f: 65, c: 250 },
    long: { kcal: 2600, p: 180, f: 65, c: 280 },
  },
  body_comp: { startBF: 30, goalBF: 15 },
  pace_zones: {
    ltPace: 4.55,
    zones: {
      recovery: { min: 6.5, max: 7.0 },
      easy: { min: 5.5, max: 6.5 },
      tempo: { min: 5.0, max: 5.3 },
      threshold: { min: 4.3, max: 4.6 },
      interval: { min: 3.8, max: 4.2 },
    },
  },
  marathon: { raceDate: "2026-11-01", raceName: "Marathon", goalTime: "3:50:00" },
  strava: null,
};

export function useSettings() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings((prev) => ({ ...prev, ...d.settings }));
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const updateSetting = useCallback(async (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
  }, []);

  const weightConfig = settings.weight_config || DEFAULTS.weight_config;
  const macroTargets = settings.macro_targets || DEFAULTS.macro_targets;
  const bodyComp = settings.body_comp || DEFAULTS.body_comp;
  const paceZones = settings.pace_zones || DEFAULTS.pace_zones;
  const marathon = settings.marathon || DEFAULTS.marathon;
  const strava = settings.strava;

  const getTargetsForDay = useCallback(
    (dayType) => macroTargets[dayType] || macroTargets.rest,
    [macroTargets]
  );

  return {
    settings, loaded, updateSetting,
    weightConfig, macroTargets, bodyComp, paceZones, marathon, strava,
    getTargetsForDay,
  };
}
