import { getDb } from "@/lib/db";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") || "7");
    const sql = getDb();

    const rows = await sql`
      SELECT * FROM daily_logs
      ORDER BY date DESC LIMIT ${days}
    `;

    const header = "Date,Weight (kg),Body Fat %,Day Type,Calories,Protein (g),Fat (g),Carbs (g),Target Cal,Target P,Target F,Target C,Training Type,Distance (km),Pace (min/km),Avg HR,Sleep (hrs),Energy (1-5),Soreness (1-5),Notes";

    const csvRows = rows.map((r) => {
      const food = r.food || [];
      const intake = food.reduce((a, f) => ({
        cal: a.cal + (f.cal || 0),
        p: a.p + (f.p || 0),
        f: a.f + (f.f || 0),
        c: a.c + (f.c || 0),
      }), { cal: 0, p: 0, f: 0, c: 0 });

      const targets = r.targets || {};
      const training = r.training?.actual || r.run || {};
      const subj = r.subjective || {};

      const paceStr = training.avgPace
        ? `${Math.floor(training.avgPace)}:${Math.round((training.avgPace % 1) * 60).toString().padStart(2, "0")}`
        : "";

      return [
        r.date,
        r.weight || "",
        r.bf || "",
        r.day_type || "rest",
        intake.cal,
        intake.p,
        intake.f,
        intake.c,
        targets.kcal || "",
        targets.p || "",
        targets.f || "",
        targets.c || "",
        training.type || "",
        training.distanceKm || training.distance || "",
        paceStr,
        training.avgHr || "",
        subj.sleepHrs || "",
        subj.energy || "",
        subj.soreness || "",
        `"${(r.notes || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csv = [header, ...csvRows].join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="fitness-export-${days}d.csv"`,
      },
    });
  } catch (e) {
    console.error("Export error:", e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
