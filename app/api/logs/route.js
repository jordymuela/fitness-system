import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();
    const rows = await sql`
      SELECT * FROM daily_logs ORDER BY date DESC LIMIT 365
    `;

    const logs = {};
    rows.forEach((row) => {
      logs[row.date] = {
        weight: row.weight ? parseFloat(row.weight) : null,
        bf: row.bf ? parseFloat(row.bf) : null,
        food: row.food || [],
        run: row.run,
        lift: row.lift,
        rested: row.rested,
        notes: row.notes,
        dayType: row.day_type || "rest",
        intake: row.intake,
        targets: row.targets,
        training: row.training,
        inRunFuel: row.in_run_fuel || [],
        subjective: row.subjective,
        weightSyncedAt: row.weight_synced_at,
      };
    });

    return Response.json({ logs });
  } catch (e) {
    console.error("GET logs error:", e);
    return Response.json({ error: e.message, logs: {} }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { date, patch } = await req.json();
    if (!date || !patch) {
      return Response.json({ error: "date + patch required" }, { status: 400 });
    }

    const sql = getDb();

    const existing = await sql`
      SELECT * FROM daily_logs WHERE date = ${date} LIMIT 1
    `;
    const row = existing[0] || null;

    const merged = {
      weight: patch.weight !== undefined ? patch.weight : row?.weight,
      bf: patch.bf !== undefined ? patch.bf : row?.bf,
      food: patch.food !== undefined ? patch.food : row?.food || [],
      run: patch.run !== undefined ? patch.run : row?.run,
      lift: patch.lift !== undefined ? patch.lift : row?.lift,
      rested: patch.rested !== undefined ? patch.rested : row?.rested,
      notes: patch.notes !== undefined ? patch.notes : row?.notes,
      day_type: patch.dayType !== undefined ? patch.dayType : row?.day_type || "rest",
      intake: patch.intake !== undefined ? patch.intake : row?.intake,
      targets: patch.targets !== undefined ? patch.targets : row?.targets,
      training: patch.training !== undefined ? patch.training : row?.training,
      in_run_fuel: patch.inRunFuel !== undefined ? patch.inRunFuel : row?.in_run_fuel,
      subjective: patch.subjective !== undefined ? patch.subjective : row?.subjective,
      weight_synced_at: patch.weightSyncedAt !== undefined ? patch.weightSyncedAt : row?.weight_synced_at,
    };

    await sql`
      INSERT INTO daily_logs (date, weight, bf, food, run, lift, rested, notes, day_type, intake, targets, training, in_run_fuel, subjective, weight_synced_at)
      VALUES (
        ${date},
        ${merged.weight},
        ${merged.bf},
        ${JSON.stringify(merged.food)},
        ${merged.run ? JSON.stringify(merged.run) : null},
        ${merged.lift ? JSON.stringify(merged.lift) : null},
        ${merged.rested || false},
        ${merged.notes},
        ${merged.day_type},
        ${merged.intake ? JSON.stringify(merged.intake) : null},
        ${merged.targets ? JSON.stringify(merged.targets) : null},
        ${merged.training ? JSON.stringify(merged.training) : null},
        ${merged.in_run_fuel ? JSON.stringify(merged.in_run_fuel) : null},
        ${merged.subjective ? JSON.stringify(merged.subjective) : null},
        ${merged.weight_synced_at}
      )
      ON CONFLICT (date) DO UPDATE SET
        weight = EXCLUDED.weight,
        bf = EXCLUDED.bf,
        food = EXCLUDED.food,
        run = EXCLUDED.run,
        lift = EXCLUDED.lift,
        rested = EXCLUDED.rested,
        notes = EXCLUDED.notes,
        day_type = EXCLUDED.day_type,
        intake = EXCLUDED.intake,
        targets = EXCLUDED.targets,
        training = EXCLUDED.training,
        in_run_fuel = EXCLUDED.in_run_fuel,
        subjective = EXCLUDED.subjective,
        weight_synced_at = EXCLUDED.weight_synced_at,
        updated_at = now()
    `;

    return Response.json({ ok: true });
  } catch (e) {
    console.error("POST logs error:", e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
