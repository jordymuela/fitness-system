"use client";
import { useState, useEffect, useCallback } from "react";

const today = () => new Date().toISOString().split("T")[0];

export function useLogs() {
  const [logs, setLogs] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/logs")
      .then((r) => r.json())
      .then((d) => { setLogs(d.logs || {}); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const updateDay = useCallback(async (date, patch) => {
    setLogs((prev) => ({
      ...prev,
      [date]: { ...(prev[date] || {}), ...patch },
    }));
    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, patch }),
    });
  }, []);

  const todayLog = logs[today()] || {};

  const weightHistory = Object.entries(logs)
    .filter(([, v]) => v.weight)
    .map(([d, v]) => ({ date: d, weight: v.weight, bf: v.bf }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return { logs, loading, updateDay, todayLog, weightHistory, today };
}
