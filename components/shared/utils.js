export const today = () => new Date().toISOString().split("T")[0];

export const dayLabel = (iso) => {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });
};

export const paceToStr = (p) => {
  if (!p) return "—";
  const m = Math.floor(p);
  const s = Math.round((p - m) * 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const strToPace = (s) => {
  if (!s) return null;
  const [m, sec] = s.split(":").map(Number);
  return m + (sec || 0) / 60;
};

export const DAY_TYPES = [
  { key: "rest", label: "Rest", color: "bg-stone-600" },
  { key: "easy", label: "Easy", color: "bg-sky-400" },
  { key: "quality", label: "Quality", color: "bg-amber-400" },
  { key: "long", label: "Long", color: "bg-rose-400" },
];
