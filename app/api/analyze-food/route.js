import Anthropic from "@anthropic-ai/sdk";

export const maxDuration = 30;

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const PROMPT_PHOTO = `Analyze this meal photo. Identify each food item, estimate portion sizes based on visual cues (plate size, utensils, hand if visible), and calculate calories and macros.

Respond ONLY with valid JSON in this exact format, no markdown, no preamble:
{
  "name": "Brief description of the meal",
  "items": ["item 1 with portion", "item 2 with portion"],
  "cal": total_calories_integer,
  "p": total_protein_grams_integer,
  "f": total_fat_grams_integer,
  "c": total_carbs_grams_integer,
  "confidence": "high" | "medium" | "low",
  "note": "Brief note about estimation assumptions if confidence is medium/low, else empty string"
}

Be realistic and slightly conservative — better to slightly overestimate calories than underestimate when tracking a deficit.`;

const PROMPT_TEXT = (desc) => `Estimate calories and macros for this meal description: "${desc}"

Respond ONLY with valid JSON, no markdown:
{
  "name": "Brief meal description",
  "items": ["item 1", "item 2"],
  "cal": total_calories_integer,
  "p": total_protein_grams_integer,
  "f": total_fat_grams_integer,
  "c": total_carbs_grams_integer,
  "confidence": "high" | "medium" | "low",
  "note": "Brief assumption note if needed, else empty"
}

Be realistic and slightly conservative.`;

export async function POST(req) {
  try {
    const body = await req.json();
    const { image, mediaType, description } = body;

    let content;
    if (image && mediaType) {
      content = [
        { type: "image", source: { type: "base64", media_type: mediaType, data: image } },
        { type: "text", text: PROMPT_PHOTO },
      ];
    } else if (description) {
      content = PROMPT_TEXT(description);
    } else {
      return Response.json({ error: "No image or description provided" }, { status: 400 });
    }

    const msg = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content }],
    });

    const text = msg.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .replace(/```json|```/g, "")
      .trim();

    const parsed = JSON.parse(text);
    return Response.json(parsed);
  } catch (e) {
    console.error("analyze-food error:", e);
    return Response.json(
      { error: "Analysis failed", message: e.message },
      { status: 500 }
    );
  }
}
