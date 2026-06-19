import { getDb } from "@/lib/db";

async function refreshToken(sql, strava) {
  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      refresh_token: strava.refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) throw new Error("Token refresh failed");
  const tokens = await res.json();

  const updated = {
    ...strava,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: tokens.expires_at,
  };

  await sql`
    UPDATE user_settings SET value = ${JSON.stringify(updated)}, updated_at = now()
    WHERE key = 'strava'
  `;

  return updated;
}

export async function POST() {
  try {
    const sql = getDb();
    const rows = await sql`SELECT value FROM user_settings WHERE key = 'strava'`;

    if (!rows.length) {
      return Response.json({ error: "Strava not connected" }, { status: 400 });
    }

    let strava = rows[0].value;
    const now = Math.floor(Date.now() / 1000);
    if (strava.expiresAt < now + 300) {
      strava = await refreshToken(sql, strava);
    }

    const after = Math.floor(Date.now() / 1000) - 30 * 24 * 3600;
    const activitiesRes = await fetch(
      `https://www.strava.com/api/v3/athlete/activities?after=${after}&per_page=50`,
      { headers: { Authorization: `Bearer ${strava.accessToken}` } }
    );

    if (!activitiesRes.ok) throw new Error(`Strava API error: ${activitiesRes.status}`);
    const activities = await activitiesRes.json();

    let synced = 0;
    for (const act of activities) {
      const distanceKm = (act.distance / 1000).toFixed(2);
      const durationMin = Math.round(act.moving_time / 60);
      const avgPace = act.distance > 0 ? (act.moving_time / 60) / (act.distance / 1000) : null;
      const actDate = act.start_date_local?.split("T")[0];

      await sql`
        INSERT INTO strava_activities (id, athlete_id, activity_type, start_date, distance_m, duration_s, avg_pace, avg_hr, elevation_gain, raw_data)
        VALUES (${act.id}, ${strava.athleteId}, ${act.type}, ${act.start_date_local}, ${act.distance}, ${act.moving_time}, ${avgPace}, ${act.average_heartrate || null}, ${act.total_elevation_gain}, ${JSON.stringify(act)})
        ON CONFLICT (id) DO UPDATE SET raw_data = EXCLUDED.raw_data, synced_at = now()
      `;

      if (actDate) {
        const trainingActual = {
          source: "strava",
          stravaId: act.id,
          type: act.type,
          distanceKm: parseFloat(distanceKm),
          durationMin,
          avgPace: avgPace ? parseFloat(avgPace.toFixed(2)) : null,
          avgHr: act.average_heartrate || null,
          maxHr: act.max_heartrate || null,
          elevationGain: act.total_elevation_gain,
          name: act.name,
        };

        const existing = await sql`SELECT training FROM daily_logs WHERE date = ${actDate} LIMIT 1`;
        const currentTraining = existing[0]?.training || {};

        const mergedTraining = {
          ...currentTraining,
          actual: trainingActual,
        };

        await sql`
          INSERT INTO daily_logs (date, training)
          VALUES (${actDate}, ${JSON.stringify(mergedTraining)})
          ON CONFLICT (date) DO UPDATE SET training = ${JSON.stringify(mergedTraining)}, updated_at = now()
        `;
      }

      synced++;
    }

    return Response.json({ ok: true, synced });
  } catch (e) {
    console.error("Strava sync error:", e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
