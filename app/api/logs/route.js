import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("daily_logs")
      .select("*")
      .order("date", { ascending: false })
      .limit(365);

    if (error) throw error;

    // Convert array to { 'YYYY-MM-DD': {...} } shape the UI expects
    const logs = {};
    (data || []).forEach((row) => {
      logs[row.date] = {
        weight: row.weight,
        bf: row.bf,
        food: row.food || [],
        run: row.run,
        lift: row.lift,
        rested: row.rested,
        notes: row.notes,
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

    // Upsert: fetch existing, merge, write back
    const { data: existing } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("date", date)
      .maybeSingle();

    const merged = {
      date,
      weight: patch.weight !== undefined ? patch.weight : existing?.weight,
      bf: patch.bf !== undefined ? patch.bf : existing?.bf,
      food: patch.food !== undefined ? patch.food : existing?.food || [],
      run: patch.run !== undefined ? patch.run : existing?.run,
      lift: patch.lift !== undefined ? patch.lift : existing?.lift,
      rested: patch.rested !== undefined ? patch.rested : existing?.rested,
      notes: patch.notes !== undefined ? patch.notes : existing?.notes,
    };

    const { error } = await supabase
      .from("daily_logs")
      .upsert(merged, { onConflict: "date" });

    if (error) throw error;
    return Response.json({ ok: true });
  } catch (e) {
    console.error("POST logs error:", e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
