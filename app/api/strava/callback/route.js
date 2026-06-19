import { getDb } from "@/lib/db";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return Response.redirect(`${process.env.NEXT_PUBLIC_APP_URL || ""}/?strava=error`);
  }

  try {
    const tokenRes = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.STRAVA_CLIENT_ID,
        client_secret: process.env.STRAVA_CLIENT_SECRET,
        code,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) throw new Error(`Strava token error: ${tokenRes.status}`);
    const tokens = await tokenRes.json();

    const sql = getDb();
    const stravaData = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: tokens.expires_at,
      athleteId: tokens.athlete?.id,
      athleteName: `${tokens.athlete?.firstname || ""} ${tokens.athlete?.lastname || ""}`.trim(),
    };

    await sql`
      INSERT INTO user_settings (key, value)
      VALUES ('strava', ${JSON.stringify(stravaData)})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    `;

    return Response.redirect(`${process.env.NEXT_PUBLIC_APP_URL || ""}/?strava=connected`);
  } catch (e) {
    console.error("Strava callback error:", e);
    return Response.redirect(`${process.env.NEXT_PUBLIC_APP_URL || ""}/?strava=error`);
  }
}
