import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();
    const rows = await sql`SELECT key, value FROM user_settings`;
    const settings = {};
    rows.forEach((r) => { settings[r.key] = r.value; });
    return Response.json({ settings });
  } catch (e) {
    console.error("GET settings error:", e);
    return Response.json({ error: e.message, settings: {} }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const { key, value } = await req.json();
    if (!key || value === undefined) {
      return Response.json({ error: "key + value required" }, { status: 400 });
    }
    const sql = getDb();
    await sql`
      INSERT INTO user_settings (key, value) VALUES (${key}, ${JSON.stringify(value)})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    `;
    return Response.json({ ok: true });
  } catch (e) {
    console.error("PUT settings error:", e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
