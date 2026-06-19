import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();
    const rows = await sql`
      SELECT * FROM food_favorites ORDER BY usage_count DESC, created_at DESC LIMIT 100
    `;
    return Response.json({ favorites: rows });
  } catch (e) {
    return Response.json({ error: e.message, favorites: [] }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { name, cal, protein_g, fat_g, carbs_g, barcode, locale } = await req.json();
    if (!name || cal === undefined) {
      return Response.json({ error: "name + cal required" }, { status: 400 });
    }
    const sql = getDb();
    await sql`
      INSERT INTO food_favorites (name, cal, protein_g, fat_g, carbs_g, barcode, locale)
      VALUES (${name}, ${cal}, ${protein_g || 0}, ${fat_g || 0}, ${carbs_g || 0}, ${barcode || null}, ${locale || "en"})
    `;
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id) return Response.json({ error: "id required" }, { status: 400 });
    const sql = getDb();
    await sql`DELETE FROM food_favorites WHERE id = ${id}`;
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
