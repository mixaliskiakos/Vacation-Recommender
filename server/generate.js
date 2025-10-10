import openaiClient from "./api.js";

const generate = async (formData = {}) => {
  const { destination, budget, travelDates, activities } = formData;

  const prompt = `
Pick exactly one city or region inside "${destination}" that best fits this trip.

Return ONLY a valid JSON object (no markdown, no explanations) exactly like:

{
  "place": { "name": "string", "why_it_matches": "string" },
  "hotels": [
    { "name": "string", "image_url": "string", "booking_url": "string" },
    { "name": "string", "image_url": "string", "booking_url": "string" }
  ],
  "activities": [
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" }
  ]
}

Rules:
- Use real, existing hotels.
- "image_url" MUST be a full https URL that opens in an incognito tab (public). Prefer TripAdvisor (media-cdn.tripadvisor.com OR dynamic-media-cdn.tripadvisor.com) or the official hotel website gallery. Avoid Booking CDN /xdata/ paths or any URL that 401/404s.
- "booking_url" MUST be a full https URL to Booking.com or the official hotel site.
- Exactly 2 hotels and 4 activities.

Trip details:
Destination: ${destination}
Budget: ${budget}
Dates: ${travelDates}
Activities: ${activities}
`;

  const response = await openaiClient.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a precise travel recommender. Output strict JSON only." },
      { role: "user", content: prompt },
    ],
    max_tokens: 700,
    temperature: 0.6,
  });

  const text = response.choices?.[0]?.message?.content?.trim() ?? "{}";

  try {
    return JSON.parse(text);
  } catch {
    return { error: "Invalid JSON from model", raw: text };
  }
};

export default generate;
